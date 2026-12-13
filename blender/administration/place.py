"""Append the architectural study to a new copy of a Blender fair import.

blender -b --factory-startup --disable-autoexec Fair.blend --python-exit-code 1 \
    -P blender/administration/place.py -- --study Administration.blend \
    --out Fair-with-Administration.blend [--clear-path]

Use a trusted study and a whole-fair import from import_scene.py. Switch the
viewport and render flags of the two Administration collections to revert.
"""

import argparse
import sys
from pathlib import Path

import bpy
from mathutils import Vector

STUDY = 'Administration | Study'
ORIGINAL = 'Administration | GLB'
ANCHOR = 'Administration | Court anchor'


def append_study(path):
    # One append operation preserves parent links and shared mesh data.
    # Leave 09 (paving and furniture), 10 (lights) and 11 (cameras) behind.
    with bpy.data.libraries.load(str(path), link=False) as (source, target):
        numbers = [f'{i:02}' for i in range(9)]
        names = sorted(n for n in source.collections if n[:2] in numbers)
        if [n[:2] for n in names] != numbers:
            raise ValueError('Expected one study collection for each of 00 through 08')
        target.collections = names
        target.texts = [n for n in source.texts if n in ('Research.md', 'sources.json')]
    for text in target.texts:
        text.use_module = False
        text.use_fake_user = True
    layers = target.collections
    anchor = layers[0].objects.get(ANCHOR)
    if not anchor or anchor.get('id') != 'coh.Administration' or anchor.parent:
        raise ValueError('No Administration registration in the study')
    if (anchor.location - Vector((-1050 * 0.3048, 0, 0))).length > 0.001:
        raise ValueError('The study anchor has moved from the fair coordinates')
    for layer in layers:
        if layer.children or not layer.objects:
            raise ValueError('Unexpected collection structure in ' + layer.name)
        for obj in layer.objects:
            if obj != anchor and (obj.parent != anchor or obj.type not in {'MESH', 'FONT'}):
                raise ValueError('Unexpected study object ' + obj.name)
    return layers, anchor


def main():
    parser = argparse.ArgumentParser(description=__doc__)
    parser.add_argument('--study', required=True, type=Path)
    parser.add_argument('--out', required=True, type=Path)
    parser.add_argument(
        '--clear-path',
        action='store_true',
        help='Hide the coin exhibit and east monument to keep the S7 route clear.',
    )
    opts = parser.parse_args(sys.argv[sys.argv.index('--') + 1 :])
    if not bpy.app.background or not bpy.data.filepath:
        raise RuntimeError('Open the imported fair in a background Blender session')
    out = opts.out.expanduser().absolute()
    if out.suffix != '.blend':
        parser.error('--out must name a new .blend file')
    if out.exists() or out.is_symlink():
        raise FileExistsError(out)

    scene = bpy.context.scene
    fair = scene.objects.get('Court_of_Honor_1893')
    if not fair or scene.unit_settings.scale_length != 1:
        raise ValueError('Expected the imported fair in meters')
    if STUDY in scene.collection.children or ANCHOR in scene.objects:
        raise ValueError('An Administration study is already present')
    previous = []
    for name in ('Administration', 'Administration_Rotunda'):
        group = scene.objects.get(name)
        if not group or group.parent != fair or group.get('id') != 'coh.' + name:
            raise ValueError('Expected the GLB group ' + name + ' in this snapshot')
        previous.extend([group, *group.children_recursive])

    layers, anchor = append_study(opts.study.expanduser().resolve(strict=True))
    if anchor['source_revision'] != fair['revision']:
        raise ValueError('Use a study and fair of the same revision')
    study = bpy.data.collections.new(STUDY)
    scene.collection.children.link(study)
    for i, layer in enumerate(layers):
        study.children.link(layer)
        if opts.clear_path and i in (7, 8):
            layer.hide_render = layer.hide_viewport = True
    # Both models already use meter coordinates relative to the Court origin.
    anchor.parent = fair
    original = bpy.data.collections.new(ORIGINAL)
    scene.collection.children.link(original)
    for obj in previous:
        memberships = obj.users_collection
        original.objects.link(obj)
        for collection in memberships:
            collection.objects.unlink(obj)
    original.hide_render = original.hide_viewport = True
    bpy.context.view_layer.update()

    # Reserve the new name exclusively, including if another run finished
    # during the append. Never save over the imported fair or the study.
    out.touch(exist_ok=False)
    bpy.context.preferences.filepaths.save_version = 0
    result = bpy.ops.wm.save_as_mainfile(filepath=str(out), copy=True, compress=True)
    if 'FINISHED' not in result:
        raise RuntimeError('Failed to save ' + str(out))
    print('Appended', len(study.all_objects), 'study objects and hid', len(previous), 'GLB objects')


if __name__ == '__main__':
    main()
