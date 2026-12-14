"""The central tower in Graham's Tribune plate (ML-TOWER), in feet.

The exhibit record identifies the chime. The plate establishes the elevation.
Keep the estimated passage, tiers and lamp radii from chime.js.
All four sides repeat a reading of the one illustrated front.
"""

from math import cos, pi, sin, tau

LAYER = '08 • Columbia Avenue chime'
PLATE = 'ML-TOWER ML-AVENUE'
BELL = 'D1-386 D1-367 ML-TOWER'
DIAL = 86.6
SIDES = (-1, 1)


def arch(g, x, y, z, r, h, depth, n):
    """Open arch from spring line to level parapet."""
    n = n // 2 if g.fast else n
    edge = [(x - r * cos(i * pi / n), z + r * sin(i * pi / n)) for i in range(n + 1)]
    g.extrude('staff', edge + [(x + r, z + h), (x - r, z + h)], y, depth)


def medallion(g, x, y, z, r):
    g.rod('vault', (x, y, z), (x, y - 0.11, z), r, 28)
    g.arc('marble', x, y - 0.09, z, r * 0.85, r * 0.21, 0.23, b=tau, n=32)
    if not g.fast:
        for i in range(8):
            t = i * pi / 4
            g.rod(
                'gilding',
                (x, y - 0.15, z),
                (x + r * 0.62 * cos(t), y - 0.15, z + r * 0.62 * sin(t)),
                r * 0.13,
            )
    g.oval('warmgold', x, y - 0.16, z, r * 0.35, 0.21, r * 0.35, 12)


def crossing(g):
    """One quarter of a groin vault. Diagonal seams meet over the crossing."""
    n = 24 if g.fast else 56
    pts, faces, rib = [], [], []
    for i in range(n + 1):
        t = pi * (i / n - 0.5)
        x, z = 19 * sin(t), 26 + 19 * cos(t)
        pts.extend(((x, -25, z), (x, -abs(x), z)))
        if i < n:
            j = i * 2
            faces.append((j, j + 1, j + 3, j + 2))
        if i <= n // 2:
            rib.append((x, -abs(x), z))
    g.mesh('vault', pts, faces, True)
    g.chain('warmgold', rib, 0.22)
    # Fill the inside corner where the two perpendicular pilasters meet.
    g.box('staff', 19.75, -19.75, 0, 1.5, 1.5, 47)
    arch(g, 0, -24.95, 26, 19, 21, 1.1, 56)
    for y in (-19.3, -22.5, -25.56):
        g.arc('marble', 0, y, 26, 18.74, 1.26, 0.54, n=56)
        g.arc('gilding', 0, y, 26, 18.57, 0.24, 0.63, n=56)
    if not g.fast:
        for i in range(25):
            a = (i + 0.08) * pi / 25
            g.arc('ivory', 0, -25.84, 26, 19.04, 0.84, 0.14, a, a + 0.84 * pi / 25, 4)
            for y in (-21, -24):
                t = (i + 0.5) * pi / 25
                g.oval(
                    'gilding',
                    18.97 * cos(t),
                    y,
                    26 + 18.97 * sin(t),
                    0.15,
                    0.15,
                    0.15,
                    8,
                )
    for side in SIDES:
        x = side * 20.5
        g.box('staff', x, -23, 0, 3, 5, 47)
        g.box('marble', x, -25.6, 1, 2.85, 0.55, 24)
        for z, h, m in [
            (0, 0.95, 'limestone'),
            (0.95, 0.34, 'gilding'),
            (23.8, 1.5, 'ivory'),
            (25.3, 0.7, 'warmgold'),
            (26, 1, 'marble'),
        ]:
            g.box(m, x, -25.62, z, 3, 0.85, h)
        if not g.fast:
            for i in range(-3, 4):
                g.cyl('staff', x + i * 0.36, -25.87, 1.4, 0.115, 22.32, 10)
        medallion(g, side * 16.35, -25.5, 42.4, 1.85)
    g.extrude('limestone', [(-1, 43.45), (1, 43.45), (1.7, 47), (-1.7, 47)], -25.68, 1.24)
    for z, h, d, m in [
        (46.5, 0.65, 4.8, 'warmgold'),
        (47.15, 3.8, 4.55, 'ivory'),
        (50.95, 0.75, 4.87, 'warmgold'),
        (51.7, 1.35, 5.36, 'marble'),
    ]:
        g.box(m, 0, -24, z, 42, d, h)
    for i in range(-5, 6):
        g.box('marble', i * 3.65, -26.42, 47.15, 0.48, 0.52, 3.8)
        if i < 5:
            medallion(g, (i + 0.5) * 3.65, -26.29, 49.05, 1.14)


def turret(g):
    """Cylindrical pier, two levels of slits and an open eight-light lantern."""
    g.lathe('limestone', 0, 0, [(6, 0), (6, 1.94), (5.62, 2.6), (5.62, 3.2)], 56)
    g.lathe(
        'staff',
        0,
        0,
        [(5.35, 3.18), (5.25, 38), (5.9, 39.45), (5.55, 40), (5.55, 45)],
        56,
    )
    for z, r, h, m in [
        (2.75, 5.8, 0.22, 'brass'),
        (3.1, 5.68, 0.34, 'ivory'),
        (8.7, 5.61, 0.47, 'marble'),
        (9.18, 5.43, 0.23, 'warmgold'),
        (36.76, 5.45, 0.48, 'gilding'),
        (37.3, 5.5, 0.56, 'ivory'),
        (39.3, 6, 1.12, 'limestone'),
        (40.42, 5.86, 0.3, 'gilding'),
        (44.5, 6, 0.55, 'warmgold'),
        (45.05, 6, 0.84, 'marble'),
        (45.89, 5.55, 1.11, 'ivory'),
        (57, 5.36, 1.1, 'ivory'),
        (58.1, 6, 0.7, 'warmgold'),
        (58.8, 5.78, 1, 'marble'),
    ]:
        g.cyl(m, 0, 0, z, r, h, 56)
    for j in range(8):
        f = g.at(angle=pi * j / 4)
        if j % 2 == 0:
            for z, h in [(13, 4), (23, 6.4)]:
                f.box('glass', 0, -5.26, z, 1.3, 0.2, h)
                f.rod('glass', (0, -5.16, z + h), (0, -5.36, z + h), 0.65, 16)
                f.arc('marble', 0, -5.33, z + h, 0.65, 0.23, 0.28, n=14)
                f.box('ivory', 0, -5.33, z - 0.5, 2.1, 0.58, 0.5)
                for k in SIDES:
                    f.box('marble', k * 0.76, -5.3, z, 0.22, 0.25, h)
            medallion(f, 0, -5.31, 32.9, 0.91)
        f.box('vault', 1.96, -5.03, 40.67, 0.54, 0.54, 3.89)
        medallion(f, 0, -5.56, 42.58, 1.12)
        f.cyl('marble', 1.96, -4.73, 47, 0.49, 10.36, 16)
        f.cyl('gilding', 1.96, -4.73, 54.72, 0.6, 0.55, 16)
        arch(f, 0, -4.62, 55.2, 1.59, 2.02, 0.86, 16)
        f.arc('ivory', 0, -5.04, 55.2, 1.56, 0.33, 0.35, n=16)
    cupola(g, 59.8, 5.38, 3.7, 8)


def cupola(g, z, r, h, count):
    """Dark lunette recesses under projecting hoods, inferred from the plate."""
    g.lathe(
        'marble',
        0,
        0,
        [(r * cos(i * pi / 24), z + h * sin(i * pi / 24)) for i in range(12)],
        64,
    )
    for j in range(count):
        f = g.at(angle=tau * j / count)
        w = h * 0.16
        f.extrude(
            'glass',
            [(w * cos(i * pi / 16), z + h * 0.27 + w * sin(i * pi / 16)) for i in range(17)],
            -r * 0.968,
            0.12 * r,
        )
        f.arc('ivory', 0, -r * 0.945, z + h * 0.27, w, w * 0.19, 0.18 * r, n=18)
        f.box('gilding', 0, -r * 0.99, z + 0.23 * h, w * 2.49, 0.12 * r, 0.04 * h)
    g.lathe(
        'brass',
        0,
        0,
        [(r * 0.14, z + h * 0.983), (r * 0.14, z + h), (r * 0.033, z + h + 0.98)],
        24,
    )
    b = 0.62 if count == 8 else 0.97
    g.oval('gilding', 0, 0, z + h + 1.43, b, b, b, 24)


def belfry(g):
    for sign in SIDES:
        x = sign * 9.6
        g.box('bronze', x, -19.05, 54, 6, 0.46, 4.4)
        g.box('glass', x, -19.34, 54.19, 5.4, 0.38, 4.02)
        if not g.fast:
            for i in range(8):
                g.box('steel', x, -19.55, 54.38 + 0.48 * i, 5.41, 0.15, 0.11)
        arch(g, x, -17.6, 67, 7.75, 10, 3.4, 28)
        for r, w, y, m in [
            (7.66, 0.61, -19.38, 'ivory'),
            (8.27, 0.23, -19.47, 'warmgold'),
        ]:
            g.arc(m, x, y, 67, r, w, 0.4, n=32)
    for x in (-17.8, 0, 17.8):
        # Right corner repeats at the left of the following face.
        if x >= 0:
            g.box('staff', x, -17.8, 60.8, 3.7, 3.7, 16.11)
        g.box('marble', x, -19.68, 61, 1.53, 0.64, 14)
        g.box('ivory', x, -19.71, 74.5, 2.6, 0.91, 1.2)
        g.box('gilding', x, -19.74, 75.7, 2.77, 1.01, 0.47)
        g.box('limestone', x, -19.75, 66.44, 2.91, 0.95, 0.56)
        if not g.fast:
            for i in range(-2, 3):
                g.cyl('ivory', x + i * 0.273, -19.97, 67.04, 0.09, 7.46, 8)
    for x in (-15.9, 15.9):
        g.box('ivory', x, -17.8, 79.55, 2.2, 1.3, 14)
        g.box('marble', x, -18.4, 80, 1.1, 0.55, 13)
        g.box('warmgold', x, -18.4, 92.25, 2.5, 0.8, 1.3)
    for x in (-10.9, 10.9):
        g.box('ivory', x, -17.61, 81.2, 5.8, 0.46, 10.6)
        g.box('staff', x, -17.94, 81.7, 4.85, 0.28, 9.6)
        g.arc('marble', x, -18.11, 84, 1.9, 0.23, 0.2, n=18)
    if not g.fast:
        for i in range(-12, 13):
            g.box('marble', i * 1.49, -20.17, 76.24, 0.58, 0.98, 0.58)


def courses(g):
    for z, w, h, m in [
        (47, 49, 5, 'staff'),
        (52, 39, 1, 'limestone'),
        (53, 37.8, 6, 'staff'),
        (59, 40, 1.5, 'limestone'),
        (60.5, 39.5, 0.5, 'warmgold'),
        (76.8, 42, 1.1, 'marble'),
        (77.9, 40, 0.65, 'warmgold'),
        (78.55, 38, 1, 'ivory'),
        (79.55, 35, 14, 'staff'),
        (93.55, 38, 0.7, 'gilding'),
        (94.25, 39, 1.3, 'marble'),
    ]:
        g.box(m, 0, 0, z, w, w, h)
    g.cyl('ivory', 0, 0, 116.7, 16.97, 2.4, 56)
    g.cyl('warmgold', 0, 0, 119.1, 17.5, 0.68, 56)
    g.cyl('marble', 0, 0, 119.78, 17.8, 1.32, 56)
    cupola(g, 121, 16.75, 11, 12)


def lantern(g):
    for z, r, h, m in [
        (95.5, 0.91, 22.3, 'staff'),
        (96, 1.25, 1.6, 'ivory'),
        (97.6, 1.19, 0.35, 'warmgold'),
        (110.7, 1.24, 1.1, 'gilding'),
    ]:
        g.cyl(m, -4.05, -15.1, z, r, h, 24)
    arch(g, 0, -15.1, 111, 3.33, 6.6, 1.9, 24)
    g.arc('ivory', 0, -16.07, 111, 3.33, 0.42, 0.41, n=24)
    g.arc('gilding', 0, -16.16, 111, 3.76, 0.12, 0.43, n=24)
    g.box('marble', -4.05, -15.57, 110.5, 2.56, 2.1, 0.39)
    g.box('ivory', -4.05, -15.68, 95.56, 2.68, 2.4, 2.17)


def bell(g):
    """Schematic suspended bell with a hollow mouth, molded lip and clapper."""
    g.lathe(
        'bronze',
        0,
        0,
        [
            (2.74, 0.35),
            (3.06, 0.03),
            (3.5, 0.04),
            (3.52, 0.24),
            (3.42, 0.43),
            (3.21, 0.63),
            (2.91, 1.14),
            (2.65, 1.73),
            (2.43, 2.4),
            (2.26, 3.14),
            (2.1, 4.11),
            (2, 5.35),
            (1.94, 6.1),
            (1.81, 6.42),
            (1.32, 6.81),
            (0.69, 7.01),
            (0.69, 6.61),
            (1.19, 6.42),
            (1.52, 6),
            (1.75, 4.39),
            (1.94, 3.14),
            (2.14, 2.3),
            (2.45, 1.19),
            (2.74, 0.35),
        ],
        56,
        cap=False,
    )
    for z, r, h in [
        (0.34, 3.5, 0.1),
        (0.51, 3.38, 0.08),
        (1.15, 2.96, 0.11),
        (5.1, 2.1, 0.11),
        (5.93, 2.04, 0.13),
        (6.17, 1.99, 0.09),
    ]:
        g.band('warmgold', r - 0.16, z, 0.16, h, n=56)
    g.cyl('bronze', 0, 0, 6.57, 0.8, 0.53)
    g.cyl('steel', 0, 0, -0.97, 0.18, 7.62)
    g.oval('brass', 0, 0, 0.24, 0.58, 0.58, 0.74, 24)
    g.cyl('steel', 0, 0, 7, 0.43, 4.52)
    g.box('steel', 0, 0, 10.94, 2.28, 1.49, 0.46)
    for k in SIDES:
        g.rod('steel', (k * 0.73, 0, 6.84), (k * 0.73, 0, 11.24), 0.095)
        g.box('steel', k * 0.92, 0, 11.29, 0.3, 1.45, 1.48)
    if not g.fast:
        for j in range(24):
            f = g.at(angle=j * tau / 24)
            f.oval('brass', 0, -2.01, 5.56, 0.11, 0.07, 0.23, 8)


def dial(g):
    """Raised chapter ring and radial Roman numerals stay legible in mesh exports."""
    g.rod('bronze', (0, 1.1, 0), (0, 0, 0), 6.36, 72)
    g.rod('opal', (0, 0.05, 0), (0, -0.04, 0), 5.87, 72)
    for r, w, d, m in [
        (5.7, 0.55, 0.32, 'warmgold'),
        (6.09, 0.22, 0.41, 'gilding'),
        (5.66, 0.13, 0.43, 'brass'),
        (5.02, 0.043, 0.16, 'ink'),
        (3.58, 0.056, 0.16, 'ink'),
        (3.46, 0.051, 0.16, 'warmgold'),
    ]:
        g.arc(m, 0, 0, 0, r, w, d, b=tau, n=80)

    def stroke(x1, z1, x2, z2, w):
        dx, dz = x2 - x1, z2 - z1
        q = 0.5 * w / (dx * dx + dz * dz) ** 0.5
        pts = []
        for x, z, k in [(x1, z1, 1), (x1, z1, -1), (x2, z2, -1), (x2, z2, 1)]:
            u, v = x - k * dz * q, z + k * dx * q
            pts.append((u * c + v * s, v * c - u * s))
        g.extrude('black', pts, -0.073, 0.08)

    numerals = (
        'XII',
        'I',
        'II',
        'III',
        'IIII',
        'V',
        'VI',
        'VII',
        'VIII',
        'IX',
        'X',
        'XI',
    )
    for j in range(60):
        c, s = cos(tau * j / 60), sin(tau * j / 60)
        stroke(0, 5.27 if j % 5 else 5.08, 0, 5.56, 0.07 if j % 5 else 0.17)
        if j % 5:
            continue
        g.oval('gilding', 5.96 * s, -0.16, 5.96 * c, 0.105, 0.093, 0.105, 10)
        chars = numerals[j // 5]
        u = -0.5 * sum(0.41 if v == 'I' else 0.75 for v in chars)
        for v in chars:
            if v == 'I':
                stroke(u + 0.205, 3.75, u + 0.205, 4.82, 0.146)
                for z in (3.75, 4.82):
                    stroke(u + 0.05, z, u + 0.36, z, 0.067)
                u += 0.41
            else:
                for k in SIDES:
                    p = u + 0.375 + k * 0.255
                    q = u + 0.375 - (k * 0.255 if v == 'X' else 0)
                    stroke(p, 4.82, q, 3.75, 0.148 if k < 0 else 0.079)
                    if not g.fast:
                        stroke(p - 0.126, 4.82, p + 0.126, 4.82, 0.065)
                        if v == 'X':
                            stroke(q - 0.126, 3.75, q + 0.126, 3.75, 0.065)
                u += 0.75
    for r, y, m in [
        (0.42, -0.63, 'warmgold'),
        (0.23, -0.73, 'steel'),
        (0.13, -0.78, 'gilding'),
    ]:
        g.rod(m, (0, 0.02, 0), (0, y, 0), r, 24)


def hand(g, minute):
    h = 5.18 if minute else 3.39
    w = 0.106 if minute else 0.187
    g.extrude(
        'black',
        [
            (-w, -1.1),
            (w, -1.1),
            (0.78 * w, h - 1),
            (2 * w, h - 0.74),
            (0, h),
            (-2 * w, h - 0.74),
            (-0.78 * w, h - 1),
        ],
        0,
        0.098,
    )
    g.arc('black', 0, 0, -1.16, 0.21, 0.115, 0.13, b=tau, n=24)
    g.rod('warmgold', (0, -0.05, 0.45), (0, -0.05, h - 1.17), 0.025)
    g.oval('gilding', 0, -0.06, h - 0.72, w * 0.63, 0.041, w * 0.63, 10)


def animate(obj, minute):
    """Ordinary Blender keys. 10:10–10:11 in a minute of 24 fps footage."""
    initial = pi / 3 if minute else -11 * pi / 36
    for frame, t in [(1, initial), (1441, initial + tau / (60 if minute else 720))]:
        obj.rotation_euler.y = t
        obj.keyframe_insert(data_path='rotation_euler', index=1, frame=frame)
    obj.rotation_euler.y = initial
    action = obj.animation_data.action
    if hasattr(action, 'fcurves'):  # Blender 4
        curves = action.fcurves
    else:
        curves = action.layers[0].strips[0].channelbag(obj.animation_data.action_slot).fcurves
    for curve in curves:
        curve.extrapolation = 'LINEAR'
        for key in curve.keyframe_points:
            key.interpolation = 'LINEAR'


def halos(g):
    """Two rings in ML-TOWER, with conjectural brackets, rods and sockets."""
    for r, z, count, pitch in [(36, 121, 40, 5), (28, 95.45, 28, 7)]:
        g.band('brass', r - 0.23, z - 0.19, 0.46, 0.38, n=4 * count)
        for j in range(count):
            # Carry the lower ring on the corners, clear of the dials.
            f = g.at(angle=tau * j / count + (pi / 4 if r == 28 else 0))
            if j % pitch == 0:
                f.box('bronze', 0, -(r + 14) / 2, z - 0.21, 0.36, r - 14, 0.42)
                f.rod('brass', (0, -15, z - 3.05), (0, -r, z - 0.09), 0.116)
            f.cyl('steel', 0, -r, z - 2.59, 0.057, 2.6, 8)
            f.lathe(
                'bronze',
                0,
                -r,
                [(0.46, z - 2.54), (0.19, z - 2.25), (0.19, z - 2.02)],
                12,
            )
            f.oval('lamp', 0, -r, z - 3.03, 0.69, 0.69, 0.69, 16)


def build(s):
    s.part(
        LAYER,
        'Chime · Cornices and dome',
        courses,
        PLATE,
        note='Dimensions, repetition, gold accents and shallow lunette recesses are inferred.',
    )
    s.part(
        LAYER,
        'Chime · Electric halos',
        halos,
        PLATE,
        note='Two strings after Graham. Counts, electric fittings and supports are interpretive.',
    )
    for i in range(12):
        s.part(LAYER, 'Chime · Open lantern', lantern, PLATE, a=i * pi / 6)
    for i in range(4):
        a = i * pi / 2
        s.part(
            LAYER,
            'Chime · Crossing',
            crossing,
            PLATE + ' ML-GROUND',
            a=a,
            note='38 ft clear aisle. A groin vault leaves both avenues open.',
        )
        s.part(LAYER, 'Chime · Corner turret', turret, PLATE, x=25, y=-25, a=a)
        s.part(LAYER, 'Chime · Twin arches', belfry, PLATE, a=a)
        s.part(
            LAYER,
            'Chime · Bell frame',
            lambda g: g.box('oak', -0.625, 0, 0, 22, 1.25, 1.4),
            BELL,
            y=-11,
            z=75.4,
            a=a,
        )
        s.part(
            LAYER,
            'Chime · Meneely bell',
            bell,
            BELL,
            x=8,
            y=-11,
            z=64,
            a=a,
            note='D1 entry 565 identifies the chime. Four casts and their suspension are illustrative.',
        )
        s.part(
            LAYER,
            'Chime · Dial',
            dial,
            PLATE,
            y=-18.46,
            z=DIAL,
            a=a,
            note='Minute marks, numerals and starting time are interpretive, following chime.js.',
        )
        for minute, label, y in [(True, 'Minute', -18.93), (False, 'Hour', -18.72)]:
            obj = s.part(
                LAYER,
                'Chime · ' + label,
                lambda g, minute=minute: hand(g, minute),
                PLATE,
                y=y,
                z=DIAL,
                a=a,
                note='Real time at 24 fps from 10:10. Adjust the Y rotation curve to retime.',
            )
            animate(obj, minute)

    s.view('Chime · Columbia Avenue', (7, -221, 6.2), (0, 0, 66), 32, PLATE)
    s.view('Chime · Chapter ring', (14, -45, 83), (0, -18, DIAL), 42, PLATE)
    s.view('Chime · The four bells', (4, -39, 63.1), (7, -11, 68), 37, BELL)
