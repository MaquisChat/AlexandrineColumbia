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
scene.camera.data.clip_end = 6500
scene.camera.data.sensor_fit = 'VERTICAL'
scene.camera.data.shift_y = scene.camera.get('shiftY',0)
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
root = bpy.data.objects['Court_of_Honor_1893']
# world.js is the calibrated base. Study 16 adds the Midway, photo stops
# and event dates at runtime, so it writes revision 16 over a revision 14 base.
# Accept that specific pair and the original unextended base only.
revision = root['revision']
if (world['schema'], world['revision'], revision) not in {(1, 14, 14), (1, 14, 16)}:
    raise ValueError(f"Unsupported world revision {world['revision']} and GLB revision {revision}")
if ('photoTour' in root) != (revision == 16):
    raise ValueError('Photo tour metadata does not match the GLB revision')
scale = world['metersPerFoot']
selection = json.loads(root.get('selection', '{}'))
history = json.loads(root['history'])
period = selection.get('period', history['default'])
phases = {phase['id']: phase for phase in history['phases']}
phase = phases[period]
scene['period'] = period
scene['date'] = phase['date']
fair_open = period == history['default'] or phase.get('special', False)
cast = fair_open and selection.get('people',True)
scene['people'] = cast
size = scene.render.resolution_x, scene.render.resolution_y
for key in ('match','westMatch','eastMatch','interiorMatch'):
    record = world[key]
    name = record['id']
    data = bpy.data.cameras.new(name)
    cam = bpy.data.objects.new(name, data)
    scene.collection.objects.link(cam)
    cam.location = Vector(record['eye']) * scale
    cam.rotation_euler = (pi/2 + record['pitch'], 0, -record['yaw'])
    data.clip_end = 6500
    data.sensor_fit = 'VERTICAL'
    width, height = record['size']
    data.shift_y = record.get('shiftY',0)
    data.lens = data.sensor_height * record['focalPx'] / height
    cam['plate'] = record['photo']
    cam['reference_size'] = [width,height]
    cam['status'] = record.get('status', 'Provisional')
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
for name, feet in [('Administration',220), ('Republic',99), ('Peristyle',100), ('Manufactures',237.6), ('Electricity',169), ('Ferris_Wheel',265), ('Illinois',235), ('Transportation',165)]:
    if period == 'opening-day' and name == 'Ferris_Wheel':
        assert name not in bpy.data.objects, 'The completed wheel should be absent on Opening Day'
        continue
    if not fair_open and name not in bpy.data.objects:
        continue
    landmark = bpy.data.objects[name]
    height = max((o.matrix_world @ v.co).z for o in landmark.children_recursive
                 if o.type == 'MESH' for v in o.data.vertices)
    print(name, height, 'm')
    assert abs(height - feet * .3048) < .001

# Additional scout compositions. They have no archival camera fit.
for stop, label, e, n, z, u, v, h, note in world['stops']:
    if stop not in ('S4', 'S7', 'S8', 'S9', 'S10'):
        continue
    data = bpy.data.cameras.new('Scout '+label)
    cam = bpy.data.objects.new(data.name, data)
    scene.collection.objects.link(cam)
    cam.location = Vector((e,n,z)) * scale
    cam.rotation_euler = (Vector((u,v,h))*scale - cam.location).to_track_quat('-Z','Y').to_euler()
    data.sensor_fit = 'VERTICAL'
    data.clip_end = 6500
    data.lens = data.sensor_height / (2*tan(radians(65)/2))
    cam['stop'] = stop
    cam['status'] = 'Interpretive scout view'
    cam['note'] = note

# Move the site views together in their own collection. Scout stays active.
scouts = bpy.data.collections.new('Fairground views')
scene.collection.children.link(scouts)
manufactures = json.loads(root['manufactures'])
public_halls = json.loads(root['publicHalls'])
hall_stops = {r['stop']: r for r in public_halls['rooms']}
photos = {p['stop']: p for p in json.loads(root.get('photoTour', '[]'))}
assert len(hall_stops) == 13 and set(hall_stops) == set(public_halls['stops'])
for record in json.loads(root['siteCameras']):
    data = bpy.data.cameras.new('Scout '+record['label'])
    cam = bpy.data.objects.new(data.name, data)
    scouts.objects.link(cam)
    cam.location = Vector(record['eye']) * scale
    cam.rotation_euler = (Vector(record['target'])*scale - cam.location).to_track_quat('-Z','Y').to_euler()
    data.sensor_fit = 'VERTICAL'
    data.clip_end = 6500
    data.lens = data.sensor_height / (2*tan(radians(record['vfov'])/2))
    cam['stop'] = record['id']
    if record['id'] in manufactures['stops']:
        cam['building'] = 'Manufactures and Liberal Arts'
    if record['id'] in hall_stops:
        room = hall_stops[record['id']]
        cam['building'] = room['name']
        cam['interior'] = room['interior']
    if record['id'] in photos:
        photo = photos[record['id']]
        assert record['records'][0] == photo['photo']
        cam['building'] = photo['hall']
        cam['plate'] = photo['photo']
        cam['original'] = photo['original']
        cam['sourceImage'] = photo['sourceImage']
    if 'day' in record:
        day = phases[record['day']]
        assert day['camera'] == record['id']
        cam['period'] = day['id']
        cam['date'] = day['date']
        cam['source'] = day['url']
    cam['note'] = record.get('note',record.get('description',''))
    cam['records'] = ', '.join(record.get('records',[]))
    cam['status'] = 'Interpretive scout view'
print('Mapped',len(scouts.objects),'new site compositions')

# Editable lighting reference for the selected browser preset.
from mathutils import Color
def rgb(value):
    return Color(tuple(v/255 for v in bytes.fromhex(value[1:]))).from_srgb_to_scene_linear()

preset = scene.camera['preset']
settings = world['lighting'][preset]
scene['preset'] = preset
scene['reference_frame'] = scene.camera['frame']
scene['effects_note'] = 'Browser spray and planar ripple shaders are not baked into this GLB.'
scene.render.fps = world['effects']['fps']
scene.frame_start = 0
review = json.loads(root['wildWest'])['review']
duration = review['takeSeconds'] * scene.render.fps
marker = 'Grand Review' if cast else period
if not cast:
    duration = 0
    scene.frame_start = int(scene['reference_frame'])
# C9 ends at the current cue boundary, sometimes just one frame away.
# Zero is a valid cue index. Other views retain the complete Review take.
if 'programmeCue' in scene.camera:
    cue = scene.camera['programmeCue']
    assert cue >= 0 and cue == int(cue)
    frames = scene.camera['takeFrames']
    assert 1 <= frames <= duration and frames == int(frames), frames
    assert scene.camera['leadName'] in bpy.data.objects
    duration = int(frames)
    marker = f'Programme cue {int(cue)}'
    scene.frame_start = int(scene['reference_frame'])
scene.frame_end = scene['reference_frame'] + duration
scene.timeline_markers.new(marker, frame=scene['reference_frame'])
scene.frame_set(scene['reference_frame'])

# Rebuild the browser's procedural clock from the GLB capture. Local
# Three +Z becomes Blender -Y. The turntables rotate about Blender +Z.
def animate_century_clock(scene):
    rate = scene.render.fps / scene.render.fps_base
    t = f'(frame/{rate})'
    motions = {
        'Hour': (1, f'2*pi*(36600+{t})/43200'),
        'Minute': (1, f'2*pi*(36600+{t})/3600'),
        'Second': (1, f'2*pi*floor({t})/60'),
        'Pendulum': (1, f'-0.173*sin(pi*{t})'),
        'Train_L_Lower': (2, f'2*pi*{t}/48'),
        'Train_L_Upper': (2, f'-2*pi*{t}/60'),
        'Train_R_Lower': (2, f'-2*pi*{t}/48'),
        'Train_R_Upper': (2, f'2*pi*{t}/60'),
    }
    assembly = bpy.data.objects['Century_Mechanism']
    for name, (axis, expression) in motions.items():
        pivot = bpy.data.objects['Century_' + name]
        assert pivot.parent == assembly
        pivot.rotation_mode = 'XYZ'
        pivot.rotation_euler = (0, 0, 0)
        pivot.driver_add('rotation_euler', axis).driver.expression = expression
    scene.frame_set(scene.frame_current)

if fair_open:
    animate_century_clock(scene)

rig = bpy.data.collections.new('Court lighting - '+preset)
scene.collection.children.link(rig)
scene.world = bpy.data.worlds.new('Court sky - '+preset)
scene.world.use_nodes = True
background = scene.world.node_tree.nodes.get('Background')
background.inputs['Color'].default_value = (*rgb(settings['horizon']), 1)
background.inputs['Strength'].default_value = settings['ambient']*.55

def light(label, kind, position, target, color, power):
    lamp = bpy.data.lights.new(label, kind)
    lamp.energy = power
    lamp.color = rgb(color)
    obj = bpy.data.objects.new(label,lamp)
    rig.objects.link(obj)
    obj.location = Vector(position)*scale
    obj.rotation_euler = (Vector(target)-Vector(position)).to_track_quat('-Z','Y').to_euler()
    return lamp

if fair_open:
    for elevation, strength in [(54,1200),(142,1000)]:
        fill=light('Rotunda bounce '+str(elevation),'POINT',(-1050,0,elevation),(-1050,5,0),'#ffe0ae',strength*(.38 if preset=='night' else 1))
        fill.shadow_soft_size=4
    for i, (e,n,h,color,weight) in enumerate(world['hallLighting']['points']):
        power = weight * (1.4 + 1.15*settings['electric'])
        fill = light('Electricity bounce '+str(i+1),'POINT',(e,n,h),(e,n,0),color,power)
        fill.shadow_soft_size = 3
    for i, (e,n,h,color,weight) in enumerate(manufactures['lights']):
        fill = light('Columbia Avenue '+str(i+1),'POINT',(e,n,h),(e,n,0),color,
                     weight * (1.4 + 1.15*settings['electric']))
        fill.shadow_soft_size = 4
    # The browser moves six lights among these positions. Bake the full set of
    # editable fills so a shot can cross hall boundaries without light changes.
    for i, (e,n,h,color,weight) in enumerate(public_halls['lights']):
        fill = light('Exhibition hall '+str(i+1),'POINT',(e,n,h),(e,n,0),color,
                     weight * (1.4 + 1.15*settings['electric']))
        fill.shadow_soft_size = 3
        fill.use_custom_distance = True
        fill.cutoff_distance = 38
key = light('Sky key', 'SUN', settings['sunENU'], (0,0,0), settings['sunColor'], settings['sunStrength'])
key.angle = radians(2)
power = settings['electric'] if fair_open else 0
if power:
    light('Administration facade','SPOT',(-863,0,75),(-1050,0,127),'#ffe0ae',28000*power).spot_size = 1.1
    light('Administration to fountain','SPOT',(-910,0,45),(-680,0,12),'#ffe0ae',42000*power).spot_size = .88
    light('Electricity to Republic','SPOT',(-790,275,110),(530,0,60),'#ffe0ae',2300000*power).spot_size = .076

    # Pack the reference bulb locations into one emissive mesh. Exclude from the walk surface.
    xyz, weights = root['lampPositions'], root['lampWeights']
    assert len(xyz) == 3*len(weights)
    vertices, faces = [], []
    for i, weight in enumerate(weights):
        east, up, south = xyz[i*3:i*3+3]
        r = .083*weight
        for x,y,z in [(1,0,0),(0,1,0),(-1,0,0),(0,-1,0),(0,0,1),(0,0,-1)]:
            vertices.append((east+r*x,-south+r*y,up+r*z))
        for j in range(4):
            a, b = 6*i+j, 6*i+(j+1)%4
            faces.extend([(a,b,6*i+4),(b,a,6*i+5)])
    mesh = bpy.data.meshes.new('Lamp rows')
    mesh.from_pydata(vertices,[],faces)
    mesh.update()
    lamps = bpy.data.objects.new('Incandescent lamps',mesh)
    rig.objects.link(lamps)
    # Eight faces per socket. Keep filament and arc fixtures separately
    # adjustable in the film scene while sharing a single lightweight mesh.
    for label, tint in [('Warm filament',(1,.55,.2,1)),('Opal arc',(.76,.87,1,1))]:
        material = bpy.data.materials.new(label)
        material.use_nodes = True
        nodes = material.node_tree.nodes
        emission = nodes.new('ShaderNodeEmission')
        emission.inputs['Color'].default_value=tint
        emission.inputs['Strength'].default_value=12*power
        material.node_tree.links.new(emission.outputs[0], nodes.get('Material Output').inputs['Surface'])
        mesh.materials.append(material)
    mesh.polygons.foreach_set('material_index', [int(w >= 1.85) for w in weights for _ in range(8)])
    # Recreate the four fixed sources without baking the WebGL haze shader.
    from math import cos, sin
    for i, (x,y,z,a) in enumerate(manufactures['roof']['lamps']):
        axis = Vector((cos(a)*cos(.24), sin(a)*cos(.24), sin(.24)))
        lamp = Vector((x,y,z+4.97)) + axis*2.16
        projector = light('Roof electric light '+str(i+1), 'SPOT',lamp,lamp+axis,
                          '#d7e7ff',90000*power)
        projector.spot_size = radians(5)
        projector.spot_blend = .48
        projector.shadow_soft_size = .31
print('Lighting',preset,'frame',scene.frame_current,'rig objects',len(rig.objects))

for screen in bpy.data.screens:
    for area in screen.areas:
        if area.type == 'VIEW_3D':
            area.spaces.active.clip_end = 5000
            area.spaces.active.region_3d.view_distance = 550
bpy.ops.wm.save_as_mainfile(filepath=str(target))
