"""Local-space materials. Flat fallbacks are used in the game export."""

import finish


def finishes(fast, night):
    # COL-FOR is a colorized print. Values interpret relative hues and grain.
    finish.COLORS.update(
        pine=('c79861', 0, 0.51),
        deck=('be915e', 0, 0.58),
        window=('7a9ea6', 0.06, 0.21),
        clerestory=('d6e2e4', 0.02, 0.29),
        caseglass=('adcbd0', 0.16, 0.16),
        grass=('879460', 0, 0.9),
        umber=('574036', 0, 0.88),
        ivory=('f2d298', 0, 0.47),
        bark=('72513b', 0, 0.83),
        cedar=('995937', 0, 0.69),
        ash=('a97950', 0, 0.65),
        sapwood=('edc694', 0, 0.47),
        birch=('d2b794', 0, 0.73),
        thatch=('b07d55', 0, 0.89),
        cypress=('b76736', 0, 0.32),
    )
    mats = finish.materials(fast, night)
    for key, alpha in [('window', 0.34), ('clerestory', 0.36), ('caseglass', 0.097)]:
        m = mats[key]
        m.diffuse_color[3] = alpha
        m.surface_render_method = 'DITHERED'
        node = m.node_tree.nodes.get('Principled BSDF')
        node.inputs['Alpha'].default_value = alpha
        if key != 'caseglass':
            node.inputs['Emission Color'].default_value = finish.rgb('ffcd93' if night else 'daf2ff')
            node.inputs['Emission Strength'].default_value = (
                1.23 if night else (0.21 if key == 'window' else 0.91)
            )
    if fast:
        return mats
    for key in [
        'bark',
        'umber',
        'birch',
        'cedar',
        'pine',
        'ash',
        'cypress',
        'sapwood',
        'thatch',
        'deck',
        'grass',
    ]:
        tree = mats[key].node_tree
        link = tree.links.new

        def node(name, x, y):
            n = tree.nodes.new('ShaderNode' + name)
            n.location = (x, y)
            return n

        tex = node('TexCoord', -1330, -200)
        geom = node('VectorMath', -1110, -200)
        geom.operation = 'MULTIPLY'
        geom.inputs[1].default_value = (1, 1, 0.15) if key != 'thatch' else (0.52, 0.77, 1.73)
        link(tex.outputs['Object'], geom.inputs[0])
        noise = node('TexNoise', -885, -250)
        link(geom.outputs[0], noise.inputs['Vector'])
        noise.inputs['Scale'].default_value = 0.85 if key == 'grass' else 17 if key != 'thatch' else 4.6
        noise.inputs['Detail'].default_value = 5
        noise.inputs['Roughness'].default_value = 0.71
        ramp = node('ValToRGB', -631, -50)
        link(noise.outputs['Fac'], ramp.inputs[0])
        rough = key in ('thatch', 'bark', 'umber', 'birch')
        for elem, v, t in zip(
            ramp.color_ramp.elements, (0.29, 0.69), (0.34, 1.57) if rough else (0.58, 1.32)
        ):
            elem.color = [min(1, t * e) for e in mats[key].diffuse_color[:3]] + [1]
            elem.position = v
        bump = node('Bump', -270, -295)
        bump.inputs['Distance'].default_value = 0.032 if rough else 0.005
        bump.inputs['Strength'].default_value = 0.77 if rough else 0.22
        shader = tree.nodes.get('Principled BSDF')
        if key == 'deck':
            boards = node('TexBrick', -369, 500)
            link(tex.outputs['Object'], boards.inputs['Vector'])
            link(ramp.outputs[0], boards.inputs['Color1'])
            boards.inputs['Color2'].default_value = finish.rgb('96633d')
            boards.inputs['Mortar'].default_value = finish.rgb('694827')
            for name, v in [
                ('Scale', 1),
                ('Brick Width', 3.88),
                ('Row Height', 0.24),
                ('Mortar Size', 0.0028),
            ]:
                boards.inputs[name].default_value = v
            link(boards.outputs['Color'], shader.inputs['Base Color'])
            link(boards.outputs['Fac'], bump.inputs['Height'])
        else:
            link(ramp.outputs[0], shader.inputs['Base Color'])
            link(noise.outputs['Fac'], bump.inputs['Height'])
        link(bump.outputs[0], shader.inputs['Normal'])
    return mats
