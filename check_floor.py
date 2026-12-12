"""Run in Blender after import to verify the walking route against the actual mesh."""
import bpy
from math import ceil, hypot, isfinite
from pathlib import Path
import json

world = json.loads(Path(__file__).with_name('world.js').read_text(encoding='utf8').split('=',1)[1])
scale = world['metersPerFoot']
nav = world['navigation']
scene = bpy.context.scene
# Dusk and night imports include a separate bulb mesh just above the dome.
# Exclude only this lighting layer when checking the structural shells.
bulbs = bpy.data.objects.get('Incandescent lamps')
if bulbs:
    hidden = bulbs.hide_get()
    bulbs.hide_set(True)
graph = bpy.context.evaluated_depsgraph_get()
hits = 0
for (x,y),(end_x,end_y) in zip(world['route'],world['route'][1:]):
    count = ceil(hypot(end_x-x,end_y-y))
    for sample in range(count):
        # Probe segment interiors to avoid coplanar edge ambiguity at the deck ends.
        i = sample + .5
        e = x+(end_x-x)*i/count
        n = y+(end_y-y)*i/count
        result, point, normal, _, obj, _ = scene.ray_cast(graph,(e*scale,n*scale,2),(0,0,-1))
        deck = any(l<=e<=r and b<=n<=t for l,b,r,t in nav['bridgeDecks'])
        grade = scale*nav['deckRise'] if deck else 0
        assert result, (e,n)
        if abs(e+1050)<64 and n==0:
            # Thin inlays rise at most .082 ft above the original paving.
            assert obj.name in {'Administration_Rotunda_'+k for k in ('wine','gilt','ivory','umber')}, (e,n,obj)
            assert 0 < point.z < .083*scale and normal.z>.99, (e,n,point,normal)
        else:
            assert obj.name in ('Ground_paving','Ground_stone'), (e,n,obj)
            assert abs(point.z-grade)<.001 and normal.z>.99, (e,n,point,normal)
        hits += 1
print('Verified floor and head clearance at',hits,'samples')

# Three parallel sightlines at eye height should reach the exterior unimpeded.
for offset in (-6,0,6):
    blocked, *rest = scene.ray_cast(graph,(-1077*scale,offset*scale,5.5*scale),(1,0,0),distance=194*scale)
    assert not blocked, rest
# Verify the inner shell lies below the exterior surface on this radius.
for i in range(27,58):
    origin=(-1050*scale,i*scale,115*scale)
    hit, point, _, _, obj, _=scene.ray_cast(graph,origin,(0,0,1))
    assert hit and obj.name.startswith('Administration_Rotunda'), (i,obj)
    hit, top, _, _, outer, _=scene.ray_cast(graph,(-1050*scale,i*scale,250*scale),(0,0,-1))
    assert hit and outer.name.startswith('Administration_') and point.z < top.z, (i,point,top)
if bulbs:
    bulbs.hide_set(hidden)
    graph = bpy.context.evaluated_depsgraph_get()
print('Verified east portal clearance and inner dome profile')

# The Electricity route and stairs use district-local feet, including grade.
parquet = 'Electricity_Interior_parquet'
stairs = nav['electricity']['stairs']
route = world['electricityRoute']
assert len(stairs) == 4 and len(route) > 1
assert route[0] == [-883, 0, 0] and max(p[2] for p in route) == 26


def check_electricity(e, n, grade, surface, tolerance_ft):
    # Probe from 2 m over the route grade. A rail, exhibit or soffit in
    # the walking column will be hit first, before the expected floor.
    origin = (e * scale, n * scale, grade * scale + 2)
    hit, point, normal, _, obj, _ = scene.ray_cast(graph, origin, (0, 0, -1))
    assert hit, ('Missing floor', e, n, grade)
    assert obj.name == surface, (e, n, grade, obj.name, point.z / scale)
    assert normal.z > .99 and abs(point.z / scale - grade) <= tolerance_ft, (
        e, n, grade, point.z / scale, normal)


route_samples = 0
for start, end in zip(route, route[1:]):
    x, y, z = start
    dx, dy, dz = (b - a for a, b in zip(start, end))
    count = ceil(hypot(dx, dy))
    assert count or not dz, ('Vertical discontinuity', start, end)
    for i in range(count):
        t = (i + .5) / count
        e, n, grade = x + t * dx, y + t * dy, z + t * dz
        if n < 295:
            check_electricity(e, n, 0, 'Ground_paving', .004)
        elif 0 < grade < 26 and any(
            abs(e - sx) <= half and min(bottom, top) <= n <= max(bottom, top)
            for sx, bottom, top, half in stairs
        ):
            # Navigation interpolates the flight continuously. The actual
            # surface can be one riser above that grade.
            check_electricity(e, n, grade, parquet, .63)
        else:
            check_electricity(e, n, 26 if grade == 26 else .03, parquet, .004)
        route_samples += 1

for sx, bottom, top, half in stairs:
    assert half > 0 and abs(abs(top - bottom) - 42) < .001
    for i in range(42):
        # All 42 treads in both ascent directions, independent of the route.
        n = bottom + (top - bottom) * (i + .5) / 42
        for offset in (-.5, 0, .5):
            check_electricity(sx + half * offset, n, (i + 1) * 26 / 42, parquet, .004)
print('Verified Electricity route at', route_samples, 'samples and 504 stair probes')

# Probe both walkable levels at the same horizontal points on each bridge.
for north in nav['electricity']['bridges']:
    east = nav['electricity']['center'][0]
    for offset in range(-65,66):
        check_electricity(east + offset, north, 26, parquet, .004)
        if abs(offset) <= 52:
            check_electricity(east + offset, north, .03, parquet, .004)
print('Verified gallery and nave clearance on both bridge crossings')


# Test the full-fair paths at the center and both playable edges. The new
# paths are .04 ft lower than the original paving at the overlapping joins.
root = bpy.data.objects['Court_of_Honor_1893']
routes = json.loads(root['routeNetwork'])
public_halls = json.loads(root['publicHalls'])
rooms = public_halls['rooms']
assert len(rooms) == len(set(public_halls['stops'])) == 13
assert len(public_halls['lights']) == len(rooms) * 5
for i, (e,n,h,_,_) in enumerate(public_halls['lights']):
    lamp = bpy.data.objects['Exhibition hall '+str(i+1)]
    assert lamp.type == 'LIGHT' and lamp.data.energy > 0
    assert all(abs(a - b*scale) < .001 for a,b in zip(lamp.location,(e,n,h)))

# Each walk-in room needs a distinct exhibit group and two connected aisles.
# Check both the foot of the Scout and the structure actually above it.
views = {o['stop']: o for o in bpy.data.objects if o.type == 'CAMERA' and 'stop' in o}
hall_routes = set()
surfaces = {'Avenues_walk','Avenues_hallDeck','Ground_paving','Ground_stone'}
for room in rooms:
    stop = room['stop']
    for key in ('node','interior'):
        group = bpy.data.objects[room[key]]
        assert group['entranceStop'] == stop and group['building'] == room['name']
        assert any(o.type == 'MESH' for o in group.children_recursive), group
    aisles = [r for r in routes if r.get('interior') == room['interior']]
    entrance = next(r for r in routes if r['name'] == room['name'] + ' · entrance')
    assert len(aisles) == 2 and entrance['points'][-1] in aisles[0]['points'], room['name']
    for r in aisles:
        assert [room['x'],room['y']] in r['points'], r
    hall_routes.update(r['name'] for r in [entrance,*aisles])
    cam = views[stop]
    assert cam['interior'] == room['interior'] and cam['building'] == room['name']
    e,n,h = cam.matrix_world.translation
    assert abs(h/scale - 5.5) < .01
    assert any(hypot(e-x*scale,n-y*scale) < .001 for r in aisles for x,y in r['points']), cam
    hit, point, normal, _, obj, _ = scene.ray_cast(graph,(e,n,2),(0,0,-1))
    assert hit and obj.name in surfaces and abs(point.z) < .015 and normal.z > .99, (cam,obj)
    hit, point, _, _, obj, _ = scene.ray_cast(graph,(e,n,h),(0,0,1))
    assert hit and point.z > 2 and obj.name.startswith(room['node']+'_'), (cam,obj,point)
print('Verified',len(rooms),'walk-in exhibition views, overhead coverage and',len(public_halls['lights']),'fills')

total = 0
for route in routes:
    for (x,y),(u,v) in zip(route['points'],route['points'][1:]):
        dx,dy = u-x,v-y
        length = hypot(dx,dy)
        count = ceil(length) if route['name'] in hall_routes else ceil(length/2)
        for i in range(count):
            t = (i+.5)/count
            for side in (0,route['width']/2-5,5-route['width']/2):
                e = x+dx*t-side*dy/length
                n = y+dy*t+side*dx/length
                hit,point,normal,_,obj,_ = scene.ray_cast(graph,(e*scale,n*scale,2),(0,0,-1))
                assert hit and obj.name in surfaces, (
                    route['name'], e,n,side,obj)
                assert abs(point.z)<.015 and normal.z>.99, (route['name'],e,n,point,normal)
                total += 1
print('Verified walking grade and clearance at',total,'samples across',len(routes),'site paths')

# Verify the new navigation against the actual GLB. A route is allowed to
# step onto a thin inlay or display plinth, never over the top of a bench.
hall = json.loads(bpy.data.objects['Court_of_Honor_1893']['manufactures'])
def check_manufactures(e, n, grade, tolerance):
    hit, point, normal, _, obj, _ = scene.ray_cast(
        graph, (e*scale, n*scale, grade*scale+2), (0,0,-1))
    assert hit and normal.z > .99 and abs(point.z/scale-grade) < tolerance, (
        e, n, grade, obj, point.z/scale, normal)
    return obj.name

samples = 0
for route in hall['routes'] + hall['roof']['routes']:
    for a,b in zip(route,route[1:]):
        count = ceil(hypot(b[0]-a[0],b[1]-a[1]))
        for i in range(count):
            e,n,h = [u+(v-u)*(i+.5)/count for u,v in zip(a,b)]
            surface = check_manufactures(e,n,h,.61 if 0 < h < hall['level'] else .35)
            if h == hall['roof']['level']:
                assert surface == 'Roof_Promenade_deckBoards', (surface,e,n)
                # No truss or hanging fabric in the bridge or through lanes.
                hit, point, _, _, obj, _ = scene.ray_cast(
                    graph, (e*scale,n*scale,h*scale+.04), (0,0,1), distance=6.5*scale)
                assert not hit, (e,n,obj,point)
            samples += 1
assert len(hall['stairs']) == 30
for x,y,e,n,half in hall['stairs']:
    for j in range(44):
        t = (j+.5)/44
        for offset in (-3,0,3):
            a = x+(e-x)*t+(offset if x==e else 0)
            b = y+(n-y)*t+(offset if y==n else 0)
            surface = check_manufactures(a,b,(j+1)*hall['level']/44,.01)
            assert surface == 'Manufactures_Galleries_planks', (surface,a,b,j)
print('Verified Manufactures at',samples,'route samples and 3960 stair probes')

# Test both ends and the midpoint of every projecting strip. Look through
# the central void from eye height to catch a surviving solid roof proxy.
assert len(hall['fingers']) == 86
cx,cy = hall['center']
for direction,e,n in hall['fingers']:
    for step in (2,44,85):
        a = e+(step if e>cx else -step) if direction=='side' else e
        b = n+(step if n>cy else -step) if direction=='end' else n
        assert check_manufactures(a,b,hall['level'],.01) == 'Manufactures_Galleries_planks'
for offset in (-245,245):
    hit,point,_,_,obj,_ = scene.ray_cast(graph,(cx*scale,(cy+offset)*scale,2),(0,0,1))
    assert hit and obj.name == 'Columbia_Avenue_union' and 185 < point.z/scale < 199, (offset,obj,point)
    # Test the steel and glazing separately above the newly hung swags.
    hit,point,_,_,obj,_ = scene.ray_cast(graph,(cx*scale,(cy+offset)*scale,point.z+.02),(0,0,1))
    assert hit and obj.name.startswith('Manufactures_') and point.z > 195*scale, (offset,obj,point.z/scale)
print('Verified 86 projecting gallery strips and high central roof')

# Verify the exported mounted take in the evaluated Blender scene, including
# the actual skin deformation, ground contact and optional camera motion.
first = scene['reference_frame']
programme = 'programmeCue' in scene.camera
lead = bpy.data.objects[scene.camera['leadName'] if programme else 'Review_01']
rig = bpy.data.objects[lead.name + '_mount']
assert rig.type == 'ARMATURE' and len(rig.data.bones) == 16
body = next(obj for obj in rig.children_recursive if obj.type=='MESH')
try:
    samples = []
    if programme:
        duration = int(scene.camera['takeFrames'])
        cue = int(scene.camera['programmeCue'])
        assert scene.frame_start == first
        assert scene.frame_end == first + duration and 1 <= duration <= 12*scene.render.fps
        assert scene.timeline_markers[f'Programme cue {cue}'].frame == first
        if scene.camera.get('tracking'):
            start,end = scene.camera.animation_data.action.frame_range
            assert abs(start-first) < .01 and abs(end-scene.frame_end) < .01, (start,end,first,duration)
        frames = sorted({first,first+duration//2,scene.frame_end})
    else:
        frames = (first,first+5,first+scene.render.fps,scene.frame_end)
    for frame in frames:
        scene.frame_set(frame)
        graph = bpy.context.evaluated_depsgraph_get()
        mesh = body.evaluated_get(graph)
        floor = min((mesh.matrix_world @ v.co).z for v in mesh.data.vertices)
        # A canter includes suspension. The local stage anchor stays at grade.
        if programme:
            assert abs(lead.matrix_world.translation.z) < .001 and -.025 < floor < .45, (frame,floor)
        else:
            assert abs(floor) < .025, (frame,floor)
        samples.append((lead.matrix_world.translation.copy(),scene.camera.matrix_world.translation.copy()))
    if programme:
        # The programme includes variable pursuit distances and a final halt.
        for horse,camera in samples:
            assert all(isfinite(x) for x in (*horse,*camera))
            if scene.camera.get('tracking'):
                assert camera.z > 0 and 0 < (horse-camera).length < 200, (cue,horse,camera)
        print('Verified programme cue',cue,'lead',lead.name,'from frame',first,'to',scene.frame_end)
    else:
        distance = (samples[2][0] - samples[0][0]).length
        assert 2.96 < distance < 3.27, distance
        if scene.camera.get('tracking'):
            for horse, camera in samples[1:]:
                assert abs((horse-camera).length - (samples[0][0]-samples[0][1]).length) < .01
        print('Verified mounted Grand Review, hooves at grade and Scout camera')
finally:
    scene.frame_set(first)
