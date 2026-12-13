"""Separate color circuits for the Tower of Light. Timing and intensity are illustrative."""

import finish

EXTENDED = {
    'parquet': ('ad7244', 0, 0.45),
    'patina': ('445956', 0.24, 0.48),
    'daylight': ('a6c4cf', 0.01, 0.41),
    'opal': ('faf4de', 0.03, 0.29),
    'crystal': ('abc7db', 0.39, 0.19),
    'ruby': ('b42122', 0.23, 0.27),
    'pearl': ('fff4d4', 0.01, 0.24),
    'sapphire': ('1845be', 0.23, 0.27),
    'emerald': ('358576', 0.24, 0.22),
    'amber': ('eaa644', 0.37, 0.23),
    'scagliola': ('823c31', 0.05, 0.37),
    'muralLight': ('ffeccd', 0.09, 0.29),
}
CIRCUITS = {'ruby': 'd41418', 'pearl': 'ffebc9', 'sapphire': '164bff'}


def materials(scene, fast, night):
    finish.COLORS.update(EXTENDED)
    result = finish.materials(fast, night)
    for k, color in CIRCUITS.items():
        result['tower' + k] = result[k].copy()
        result['tower' + k].name = 'Tower of Light · ' + k.title()

    def glow(k, tint, value):
        p = result[k].node_tree.nodes.get('Principled BSDF')
        p.inputs['Emission Color'].default_value = finish.rgb(tint)
        p.inputs['Emission Strength'].default_value = value
        return p

    for i, (key, tint) in enumerate(CIRCUITS.items()):
        glow(key, tint, 2.3 if night else 0.24)
        p = glow('tower' + key, tint, 5 if night else 0.35)
        if night and not fast:
            # WI-323 describes changeable designs. No timing sheet is known.
            strength = p.inputs['Emission Strength']
            for j in range(7):
                strength.default_value = [
                    (6, 3.4, 7),
                    (11, 0.27, 0.63),
                    (0.42, 7, 0.7),
                    (0.34, 0.23, 14),
                    (6, 4, 6),
                    (0.42, 6, 0.51),
                ][j % 6][i]
                strength.keyframe_insert(data_path='default_value', frame=j * 32 + 1)
    if night and not fast:
        scene.frame_start = 1
        scene.frame_end = 192
        scene.frame_set(1)
    for k, tint, v in [
        ('opal', 'ffe0ab', (5.8, 1.63)),
        ('crystal', 'd5efff', (1.92, 0.52)),
        ('amber', 'ffae43', (4, 0.72)),
        ('emerald', '38c7a1', (2.4, 0.32)),
        ('daylight', '38496c' if night else 'f1f8ff', (0.23, 1.85)),
        ('muralLight', 'ffe1aa', (5.1, 1.8)),
    ]:
        glow(k, tint, v[0] if night else v[1])
    if not fast:
        for k in ['parquet', 'scagliola']:
            m = result[k]
            nodes = m.node_tree.nodes
            link = m.node_tree.links.new
            shader = nodes.get('Principled BSDF')
            tex = nodes.new('ShaderNodeTexCoord')
            tex.location = (-990, 220)
            wood = k == 'parquet'
            n = nodes.new('ShaderNodeTexBrick' if wood else 'ShaderNodeTexNoise')
            n.location = (-710, 220)
            link(tex.outputs['Object'], n.inputs['Vector'])
            if wood:
                for name, val in [
                    ('Scale', 1.8),
                    ('Brick Width', 3.12),
                    ('Row Height', 0.29),
                    ('Mortar Size', 0.004),
                ]:
                    n.inputs[name].default_value = val
                for name, code in [('Color1', 'c99664'), ('Color2', '935934'), ('Mortar', '583627')]:
                    n.inputs[name].default_value = finish.rgb(code)
                link(n.outputs[0], shader.inputs['Base Color'])
            else:
                n.inputs['Scale'].default_value = 1.75
                n.inputs['Detail'].default_value = 6
                ramp = nodes.new('ShaderNodeValToRGB')
                ramp.location = (-400, 180)
                ramp.color_ramp.elements[0].color = finish.rgb('552426')
                ramp.color_ramp.elements[1].color = finish.rgb('c1935a')
                link(n.outputs[0], ramp.inputs[0])
                link(ramp.outputs[0], shader.inputs['Base Color'])
            b = nodes.new('ShaderNodeBump')
            b.location = (-254, -200)
            b.inputs['Strength'].default_value = 0.2
            b.inputs['Distance'].default_value = 0.004
            link(n.outputs['Fac'], b.inputs['Height'])
            link(b.outputs[0], shader.inputs['Normal'])
    return result
