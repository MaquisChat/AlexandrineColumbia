"""Insert the Electricity Building in a copy of an imported Study 16 fair.

blender -b --factory-startup --disable-autoexec Fair.blend --python-exit-code 1 \
    -P blender/electricity/place.py -- --study Electricity.blend \
    --out Fair-with-Electricity.blend

Toggle the viewport and render flags on the two Electricity collections
to return to the imported model. An existing Administration study can stay.
"""

import argparse
import sys
from pathlib import Path

import bpy
from mathutils import Vector

STUDY = 'Electricity | Study'
ORIGINAL = 'Electricity | GLB'
ANCHOR = 'Electricity | Court anchor'
LOCATION = Vector((-832, 645, 0)) * 0.3048
GROUPS = ('Electricity', 'Electricity_Interior', 'Electric_Tower', 'Bell_Telephone', 'Electrical_Exhibits')
TEXTS = ('Electricity Research.md', 'Electricity sources.json')


def append_study(path):
    # One append preserves the links between the anchor and the shared meshes.
    # Leave the standalone staging, lights and camera rig in the source file.
    with bpy.data.libraries.load(str(path), link=False) as (source, target):
        numbers = [f'{i:02}' for i in range(10)]
        names = sorted(n for n in source.collections if n[:2] in numbers)
        if [n[:2] for n in names] != numbers:
            raise ValueError('Expected one study collection for each of 00 through 09')
        if not set(TEXTS).issubset(source.texts):
            raise ValueError('Missing Electricity research notes or source register')
        target.collections = names
        target.texts = list(TEXTS)
    for text in target.texts:
        text.use_module = False
        text.use_fake_user = True
    layers = target.collections
    anchor = layers[0].objects.get(ANCHOR)
    if not anchor or anchor.get('id') != 'coh.Electricity' or anchor.parent:
        raise ValueError('No Electricity registration in the study')
    if (anchor.location - LOCATION).length > 0.001:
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
    if not fair or fair.get('revision') != 16 or scene.unit_settings.scale_length != 1:
        raise ValueError('Expected a Study 16 fair in meters')
    if STUDY in scene.collection.children or ORIGINAL in scene.collection.children or ANCHOR in scene.objects:
        raise ValueError('An Electricity study is already present')
    previous = []
    for name in GROUPS:
        group = scene.objects.get(name)
        if not group or group.parent != fair or group.get('id') != 'coh.' + name:
            raise ValueError('Expected the GLB group ' + name + ' in this snapshot')
        previous.extend([group, *group.children_recursive])

    layers, anchor = append_study(opts.study.expanduser().resolve(strict=True))
    if anchor.get('source_revision') != fair['revision']:
        raise ValueError('Use a study and fair of the same revision')
    study = bpy.data.collections.new(STUDY)
    scene.collection.children.link(study)
    for layer in layers:
        study.children.link(layer)
    # The study and the GLB already use metric transforms relative to the Court.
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

    # Reserve the path exclusively in case another process saved during append.
    out.touch(exist_ok=False)
    bpy.context.preferences.filepaths.save_version = 0
    result = bpy.ops.wm.save_as_mainfile(filepath=str(out), copy=True, compress=True)
    if 'FINISHED' not in result:
        raise RuntimeError('Failed to save ' + str(out))
    print('Appended', len(study.all_objects), 'study objects and hid', len(previous), 'GLB objects')


if __name__ == '__main__':
    main()
