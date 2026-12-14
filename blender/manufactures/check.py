"""Verify the saved standalone study with the kit from exhibits.mjs.

blender -b Manufactures.blend --disable-autoexec --python-exit-code 1 \\
    -P blender/manufactures/check.py -- path/to/kit
"""

import json
import sys
from collections import Counter
from itertools import pairwise
from math import ceil, dist, isfinite
from pathlib import Path

import bpy
from mathutils import Vector

FT = 0.3048
HERE = Path(__file__).resolve().parent
kit = Path(sys.argv[sys.argv.index('--') + 1])
plan = json.loads((kit / 'install.json').read_text())
cx, cy = plan['center']
scene = bpy.context.scene
root = scene.objects['Manufactures | Site anchor']
assert root.parent is None and root['id'] == 'coh.Manufactures'
assert scene.unit_settings.scale_length == 1 and (cx, cy) == (65, 1138.5)
assert (root.location - Vector((cx, cy, 0)) * FT).length < 0.001
assert root.rotation_euler.to_quaternion().angle < 0.0001
assert (root.scale - Vector((1, 1, 1))).length < 0.0001
assert tuple(root['plan_feet']) == (787, 1687) and tuple(root['central_hall_feet']) == (380, 1280)
assert root['gallery_feet'] == 26 and root['gallery_risers_per_flight'] == 44

# The independent register also catches an accidentally stale embedded copy.
archive = json.loads(bpy.data.texts['Manufactures sources.json'].as_string())
records = {r['id']: r for r in archive}
assert archive == json.loads((HERE / 'sources.json').read_text())
assert len(records) == len(archive) >= 74
assert json.loads(root['source_records']) == {k: r['record'] for k, r in records.items()}
assert all(
    r['url'].startswith('https://')
    and r['record'].startswith('https://')
    and len(bytes.fromhex(r['sha256'])) == 32
    for r in archive
)
assert bpy.data.texts['Manufactures Research.md'].as_string().strip()
images = [i for i in bpy.data.images if i.users and i.source == 'FILE']
expected = {m['texture'] for m in plan['materials'].values() if 'texture' in m}
assert expected <= {Path(i.filepath).name for i in images}, 'Missing exhibit textures'
assert all(i.packed_file and i.packed_file.size for i in images), [i.name for i in images if not i.packed_file]
assert all(f.packed_file for f in bpy.data.fonts if f.users and f.filepath not in ('', '<builtin>'))

scene.frame_set(1)
deps = bpy.context.evaluated_depsgraph_get()
objects = list(root.children)
cams = [o for o in objects if o.type == 'CAMERA']
meshes = [o for o in objects if o.type == 'MESH']
layers = list(scene.collection.children)
assert {c.name[:2] for c in layers if c.objects} == {f'{i:02d}' for i in range(13)}
assert len(objects) + 1 == len(scene.objects)
assert len(cams) >= 31 and scene.camera in cams
for o in objects:
    if o.type in {'MESH', 'FONT', 'CAMERA'}:
        ids = o['evidence'].split()
        assert all(k in records for k in ids), (o.name, ids)
        assert o['archive_url'] == records[ids[0]]['record'], o.name
    if o.type == 'MESH':
        assert o.data.polygons and all(isfinite(c) for point in o.bound_box for c in point), o.name
    if o.type == 'CAMERA':
        direction = o.matrix_world.to_quaternion() @ Vector((0, 0, -1))
        hit, _, _, _, other, _ = scene.ray_cast(deps, o.matrix_world.translation, direction, distance=0.6)
        assert not hit, (o.name, other)


def count(prefix, expected):
    group = [o for o in meshes if o.name.startswith(prefix)]
    assert len(group) == expected, (prefix, len(group), expected)
    return group


count('Principal barrel and attic', 4)
arches = count('382 ft arch · ', 27)
assert sorted(round(o.location.y / FT) for o in arches) == list(range(-624, 625, 48))
count('Chime · Meneely bell', 4)
count('Otis car', 4)
count('Corona · 78 lamps', 4)
count('Corona · 102 lamps', 1)
count('Gallery pier', 82)
lots = {o.name: o for o in meshes if o.get('fair_group')}
assert len(lots) == len(plan['lots']) == 155
for lot in plan['lots']:
    obj = lots[lot['name'].replace('_', ' ')]
    assert set(lot['refs']) <= set(obj['evidence'].split()), lot['name']
    if 'stand' in lot:
        x, y, _, _, depth, width, _, z = lot['stand']
        assert dist(obj['front_feet'], (x, y, z)) < 0.001
        assert dist(obj['plan_feet'], (width, depth)) < 0.001
assert sorted(o['gallery_index'] for o in count('Projecting gallery', 86)) == list(range(1, 87))
assert sorted(o['stair_index'] for o in count('Stair • 12 ft', 30)) == list(range(1, 31))
floor = count('Columbia Avenue • Parquet', 1)[0]
# First box is the original 787 × 1,687 foot deck. Aprons extend past its bounds.
corners = [floor.matrix_local @ v.co / FT for v in floor.data.vertices[:8]]
assert {tuple(round(c, 2) for c in p) for p in corners} == {
    (x, y, z) for x in (-393.5, 393.5) for y in (-843.5, 843.5) for z in (-0.65, 0)
}

samples = Counter()
errors = []


def walk(route, x, y, z=0, clearance=6.5):
    """At each local sample the first surface under eye level must be the floor."""
    start = root.matrix_world @ (Vector((x, y, z + clearance)) * FT)
    hit, p, normal, _, ob, _ = scene.ray_cast(deps, start, Vector((0, 0, -1)), distance=(clearance + 0.4) * FT)
    samples[route] += 1
    # Narrow gaps between individual roof boards expose the steel plate .29 ft
    # below them. French and Russian exhibit thresholds rise up to .18 ft.
    low = -0.30 if z == 220 and hit and ob.name.startswith('Transverse planking') else -0.08
    high = 0.19 if hit and ob.get('fair_group') in ('Exhibit_france', 'Exhibit_russia') else 0.08
    if not hit or not low <= p.z / FT - z <= high or normal.z < 0.98:
        errors.append(
            (route, round(x, 2), round(y, 2), round(z, 2), ob.name if ob else 'void', round(p.z / FT, 3))
        )


# Each flight and its landing. Use the game coordinates, independent of the
# generated stair meshes, to detect misplaced flights and blocked approaches.
assert len(plan['stairs']) == 30
for x, y, endx, endy, width in plan['stairs']:
    dx, dy = (endx - x) / 44, (endy - y) / 44
    assert dx**2 + dy**2 == 1
    walk('approaches', x - cx - dx, y - cy - dy)
    for i in range(44):
        walk('treads', x - cx + (i + 0.5) * dx, y - cy + (i + 0.5) * dy, (i + 1) * 26 / 44)
    walk('landings', endx - cx + dx, endy - cy + dy, 26)

# The two main aisles, both lanes on Columbia Avenue, S43 and the exhibit routes.
# Sample the interior only. Outside the four doors the larger fair supplies ground.
for route in plan['routes']:
    for a, b in pairwise(route):
        if a[2] != b[2]:
            continue  # Sloping route is checked tread by tread above.
        steps = max(1, ceil(dist(a, b) / 2))
        for i in range(steps):
            # Stay just inside each straight segment, off the vertical face
            # where the first riser meets the pavement.
            x, y, z = (u + (i + 0.5) * (v - u) / steps for u, v in zip(a, b))
            if abs(x - cx) < 393.5 and abs(y - cy) < 843.5:
                walk('aisles', x - cx, y - cy, z)

# Follow the roofWalk.js circuit and cross the internal elevator bridge.
for side in (-1, 1):
    for y in range(-535, 537, 2):
        walk('roof', side * 58, y + 0.35, 220)
    for x in range(-57, 59, 2):
        walk('roof', x + 0.21, side * 536, 220)
    for x in range(11, 59):
        walk('bridge', side * (x + 0.2), 400.35, 220)
    for y in range(380, 401):
        walk('bridge', side * 11.2, y + 0.35, 220)
for x in range(-11, 12):
    walk('bridge', x + 0.2, 380.35, 220)

# A continuous sweep at camera height, plus the evaluated transforms and floor
# along the shot. Check that no keyframe or interpolation drifts from the path.
dolly = scene.objects['Manufactures · Avenue dolly']
assert dolly in cams and dolly.animation_data.action and scene.frame_end >= 1441
origin = root.matrix_world @ (Vector((-11, -450, 5.8)) * FT)
hit, p, _, _, ob, _ = scene.ray_cast(deps, origin, Vector((0, 1, 0)), distance=366 * FT)
assert not hit, (ob, p)
for frame in range(1, 1442, 24):
    scene.frame_set(frame)
    x, y, z = dolly.location / FT
    assert dist((x, y, z), (-11, -450 + 366 * (frame - 1) / 1440, 5.8)) < 0.02, (frame, x, y, z)
    walk('dolly', x, y, 0, z)
scene.frame_set(1)
if errors:
    print('BLOCKED', Counter((e[0], e[4]) for e in errors))
    raise AssertionError((len(errors), errors[:8], errors[-8:]))
print(
    'PASS',
    dict(samples),
    len(layers),
    'collections,',
    len(scene.objects),
    'objects,',
    len(cams),
    'cameras,',
    len(meshes),
    'mesh placements,',
    len({m.data for m in meshes}),
    'meshes,',
    len(records),
    'source records,',
    len(images),
    'packed images',
)
