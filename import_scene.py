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
# Construct full-frame references in Blender's east, north, up basis.
import json
from math import pi, hypot
from mathutils import Vector
from bpy_extras.object_utils import world_to_camera_view

world = json.loads(Path(__file__).with_name('world.js').read_text(encoding='utf8').split('=',1)[1])
assert bpy.data.objects['Court_of_Honor_1893']['revision'] == world['revision'], 'Use matching scene and world revisions'
scale = world['metersPerFoot']
size = scene.render.resolution_x, scene.render.resolution_y
for key in ('match','westMatch','eastMatch'):
    record = world[key]
    name = record['id']
    data = bpy.data.cameras.new(name)
    cam = bpy.data.objects.new(name, data)
    scene.collection.objects.link(cam)
    cam.location = Vector(record['eye']) * scale
    cam.rotation_euler = (pi/2 + record['pitch'], 0, -record['yaw'])
    data.clip_end = 4000
    data.sensor_fit = 'VERTICAL'
    width, height = record['size']
    data.lens = data.sensor_height * record['focalPx'] / height
    cam['plate'] = record['photo']
    cam['reference_size'] = [width,height]
    cam['status'] = 'Provisional'
    scene.render.resolution_x, scene.render.resolution_y = width, height
    bpy.context.view_layer.update()
    errors = []
    for label, e, n, up, u, v in record['checks']:
        pt = world_to_camera_view(scene, cam, Vector((e,n,up)) * scale)
        assert pt.z > 0
        errors.append(hypot(pt.x*width-u,(1-pt.y)*height-v))
    print(name, 'median check pixels', sorted(errors)[1])
    if key == 'eastMatch':
        cam['status'] = record['status']
        assert abs(sorted(errors)[1] - 29.193) < .01
    else:
        assert sorted(errors)[1] < .02*width
scene.render.resolution_x, scene.render.resolution_y = size
for name, feet in [('Administration',220), ('Republic',99), ('Peristyle',100), ('Manufactures',237.6)]:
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
