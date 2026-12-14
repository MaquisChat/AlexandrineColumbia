"""Read the exhibit lots emitted by exhibits.mjs. Geometry is already in metres."""

import json

import bpy
import numpy as np


def material(folder, key, data, night):
    mat = bpy.data.materials.new('Exposition · ' + key.title())
    mat.use_nodes = True
    mat.diffuse_color = [*data['color'], 1]
    nodes, link = mat.node_tree.nodes, mat.node_tree.links.new
    shader = nodes.get('Principled BSDF')
    shader.inputs['Base Color'].default_value = mat.diffuse_color
    mat.metallic = max(data['metal'], 0.63 if key in ('gold', 'gilt', 'bronze') else 0)
    mat.roughness = min(data['rough'], 0.36 if mat.metallic > 0.5 else 0.79)
    shader.inputs['Metallic'].default_value = mat.metallic
    shader.inputs['Roughness'].default_value = mat.roughness
    if 'texture' in data:
        image = bpy.data.images.load(str(folder / data['texture']))
        image.pack()
        image.filepath = '//textures/' + data['texture']
        texture = nodes.new('ShaderNodeTexImage')
        texture.location = (-730, 0)
        texture.image = image
        link(texture.outputs['Color'], shader.inputs['Base Color'])
    if key == 'players':
        color = nodes.new('ShaderNodeVertexColor')
        color.layer_name = 'Enamel'
        color.location = (-430, 50)
        link(color.outputs['Color'], shader.inputs['Base Color'])
    if key in ('bulb', 'lantern'):
        shader.inputs['Emission Color'].default_value = (1, 0.64, 0.28, 1)
        shader.inputs['Emission Strength'].default_value = 8 if night else 1.3
    if key == 'glaze':
        shader.inputs['Alpha'].default_value = 0.33
        mat.diffuse_color[3] = 0.33
        mat.surface_render_method = 'DITHERED'
    return mat


def lot_mesh(stream, spec, info, mats):
    def read(n, width, kind='<f4'):
        return np.fromfile(stream, kind, n * width).reshape(n, width)

    mesh = bpy.data.meshes.new(spec['name'])
    verts, triangles, indices, colors, uvs = [], [], [], [], []
    offset = 0
    colored = textured = False
    for i, p in enumerate(spec['parts']):
        key = p['key']
        n = p['points']
        mesh.materials.append(mats[key])
        xyz = read(n, 3)
        tri = read(p['indices'] // 3, 3, '<u4')
        assert np.isfinite(xyz).all() and tri.max() < n
        # Three's lathed shapes can have degenerate faces at their poles.
        a, b, c = (xyz[tri[:, j]] for j in range(3))
        tri = tri[np.linalg.norm(np.cross(b - a, c - a), axis=1) > 1e-9]
        verts.append(xyz)
        triangles.append(tri + offset)
        indices.append(np.full(len(tri), i, 'i4'))
        texture = 'texture' in info[key]
        textured |= texture
        uvs.append(read(n, 2) if texture else np.zeros((n, 2), 'f4'))
        rgba = np.ones((n, 4), 'f4')
        if p['vertexColor']:
            colored = True
            rgba[:, :3] = read(n, 3)
        colors.append(rgba)
        offset += n

    points = np.concatenate(verts)
    origin = (points.min(axis=0) + points.max(axis=0)) / 2
    origin[2] = points[:, 2].min()
    tri = np.concatenate(triangles).astype('i4').ravel()
    mesh.vertices.add(len(points))
    mesh.vertices.foreach_set('co', (points - origin).ravel())
    mesh.loops.add(len(tri))
    mesh.loops.foreach_set('vertex_index', tri)
    mesh.polygons.add(len(tri) // 3)
    mesh.polygons.foreach_set('loop_start', np.arange(0, len(tri), 3, dtype='i4'))
    mesh.polygons.foreach_set('material_index', np.concatenate(indices))
    mesh.update(calc_edges=True)
    if textured:
        uv = mesh.uv_layers.new(name='Print', do_init=False)
        uv.data.foreach_set('uv', np.concatenate(uvs)[tri].ravel())
    if colored:
        paint = mesh.color_attributes.new('Enamel', 'FLOAT_COLOR', 'POINT')
        paint.data.foreach_set('color', np.concatenate(colors).ravel())
    return mesh, origin


def build(s, folder, evidence):
    j = json.loads((folder / 'install.json').read_text())
    assert j['version'] == 1
    assert j['center'] == [65, 1138.5] and len(j['lots']) == 155
    mats = {k: material(folder, k, v, s.night) for k, v in j['materials'].items()}
    with (folder / 'install.bin').open('rb') as stream:
        for lot in j['lots']:
            name = lot['name']
            section = (
                'Section stands'
                if 'stand' in lot
                else 'Columbia Avenue'
                if name == 'Columbia_Avenue'
                else 'Exhibition courts'
            )
            mesh, origin = lot_mesh(stream, lot, j['materials'], mats)
            obj = s.add('09 • ' + section, name.replace('_', ' '), mesh)
            obj.location = origin
            obj['fair_group'] = name if 'stand' not in lot else 'Manufactures_Stands'
            if 'stand' in lot:
                x, y, _angle, _title, depth, width, _style, z = lot['stand']
                obj['front_feet'] = [x, y, z]
                obj['plan_feet'] = [width, depth]
                obj['interpretation'] = 'Representative placement within the section on the plan.'
            evidence(obj, ' '.join(lot['refs']))
        assert not stream.read(1), 'Mismatched exhibit binary and manifest'
    return j['stops']
