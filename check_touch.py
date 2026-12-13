"""Run python check_touch.py http://localhost:3000/ with optional CHROMIUM executable."""
import argparse
import json
import math
import os
import shutil
from urllib.parse import urldefrag

from playwright.sync_api import sync_playwright


def check(browser, url):
    page = browser.new_page(viewport={"width": 390, "height": 844}, is_mobile=True,
                            has_touch=True, device_scale_factor=1, reduced_motion="reduce")
    errors = []
    page.on("pageerror", lambda exc: errors.append(str(exc)))
    page.set_default_timeout(150_000)
    page.goto(urldefrag(url).url + "#S35", wait_until="domcontentloaded")
    page.wait_for_function("""() => {
        const text = document.querySelector('#readout')?.textContent
        return text?.startsWith('Walk') && text.includes('Columbia Avenue')
    }""")
    page.locator("#touchHud").wait_for(state="visible")
    cdp = page.context.new_cdp_session(page)
    pose = r"""() => document.querySelector('#readout').textContent
        .match(/-?\d+\.\d+/g).slice(0,3).map(Number)"""
    frames = """() => new Promise(done =>
        requestAnimationFrame(() => requestAnimationFrame(() => done(true))))"""

    def dispatch(event, points):
        cdp.send("Input.dispatchTouchEvent", {"type": event, "touchPoints": points})

    def hold(selector, predicate=None, dx=0, dy=0):
        el = page.locator(selector)
        el.wait_for(state="visible")
        rect = el.bounding_box()
        x, y = (rect[k] + rect[l] / 2 for k, l in (("x", "width"), ("y", "height")))
        radius = min(rect["width"], rect["height"]) / 2
        initial = page.evaluate(pose)
        dispatch("touchStart", [{"x": x, "y": y}])
        try:
            if dx or dy:
                for fraction in (.42, .85):
                    dispatch("touchMove", [{"x": x + dx * radius * fraction,
                                            "y": y + dy * radius * fraction}])
            if predicate:
                page.wait_for_function(f"old => {{const p = ({pose})(); return {predicate}}}", arg=initial)
            else:
                page.evaluate(frames)  # The heading is only displayed on the map.
        finally:
            dispatch("touchEnd", [])
        page.evaluate(frames)
        released = page.evaluate(pose)
        page.evaluate(frames)
        assert page.evaluate(pose) == released, f"Motion persisted after releasing {selector}"

    def heading():
        page.locator("#touchMap").tap()
        page.locator("#atlas").wait_for(state="visible")
        marker = page.locator("#atlas .here")
        page.wait_for_function("() => document.querySelector('#atlas .here').hasAttribute('transform')")
        bearing = marker.get_attribute("transform").split("rotate(")[-1]
        page.locator("#atlas .dismiss").tap()
        page.locator("#atlas").wait_for(state="hidden")
        return bearing

    def camera():
        # Check the direction used by saved shots, independently of the HUD.
        with page.expect_download() as saved:
            page.evaluate("document.querySelector('#save').click()")
        shot = json.loads(saved.value.path().read_text())
        m = shot["cameraWorldMatrixThreeColumnMajor"]
        return (math.asin(-m[9]), math.atan2(m[8], m[10]),
                shot["eastNorthUpMeters"], shot["verticalFovDegrees"])

    # Losing capture before the first move can retarget pointerup to the
    # canvas without ever firing lostpointercapture on the stick.
    initial = camera()
    page.evaluate("""window.addEventListener('pointerdown',
        e => e.target.releasePointerCapture(e.pointerId), {once:true})""")
    rect = page.locator("#lookStick").bounding_box()
    dispatch("touchStart", [{"x":rect["x"] + rect["width"] / 2, "y":rect["y"] + 14}])
    dispatch("touchMove", [{"x":180, "y":410}])
    dispatch("touchEnd", [])
    page.evaluate(frames)
    assert not page.locator("#lookStick.held").count() and camera() == initial

    # An intentional overhead shot must allow immediate downward movement.
    dispatch("touchStart", [{"x":160, "y":600}])
    dispatch("touchMove", [{"x":220, "y":110}])
    dispatch("touchEnd", [])
    page.locator("#levelView").wait_for()
    up = camera()
    assert 1.5 < up[0] < math.pi / 2
    dispatch("touchStart", [{"x":170, "y":240}])
    dispatch("touchMove", [{"x":170, "y":282}])
    dispatch("touchEnd", [])
    tilted = camera()
    page.evaluate(frames)
    assert tilted[0] < up[0] - .1 and camera() == tilted
    page.locator("#levelView").tap()
    page.locator("#levelView").wait_for(state="hidden")
    level = camera()
    assert level[0] == 0 and math.isclose(level[1], up[1], abs_tol=1e-8)
    assert level[2:] == up[2:]
    print("Interrupted Look, reverse tilt and level in place passed")

    hold("#moveStick", "Math.hypot(p[0]-old[0],p[1]-old[1]) > .15", dy=-1)
    before = heading()
    hold("#lookStick", dx=1)
    assert heading() != before, "Look stick did not change the map heading"
    page.locator("#touchFly").tap()
    page.wait_for_function("() => document.querySelector('#readout').textContent.startsWith('Flight')")
    hold("#ascend", "p[2] > old[2] + .5")
    hold("#descend", "p[2] < old[2] - .3")

    page.set_viewport_size({"width": 844, "height": 390})
    page.locator("#touchMenu").tap()
    menu = page.locator("#exploreMenu")
    menu.wait_for(state="visible")
    assert menu.evaluate("""el => {
        const b = el.getBoundingClientRect()
        return b.left >= -1 && b.top >= -1 && b.right <= innerWidth+1 && b.bottom <= innerHeight+1
    }"""), "Landscape menu extends beyond the viewport"
    quality = page.locator("#quality")
    assert set(quality.locator("option").evaluate_all("opts => opts.map(o => o.value)")) >= {
        "low", "balanced", "high"}
    quality.select_option("low")
    assert quality.input_value() == "low"
    page.locator("#closeMenu").tap()
    menu.wait_for(state="hidden")
    # Walk-in rooms and archived photographs must be reachable without
    # the desktop hotkeys. Inspect the registration even offline.
    for sid,label in [('44','French Republic Room'), ('45','Century Clock'), ('46','Otis roof elevators'),
                      ('47','63rd Street gate'), ('48','Wild West · Grand Review'),
                      ('49','West grandstand'), ('50','Wild West camp'), ('51','Agriculture · rotunda'),
                      ('54','Music Hall · auditorium'), ('59','Horticulture · conservatory'),
                      ('60','Fisheries · living aquarium'), ('61','Fine Arts · sculpture court'),
                      ('63','Government · postal exhibits'), ('36','Norway')]:
        page.select_option('#places',sid)
        page.wait_for_function("label => document.querySelector('#where b').textContent === label",arg=label)
        page.wait_for_function("document.querySelector('#readout').textContent.startsWith('Walk')")
    assert page.locator('#watchReview').is_hidden()
    page.select_option('#places','46')
    page.locator('#roofLift').tap()
    page.wait_for_function("document.querySelector('#places').value==='66'")
    page.evaluate(frames)
    assert abs(page.evaluate(pose)[2] - 68.73) < .01, page.evaluate(pose)
    page.locator('#roofLift').tap()
    page.wait_for_function("document.querySelector('#places').value==='46'")
    page.select_option('#places','64')
    page.locator('#touchFly').tap()
    page.wait_for_function("document.querySelector('#readout').textContent.startsWith('Flight')")
    page.locator('#touchFly').tap()
    page.wait_for_function("document.querySelector('#readout').textContent.startsWith('Walk')")
    page.evaluate(frames)
    assert abs(page.evaluate(pose)[2] - 68.73) < .01, page.evaluate(pose)
    assert page.locator('#roofLift').is_hidden()
    page.locator('#touchMenu').tap()
    page.locator('#sunOptions button').last.tap()
    assert page.locator('[data-light="night"]').get_attribute('aria-pressed') == 'true'
    page.locator('#touchArchive').tap()
    assert page.locator('#picker').input_value() == 'BF-140'
    page.locator('#closeArchive').tap()
    page.locator('#touchMenu').tap()
    page.locator('#sunOptions button').first.tap()
    page.locator('#closeMenu').tap()
    print('Roof transfer, landing, night controls and archive verified')
    page.select_option('#places','48')
    page.locator('#watchReview').tap()
    page.wait_for_function("document.querySelector('#places').value==='-9' && +document.querySelector('#frame').textContent>0")
    assert page.inner_text('#where b') == 'Wild West · 1893 programme'
    page.locator('#sound').tap()
    assert page.locator('#sound').get_attribute('aria-pressed') == 'true'
    page.locator('#cuePlay').tap()
    page.locator('#bill').tap()
    assert page.locator('#playbill li').count() == 20
    page.locator('#playbill [aria-label="Watch Cossack parade"]').tap()
    page.wait_for_function("document.querySelector('#actPicker').value==='7'")
    page.locator('#cuePlay').tap()
    page.locator('#nextAct').tap()
    page.wait_for_function("document.querySelector('#actPicker').value==='10'")
    page.set_viewport_size({"width":390,"height":844})
    assert page.locator('#programme').evaluate("""el => {
        const b = el.getBoundingClientRect()
        return b.left >= 0 && b.right <= innerWidth && b.bottom < innerHeight/2
    }""")
    page.locator('#previousAct').tap()
    page.wait_for_function("document.querySelector('#actPicker').value==='7'")
    page.locator('#touchMenu').tap()
    page.locator('#touchArchive').tap()
    assert page.locator('#picker').input_value() == 'WW-MAY'
    page.locator('#closeArchive').tap()
    page.select_option('#places','-8')
    assert page.locator('#programme').is_hidden()
    assert page.inner_text('#where b') == 'Grand Review · tracking shot'
    page.locator('#touchMenu').tap()
    page.locator('#effects').tap()
    page.locator('#closeMenu').tap()
    page.select_option('#places','36')
    page.locator('#touchMenu').tap()
    page.locator('#touchArchive').tap()
    page.locator('#archive').wait_for(state='visible')
    assert page.locator('#picker').input_value() == 'P2-011'
    page.wait_for_function("document.querySelector('#score').textContent.includes('3 checks 20.3 px')")
    page.locator('#closeArchive').tap()
    page.locator('#touchHud').wait_for(state='visible')
    assert page.locator('#places').input_value() == '36'
    # Inspect the archive links without needing a network connection to the
    # album. Check the wrap from the last Manufactures stop into Agriculture.
    page.select_option('#places','116')
    for sid, plate, leaf in [('116', 'PH-128', 'n128'), ('83', 'PH-MINNESOTA', 'n164')]:
        if sid == '83':
            page.locator('#nextPhoto').tap()
        original = f'https://archive.org/details/sheppsworldsfair00shep_0/page/{leaf}/mode/1up'
        page.wait_for_function("link => document.querySelector('#sourcePhoto').href === link", arg=original)
        assert page.locator('#sourcePhoto').is_visible()
        assert page.locator('#places').input_value() == sid
        assert page.locator('#photoNumber').get_attribute('href') == 'interiors.html#S' + sid
        page.locator('#viewPhoto').tap()
        page.locator('#archive').wait_for(state='visible')
        assert page.locator('#picker').input_value() == plate
        assert page.locator('#credit').get_attribute('href') == original
        page.locator('#closeArchive').tap()
        assert page.locator('#places').input_value() == sid
    print('Touch photo tour, original album links and archive return passed')
    page.select_option('#places','-4')
    page.wait_for_function("document.querySelector('#readout').textContent.startsWith('Flight')")
    assert page.inner_text('#where b') == 'Columbia’s barge'
    page.select_option('#places','-10')
    page.locator('#touchMenu').tap()
    page.locator('#touchFilms').tap()
    assert page.locator('#filmRoom select').input_value() == 'F09'
    assert not page.locator('#filmRoom video').get_attribute('src')
    page.locator('#filmRoom form button').tap()
    page.locator('#touchMenu').tap()
    page.locator('#touchHistory').tap()
    active_visitors = page.locator('#visitorList optgroup:not([disabled]) option')
    assert active_visitors.count() == 171
    page.locator('#toggleVisitor').tap()
    assert page.inner_text('#population').startswith('170 /')
    page.locator('#allPeople').tap()
    assert page.inner_text('#population').startswith('0 /')
    page.locator('#allPeople').tap()
    assert page.inner_text('#population').startswith('171 /')
    page.locator('#earlier').tap()
    assert page.inner_text('#epoch') == 'May 1 1893 · Opening Day'
    assert page.locator('#fairDays').input_value() == 'opening-day'
    page.locator('#earlier').tap()
    assert '1892' in page.inner_text('#epoch')
    page.locator('#periodPhotos').tap()
    assert page.locator('#picker').input_value() == 'BF-038'
    page.locator('#closeArchive').tap()
    page.locator('#historyBadge').tap()
    page.locator('#resetFair').tap()
    page.select_option('#fairDays', 'chicago-day')
    assert page.inner_text('#epoch') == 'October 9 1893 · Chicago Day'
    assert page.locator('#period').input_value() == '6'
    assert page.inner_text('#where b') == 'Chicago Day · October 9'
    assert active_visitors.count() > 171
    assert page.inner_text('#population') == f'{active_visitors.count()} / {active_visitors.count()} visitors'
    chicago = 'https://archive.org/details/officialviewsofw1893worl/page/n74/mode/1up'
    assert page.locator('#periodSource').get_attribute('href') == chicago
    page.locator('#periodPhotos').tap()
    assert page.locator('#picker').input_value() == 'BC-018'
    assert page.locator('#credit').get_attribute('href') == chicago
    page.locator('#closeArchive').tap()
    page.locator('#historyBadge').tap()
    page.locator('#resetFair').tap()
    assert active_visitors.count() == 171
    page.locator('#closeHistory').tap()
    assert page.locator('#historyBadge').is_hidden()
    print('Touch film selection, people, timeline and dated photograph links passed')
    assert not errors, errors
    print("Touch controls, map, flight, release, landscape, programme, Grand Review, exhibit views and photo comparison passed")


if __name__ == "__main__":
    parser = argparse.ArgumentParser(description=__doc__)
    parser.add_argument("url")
    url = parser.parse_args().url
    with sync_playwright() as pw:
        chromium = os.environ.get("CHROMIUM") or shutil.which("chromium")
        with pw.chromium.launch(executable_path=chromium, args=["--enable-unsafe-swiftshader"]) as browser:
            check(browser, url)
