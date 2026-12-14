"""Pack the original linked geometry, lettering and evidence from a daylight
Blender master. Run via each hall’s entry point. See pack.py for the
shared browser format. Revision 16 denotes the base fair coordinate system.
"""
import argparse
import json
import sys
from collections import defaultdict
from pathlib import Path

import bpy
import numpy as np

from pack import encode, require, verify

# glTF/Three.js +Y up, +Z south. The blend file is already in metres.
Y_UP = np.array([[1, 0, 0, 0], [0, 0, 1, 0], [0, -1, 0, 0], [0, 0, 0, 1]])
# Select the shader's glass and timber finishes without discarding PBR values.
STYLES = {'Deck': 'Parquet', 'Window': 'Glass', 'Skylight': 'Skyglass', 'Clerestory': 'Skyglass'}
CASE = '1893 · Caseglass'


def material(mat, building):
    shader = mat.node_tree.nodes['Principled BSDF'].inputs
    color = shader['Base Color'].default_value[:3]
    strength = shader['Emission Strength'].default_value
    glow = [float(c * strength) for c in shader['Emission Color'].default_value[:3]]
    name = mat.name.split(' · ')[-1]
    return dict(
        name=building + ' · ' + STYLES.get(name, name),
        pbrMetallicRoughness=dict(baseColorFactor=[*color, 1], metallicFactor=mat.metallic,
                                  roughnessFactor=mat.roughness),
        emissiveFactor=glow,
    )


def field(records, key, dtype, width=1):
    values = np.empty(len(records) * width, dtype=dtype)
    records.foreach_get(key, values)
    return values if width == 1 else values.reshape(-1, width)


def geometry(mesh, slots):
    """Split sharp edges and material seams while sharing the rest of the corners."""
    mesh.calc_loop_triangles()
    triangles = mesh.loop_triangles
    xyz = field(mesh.vertices, 'co', np.float32, 3)
    normal = field(mesh.corner_normals, 'vector', np.float32, 3)
    loops = field(triangles, 'loops', np.int32, 3)
    points = field(mesh.loops, 'vertex_index', np.int32)
    materials = np.array([slots.get(m.name, -1) for m in mesh.materials])
    faces = materials[field(triangles, 'material_index', np.int32)]
    # The fair uses a single opaque pass. Passing through the cases' near-clear
    # panes preserves the view of the displayed objects, including on phones.
    keep = faces >= 0
    loop = loops[keep].ravel()
    finish = np.repeat(faces[keep], 3)
    require(len(loop) > 0, 'Empty geometry in ' + mesh.name)
    vectors = normal[loop]
    keys = np.column_stack((points[loop], np.rint(vectors * 127), finish)).astype(np.int32)
    _, unique, indices = np.unique(keys, axis=0, return_index=True, return_inverse=True)
    return (xyz[points[loop[unique]]], vectors[unique], finish[unique].astype('u1'),
            indices.ravel().astype('<u4'))


def node(obj, sources):
    extras = dict(obj.items())
    refs = extras['evidence'].split()
    require(set(refs) <= sources.keys() and sources[refs[0]] == extras['archive_url'], obj.name)
    matrix = Y_UP @ np.array(obj.matrix_world)
    require(np.linalg.det(matrix) > 0, 'Unexpected reflection on ' + obj.name)
    return dict(name=obj.name, matrix=matrix.flatten(order='F').tolist(), extras=extras)


def batch(name, items, basis):
    """One draw per room for unlinked pieces. Preserve the original label,
    references and triangle range on each member of the combined mesh.
    """
    if len(items) == 1:
        return items[0]
    positions, normals, materials, indices = [], [], [], []
    members, refs = [], {}
    start = count = 0
    inverse = np.linalg.inv(basis)
    for _, (item,), xyz, normal, finish, index in items:
        transform = inverse @ np.array(item['matrix']).reshape(4, 4, order='F')
        linear = transform[:3, :3]
        positions.append(xyz @ linear.T + transform[:3, 3])
        n = normal @ np.linalg.inv(linear)
        normals.append(n / np.maximum(np.linalg.norm(n, axis=1, keepdims=True), 1e-8))
        materials.append(finish)
        indices.append(index + start)
        members.append(dict(name=item['name'], start=count, triangles=len(index)//3, **item['extras']))
        refs.update(dict.fromkeys(item['extras']['evidence'].split()))
        count += len(index)//3
        start += len(xyz)
    extras = dict(evidence=' '.join(refs), archive_url=members[0]['archive_url'], members=members)
    merged = dict(name=name, matrix=basis.flatten(order='F').tolist(), extras=extras)
    return name, [merged], *(np.concatenate(a) for a in (positions, normals, materials, indices))


def collect(full, building, center, plan, angle, shell, is_full, include=None):
    scene = bpy.context.scene
    anchor = scene.objects[building + ' | Site anchor']
    require(anchor['id'] == 'coh.' + building and scene.unit_settings.scale_length == 1,
            f'Expected {building} master in metres')
    require(list(anchor['plan_feet']) == plan, 'Unexpected building footprint')
    np.testing.assert_allclose(anchor.location, np.array(center) * .3048, atol=.0001)
    require(abs(anchor.rotation_euler.z - angle) < .0001, 'Unexpected angle')
    basis = Y_UP @ np.array(anchor.matrix_world)
    source = json.loads(anchor['source_records'])
    groups = defaultdict(list)
    for layer in scene.collection.children:
        if not 1 <= int(layer.name[:2]) <= 9:
            continue  # exclude the standalone plaza, lighting rig and cameras
        for obj in layer.objects:
            if include and not include(int(layer.name[:2]), obj):
                continue
            require(obj.parent == anchor and obj.type in ('FONT', 'MESH'), obj.name)
            if obj.type == 'FONT':
                obj.data.extrude = 0  # two-sided in the browser, including fine print
            groups[(layer.name, obj.data)].append(obj)
    require(is_full(anchor, groups) == full, 'Mismatched detail level')
    bpy.context.view_layer.update()
    graph = bpy.context.evaluated_depsgraph_get()
    palette = sorted({m.name for _, data in groups for m in data.materials} - {CASE})
    require(len(palette) <= 256, 'Palette too large')
    slots = {name: i for i, name in enumerate(palette)}
    finishes = [material(bpy.data.materials[name], building) for name in palette]
    # Interior pendants can emit more than one unit in daylight. Windows
    # have a distinct stronger emission only in the studio night masters.
    window = finishes[slots['1893 · Window']]
    require(max(window['emissiveFactor']) < .5, 'Use daylight masters')
    singles = defaultdict(list)
    parts = {'exterior': [], 'interior': []}
    seen = {}
    apex = 0
    for (layer, data), objects in groups.items():
        part = 'exterior' if int(layer[:2]) in shell else 'interior'
        evaluated = objects[0].evaluated_get(graph)
        mesh = evaluated.to_mesh()
        try:
            arrays = geometry(mesh, slots)
        finally:
            evaluated.to_mesh_clear()
        nodes = [node(obj, source) for obj in objects]
        if part == 'exterior':
            for item in nodes:
                a, b, c, d = item['matrix'][1::4]
                apex = max(apex, float((arrays[0] @ [a, b, c]).max() + d))
        entry = (data.name, nodes, *arrays)
        if len(objects) == 1:
            singles[(part, layer)].append(entry)
        else:
            # Neighboring departments use some identical linked prototypes.
            key = (part, *(a.tobytes() for a in arrays))
            if key in seen:
                seen[key].extend(nodes)
            else:
                seen[key] = nodes
                parts[part].append(entry)
    for (part, layer), items in singles.items():
        parts[part].append(batch(layer, items, basis))
    info = dict(id=anchor['id'], center_feet=list(anchor['placement_feet']),
                plan_feet=list(anchor['plan_feet']), source_records=anchor['source_records'],
                height_feet=apex / .3048, source_revision=16, axes=anchor['axes'],
                interpretation=anchor['interpretation'])
    return info, finishes, parts


def pack_hall(building, **settings):
    parser = argparse.ArgumentParser(description=__doc__)
    parser.add_argument('masters', type=Path)
    parser.add_argument('--out', type=Path, default=Path('browser-models'))
    parser.add_argument('--check', action='store_true')
    args = parser.parse_args(sys.argv[sys.argv.index('--') + 1:])
    if not bpy.app.background:
        parser.error('Run in a fresh background Blender process')
    if not args.check:
        args.out.mkdir(parents=True, exist_ok=True)
    for full in (False, True):
        path = args.masters / (building + ('.blend' if full else '-light.blend'))
        bpy.ops.wm.open_mainfile(filepath=str(path.resolve()), load_ui=False, use_scripts=False)
        anchor, materials, parts = collect(full, building, **settings)
        for part, meshes in parts.items():
            tier = '-full' if full else ''
            path = args.out / f'{building.lower()}{tier}-{part}.bin'
            header = dict(version=1, building=building.lower(), part=part, anchor=anchor, materials=materials)
            data = path.read_bytes() if args.check else encode(dict(header, meshes=[]), meshes)
            verify(data, header, meshes)
            if not args.check:
                path.write_bytes(data)
            triangles = sum(len(m[1]) * len(m[5]) // 3 for m in meshes)
            print(f'{path}: {len(data):,} bytes, {len(meshes)} draws, {triangles:,} triangles')
