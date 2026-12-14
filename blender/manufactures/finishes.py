"""Painted iron, staff, translucent roof lights and board floors."""

import finish
from finish import rgb


def finishes(fast, night):
    finish.COLORS.update(
        {
            'lake': ('224453', 0.18, 0.13),
            'opal': ('fff4dd', 0, 0.41),
            'iron': ('656f73', 0.33, 0.42),
            'paleiron': ('dbd9cb', 0.18, 0.46),
            'rust': ('8b482d', 0.24, 0.71),
            'deck': ('ab7e51', 0, 0.55),
            'plank': ('b48b64', 0, 0.6),
            'plank2': ('aa8060', 0, 0.6),
            'pine': ('c3a67e', 0, 0.54),
            'window': ('486b79', 0.21, 0.21),
            'skylight': ('8cabb9', 0.05, 0.19),
            'crimson': ('942e33', 0, 0.81),
            'velvet': ('651425', 0, 0.93),
            'banner': ('bd3937', 0, 0.77),
            'ivory': ('fff2cb', 0, 0.53),
            'enamel': ('f5eede', 0, 0.26),
            'copper': ('b0714e', 0.69, 0.36),
            'terracotta': ('b8724e', 0, 0.7),
            'grass': ('778758', 0, 0.83),
            'teal': ('477379', 0.09, 0.47),
            'flagblue': ('20335b', 0, 0.81),
            'black': ('191516', 0.11, 0.43),
            'stripe': ('fff6e5', 0, 0.81),
            'amber': ('e2a951', 0.15, 0.35),
            'lamp': ('fff1cf', 0, 0.21),
            'rope': ('96714d', 0, 0.89),
        }
    )
    mats = finish.materials(fast, night)
    for key, day, dusk in [
        ('opal', 0.18, 1.35),
        ('skylight', 0.29, 0.055),
        ('window', 0.21, 1.74),
        ('lamp', 1.5, 12),
    ]:
        mat = mats[key]
        shader = mat.node_tree.nodes.get('Principled BSDF')
        shader.inputs['Emission Color'].default_value = rgb('ffbe73') if night else mat.diffuse_color
        shader.inputs['Emission Strength'].default_value = dusk if night else day
        if key in ('skylight', 'window'):
            alpha = 0.55 if key == 'skylight' else 0.73
            shader.inputs['Alpha'].default_value = alpha
            mat.diffuse_color[3] = alpha
            mat.surface_render_method = 'DITHERED'
    if fast:
        return mats
    lake = mats['lake']
    nodes, link = lake.node_tree.nodes, lake.node_tree.links.new
    ripple = nodes.new('ShaderNodeTexNoise')
    ripple.location = (-940, 0)
    ripple.inputs['Scale'].default_value = 1.24
    ripple.inputs['Detail'].default_value = 3.3
    coord = nodes.new('ShaderNodeNewGeometry')
    coord.location = (-1250, 0)
    link(coord.outputs['Position'], ripple.inputs['Vector'])
    surface = nodes.new('ShaderNodeBump')
    surface.location = (-440, -140)
    surface.inputs['Distance'].default_value = 0.061
    surface.inputs['Strength'].default_value = 0.38
    link(ripple.outputs['Fac'], surface.inputs['Height'])
    link(surface.outputs[0], nodes.get('Principled BSDF').inputs['Normal'])
    for key, light, dark in [
        ('deck', 'bc9363', '996c47'),
        ('pine', 'dab886', 'b59a79'),
    ]:
        mat = mats[key]
        nodes, link = mat.node_tree.nodes, mat.node_tree.links.new
        shader = nodes.get('Principled BSDF')
        coord = nodes.new('ShaderNodeNewGeometry')
        coord.location = (-1250, 0)
        wood = nodes.new('ShaderNodeTexBrick')
        wood.location = (-950, 0)
        wood.offset = 0.32
        wood.offset_frequency = 3
        wood.inputs['Scale'].default_value = 1
        wood.inputs['Brick Width'].default_value = 3.6576
        wood.inputs['Row Height'].default_value = 0.1524
        wood.inputs['Mortar Size'].default_value = 0.0019
        wood.inputs['Mortar Smooth'].default_value = 0.22
        wood.inputs['Mortar'].default_value = rgb('5a4434')
        wood.inputs['Color1'].default_value = rgb(light)
        wood.inputs['Color2'].default_value = rgb(dark)
        link(coord.outputs['Position'], wood.inputs['Vector'])
        link(wood.outputs['Color'], shader.inputs['Base Color'])
        bump = nodes.new('ShaderNodeBump')
        bump.location = (-420, -180)
        bump.inputs['Distance'].default_value = 0.002
        bump.inputs['Strength'].default_value = 0.28
        link(wood.outputs['Fac'], bump.inputs['Height'])
        link(bump.outputs[0], shader.inputs['Normal'])
    return mats
