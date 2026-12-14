"""Fit the Forestry study to a COPY of the Study 18 Blender fair.

blender -b Anthropology-in-context.blend --disable-autoexec --python-exit-code 1 \
    -P blender/forestry/place.py -- --study Forestry.blend \
    --out Fair-South.blend

Hide the new study and unhide the original collection to restore the earlier lot.
Both collections use the same axes and metric frame as the original fair.
"""

import argparse
from math import cos, sin
from pathlib import Path
import sys

import bmesh
import bpy
from mathutils import Vector

FT = 0.3048
# Imported layers carry the new center. Only split the old map envelope
# at the unadjusted center, retaining a reversible copy in situ.
LOCATION = Vector((1126.86, -2002.16, 0)) * FT
PREVIOUS = Vector((1117, -2009, 0)) * FT
ANGLE = 0.6060275645612475
STUDY = 'Forestry | Study'
ORIGINAL = 'Forestry | Earlier lot'
ANCHOR = 'Forestry | Site anchor'
TEXTS = ('Forestry Research.md', 'Forestry sources.json')
ENTRY = 'Forestry · North entrance'


def append_study(path):
    """Append the building, interiors and viewpoints without the freestanding set."""
    with bpy.data.libraries.load(str(path), link=False) as (source, target):
        names = sorted(
            n for n in source.collections if n[:2].isdigit() and int(n[:2]) in (*range(10), 11, 12)
        )
        if not set(TEXTS).issubset(source.texts):
            raise ValueError('Missing Forestry research or source register')
        target.collections = names
        target.texts = list(TEXTS)
    for text in target.texts:
        text.use_module = False
        text.use_fake_user = True
    layers = target.collections
    objects = {obj.name: obj for layer in layers for obj in layer.all_objects}
    anchor = objects.get(ANCHOR)
    if not anchor or anchor.get('id') != 'coh.Forestry' or anchor.parent:
        raise ValueError('Missing site anchor')
    if (anchor.location - LOCATION).length > 0.001 or abs(anchor.rotation_euler.z - ANGLE) > 0.0001:
        raise ValueError('The study has moved from the fair coordinates')
    if ENTRY not in objects or objects[ENTRY].type != 'CAMERA':
        raise ValueError('Missing study entrance camera')
    if not any(obj.type == 'MESH' for obj in objects.values()):
        raise ValueError('Missing study architecture')
    for layer in layers:
        layer.name = 'Forestry · ' + layer.name
    return layers, objects[ENTRY]


def isolate_proxy(south, previous):
    # Study 18 merges meshes by district and finish. This 200 x 500 ft lot
    # contains whole components only. Never clip or remove a shared face.
    c, s = cos(ANGLE), sin(ANGLE)
    count = 0
    for obj in list(south.objects):
        if obj.type != 'MESH':
            continue
        data = obj.data
        inside = set()
        for v in data.vertices:
            x, y, _ = (obj.matrix_world @ v.co - PREVIOUS) / FT
            if abs(c * x + s * y) < 101.5 and abs(-s * x + c * y) < 251.5:
                inside.add(v.index)
        if not inside:
            continue
        if any((a in inside) != (b in inside) for a, b in (edge.vertices for edge in data.edges)):
            raise ValueError('Lot boundary crosses geometry in ' + obj.name)
        proxy = obj.copy()
        proxy.name = 'Early envelope · ' + obj.name
        proxy.data = data.copy()
        previous.objects.link(proxy)
        total = len(data.polygons)
        for mesh, remove_inside in ((proxy.data, False), (data, True)):
            bm = bmesh.new()
            try:
                bm.from_mesh(mesh)
                drop = [v for v in bm.verts if (v.index in inside) == remove_inside]
                bmesh.ops.delete(bm, geom=drop, context='VERTS')
                bm.to_mesh(mesh)
                mesh.update()
            finally:
                bm.free()
        if len(data.polygons) + len(proxy.data.polygons) != total:
            raise ValueError('Unexpected face loss in ' + obj.name)
        count += len(proxy.data.polygons)
    if count != 6443:
        raise ValueError(f'Unexpected Study 18 proxy with {count} faces')
    previous['envelope_triangles'] = count


def main():
    parser = argparse.ArgumentParser(description=__doc__)
    parser.add_argument('--study', type=Path, required=True)
    parser.add_argument('--out', type=Path, required=True)
    args = parser.parse_args(sys.argv[sys.argv.index('--') + 1 :])
    if not bpy.app.background or not bpy.data.filepath:
        parser.error('Open the Study 18 Blender fair in background mode')
    path = args.study.expanduser().resolve(strict=True)
    out = args.out.expanduser().absolute()
    if out.suffix != '.blend' or out.exists() or out.is_symlink():
        parser.error('--out must name a new .blend file')
    scene = bpy.context.scene
    if any(k in bpy.data.collections for k in (STUDY, ORIGINAL)) or ANCHOR in scene.objects:
        parser.error('This fair already includes the Forestry study')
    group = bpy.data.collections.get('Forestry')
    south = bpy.data.collections.get('South_Grounds')
    if not group or group.get('ID') != 'B-forestry' or not south or scene.unit_settings.scale_length != 1:
        parser.error('Expected the metric Study 18 Blender fair')
    layers, entry = append_study(path)
    previous = bpy.data.collections.new(ORIGINAL)
    scene.collection.children.link(previous)
    # Preserve the former detail study including its original camera and citations.
    parents = [c for c in bpy.data.collections if group.name in c.children]
    previous.children.link(group)
    for parent in parents:
        parent.children.unlink(group)
    isolate_proxy(south, previous)
    previous.hide_render = previous.hide_viewport = True
    study = bpy.data.collections.new(STUDY)
    scene.collection.children.link(study)
    for layer in layers:
        study.children.link(layer)
    scene.camera = entry
    scene.render.fps = 24
    scene.frame_end = max(scene.frame_end, 1441)
    scene.frame_set(1)
    for screen in bpy.data.screens:
        for area in screen.areas:
            if area.type == 'VIEW_3D':
                view = area.spaces.active
                view.overlay.show_overlays = False
                view.shading.color_type = 'MATERIAL'
                view.clip_end = 7000
                view.region_3d.view_perspective = 'CAMERA'

    scene['forestry_views'] = sum(o.type == 'CAMERA' for o in study.all_objects)
    bpy.context.view_layer.update()
    out.touch(exist_ok=False)
    bpy.context.preferences.filepaths.save_version = 0
    if 'FINISHED' not in bpy.ops.wm.save_as_mainfile(filepath=str(out), copy=True, compress=True):
        raise RuntimeError('Saving the composite failed')
    print('Placed', len(study.all_objects), 'Forestry objects with', scene['forestry_views'], 'cameras')


if __name__ == '__main__':
    main()
