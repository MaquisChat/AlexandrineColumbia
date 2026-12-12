"""Run in Blender after import to verify the walking route against the actual mesh."""
import bpy
from math import ceil, hypot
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
routes = json.loads(bpy.data.objects['Court_of_Honor_1893']['routeNetwork'])
total = 0
for route in routes:
    for (x,y),(u,v) in zip(route['points'],route['points'][1:]):
        dx,dy = u-x,v-y
        length = hypot(dx,dy)
        count = ceil(length/2)
        for i in range(count):
            t = (i+.5)/count
            for side in (0,route['width']/2-5,5-route['width']/2):
                e = x+dx*t-side*dy/length
                n = y+dy*t+side*dx/length
                hit,point,normal,_,obj,_ = scene.ray_cast(graph,(e*scale,n*scale,2),(0,0,-1))
                assert hit and obj.name in ('Avenues_walk','Ground_paving','Ground_stone'), (
                    route['name'], e,n,side,obj)
                assert abs(point.z)<.015 and normal.z>.99, (route['name'],e,n,point,normal)
                total += 1
print('Verified walking grade and clearance at',total,'samples across',len(routes),'site paths')
