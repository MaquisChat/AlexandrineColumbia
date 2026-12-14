"""Anonymous scale figures for the summer installation.

P2-007 and P2-010 show visitors in coats, brimmed hats and long skirts,
seated along Columbia Avenue and standing by the courts. BF-140 shows
people looking across the roof rail and the bench along its inner edge.
These are linked studies of period dress, with inferred colours and poses.
Disable the Visitors collection to photograph the architecture on its own.
"""

from math import cos, radians, sin, tau

import bpy
from finish import rgb
from mathutils import Vector

LAYER = '09 • Visitors'
STREET = 'P2-003 P2-005 P2-007'
HALL = 'P2-007 P2-010 ML-AVENUE'
ROOF = 'BF-140 SH-057'
NOTE = 'Anonymous scale figure. Costume, colour, pose and placement are illustrative.'
SWATCHES = {
    'ochre': 'b67a56',
    'umber': '75452f',
    'peach': 'd59b77',
    'sienna': '996345',
    'serge': '263344',
    'tweed': '71624f',
    'linen': 'cabc9e',
    'felt': '292326',
    'moss': '35544e',
    'plum': '573246',
    'chalk': 'eee6d6',
    'straw': 'c69550',
    'chestnut': '482c21',
    'espresso': '251c1b',
    'auburn': '723d2e',
}


def cloth(s):
    for key, code in SWATCHES.items():
        mat = bpy.data.materials.new('Visitors · ' + key.title())
        mat.use_nodes = True
        mat.diffuse_color = rgb(code)
        shader = mat.node_tree.nodes.get('Principled BSDF')
        shader.inputs['Base Color'].default_value = mat.diffuse_color
        shader.inputs['Roughness'].default_value = mat.roughness = 0.8
        s.mat[key] = mat


def shape(g, mat, profile, n=14, folds=0):
    """Horizontal tailor's sections (z, fore/aft offset, half breadth, half depth)."""
    n = max(7, n // 2) if g.fast else n
    pts = []
    for z, y, w, d in profile:
        for j in range(n):
            a = tau * j / n
            k = 1 + folds * cos(9 * a) if not g.fast else 1
            pts.append((k * w * cos(a), y + k * d * sin(a), z))
    faces = [
        (i + j, i + (j + 1) % n, i + n + (j + 1) % n, i + j + n)
        for i in range(0, len(pts) - n, n)
        for j in range(n)
    ]
    g.mesh(mat, pts, faces, True)
    g.mesh(mat, pts[:n] + pts[-n:], [tuple(reversed(range(n))), tuple(range(n, 2 * n))])


def sleeve(g, mat, p, q, sections):
    """Taper a sleeve or trouser leg along a joint-to-joint axis."""
    p, q = Vector(p), Vector(q)
    axis = (q - p).normalized()
    u = axis.cross(Vector((1, 0, 0))).normalized()
    v = axis.cross(u)
    n = 6 if g.fast else 11
    ring = [u * cos(tau * i / n) + v * sin(tau * i / n) for i in range(n)]
    pts = [p.lerp(q, t) + r * b for t, r in sections for b in ring]
    faces = [
        (i + j, i + (j + 1) % n, i + n + (j + 1) % n, i + j + n)
        for i in range(0, len(pts) - n, n)
        for j in range(n)
    ]
    g.mesh(mat, pts, faces, True)
    g.mesh(mat, pts[:n] + pts[-n:], [tuple(reversed(range(n))), tuple(range(n, 2 * n))])


def face(g, skin, hair, hat, trim, beard):
    g.cyl(skin, 0, 0, 4.41, 0.174, 0.5, 12)
    shape(
        g,
        skin,
        [
            (4.77, -0.12, 0.11, 0.132),
            (4.84, -0.088, 0.21, 0.209),
            (5.04, -0.04, 0.257, 0.293),
            (5.26, -0.016, 0.256, 0.299),
            (5.39, 0.01, 0.196, 0.237),
            (5.45, 0, 0.113, 0.116),
        ],
        16,
    )
    g.oval(hair, 0, 0.127, 5.17, 0.262, 0.246, 0.307, 12)
    g.oval(hair, 0, 0.02, 5.34, 0.294, 0.327, 0.175, 12)
    if not g.fast:
        g.oval(skin, 0, -0.337, 5.018, 0.048, 0.057, 0.078, 8)
        for t in (-1, 1):
            g.oval(skin, 0.255 * t, 0.032, 5.028, 0.052, 0.061, 0.098, 8)
            g.rod(hair, (0.048 * t, -0.337, 5.16), (0.158 * t, -0.295, 5.15), 0.014, 5)
            g.oval('espresso', 0.106 * t, -0.315, 5.086, 0.024, 0.012, 0.016, 6)
        g.rod('auburn', (-0.055, -0.313, 4.904), (0.055, -0.313, 4.904), 0.012, 5)
    if beard:
        for t in (-1, 1):
            g.rod(hair, (0, -0.34, 4.966), (0.122 * t, -0.299, 4.93), 0.041, 6)
        if beard == 2:
            shape(
                g,
                hair,
                [(4.69, -0.23, 0.109, 0.109), (4.78, -0.183, 0.178, 0.18), (4.93, -0.133, 0.235, 0.187)],
                12,
            )
    if hat in ('bonnet', 'garden'):
        g.oval(hair, 0, 0.313, 5.158, 0.201, 0.224, 0.186, 10)
        if hat == 'garden':
            shape(
                g,
                'straw',
                [
                    (5.272, 0, 0.54, 0.58),
                    (5.32, 0, 0.567, 0.615),
                    (5.343, 0, 0.362, 0.394),
                    (5.49, 0.04, 0.305, 0.322),
                ],
                24,
            )
        shape(
            g,
            trim,
            [
                (5.28, 0.058, 0.36, 0.402),
                (5.326, 0.059, 0.432, 0.468),
                (5.412, 0.06, 0.31, 0.356),
                (5.534, 0.066, 0.255, 0.298),
            ],
        )
        for i in range(3):
            g.oval('linen' if i != 1 else 'plum', 0.115 * i - 0.18, -0.178, 5.493, 0.127, 0.119, 0.098, 8)
        if hat == 'bonnet':
            sleeve(g, trim, (0.08, 0.02, 5.42), (0.305, 0.12, 5.78), [(0, 0.043), (0.61, 0.081), (1, 0.012)])
        return
    straw = hat == 'boater'
    color = 'straw' if straw else 'felt'
    brim = 0.55 if straw else 0.412
    shape(
        g,
        color,
        [
            (5.261, 0, brim, brim + 0.046),
            (5.302, 0, brim + 0.009, brim + 0.056),
            (5.31, 0, 0.3, 0.338),
            (5.508, 0, 0.287, 0.318),
            (5.556, 0, 0.276 if straw else 0.17, 0.306 if straw else 0.218),
        ],
        20,
    )
    shape(g, trim if straw else 'black', [(5.31, 0, 0.307, 0.346), (5.39, 0, 0.305, 0.341)])


def shoes(g, side, y):
    q = g.at(0.287 * side, y, angle=0.14 * side)
    shape(
        q,
        'espresso',
        [
            (0.002, -0.137, 0.143, 0.393),
            (0.09, -0.137, 0.154, 0.408),
            (0.173, -0.109, 0.149, 0.36),
            (0.233, 0.016, 0.127, 0.186),
            (0.34, 0.021, 0.145, 0.172),
        ],
        12,
    )


def trousers(g, mat, stride, seated):
    for side in (-1, 1):
        y = -1.58 + side * 0.21 if seated else stride * side
        hip = (0.236 * side, 0, 1.866 if seated else 2.889)
        knee = (0.278 * side, -1.228 if seated else y * 0.51 - 0.054, 1.69 if seated else 1.504)
        ankle = (0.287 * side, y, 0.22)
        shoes(g, side, y)
        sleeve(g, mat, ankle, knee, [(-0.04, 0.178), (0.13, 0.163), (0.63, 0.205), (1.05, 0.19)])
        sleeve(g, mat, knee, hip, [(-0.093, 0.193), (0.4, 0.228), (1, 0.25)])
        if not g.fast:
            g.oval(mat, *knee, 0.195, 0.192, 0.206, 10)


def coat(g, mat, trim, seated):
    hem = 2.68 if seated else 2.38
    shape(
        g,
        mat,
        [
            (hem, 0.039, 0.54, 0.377),
            (3.05, 0.027, 0.534, 0.368),
            (3.59, 0, 0.477, 0.343),
            (4.063, -0.009, 0.571, 0.37),
            (4.421, 0.013, 0.672, 0.315),
            (4.528, 0, 0.487, 0.28),
            (4.59, 0, 0.272, 0.211),
        ],
    )
    g.cyl('chalk', 0, 0, 4.517, 0.22, 0.178, 12)
    g.mesh('chalk', [(-0.202, -0.246, 4.606), (0.202, -0.246, 4.606), (0, -0.41, 3.978)], [(0, 2, 1)])
    g.rod(trim, (0, -0.327, 4.475), (0, -0.399, 4.061), 0.052, 6)
    g.oval(trim, 0, -0.314, 4.485, 0.083, 0.081, 0.074, 8)
    for t in (-1, 1):
        p = g.at(mirror=t < 0)
        p.mesh(
            mat,
            [
                (0.168, -0.25, 4.559),
                (0.422, -0.294, 4.363),
                (0.319, -0.322, 4.3),
                (0.439, -0.317, 4.271),
                (0.024, -0.413, 3.77),
            ],
            [(0, 4, 2), (0, 2, 1), (2, 4, 3)],
        )
    if not g.fast:
        for z in (3.16, 3.384, 3.606, 3.828):
            g.oval('espresso', 0.032, -0.354, z, 0.027, 0.036, 0.027, 6)
        g.rod(mat, (0.185, -0.344, 3.063), (0.457, -0.205, 3.047), 0.033, 6)


def dress(g, skirt, blouse, trim):
    shape(
        g,
        skirt,
        [
            (0.132, 0.193, 0.961, 1.069),
            (0.27, 0.187, 0.968, 1.047),
            (0.855, 0.158, 0.856, 0.979),
            (1.814, 0.114, 0.699, 0.718),
            (2.644, 0.021, 0.553, 0.496),
            (3.073, 0.008, 0.48, 0.362),
            (3.412, 0, 0.348, 0.278),
        ],
        36,
        0.054,
    )
    shape(g, trim, [(0.233, 0.183, 0.978, 1.072), (0.328, 0.183, 0.97, 1.064)], 36, 0.054)
    shape(
        g,
        blouse,
        [
            (3.314, 0, 0.343, 0.256),
            (3.609, -0.023, 0.403, 0.294),
            (4.066, -0.081, 0.493, 0.366),
            (4.393, -0.031, 0.561, 0.295),
            (4.541, -0.003, 0.378, 0.245),
            (4.593, 0, 0.214, 0.193),
        ],
    )
    shape(g, trim, [(3.291, 0, 0.383, 0.311), (3.442, 0, 0.369, 0.302)])
    g.cyl(trim, 0, 0, 4.538, 0.218, 0.144, 12)
    g.oval('brass', 0, -0.297, 3.36, 0.091, 0.039, 0.078, 8)
    if not g.fast:
        for z, y in (
            (3.574, -0.321),
            (3.723, -0.361),
            (3.872, -0.408),
            (4.021, -0.45),
            (4.17, -0.413),
            (4.319, -0.357),
            (4.468, -0.282),
        ):
            g.oval(trim, 0, y, z, 0.027, 0.029, 0.027, 6)
        for i in range(8):
            a = tau * i / 8
            g.oval('chalk', 0.22 * cos(a), 0.22 * sin(a), 4.553, 0.098, 0.091, 0.05, 8)
    for side in (-1, 1):
        shoes(g, side, 0.14 * side)


def arms(g, mat, skin, pose, dressed, stride):
    for side in (-1, 1):
        shoulder = (side * (0.515 if dressed else 0.592), 0, 4.34)
        elbow = (side * 0.707, 0.054, 3.48)
        hand = (side * 0.731, -0.24 + side * stride, 2.69)
        if pose == 'read':
            elbow = (side * 0.723, -0.06, 3.51)
            hand = (side * 0.312, -0.829, 3.633)
        elif pose == 'look' and side == 1:
            elbow = (0.753, -0.758, 4.45)
            hand = (0.222, -0.513, 5.17)
        elif pose == 'cane' and side == -1:
            hand = (-0.758, -0.702, 3.059)
        elif pose == 'chat' and side == 1:
            elbow = (0.77, -0.124, 3.49)
            hand = (0.586, -0.895, 3.768)
        elif pose == 'rest':
            elbow = (side * 0.675, -0.09, 3.496)
            hand = (side * 0.276, -0.849, 3.139)
        upper = (
            [(-0.16, 0.128), (0.023, 0.295), (0.36, 0.343), (0.71, 0.223), (1.09, 0.128)]
            if dressed
            else [(-0.159, 0.098), (0.012, 0.189), (0.6, 0.156), (1.09, 0.147)]
        )
        sleeve(g, mat, shoulder, elbow, upper)
        sleeve(g, mat, elbow, hand, [(-0.08, 0.14), (0.43, 0.127), (0.906, 0.092)])
        sleeve(g, 'chalk', elbow, hand, [(0.835, 0.101), (0.921, 0.094)])
        g.oval(skin, *hand, 0.097, 0.107, 0.132, 9)
        if not g.fast:
            g.oval(skin, hand[0] - side * 0.073, hand[1] - 0.035, hand[2] + 0.035, 0.043, 0.063, 0.075, 7)
    if pose == 'read':
        for t in (-1, 1):
            p = g.at(mirror=t < 0)
            page = [(0, -0.857, 3.421), (0.366, -0.748, 3.421), (0.366, -0.969, 3.997), (0, -1.076, 3.997)]
            p.mesh(
                'ivory',
                page + [(x, y + 0.018, z) for x, y, z in page],
                [(0, 1, 2, 3), (7, 6, 5, 4), (0, 4, 5, 1), (1, 5, 6, 2), (2, 6, 7, 3), (3, 7, 4, 0)],
            )
            if not g.fast:
                for i in range(8):
                    y, z = -0.825 - 0.021 * i, 3.496 + 0.055 * i
                    p.rod('tweed', (0.042, y, z), (0.311, y + 0.08, z), 0.009, 4)
    elif pose == 'cane':
        g.rod('chestnut', (-0.758, -0.702, 3.089), (-0.864, -0.873, 0.015), 0.042)
        g.oval('brass', -0.758, -0.702, 3.14, 0.073, 0.134, 0.065, 8)


# Jacket or skirt, blouse (if present), accessories, complexion, hair,
# hat, pose, head turn, stance and facial hair. Heights scale at placement.
STYLES = {
    'Boater': ('linen', None, 'serge', 'ochre', 'chestnut', 'boater', 'walk', -9, 0.45, 1),
    'Bowler': ('serge', None, 'crimson', 'peach', 'auburn', 'bowler', 'cane', 13, 0.16, 2),
    'Reader': ('tweed', None, 'felt', 'umber', 'espresso', 'boater', 'read', 0, 0.12, 1),
    'Seated': ('felt', None, 'moss', 'peach', 'chestnut', 'bowler', 'rest', 24, 0, 1),
    'Frock': ('felt', None, 'plum', 'sienna', 'espresso', 'bowler', 'chat', -12, 0.08, 1),
    'Shirtwaist': ('serge', 'chalk', 'serge', 'peach', 'auburn', 'garden', 'chat', 7, 0, 0),
    'Walking suit': ('plum', 'plum', 'felt', 'umber', 'espresso', 'bonnet', 'walk', 13, 0, 0),
    'Outlook': ('moss', 'moss', 'felt', 'ochre', 'chestnut', 'bonnet', 'look', 8, 0, 0),
    'Guidebook': ('felt', 'linen', 'plum', 'peach', 'chestnut', 'garden', 'read', 0, 0, 0),
}


def visitor(g, style):
    base, blouse, trim, skin, hair, hat, pose, turn, stride, beard = STYLES[style]
    seated = pose == 'rest'
    body = g.at(z=-1.018 if seated else 0)
    if blouse:
        dress(body, base, blouse, trim)
    else:
        trousers(g, base, stride, seated)
        coat(body, base, trim, seated)
    face(body.at(angle=radians(turn)), skin, hair, hat, trim, beard)
    arms(body, blouse or base, skin, pose, bool(blouse), stride)


def build(s):
    cloth(s)

    def place(z, refs, group):
        # Positive angles turn from south toward east.
        for style, x, y, angle, k in group:
            s.part(
                LAYER,
                'Visitor · ' + style,
                lambda g, style=style: visitor(g, style),
                refs,
                x,
                y,
                z,
                tilt=radians(angle),
                scale=(k, k, k),
                note=NOTE,
            )

    place(
        -0.06,
        STREET,
        [
            ('Shirtwaist', -24, -877, 75, 0.949),
            ('Bowler', -20.5, -878, -98, 1.034),
            ('Reader', -21.5, -880.7, -134, 0.996),
            ('Boater', 6.5, -871, 165, 1.047),
            ('Walking suit', 9.4, -870.6, 183, 0.934),
            ('Frock', 43, -863, 54, 0.996),
            ('Guidebook', 46.6, -864.7, -107, 0.935),
            ('Outlook', -53, -865, 162, 0.946),
            ('Bowler', -50, -865.7, 144, 1.008),
            ('Boater', -8, -853, -10, 1.007),
            ('Shirtwaist', 17, -855, 137, 0.919),
        ],
    )
    place(
        0,
        HALL,
        [
            ('Frock', -15, -816, 83, 0.983),
            ('Walking suit', -11.8, -816, -91, 0.972),
            ('Shirtwaist', 16.5, -618, 71, 0.931),
            ('Reader', 19.4, -618, -95, 1.054),
            ('Boater', -18, -506, 156, 0.992),
            ('Walking suit', -15.1, -505.4, 175, 0.933),
            ('Bowler', 17, -378, -28, 1.021),
            ('Guidebook', -18.5, -275, 82, 0.965),
            ('Frock', -15.3, -274.5, -67, 1.01),
            ('Boater', -18, -178, 161, 1.057),
            ('Shirtwaist', -15.2, -179, 176, 0.943),
            ('Walking suit', 15.7, -159, 82, 0.95),
            ('Bowler', 19.1, -159.6, -85, 1.032),
            ('Reader', -17, -107, 87, 1.023),
            ('Shirtwaist', 18, 115, -99, 0.934),
            ('Frock', 14.82, 114.5, 106, 1.03),
            ('Guidebook', -17, 196, -65, 0.928),
            ('Boater', 16, 332, -6, 1.059),
            ('Bowler', -18, 491, 174, 0.996),
        ],
    )
    # Six seats on either side of each paired bentwood bench in avenue.js.
    place(
        0,
        'P2-010 P2-007 ML-AVENUE',
        [
            ('Seated', 0.856, -380 + 0.91, 90, 1),
            ('Seated', -0.856, -163 - 2.73, -90, 1),
            ('Seated', 0.856, 163 + 4.55, 90, 1),
        ],
    )
    place(
        26,
        'ML-GALLERY P2-007 P2-010',
        [
            ('Walking suit', -205.4, -12, 107, 0.971),
            ('Frock', -205.8, -15, 110, 1.032),
            ('Reader', 205.5, 41, -78, 1.037),
            ('Shirtwaist', 205.6, 44, -48, 0.927),
        ],
    )
    place(
        220,
        ROOF,
        [
            ('Outlook', -67.23, 322.3, -97, 0.944),
            ('Bowler', -66.8, 318.3, -71, 1.04),
            ('Boater', -64.65, 286.3, -3, 1.014),
            ('Walking suit', -67.3, 285, 3, 0.943),
            ('Frock', 66.7, 427, 37, 1.03),
            ('Shirtwaist', 66.6, 424.3, 147, 0.961),
            ('Guidebook', -65.71, -496.3, -97, 0.939),
            ('Outlook', 66.94, -180.3, 92, 0.95),
        ],
    )
