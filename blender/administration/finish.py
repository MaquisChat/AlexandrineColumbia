"""Cycles finishes. All materials have a plain color fallback for interchange."""

import bpy

COLORS = {
    'staff': ('f5efdc', 0, 0.74),
    'marble': ('fff9eb', 0.02, 0.40),
    'limestone': ('dacfb8', 0, 0.77),
    'shadowstone': ('9c8f7d', 0, 0.77),
    'gilding': ('ffd182', 0.71, 0.30),
    'brass': ('ae7635', 0.58, 0.46),
    'roofgold': ('d8a24b', 0.66, 0.38),
    'warmgold': ('c99846', 0.7, 0.35),
    'lead': ('7b8180', 0.12, 0.61),
    'sash': ('ddcbaa', 0.03, 0.55),
    'light': ('fff3d5', 0, 0.35),
    'silver': ('cfd6da', 0.71, 0.29),
    'ink': ('14212b', 0, 0.65),
    'rose': ('864431', 0.02, 0.42),
    'walnut': ('2e1918', 0.02, 0.48),
    'blue': ('1c324e', 0, 0.88),
    'red': ('a63536', 0, 0.77),
    'oak': ('603827', 0, 0.42),
    'steel': ('28333b', 0.49, 0.48),
    'bronze': ('715032', 0.69, 0.39),
    'glass': ('284052', 0.31, 0.23),
    'skyglass': ('668687', 0.27, 0.21),
    'clear': ('bad5d8', 0.04, 0.18),
    'slate': ('274248', 0, 0.46),
    'vault': ('628282', 0, 0.51),
    'celadon': ('8ba5a0', 0, 0.54),
    'square': ('dac8ad', 0, 0.84),
}


def rgb(code):
    return [((int(code[k : k + 2], 16) / 255 + 0.055) / 1.055) ** 2.4 for k in (0, 2, 4)] + [1]


def materials(fast, night):
    result = {}
    for name, (code, metal, rough) in COLORS.items():
        mat = bpy.data.materials.new('1893 · ' + name.title())
        result[name] = mat
        mat.diffuse_color = rgb(code)
        mat.use_nodes = True
        mat.metallic = metal
        mat.roughness = rough
        nodes = mat.node_tree.nodes
        link = mat.node_tree.links.new
        shader = nodes.get('Principled BSDF')
        shader.inputs['Base Color'].default_value = rgb(code)
        shader.inputs['Metallic'].default_value = metal
        shader.inputs['Roughness'].default_value = rough
        if name in ('light', 'skyglass', 'clear', 'glass'):
            strength = (
                {'light': 8, 'skyglass': 2.4, 'clear': 1.4, 'glass': 0.3}[name]
                if night
                else {'light': 1.72, 'skyglass': 0.42, 'clear': 0.26, 'glass': 0.068}[name]
            )
            shader.inputs['Emission Color'].default_value = rgb('ffca7b' if night else code)
            shader.inputs['Emission Strength'].default_value = strength
        if name == 'clear':
            shader.inputs['Alpha'].default_value = 0.45
            mat.diffuse_color[3] = 0.45
            mat.surface_render_method = 'DITHERED'
        if fast or name not in ('square', 'staff', 'marble', 'warmgold', 'roofgold', 'limestone', 'rose'):
            continue
        tex = nodes.new('ShaderNodeTexCoord')
        tex.location = (-1060, 80)
        bump = nodes.new('ShaderNodeBump')
        bump.location = (-235, -170)
        bump.inputs['Strength'].default_value = 0.18 if name == 'square' else 0.13
        bump.inputs['Distance'].default_value = 0.025 if name == 'square' else 0.006
        link(bump.outputs[0], shader.inputs['Normal'])
        if name == 'square':
            m = nodes.new('ShaderNodeTexBrick')
            m.inputs['Color1'].default_value = rgb('dbceb8')
            m.inputs['Color2'].default_value = rgb('baa990')
            m.inputs['Mortar'].default_value = rgb('887f73')
            m.inputs['Mortar Size'].default_value = 0.006
            m.inputs['Mortar Smooth'].default_value = 0.08
            m.inputs['Scale'].default_value = 0.73
            m.inputs['Brick Width'].default_value = 1.38
            m.inputs['Row Height'].default_value = 0.78
            link(m.outputs['Color'], shader.inputs['Base Color'])
        else:
            m = nodes.new('ShaderNodeTexNoise')
            m.inputs['Scale'].default_value = 29
            m.inputs['Detail'].default_value = 3
        m.location = (-750, -20)
        link(tex.outputs['Object'], m.inputs['Vector'])
        link(m.outputs['Color'] if name == 'square' else m.outputs['Fac'], bump.inputs['Height'])
    return result


def daylight(scene, night):
    # A graduated sky with a procedurally generated high cloud layer.
    world = bpy.data.worlds.new('Jackson Park · sky')
    scene.world = world
    world.use_nodes = True
    nodes = world.node_tree.nodes
    link = world.node_tree.links.new

    def node(t, x, y=0):
        z = nodes.new('ShaderNode' + t)
        z.location = (x, y)
        return z

    tc = node('TexCoord', -1200)
    uv = node('SeparateXYZ', -960)
    link(tc.outputs['Generated'], uv.inputs[0])
    ramp = node('ValToRGB', -700, 50)
    link(uv.outputs[2], ramp.inputs[0])
    c = ramp.color_ramp
    c.elements[0].color = rgb('47566a' if night else 'fff4e2')
    c.elements[1].color = rgb('111b39' if night else '406e9d')
    c.elements[1].position = 0.85
    c.elements.new(0.23).color = rgb('233052' if night else '94bdda')
    noise = node('TexNoise', -660, -250)
    link(tc.outputs['Generated'], noise.inputs[0])
    noise.inputs['Scale'].default_value = 5.6
    noise.inputs['Detail'].default_value = 6
    noise.inputs['Roughness'].default_value = 0.62
    cloud = node('ValToRGB', -400, -250)
    cloud.color_ramp.elements[0].position = 0.49
    cloud.color_ramp.elements[1].position = 0.72
    link(noise.outputs['Fac'], cloud.inputs[0])
    sky = node('MixRGB', -180, 50)
    link(cloud.outputs[0], sky.inputs[0])
    link(ramp.outputs[0], sky.inputs[1])
    sky.inputs[2].default_value = rgb('263659' if night else 'f4f2ea')
    bg = nodes.get('Background')
    link(sky.outputs[0], bg.inputs[0])
    bg.inputs[1].default_value = 0.42 if night else 0.81
