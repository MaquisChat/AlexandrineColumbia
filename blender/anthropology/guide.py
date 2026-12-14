"""Build a portable, illustrated comparison of the Anthropology study and its sources."""

import argparse
import base64
import hashlib
import json
import re
from html import escape
from io import BytesIO
from pathlib import Path

from PIL import Image

# Each stop has one initial comparison and a short shelf of alternate records.
# The captions distinguish the World's Fair displays from what they depicted.
TOUR = {
    'North entrance': (
        'At the north entrance', 'W-416 PW-N97 W-415 F-52 T-255',
        'Look between the arch and the doors. Department chief Frederic Putnam recorded the words “Anthropological Building. Man and His Works.” Other guides shortened the name to “Anthropology.” The type, color and placement on two lines are estimates.'),
    'North elevation': (
        'Three entrances', 'PW-N97 W-416 D1-Floor D1-1091 F-52 PW-55 RM-104',
        'Find the three arches in the drawing, then look for the row of smaller windows above the tall gallery lights. The drawing helps establish the rhythm of the front. Its caption gives conflicting dimensions, so the model follows the Official Directory and Flinn’s guide.'),
    'West front': (
        'Along the west side', 'T-261 W-416 D1-Floor D1-Floor-S',
        'Look for scaffolding at the left of the construction photograph. The upper windows run over the doors, with narrower lights at either side. The model applies this pattern to the long elevations and places the entrances at cross aisles on the plan.'),
    'Roof': (
        'The hall from above', 'M1 AP-152 D1-Gallery D1-Gallery-S',
        'The guide map puts Anthropology between Forestry and the Cliff Dwellers attraction. The two landmarks help locate this isolated building in Jackson Park. The glazed roof follows the interior photograph of the casts. The pitch, ridge height and skylight spacing are estimates.'),
    'Guardians': (
        'Two winged guardians', 'W-432 D1-1091',
        'Putnam described an Assyrian winged bull and a winged lion on either side of the main entrance. The guide does not establish which stood on the right. The modeled figures suggest their silhouettes, with the faces, size and exact setting left open to revision.'),
    'Main aisle': (
        'Down the main aisle', 'D1-Floor D1-1091 D1-Floor-S AP-152',
        'Read the floor plan with north to the left. Follow the central aisle from the entrance past the first display cases. The Directory places material from Assyria, Egypt and Rome beyond the gallery. The cases follow that sequence, with space for a visitor to pass.'),
    'Aisle walk': (
        'Walking toward the Greek court', 'D1-Floor D1-1091 F-137',
        'This still comes from a camera path in the Blender study. Start at the middle north door and follow the main aisle toward the Greek displays. Its pace is a filmmaking choice. The Directory describes this route but gives no timing.'),
    'Skidegate': (
        'A model of Skidegate', 'T-256 W-427 W-426 D1-1092',
        'Visitors encountered a model of the Haida community of Skidegate on Haida Gwaii. Truman describes houses about two feet across, a painted panorama and a platform roughly 50 feet long. The simplified house fronts and poles stand for that fair display. No crest designs have been invented.'),
    'Greek court': (
        'Sculpture in the Greek court', 'F-137 D1-1091 NUT W-431',
        'Flinn’s guide assigns 5,000 square feet to the Greek archaeological exhibit. The Directory places it at the heart of the hall. The column fragments, busts and cases show how visitors might have moved through that space. Individual works remain unidentified.'),
    'Casts': (
        'Maya sculptures in cast', 'AP-152 W-429 D1-1092 T-257 T-258',
        'Compare the tall stelae with the low blocks in the foreground. The album caption discusses outdoor reproductions, but the gallery and trusses place this photograph indoors. Putnam describes casts from Copán and Quiriguá in the hall. The modeled relief suggests the spacing of carving without transcribing glyphs.'),
    'Games': (
        'A row of games', 'W-425 T-256 F-54 D1-1092',
        'The cases in this part of the hall ran across the building. Putnam and Truman describe playing cards and dice among the games. Look for horizontal cases interrupted by the aisles. The small pieces here are representative examples.'),
    'South court': (
        'Public health and charities', 'D1-Floor-S F-58 F-59 T-259 D1',
        'The Liberal Arts department shared this end of the hall. The Bureau of Charities and Corrections occupied the southwest corner. Hygiene and Sanitation exhibits included household equipment. The plan guides the aisles, while the arrangement of cases and institutional models is interpretive.'),
    'North gallery': (
        'Inside the laboratories', 'D1-Gallery F-53 W-432 W-433 D1-1092',
        'Compare the divided spaces along the left edge of the plan with the laboratory alcoves. Visitors could pay to take tests. Fair organizers used some measurements to classify people by race, reflecting assumptions that lack scientific validity. The apparatus and charts are illustrative.'),
    'Overlook': (
        'Above the main floor', 'AP-152 D1-Gallery D1-Gallery-S D1-1091',
        'Look past the casts to the gallery rail and the diagonal braces beneath it. Above them, a row of high windows brings light into the hall. The Directory specifies a 48-foot gallery on all four sides. The 18-foot height of its floor is an estimate.'),
    'East gallery': (
        'Birds behind glass', 'T-259 D1-1093 D1-1092 AP-152',
        'Truman describes Lattin’s mounted birds under curved glass and Pennsylvania birds and mammals arranged in an artificial forest. These accounts guide the kinds of cases on display. The species, scenery and exact positions in the gallery are conjectural.'),
    'Ward’s mammoth': (
        'Ward’s mammoth', 'DC-238 AP-154 T-258 D1-Gallery-S D1-1092',
        'The Dream City places this reconstruction of a mammoth at the center of the south gallery. It gives the mount a length of 22 feet and a height of 16 feet, half a foot less than Truman reports. Compare the curved tusks, pale plinth and railing. The fur color is an interpretation.'),
    'Devil fish': (
        'The suspended octopus', 'AP-154 DC-238 D1-Gallery-S',
        'Find the marks X8 and Y8 on the posts. They locate this view among Ward’s cases. The album calls the hanging octopus a “devil fish” and the animal behind it a mastodon. The Dream City identifies the mount as a Siberian mammoth. The arm curves and colors are estimates.'),
}

# Display normalized page details, with the full margins retained in the viewer.
DETAILS = {
    'W-416': (11, 28, 94, 67), 'PW-N97': (14, 6, 84, 75),
    'T-261': (3, 45, 73, 84), 'M1': (73, 72, 98, 93),
    'AP-152': (8, 4, 92, 85), 'AP-154': (9, 4, 92, 84),
    'DC-238': (12, 4, 89, 80), 'T-256': (3, 5, 98, 47),
    'T-259': (1, 4, 99, 33), 'F-137': (2, 19, 98, 53),
    'W-432': (3, 31, 97, 61), 'W-425': (2, 6, 100, 74),
    'D1-Floor': (14, 6, 100, 80), 'D1-Floor-S': (0, 6, 90, 80),
    'D1-Gallery': (12, 11, 100, 86), 'D1-Gallery-S': (0, 12, 90, 88),
}


def picture(path, limit):
    """Embed the original render or a screen-sized facsimile of a source page."""
    with Image.open(path) as im:
        if im.format == 'WEBP' and max(im.size) <= limit:
            data = path.read_bytes()
        else:
            im.thumbnail((limit, limit), Image.Resampling.LANCZOS)
            buf = BytesIO()
            im.convert('RGB').save(buf, 'WEBP', quality=88, method=3)
            data = buf.getvalue()
        return dict(src='data:image/webp;base64,'+base64.b64encode(data).decode(),
                    w=im.width, h=im.height)


def collect(renders, sources):
    refs = {}
    for row in json.loads(Path(__file__).with_name('sources.json').read_text(encoding='utf8')):
        key = row['id']
        path = sources / row['file']
        if hashlib.sha256(path.read_bytes()).hexdigest() != row['sha256']:
            raise ValueError(f'Checksum mismatch for {path}')
        ref = dict(row)
        if path.suffix.lower() != '.txt':
            ref.update(picture(path, 3200 if key == 'M1' else 2000))
            ref['detail'] = DETAILS.get(key, (0, 0, 100, 100))
        refs[key] = ref

    files = {p.stem.split(' · ', 1)[-1].replace("'", "’"): p
             for p in sorted(renders.glob('*.webp'))}
    if not files:
        raise ValueError(f'No WebP stills found in {renders}')
    views = []
    for name in sorted(files, key=lambda k: list(TOUR).index(k) if k in TOUR else len(TOUR)):
        title, codes, note = TOUR.get(name, (name, 'D1-Floor D1-Gallery',
            'Compare this additional camera angle with the original plans. Furnishings and colors are estimates.'))
        keys = codes.split()
        if any(r not in refs for r in keys):
            raise ValueError(f'Unknown source for {name}')
        slug = re.sub('[^a-z0-9]+', '-', name.lower().replace('’','')).strip('-')
        views.append(dict(name=name, title=title, note=note, id=slug,
                          refs=keys, **picture(files[name], 2400)))
    return refs, views


PAGE = r'''<!doctype html>
<html lang="en">
<meta charset="utf-8">
<meta name="viewport" content="width=device-width,initial-scale=1">
<title>The Anthropology Building · Chicago 1893</title>
<style>
:root{--paper:#f7f3e9;--ink:#103b39;--line:#c9c4b4;--red:#914421;--gold:#f3d494}
*{box-sizing:border-box}
body{margin:0;background:var(--paper);color:var(--ink);font:16px/1.53 system-ui,sans-serif}
main,header>div,footer>div{width:min(1320px,92vw);margin:auto}
.row,nav,.arrows{display:flex;align-items:center;justify-content:space-between;gap:12px}
header,footer,dialog{background:#123837;color:#fff9ed}
header>div{padding:16px 0}
header a,footer a{color:var(--gold)}
a{color:inherit;text-underline-offset:4px}
a:hover{text-decoration-thickness:2px}
button,select{font:inherit;color:inherit;background:none;cursor:pointer;border:1px solid var(--line);border-radius:3px;min-height:42px;padding:6px 14px}
button:hover,select:hover{border-color:currentColor}
button:focus-visible,a:focus-visible,select:focus-visible,summary:focus-visible,.scroll:focus-visible{outline:3px solid #cb701b;outline-offset:3px}
h1,h2,h3,p,figure{margin:0}
h1,h2,h3,summary,.serif{font-family:Georgia,'Times New Roman',serif;font-weight:400;line-height:1.1}
h1{font-size:clamp(32px,3.3vw,51px);letter-spacing:-.035em}
h2{font-size:clamp(29px,2.9vw,44px)}
h3,summary{font-size:26px}
.eyebrow{font:700 11px/1.5 system-ui,sans-serif;letter-spacing:.17em;text-transform:uppercase;color:var(--red)}
header .eyebrow,dialog .eyebrow{color:var(--gold)}
header nav{font-size:14px;gap:22px}
.mast{padding:23px 0 18px;border-bottom:1px solid var(--line)}
.mast p{color:var(--red);font:italic 19px Georgia,serif}
.toolbar{padding:18px 0 13px}
.toolbar .eyebrow{margin-bottom:4px;display:block}
.arrows{gap:5px;font-size:15px}
.arrows button{font-size:21px;line-height:1}
select{max-width:55vw;background:var(--paper)}
.pair{display:grid;grid-template-columns:1.15fr 1fr;gap:16px;align-items:start}
figure{min-width:0}
.plate{display:block;position:relative;width:100%;padding:0;border:0;border-radius:0;overflow:hidden;background:#e6dfce;height:min(32vw,463px)}
.plate img,.plate>svg{display:block;width:100%;height:100%;object-fit:contain}
.plate:hover{outline:2px solid var(--red);outline-offset:2px}
.plate:after{content:'⤢';position:absolute;right:9px;bottom:9px;background:#123837ed;color:white;font-size:23px;line-height:34px;width:34px}
figcaption{margin-top:9px;font-size:13px}
figcaption b{color:var(--red);font-weight:650}
.notes{margin:19px 0 38px;align-items:flex-start;display:grid;grid-template-columns:1.15fr 1fr;gap:16px}
.notes p{font:20px/1.5 Georgia,serif;max-width:65ch;padding-right:6%}
#alternatives{display:flex;gap:5px;flex-wrap:wrap;margin-top:8px}
#alternatives :is(button,a){font-size:13px;padding:8px 10px;min-height:38px}
[aria-pressed=true]{background:var(--ink);color:white;border-color:var(--ink)}
section,details{scroll-margin-top:20px;border-top:1px solid var(--line);padding:28px 0}
#tiles{display:grid;grid-template-columns:repeat(auto-fill,minmax(185px,1fr));gap:18px 15px;margin-top:19px}
#tiles a{font:18px/1.2 Georgia,serif;text-decoration:none}
#tiles img{display:block;width:100%;aspect-ratio:3/2;object-fit:cover;margin-bottom:7px}
#tiles small{font:600 12px system-ui;color:var(--red);margin-right:5px}
#tiles [aria-current] img,#tiles a:hover img{outline:2px solid var(--red);outline-offset:2px}
#context{display:grid;grid-template-columns:1fr 1fr;gap:30px}
#context h3{margin-bottom:10px}
summary{cursor:pointer}
.record{display:grid;grid-template-columns:115px 1fr auto;align-items:center;gap:16px;border-top:1px solid var(--line);padding:15px 0}
.record small{display:block;color:#475c57;margin-top:4px}
.record div:last-child{display:flex;gap:15px}
.record button{font-size:13px;padding:6px 8px}
footer{margin-top:26px;padding:24px 0;font-size:14px}
dialog{width:97vw;height:96dvh;max-width:none;max-height:none;border:0;padding:12px}
dialog[open]{display:flex;flex-direction:column;gap:10px}
dialog::backdrop{background:#071f1fea}
.scroll{flex:1;overflow:auto;display:flex;min-height:0;background:#092724}
.scroll img{display:block;flex:none;margin:auto}
#caption{font:20px Georgia,serif}
@media(max-width:800px){
 .pair,.notes,#context{grid-template-columns:1fr}
 .pair{gap:20px}.plate{height:61vw}.notes p{padding:0;font-size:18px}
 .mast p{display:none}.toolbar{flex-wrap:wrap}.arrows{gap:6px}
 .toolbar .arrows{width:100%}.toolbar select{flex:1;max-width:none;min-width:0}
 header nav{gap:12px;font-size:13px}.eyebrow{font-size:10px}
 #tiles{grid-template-columns:1fr 1fr}#tiles a{font-size:16px}
 .record{grid-template-columns:105px 1fr;gap:9px}.record div:last-child{grid-column:2}
 dialog .row{flex-wrap:wrap}dialog button{padding:5px 10px}#caption{font-size:16px}
}
</style>
<header id="top"><div class="row"><span class="eyebrow">Alexandrine Columbia</span>
<nav aria-label="Guide"><a href="#views">Views</a><a href="#context">Notes</a><a href="#sources" id="open">Sources</a></nav></div></header>
<main>
<div class="mast row"><h1>The Anthropology Building</h1><p>Chicago · World’s Columbian Exposition · 1893</p></div>
<div class="toolbar row" id="tour"><div aria-live="polite"><span id="counter" class="eyebrow"></span><h2 id="title"></h2></div>
<nav class="arrows" aria-label="Tour stops">
<button id="prev" title="Previous view" aria-label="Previous view">←</button>
<select id="choose" aria-label="Choose a camera"></select>
<button id="next" title="Next view" aria-label="Next view">→</button></nav></div>
<div class="pair">
<figure><button class="plate" id="modern" aria-label="Enlarge the reconstruction"><img id="frame" alt=""></button>
<figcaption><b>Blender reconstruction</b> · <span id="camera"></span></figcaption></figure>
<figure><button class="plate" id="period" aria-label="View the full source page"></button>
<figcaption><b id="code"></b> · <a id="original" target="_blank" rel="noopener"></a> ↗</figcaption></figure>
</div>
<div class="notes"><p id="note"></p><div><span class="eyebrow">Compare sources</span>
<div id="alternatives"></div></div></div>
<section id="views"><div class="row"><h2>All views</h2><a href="#tour">Return to comparison ↑</a></div>
<p>Use the arrow keys to move between views. Select either image to enlarge it.</p>
<div id="tiles"></div></section>
<section id="context">
<div><h3>Reading the reconstruction</h3>
<p>The late addition of this hall freed space for education in the Manufactures Building. The model follows the Official Directory and Flinn’s guide at 415 by 255 feet. Truman gives a width of 225 feet. The published plans establish the circulation and gallery arrangement more firmly than the colors or exact locations of individual objects.</p></div>
<div><h3>Whose account survives?</h3>
<p>These sources show how the fair’s organizers classified and presented people and their belongings in 1893. Some captions use derogatory language. The records also describe human remains taken from burials. The reconstruction leaves those remains out. A tour should include accounts from the communities represented here.</p></div></section>
<details id="sources"><summary>Source register · __COUNT__ records</summary>
<p style="margin:15px 0">Select a source number to enlarge its page offline. Archive and file links open the original records online. Check machine transcriptions against the printed pages.</p>
__RECORDS__
</details>
<noscript>This comparison needs JavaScript. The source register above works without it.</noscript>
</main><footer><div class="row"><span>Chicago 1893 · An illustrated guide</span><a href="#top">Back to top ↑</a></div></footer>
<dialog id="viewer" aria-labelledby="caption"><div class="row"><p id="caption"></p>
<div class="arrows"><button id="minus" aria-label="Zoom out">−</button><button id="fit">Fit</button>
<button id="plus" aria-label="Zoom in">+</button><button id="close">Close</button></div></div>
<div class="scroll" tabindex="0" aria-label="Enlarged image"><img id="large" alt=""></div></dialog>
<script>
const refs=__REFS__, shots=__VIEWS__
const $=id=>document.getElementById(id)
let index=0, current, scale=1
const viewer=$('viewer'), box=viewer.querySelector('.scroll')
function size(factor) {
 scale=Math.max(1,Math.min(8,factor))
 const cx=(box.scrollLeft+box.clientWidth/2)/box.scrollWidth
 const cy=(box.scrollTop+box.clientHeight/2)/box.scrollHeight
 const fit=Math.min(box.clientWidth/current.w,box.clientHeight/current.h)
 $('large').width=Math.floor(current.w*fit*scale)
 $('large').height=Math.floor(current.h*fit*scale)
 box.scrollTo(cx*box.scrollWidth-box.clientWidth/2,cy*box.scrollHeight-box.clientHeight/2)
 $('minus').disabled=scale===1
 $('plus').disabled=scale===8
}
function enlarge(item) {
 current=item
 $('caption').textContent=$('large').alt=item.title
 $('large').src=item.src
 viewer.showModal()
 size(1)
 box.scrollTo(0,0)
 box.focus()
}
$('minus').onclick=()=>size(scale/1.5)
$('plus').onclick=()=>size(scale*1.5)
$('fit').onclick=()=>size(1)
$('close').onclick=()=>viewer.close()
window.addEventListener('resize',()=>{if(viewer.open)size(scale)})
document.querySelectorAll('[data-ref]').forEach(b=>b.onclick=()=>enlarge(refs[b.dataset.ref]))
function compare(code) {
 const page=refs[code], source=$('original')
 $('code').textContent=code
 source.textContent=page.title
 source.href=page.record
 const [x,y,r,b]=page.detail
 const ns='http://www.w3.org/2000/svg'
 const svg=document.createElementNS(ns,'svg'), photo=document.createElementNS(ns,'image')
 const rect=[x*page.w/100,y*page.h/100,(r-x)*page.w/100,(b-y)*page.h/100]
 svg.setAttribute('viewBox',rect.join(' '))
 const crop=document.createElementNS(ns,'svg')
 for(const [i,key] of ['x','y','width','height'].entries())crop.setAttribute(key,rect[i])
 crop.setAttribute('viewBox',rect.join(' '))
 crop.setAttribute('overflow','hidden')
 photo.setAttribute('width',page.w)
 photo.setAttribute('height',page.h)
 photo.setAttribute('href',page.src)
 crop.append(photo)
 svg.append(crop)
 $('period').replaceChildren(svg)
 $('period').onclick=()=>enlarge(page)
 $('alternatives').querySelectorAll('button').forEach(b=>b.setAttribute('aria-pressed',b.textContent===code))
}
function show(i) {
 index=(i+shots.length)%shots.length
 const shot=shots[index]
 $('counter').textContent='Chicago 1893   /   View '+(index+1)+' of '+shots.length
 $('choose').selectedIndex=index
 $('title').textContent=$('frame').alt=shot.title
 $('camera').textContent=shot.name
 $('note').textContent=shot.note
 $('frame').src=shot.src
 $('modern').onclick=()=>enlarge(shot)
 $('alternatives').replaceChildren()
 for(const key of shot.refs){
  const item=refs[key], el=document.createElement(item.src?'button':'a')
  el.textContent=key
  el.title=item.title
  el.setAttribute('aria-label',key+' · '+item.title)
  if(item.src)el.onclick=()=>compare(key)
  else{el.href=item.record;el.target='_blank';el.rel='noopener'}
  $('alternatives').append(el)
 }
 compare(shot.refs[0])
 document.querySelectorAll('#tiles a').forEach((a,n)=>{
  if(n===index)a.setAttribute('aria-current','true')
  else a.removeAttribute('aria-current')
 })
}
shots.forEach((shot,i)=>{
 $('choose').add(new Option((i+1)+' · '+shot.name))
 const link=document.createElement('a'),img=new Image(),no=document.createElement('small')
 link.href='#'+shot.id
 img.src=shot.src
 img.alt=''
 img.loading='lazy'
 no.textContent=String(i+1).padStart(2,'0')
 link.append(img,no,shot.name)
 link.onclick=e=>{e.preventDefault();go(i);$('choose').focus({preventScroll:true});window.scrollTo(0,0)}
 $('tiles').append(link)
})
function go(i) {
 show(i)
 const hash='#'+shots[index].id
 try{history.replaceState(null,'',hash)}catch{location.hash=hash}
}
function route() {
 const key=location.hash.slice(1),i=shots.findIndex(s=>s.id===key)
 if(i>=0){show(i);window.scrollTo(0,0)}
 if(key==='sources')$('sources').open=true
}
$('prev').onclick=()=>go(index-1)
$('next').onclick=()=>go(index+1)
$('choose').onchange=e=>go(e.target.selectedIndex)
$('open').onclick=()=>$('sources').open=true
document.addEventListener('keydown',e=>{
 if(e.altKey||e.ctrlKey||e.metaKey||e.target.tagName==='SELECT')return
 if(viewer.open) {
  if(e.key==='+'||e.key==='=')size(scale*1.5)
  if(e.key==='-')size(scale/1.5)
  return
 }
 if(e.key==='ArrowLeft'||e.key==='ArrowRight'){
  e.preventDefault()
  go(index+(e.key==='ArrowLeft'?-1:1))
  if($('tour').getBoundingClientRect().bottom<0)window.scrollTo(0,0)
 }
})
window.addEventListener('hashchange',route)
show(0)
route()
</script></html>'''


def row(r):
    key, title, credit, link, url = (escape(r[k]) for k in ('id','title','credit','record','url'))
    label = f'<button data-ref="{key}">{key}</button>' if 'src' in r else f'<b>{key}</b>'
    return (f'<div class="record">{label}<div>{title}<small>{credit}</small></div>'
            f'<div><a target="_blank" rel="noopener" href="{link}">Archive ↗</a>'
            f'<a target="_blank" rel="noopener" href="{url}">File ↗</a></div></div>')


def main():
    ap = argparse.ArgumentParser(description=__doc__)
    for name in ('renders','sources','out'):
        ap.add_argument('--'+name, type=Path, required=True)
    opts = ap.parse_args()
    refs, views = collect(opts.renders, opts.sources)
    def encode(obj):
        return json.dumps(obj, ensure_ascii=False, separators=(',', ':')).replace('<', r'\u003c')
    page = (PAGE.replace('__COUNT__', str(len(refs)))
            .replace('__RECORDS__', '\n'.join(row(r) for r in refs.values()))
            .replace('__REFS__', encode(refs)).replace('__VIEWS__', encode(views)))
    opts.out.parent.mkdir(parents=True, exist_ok=True)
    opts.out.write_text(page, encoding='utf8')
    print(f'Embedded {len(views)} views and {len(refs)} records in {opts.out}')


if __name__ == '__main__':
    main()
