"""Read back the archive, validate placement and walk clearances in Blender."""

from mathutils import Vector
from pathlib import Path
import bpy, json, math, sys, struct

scene = bpy.context.scene
root = scene.objects['Forestry | Site anchor']
FT = 0.3048
assert (root.location - Vector((1126.86, -2002.16, 0)) * FT).length < 0.001
assert abs(root.rotation_euler.z - 0.60602756456) < 1e-6
assert scene.unit_settings.scale_length == 1
assert tuple(root['plan_feet']) == (208, 528, 16)
archive = json.loads(bpy.data.texts['Forestry sources.json'].as_string())
records = {r['id']: r for r in archive}
assert len(records) == len(archive) and len(records) >= 41
assert all(
    r['url'].startswith('https://') and r['record'].startswith('https://') and len(r['sha256']) == 64
    for r in archive
)
assert 'Forestry Research.md' in bpy.data.texts
assert not any(
    f.filepath and f.filepath != '<builtin>' and not f.packed_file
    for f in bpy.data.fonts
    if f.users and f.name.startswith('Liberation')
)
objects = list(root.children)
cams = [o for o in objects if o.type == 'CAMERA']
meshes = [o for o in objects if o.type == 'MESH']
assert len(cams) >= 20
assert scene.camera in cams
for o in objects:
    if o.type in {'MESH', 'FONT', 'CAMERA'}:
        assert o['archive_url'] == records[o['evidence'].split()[0]]['record']
        assert all(r in records for r in o['evidence'].split())
    if o.type == 'MESH':
        assert len(o.data.polygons) and all(math.isfinite(v) for p in o.bound_box for v in p)
# Compare post centerlines with the 13 × 33 bay plan.
groups = [o for o in meshes if o.name.startswith('Specimen triple')]
posts = {(round(o.location.x / FT), round(o.location.y / FT)) for o in groups}
expected = {
    (x, y) for x in range(-104, 105, 16) for y in range(-264, 265, 16) if abs(x) == 104 or abs(y) == 264
}
assert len(posts) == len(groups) == 92 and posts == expected
assert all(abs(o.dimensions.z / FT - 25.47) < 0.01 for o in groups)
assert len([o for o in meshes if o.name.startswith('Interlaced diamond panels')]) == 92
assert len([o for o in meshes if o.name.startswith('Nave truss')]) == 26
assert len([o for o in objects if o.type == 'FONT']) > 8
assert any(o.name.startswith('Polished yellow pine') for o in meshes)
bpy.context.view_layer.update()
deps = bpy.context.evaluated_depsgraph_get()
count = 0
errors = []


def walk(x, y):
    global count
    eye = root.matrix_world @ (Vector((x, y, 6.75)) * FT)
    hit, p, normal, index, ob, matrix = scene.ray_cast(deps, eye, Vector((0, 0, -1)), distance=7 * FT)
    count += 1
    if not hit or abs(p.z / FT) > 0.05 or normal.z < 0.99:
        errors.append((x, y, ob.name if ob else 'void', round(p.z / FT, 3)))


# Aisle centerlines, vestibule, four doorways, and the covered walk.
for sign in (-1, 1):
    for i in range(11, 266):
        for x in (-1, 0, 1):
            walk(x, i * sign)
    for i in range(11, 106):
        for y in (-1, 0, 1):
            walk(i * sign, y)
    for y in (80, 144):
        for x in range(-84, 85):
            walk(x, sign * y)
    for i in range(-256, 257):
        walk(96 * sign, i)
    for i in range(-95, 96):
        walk(i, 256 * sign)
for i in range(160):
    a = 2 * math.pi * i / 160
    walk(11 * math.cos(a), 11 * math.sin(a))
for c in cams:
    hit, p, _, _, ob, _ = scene.ray_cast(
        deps, c.matrix_world.translation, c.matrix_world.to_quaternion() @ Vector((0, 0, -1)), distance=0.6
    )
    assert not hit, (c.name, ob)
walkcam = next(c for c in cams if c.name.endswith('North aisle walk'))
assert walkcam.animation_data.action and scene.frame_end >= 1441
for frame in range(1, 1442, 24):
    scene.frame_set(frame)
    x, y, z = walkcam.location / FT
    assert abs(z - 5.63) < 0.001 and abs(x) < 0.1 and abs(y - (257 - (frame - 1) / 6)) < 0.02
    walk(x, y)
scene.frame_set(1)
if errors:
    print('BLOCKED', len(errors), errors[:16], errors[-8:])
    raise AssertionError('Route blocked')
if 'Forestry | Earlier lot' in bpy.data.collections:
    old = bpy.data.collections['Forestry | Earlier lot']
    assert old.hide_render and old.hide_viewport and old['envelope_triangles'] == 6443
    assert scene.objects.get('B-cliff-dwellers')
if '--' in sys.argv:
    glb = Path(sys.argv[sys.argv.index('--') + 1]).read_bytes()
    magic, ver, total, size, kind = struct.unpack_from('<4sIII4s', glb)
    assert (magic, ver, total, kind) == (b'glTF', 2, len(glb), b'JSON')
    data = json.loads(glb[20 : 20 + size])
    assert len(data['nodes']) > 400 and 'cameras' not in data
    assert any(n.get('extras', {}).get('id') == 'coh.Forestry' for n in data['nodes'])
    assert not any('Lawn and forecourt' in n.get('name', '') for n in data['nodes'])
    print('GLB', len(data['nodes']), 'nodes', len(data['meshes']), 'meshes')
print(
    'PASS',
    count,
    'walk samples,',
    len(cams),
    'cameras,',
    len(records),
    'records,',
    len(meshes),
    'mesh placements',
)
