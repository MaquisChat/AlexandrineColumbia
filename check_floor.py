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
        assert result and obj.name in ('Ground_paving','Ground_stone'), (e,n,obj)
        assert abs(point.z-grade)<.001 and normal.z>.99, (e,n,point,normal)
        hits += 1
print('Verified floor and head clearance at',hits,'samples')
