"""Export one full-resolution, unlit architectural study for the web packer.

Run on the standalone daylight masters, once per building, for example

    blender -b --factory-startup --disable-autoexec output/Administration.blend \
        --python-exit-code 1 -P blender/web/export.py -- --out full

The output is full/Administration-full.glb or full/Electricity-full.glb.
Only the in-memory Blender scene is modified. The source .blend stays editable.
"""

import argparse
import json
import sys
from pathlib import Path

import bpy


def prepare(scene):
    anchors = [o for o in scene.objects if o.get('id') in ('coh.Administration', 'coh.Electricity')]
    if len(anchors) != 1 or anchors[0].parent or scene.unit_settings.scale_length != 1:
        raise ValueError('Open a standalone Administration or Electricity master in metres')
    root = anchors[0]
    building = root['id'].split('.')[1]
    records = json.loads(root['source_records'])
    bpy.ops.object.select_all(action='DESELECT')
    parts = []
    letters = []
    for obj in root.children:
        # As in the reduced GLBs, omit studio ground and Electricity's staging
        # furniture. Administration's authored street furniture accompanies it.
        if obj.name == 'Court paving' or any(c.name.startswith('10 ') for c in obj.users_collection):
            continue
        if obj.type not in {'FONT', 'MESH'} or obj.get('archive_url') != records[obj['evidence'].split()[0]]:
            raise ValueError('Unexpected study object or provenance on ' + obj.name)
        parts.append(obj)
        if obj.type == 'FONT':
            letters.append(obj)
            obj.select_set(True)
    if not letters:
        raise ValueError('Use a full daylight .blend with editable lettering')
    # Converting only the font objects retains shared mesh data for all bays.
    bpy.context.view_layer.objects.active = letters[0]
    bpy.ops.object.convert(target='MESH')
    for obj in letters:
        obj.data.name = obj.name
    for obj in parts:
        obj.select_set(True)
    root.select_set(True)
    # The Principled sockets store the same flat PBR values as the reduced
    # export. Disconnect Cycles-only texture and bump graphs for interchange.
    for mat in {m for obj in parts for m in obj.data.materials}:
        tree = mat.node_tree
        shader = tree.nodes['Principled BSDF']
        for field in ('Normal', 'Base Color'):
            for link in list(shader.inputs[field].links):
                tree.links.remove(link)
    return building


def main():
    ap = argparse.ArgumentParser(description=__doc__)
    ap.add_argument('--out', required=True, type=Path)
    args = ap.parse_args(sys.argv[sys.argv.index('--') + 1 :])
    if not bpy.app.background or not bpy.data.filepath:
        ap.error('Run in a background Blender process with the full daylight study loaded')
    dest = args.out.resolve()
    dest.mkdir(parents=True, exist_ok=True)
    filename = dest / (prepare(bpy.context.scene) + '-full.glb')
    if filename.exists():
        raise FileExistsError(filename)
    result = bpy.ops.export_scene.gltf(
        filepath=str(filename),
        use_selection=True,
        export_format='GLB',
        export_yup=True,
        export_extras=True,
        export_cameras=False,
        export_lights=False,
        export_texcoords=False,
        export_animations=False,
    )
    if 'FINISHED' not in result:
        raise RuntimeError('Export failed for ' + str(filename))
    print('Exported', filename)


if __name__ == '__main__':
    main()
