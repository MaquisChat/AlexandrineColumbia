"""Run in Blender after import to verify the walking route against the actual mesh."""
import bpy
from math import ceil, hypot
from pathlib import Path
import json

world = json.loads(Path(__file__).with_name('world.js').read_text(encoding='utf8').split('=',1)[1])
scale = world['metersPerFoot']
nav = world['navigation']
scene = bpy.context.scene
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
print('Verified east portal clearance and inner dome profile')
