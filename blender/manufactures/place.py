"""Append the Manufactures study to a copy of the fair.

blender -b --factory-startup --disable-autoexec --python-exit-code 1 \\
    -P blender/manufactures/place.py -- Fair-South.blend Manufactures.blend Fair-East.blend

For comparison, hide the new Study collection and unhide Earlier lot.
The earlier collections retain their original transforms and source links.
"""

import argparse
import sys
from pathlib import Path

import bpy
from mathutils import Vector

FT = 0.3048
LOCATION = Vector((65, 1138.5, 0)) * FT
STUDY = 'Manufactures | Study'
ARCHIVE = 'Manufactures | Earlier lot'
ANCHOR = 'Manufactures | Site anchor'
TEXTS = ('Manufactures Research.md', 'Manufactures sources.json')
ENTRY = 'Manufactures · South terrace'
EARLIER = (
    'Manufactures',
    'Manufactures.001',
    'Manufactures_Galleries',
    'Manufactures_Stands',
    'Columbia_Avenue',
    'Meneely_Chime',
    'Roof_Elevators',
    'Roof_Promenade',
    'Exhibit_austria',
    'Exhibit_belgium',
    'Exhibit_france',
    'Exhibit_germany',
    'Exhibit_horology',
    'Exhibit_jewelry',
    'Exhibit_norway',
    'Exhibit_russia',
)


def append_study(path):
    """Leave the standalone forecourt, water and duplicate daylight in layer 10."""
    with bpy.data.libraries.load(str(path), link=False) as (source, target):
        if not set(TEXTS).issubset(source.texts):
            raise ValueError('Missing Manufactures research or source register')
        target.texts = list(TEXTS)
        target.collections = sorted(
            n for n in source.collections if n[:2].isdigit() and int(n[:2]) in (*range(10), 11, 12)
        )
    for text in target.texts:
        text.use_module = False
        text.use_fake_user = True
    layers = target.collections
    objects = {obj.name: obj for layer in layers for obj in layer.all_objects}
    anchor = objects.get(ANCHOR)
    if not anchor or anchor.get('id') != 'coh.Manufactures' or anchor.parent:
        raise ValueError('Missing Manufactures site anchor')
    if (
        anchor.location - LOCATION
    ).length > 0.001 or anchor.rotation_euler.to_matrix().to_quaternion().angle > 0.0001:
        raise ValueError('The study has moved from its fair coordinates')
    if not any(obj.type == 'MESH' for obj in objects.values()):
        raise ValueError('Missing study architecture')
    if ENTRY not in objects or objects[ENTRY].type != 'CAMERA':
        raise ValueError('Missing south terrace camera')
    for layer in layers:
        layer.name = 'Manufactures · ' + layer.name
    return layers, objects[ENTRY]


def archive_lot(scene):
    """Move the map layers and Court of Honor envelope under one visibility switch."""
    previous = bpy.data.collections.new(ARCHIVE)
    for name in EARLIER:
        group = bpy.data.collections[name]
        parents = [c for c in scene.collection.children_recursive if name in c.children]
        if name in scene.collection.children:
            parents.append(scene.collection)
        if not parents:
            raise ValueError('Missing parent of ' + name)
        previous.children.link(group)
        for parent in parents:
            parent.children.unlink(group)
    previous.hide_render = previous.hide_viewport = True
    scene.collection.children.link(previous)
    return previous


def main():
    parser = argparse.ArgumentParser(description=__doc__)
    parser.add_argument('base', type=Path)
    parser.add_argument('study', type=Path)
    parser.add_argument('output', type=Path)
    args = parser.parse_args(sys.argv[sys.argv.index('--') + 1 :])
    if not bpy.app.background:
        parser.error('Use Blender background mode')
    base = args.base.expanduser().resolve(strict=True)
    study_file = args.study.expanduser().resolve(strict=True)
    out = args.output.expanduser().absolute()
    if out.suffix != '.blend' or out.exists() or out.is_symlink():
        parser.error('OUTPUT must name a new .blend file')
    if 'FINISHED' not in bpy.ops.wm.open_mainfile(filepath=str(base), use_scripts=False):
        raise RuntimeError('Could not open the base fair')
    scene = bpy.context.scene
    if any(k in bpy.data.collections for k in (STUDY, ARCHIVE)) or ANCHOR in scene.objects:
        parser.error('This fair already includes the Manufactures study')
    if any(k not in bpy.data.collections for k in EARLIER):
        parser.error('Expected all 16 original Manufactures collections')
    if (
        bpy.data.collections['Manufactures.001'].get('ID') != 'B-manufactures'
        or scene.unit_settings.scale_length != 1
    ):
        parser.error('Expected the metric fair with the original Court of Honor envelope')

    layers, entry = append_study(study_file)
    previous = archive_lot(scene)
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
    scene['manufactures_views'] = sum(o.type == 'CAMERA' for o in study.all_objects)
    bpy.context.view_layer.update()
    out.touch(exist_ok=False)
    bpy.context.preferences.filepaths.save_version = 0
    if 'FINISHED' not in bpy.ops.wm.save_as_mainfile(filepath=str(out), copy=True, compress=True):
        raise RuntimeError('Saving the composite failed')
    print(
        'Archived',
        len(previous.children),
        'collections and placed',
        len(study.all_objects),
        'Manufactures objects with',
        scene['manufactures_views'],
        'cameras',
    )


if __name__ == '__main__':
    main()
