"""Run with Blender 4.3 in background factory-startup mode. See README."""
import bpy
import sys
from pathlib import Path

source = Path(sys.argv[sys.argv.index("--") + 1]).resolve()
target = source.with_suffix(".blend")
if target.exists():
    raise FileExistsError(target)
bpy.ops.wm.read_factory_settings(use_empty=True)
bpy.ops.import_scene.gltf(filepath=str(source))
scene = bpy.context.scene
scene.unit_settings.system = 'METRIC'
scene.camera = bpy.data.objects['Scout']
scene.camera.data.clip_end = 4000
scene.camera.data.sensor_fit = 'VERTICAL'
from math import radians, tan
scene.camera.data.lens = scene.camera.data.sensor_height / (2*tan(radians(scene.camera['vfov'])/2))
scene.render.resolution_x = 1920
scene.render.resolution_y = round(1920 / scene.camera.get('aspect',16/9))
scene.render.fps = 24
for name, feet in [('Administration',220), ('Republic',99), ('Peristyle',86), ('Manufactures',237.6)]:
    root = bpy.data.objects[name]
    height = max((o.matrix_world @ v.co).z for o in root.children_recursive
                 if o.type == 'MESH' for v in o.data.vertices)
    print(name, height, 'm')
    assert abs(height - feet * .3048) < .001
for screen in bpy.data.screens:
    for area in screen.areas:
        if area.type == 'VIEW_3D':
            area.spaces.active.clip_end = 5000
            area.spaces.active.region_3d.view_distance = 550
bpy.ops.wm.save_as_mainfile(filepath=str(target))
