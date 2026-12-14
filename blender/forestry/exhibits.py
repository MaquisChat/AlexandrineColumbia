"""Forestry, summer 1893. Selected installations from the Department N plans.

Local feet. The measured building frame anchors the aisle centerlines.
Exhibit plots follow D1 p.1108 and the numbered walk in The Nutshell p.43.
All text, swags, wood colors and plinths are interpretive reconstructions.
"""

from math import pi, sin, cos, tau

AXIS = '06 • Central pyramid'
VISIT = '07 • Quebec and Siam'
NORTH = '08 • North nave'
SOUTH = '09 • South nave'
PLAN = 'D1-1108 NUT-43'
FRONT = 'DC-N32 PW-N126 NUT-45 ' + PLAN
CANADA = 'SH-317 ' + PLAN
SIAM = 'SH-315 NUT-44 ' + PLAN
WOOD = ('oak', 'sapwood', 'cedar', 'walnut', 'birch', 'ash', 'rose', 'pine')
SIDES = (-1, 1)


def timber(g, d, length, core='cedar', fine=False):
    """A log along Y with lighter sapwood and stylized growth rings at each cut."""
    r, y = d / 2, length / 2
    n = 32 if fine else 12
    if g.fast:
        n //= 2
    g.rod('bark', (0, -y, r), (0, y, r), r, n)
    for side in SIDES:

        def end(mat, rad, a, b):
            g.rod(mat, (0, side * (y + a), r), (0, side * (y + b), r), r * rad, n)

        end('sapwood', 0.93, 0, 0.012)
        end(core, 0.81, 0.012, 0.024)
        if fine and not g.fast:
            for i in range(1, 12):
                g.arc('oak', 0, side * (y + 0.026), r, r * i / 15, 0.012, 0.012, 0, tau, n)
    if fine and not g.fast:
        for i in range(29):
            a = i * tau / 29
            g.rod(
                'umber' if i % 3 else 'oak',
                (r * cos(a), -y, r + r * sin(a)),
                (r * cos(a + 0.074), y, r + r * sin(a + 0.074)),
                0.013 * r,
                5,
            )


def bamboo(g, x, y, h, r):
    g.cyl('ash', x, y, 0, r, h, 10)
    if not g.fast:
        for j in range(1, int(h / 1.2)):
            g.cyl('sapwood', x, y, 1.2 * j, r * 1.13, 0.08, 10)


def pyramid(g):
    # Upper half of a 14-foot disk, upright on a base. Looking from the north.
    g.cyl('walnut', 0, 0, 0, 7.84, 0.26, 64)
    g.cyl('oak', 0, 0, 0.26, 7.8, 0.16, 64)
    g.box('umber', 0, 0.8, 0.42, 13.92, 2.6, 1.82)
    p = g.at(0, 0.8, 2.24)

    def arc_points(r, n, rough=False):
        return [
            (
                r * cos(i * pi / n) * (1 + 0.007 * sin(i * 6.14)),
                r * sin(i * pi / n) * (1 + 0.028 * sin(i * 2.45) if rough else 1),
            )
            for i in range(n + 1)
        ]

    p.extrude('bark', arc_points(7, 48, True), 0, 1.96)
    for side in SIDES:
        p.extrude('sapwood', arc_points(6.55, 48), side * 0.99, 0.04)
        p.extrude('cedar', arc_points(6.34, 48), side * 1.017, 0.032)
        if not g.fast:
            for i in range(1, 38):
                p.arc('oak' if i % 4 else 'ash', 0, side * 1.039, 0, i * 0.163, 0.015, 0.016, 0, pi, 40)
    # The two tall bamboos cross above the half-disk in DC-N32.
    for t in SIDES:

        def stem(h):
            return ((6.83 - 0.437 * h) * t, 0.94 + t * 0.235, h)

        g.rod('ash', stem(0.42), stem(32), 0.21, 12)
        if not g.fast:
            for i in range(1, 25):
                g.rod('sapwood', stem(1.28 * i), stem(1.28 * i + 0.081), 0.232, 10)
    for x, z, w in ((0.26, 7.97, 1.18), (0.23, 7.17, 0.95), (-5.02, 5.8, 0.78)):
        g.box('ivory', x, -0.275, z, w, 0.04, 0.56)
    # Front samples and glazed presentation case after plate 123.
    for x, y, d in ((-4.6, -1.36, 4.2), (3.72, -1.36, 5.31), (-1, -1.95, 4.75)):
        timber(g.at(x, y, 0.42), d, 1.1, 'ash' if x < 0 else 'sapwood', True)
    timber(g.at(5.34, -3.66, 0.42, 1.13), 6.28, 0.87, 'ash', True)
    for i in range(7):
        x = (i - 3.5) * 1.25
        g.box(WOOD[i], x, -3.3, 0.42, 1.235, 1.3, 3.65 + (0.44 if i in (3, 4) else 0))
        g.box('ivory', x, -3.97, 3.44, 0.62, 0.04, 0.36)
    for i, x in enumerate((-4.75, -3.32, -1.8, 0.8, 2.58)):
        g.cyl('bark' if i % 2 else 'oak', x, -4.77, 0.42, 0.58, 1.95 + 0.28 * (i % 3), 14)
        g.cyl('ash', x, -4.77, 2.37 + 0.28 * (i % 3), 0.53, 0.035, 14)
    for x in (-1.2, 1.16):
        timber(g.at(x, -6.1, 0.42), 2.1, 1.26, 'walnut', True)
    q = g.at(2.25, -2.7, 5.02)
    q.box('blue', 0, 0, 0, 3.7, 0.2, 2.1)
    for sign in SIDES:
        q.box('oak', 1.86 * sign, -0.21, 0, 0.12, 0.54, 2.1)
    for z in (0, 2.09):
        q.box('oak', 0, -0.21, z, 3.91, 0.54, 0.13)
    q.box('umber', 0, -0.1, 2.18, 3.91, 0.28, 0.37)
    q.box('ivory', 0.56, -0.14, 1.05, 1.16, 0.039, 0.89)
    q.box('sash', -0.81, -0.14, 0.15, 0.75, 0.039, 0.53)
    q.rod('ash', (-1.06, -0.23, 1.34), (1.49, -0.23, 0.43), 0.065)
    q.extrude('lead', [(-1.37, 0.85), (-1.04, 0.91), (-0.77, 1.48), (-1.09, 1.68)], -0.25, 0.16)
    q.box('caseglass', 0, -0.49, 0.11, 3.6, 0.02, 1.98)
    for x in (0.5, 4):
        g.box('walnut', x, -2.67, 0.42, 0.14, 0.15, 4.62)


def swag(g, x, y, h, width, depth, mat):
    """A pleated festoon with a curved lower edge."""
    n = 12 if g.fast else 32
    pts = []
    for j in range(n + 1):
        u = j / n
        xx = x + width * (u - 0.5)
        yy = y + 0.11 * cos(u * 6 * pi)
        zz = h - depth * sin(u * pi) ** 0.55
        pts.extend(
            (
                (xx, yy, zz - 0.65),
                (xx, yy - 0.22, zz - 0.52),
                (xx, yy + 0.05, zz + 0.14),
                (xx, yy - 0.1, zz + 0.35),
            )
        )
    g.mesh(mat, pts, [(j, j + 4, j + 5, j + 1) for j in range(4 * n) if j % 4 != 3], True)
    if not g.fast:
        g.chain('gilding', pts[::4], 0.042)


def specimen(g, x, y, h, mat):
    # Half-dressed sample with a raked transition from bark to cut surfaces.
    p = g.at(x, y)
    p.cyl('bark', 0, 0, 0, 0.61, h, 10)
    for k, m in enumerate((mat, 'sapwood')):
        p.extrude(
            m,
            [
                (-0.55 + 0.55 * k, 0.02),
                (0.55 * k, 0.02),
                (0.55 * k, h),
                (-0.55 + 0.55 * k, h),
                (-0.55 + 0.55 * k, h * 0.69),
                (-0.43 + 0.55 * k, h * 0.52),
            ],
            -0.44,
            0.37,
        )


def quebec(g):
    # SH-317. Front faces south. Expo heraldry is only blocked in.
    g.box('oak', 0, 11, 0, 17.4, 24, 0.25)
    p = g.at(0, 0, 0.25)
    for j in SIDES:
        x = j * 5.56
        p.cyl('bark', x, 1.9, 0, 1.34, 13.45, 18)
        for i in (3.16, 4.64, 6.12, 7.6):
            specimen(p, j * i, 0, 4.2, WOOD[int(i * 2) % 8])
        for k in range(14):
            specimen(p, j * 7.61, 1.64 + k * 1.54, 3.31 if k else 4.2, WOOD[(k + 2) % 8])
        p.rod('bark', (j * 7.62, 2, 3.31), (j * 7.62, 22, 3.31), 0.29, 12)
        p.box('ivory', j * 4.7, 0, 4.21, 0.96, 0.05, 0.72)
        p.box('red', j * 5.64, 1.9, 15.02, 1.95, 0.08, 3.78)
        p.box('ivory', j * 5.64, 1.84, 16.72, 1.95, 0.08, 1.21)
        p.rod('brass', (j * 5.64, 1.9, 14), (j * 5.64, 1.9, 18.97), 0.05)
        swag(p, j * 2.6, -0.22, 13.64, 5.39, 2.46, 'blue')
        swag(p, j * 2.6, -0.43, 13.67, 5.39, 0.81, 'red')
    timber(p.at(0, 1.9, 12.23, pi / 2), 2.72, 14.72, 'ash', True)
    # Simplified heraldic hanging and ribbon.
    p.extrude('ivory', [(-1.4, 10.6), (0, 10.1), (1.4, 10.6), (1.4, 14.3), (-1.4, 14.3)], -0.76, 0.13)
    for sign in SIDES:
        for m, z in [('red', 12.35), ('blue', 10.89)]:
            p.box(m, 0.66 * sign, -0.84, z, 1.21, 0.06, 1.22)
            p.oval('gilding', 0.66 * sign, -0.89, z + 0.58, 0.32, 0.055, 0.29, 10)
    p.box('blue', 0, -0.58, 8.74, 8.48, 0.13, 1.42)
    p.box('red', 0, -0.56, 7.99, 4.1, 0.13, 0.76)
    timber(p.at(0, 16, 0, pi / 2), 4.67, 11.26, 'birch', True)
    for i in range(9):
        p.cyl(WOOD[i % 8], (i - 4) * 1.25, 20, 0, 0.61, 6 + 0.7 * cos(i), 10)


def siam(g):
    # Two short aisles meet a concave corner of the low platform. SH-315.
    n = 16 if g.fast else 32
    edge = [(10 + 7 * cos(pi + pi / 2 * i / n), -10 - 7 * sin(pi + pi / 2 * i / n)) for i in range(n + 1)]
    # Lower-left quarter of circle centered on (10,-10) in the picture plane.
    border = [(-10, -10)] + edge + [(10, 10), (-10, 10)]
    k = len(border)
    g.mesh(
        'oak',
        [(x, y, z) for z in (0, 0.17) for x, y in border],
        [tuple(reversed(range(k))), tuple(range(k, 2 * k))]
        + [(i, (i + 1) % k, (i + 1) % k + k, i + k) for i in range(k)],
    )
    p = g.at(z=0.17)

    # Polished table and the backed side cases.
    def counter(t, h, w, d):
        t.box('walnut', 0, 0, h - 0.23, w, d, 0.23)
        t.box('ash', 0, 0, h - 0.3, w - 0.03, d - 0.04, 0.08)
        t.box('walnut', 0, 0, h - 0.53, w - 0.36, d - 0.37, 0.24)
        for i in SIDES:
            for j in SIDES:
                t.lathe(
                    'walnut',
                    i * (w / 2 - 0.4),
                    j * (d / 2 - 0.4),
                    [
                        (0.113, 0),
                        (0.18, 0.16),
                        (0.124, 0.43),
                        (0.184, h - 1.2),
                        (0.25, h - 0.99),
                        (0.18, h - 0.81),
                        (0.26, h - 0.72),
                        (0.26, h - 0.49),
                    ],
                    10,
                )

    counter(p.at(-1.65, 0.6, angle=pi / 4), 3.08, 10.36, 4.14)
    for t in [p.at(-4.06, -8.39), p.at(8.36, 3.74, angle=pi / 2)]:
        counter(t, 2.86, 11.48, 3.15)
        t.box('walnut', 0, 0, 0.12, 11.53, 3.13, 0.14)
        for j in range(6):
            timber(t.at(-4.63 + j * 1.8, 0, 0.27), 1.46 - 0.31 * (j % 2), 2.16, WOOD[j])
        t.box('blue', -0.86, 0.87, 2.86, 9.6, 0.31, 4.76)
        t.box('sash', -0.86, 0.68, 6.69, 9.56, 0.12, 0.82)
        for j in range(4):
            for i in range(3):
                t.rod(
                    WOOD[(i + j) % 8],
                    (-4.14 + j * 2.05, 0.68, 3.4 + i * 1.08),
                    (-3.78 + j * 2.05, -0.06, 3.67 + i * 1.08),
                    0.414,
                    10,
                )
                t.box('ivory', -3.78 + j * 2.05, -0.11, 3.21 + i * 1.08, 0.57, 0.06, 0.18)
        t.oval('bark', 4.82, -0.97, 1, 1.1, 0.77, 0.96, 10)
    # Stacked rounds and a central dark slab under a festoon and elephant motif.
    for i in range(11):
        x = (i - 5) * 1.56
        p.cyl('oak', x, 7.4, 0, 0.74, 2.29, 10)
        for j in range(3 + i % 4):
            p.cyl(WOOD[(i + 2 * j) % 8], x, 7.4, 2.3 + j * 0.39, 0.71 - 0.02 * j, 0.371, 14)
    wall = p.at(-4.69, 4.32, angle=pi / 4)
    wall.box('walnut', 0, 0, 0, 4.08, 0.63, 11.4)
    wall.box('blue', 0, -0.41, 7.63, 4.4, 0.19, 1.32)
    for side in SIDES:
        swag(wall, side * 1.63, -0.57, 11.26, 2.65, 1.43, 'red')
        swag(wall, side * 1.63, -0.71, 11.29, 2.65, 0.81, 'ivory')
    wall.box('red', 0, -0.68, 9.11, 2.62, 0.16, 2.74)
    wall.oval('ivory', 0, -0.81, 10.35, 0.86, 0.13, 0.59, 12)
    wall.oval('ivory', -0.73, -0.81, 10.49, 0.39, 0.17, 0.43, 10)
    for side in SIDES:
        wall.box('ivory', side * 0.49, -0.8, 9.49, 0.28, 0.23, 0.66)
    wall.chain('ivory', [(-0.99, -0.86, 10.46), (-1.1, -0.86, 9.69), (-1.26, -0.86, 9.72)], 0.099)
    for x in (-8.54, 5.13):
        p.lathe(
            'oak',
            x,
            8,
            [
                (0.41, 0),
                (0.52, 6.27),
                (0.93, 6.5),
                (0.39, 6.9),
                (0.35, 7.89),
                (0.55, 8.22),
                (0.21, 8.58),
                (0.026, 9.52),
            ],
            8,
            False,
        )


def pitched(g, w, d, z, h):
    for side in SIDES:
        # Keep the extruded section counterclockwise on either roof plane.
        p = g.at(mirror=side < 0)
        p.extrude('oak', [(0, z + h - 0.29), (w / 2, z - 0.29), (w / 2, z), (0, z + h)], 0, d)
        for j in SIDES:
            p.rod('ash', (0, j * d / 2, z + h), (w / 2, j * d / 2, z), 0.12)


def rustic(g, oregon=False):
    # Open central bay with crossed saplings and end bays of contrasting samples.
    g.box('oak', 0, 0, 0, 23.8, 17.4, 0.22)
    for i in SIDES:
        g.box('cedar', i * 8.02, 0, 0.22, 6.96, 16, 1.24)
        for j in range(9):
            g.box(WOOD[(j + 1) % 8], i * (5.14 + j * 0.723), -0.97, 1.46, 0.694, 0.25, 6.5 + cos(j * 0.79))
        for x in (4.23, 11.34):
            for y in (-8.11, 8.11):
                p = g.at(i * x, y)
                p.cyl('pine' if oregon else 'bark', 0, 0, 0.22, 0.41, 10.81, 12)
                for dz in (1.47, 9.21, 10.41):
                    p.cyl('walnut', 0, 0, dz, 0.49, 0.28, 12)
                p.rod('oak', (0, 0, 7.92), ((1 if x == 4.23 else -1) * i * 3.24, 0, 10.78), 0.19)
                p.rod('oak', (0, 0, 8.11), (0, -y * 0.37, 10.78), 0.19)
        g.box('bark', 0, 8.11 * i, 10.39, 23.62, 0.58, 0.55)
        g.box('walnut', 0, 8.11 * i, 12.37, 8.96, 0.36, 1.67)
        for j in range(10):
            x = 5.08 + 0.58 * j
            g.rod('birch', (x * i, 8.12, 10.94), ((x - 0.42) * i, 8.12, 14.95 - x * 0.29), 0.081)
        g.rod('oak', (11.34 * i, -8.11, 10.66), (11.34 * i, 8.11, 10.66), 0.25)
    pitched(g, 25.2, 18.1, 10.84, 4.63)
    for y in (-9, 9):
        for i in range(-5, 6):
            g.rod('pine', (0, y, 10.92), (2.14 * i, y, 15.42 - 0.78 * abs(i)), 0.121)
    if oregon:
        timber(g.at(0, 3, 0.22), 9.75, 1.43, 'ash', True)
    else:
        # Archway and interlocking branches on the sides, after W-186.
        g.arc('bark', 0, -8.17, 6.48, 3.62, 0.46, 0.81)
        g.arc('birch', 0, -8.55, 6.48, 3.74, 0.11, 0.14)
        for side in SIDES:
            q = g.at(11.34 * side, 0, angle=pi / 2)
            for j in range(7):
                x = (j - 3) * 2
                q.rod('bark', (x, 0, 0.22), (x + 0.44, 0, 9.91), 0.28)
                for k in SIDES:
                    q.chain(
                        'oak',
                        [(x + 0.23, 0, 3.52), (x + k * 1.35, 0, 6.81), (x + k * 2.23, 0.06, 8.93)],
                        0.14,
                    )
                    q.rod('ash', (x + k * 1.35, 0, 6.81), (x, 0.28, 8.56), 0.086)
        for y in (-6, 4.33):
            for i in SIDES:
                for j in range(4):
                    specimen(g, i * (5.52 + 1.43 * j), y, 5.42 - 0.68 * j, WOOD[j * 2])


def stockade(g):
    # Nine-foot polished Australian palings and a 6 × 9 ft section of cedar.
    for side in SIDES:
        for i in range(13):
            g.box(WOOD[(i + side) % 8], (i - 6) * 1.32, side * 11.18, 0, 1.31, 0.25, 6)
            g.box('bark', (i - 6) * 1.32, side * 11.18, 6, 1.31, 0.25, 3)
            if side == 1:
                g.box(WOOD[(i * 3) % 8], -8.2, (i - 6) * 1.64, 0, 0.28, 1.63, 6)
                g.box('bark', -8.2, (i - 6) * 1.64, 6, 0.28, 1.63, 3)
        for j in range(6):
            g.box(WOOD[j], 8.2, side * (4.75 + 1.15 * j), 0, 0.28, 1.14, 6)
            g.box('bark', 8.2, side * (4.75 + 1.15 * j), 6, 0.28, 1.14, 3)
        for z in (0.24, 8.47):
            g.box('oak', 0, side * 11, z, 16.58, 0.18, 0.35)
            g.box('oak', 8.01, side * 7.73, z, 0.19, 6.78, 0.35)
    for y in (-4.15, 4.15):
        g.box('oak', 8.34, y, 0, 0.51, 0.51, 10.6)
        g.oval('gilding', 8.34, y, 10.96, 0.33, 0.33, 0.4)
    g.box('walnut', 8.38, 0, 9, 0.43, 9.23, 1.52)
    for x in (-4.3, 2.23):
        g.box('oak', x, 0, 0, 1.24, 7.64, 0.58)
    timber(g.at(-1.08, 0, 0.58, pi / 2), 6, 9, 'cedar', True)


def cabinet(g, kind):
    """Representative racks based on the Directory classes, Group 19."""
    g.box('walnut', 0, 0, 0, 12.4, 3.2, 0.29)
    g.box('oak', 0, 0, 0.29, 11.99, 2.88, 1.76)
    g.box('pine', 0, 0, 2.05, 12.31, 3.09, 0.18)
    for x in (-5.86, 5.86):
        g.box('walnut', x, 0, 2.23, 0.26, 2.9, 5.63)
    g.box('walnut', 0, 0, 7.76, 12.5, 3.32, 0.34)
    g.box('ash', 0, 0, 8.1, 12.23, 3.04, 0.1)
    if kind in ('boards', 'rounds'):
        for i in range(9):
            x = (i - 4) * 1.24
            if kind == 'boards':
                g.box(WOOD[i % 8], x, 0, 2.23, 1.18, 0.26, 5.43)
            else:
                specimen(g.at(z=2.23), x, 0, 4 + 0.88 * sin(i), WOOD[i % 8])
            if not g.fast:
                for y in SIDES:
                    g.box('ivory', x, y * 1.34, 2.37, 0.89, 0.06, 0.34)
                    g.box('brass', x, y * 1.32, 2.23, 0.94, 0.14, 0.16)
    else:
        for j in range(3):
            z = 2.23 + j * 1.75
            if j:
                g.box('walnut', 0, 0, z, 11.71, 2.94, 0.11)
            for i in range(10):
                x = (i - 4.5) * 1.07
                m = WOOD[(i + j) % 8]
                if kind == 'cones':
                    g.lathe(
                        m, x, 0, [(0.16, z + 0.13), (0.41, z + 0.44), (0.34, z + 0.83), (0.09, z + 1.21)], 9
                    )
                    if not g.fast:
                        for r in range(4):
                            g.cyl('oak', x, 0, z + 0.48 + r * 0.15, 0.417 - r * 0.035, 0.041, 9)
                else:
                    g.cyl('slate', x, 0, z + 0.12, 0.37, 0.97, 9)
                    g.cyl('brass', x, 0, z + 1.09, 0.31, 0.19, 9)
                    g.box('sash', x, 0, z + 0.39, 0.48, 0.77, 0.41)
        if not g.fast:
            for y in SIDES:
                g.box('caseglass', 0, y * 1.41, 2.23, 11.55, 0.04, 5.51)
                g.box('brass', 0, y * 1.47, 2.21, 0.15, 0.09, 5.51)


def camp(g):
    # Michigan's miniature sugar camp and log cabin.
    g.box('walnut', 0, 0, 0, 12, 6, 2.4)
    g.box('ash', 0, 0, 2.4, 12.54, 6.58, 0.27)
    p = g.at(-2.5, 0.8, 2.67)
    for i in range(12):
        z = 0.115 + i * 0.19
        for t in SIDES:
            p.rod('cedar', (-2.7, t * 1.48, z), (2.7, t * 1.48, z), 0.11)
            p.rod('oak', (2.47 * t, -1.67, z + 0.091), (2.47 * t, 1.67, z + 0.091), 0.105)
    pitched(p, 5.72, 3.81, 2.47, 1.19)
    p.box('walnut', 0, -1.61, 0, 0.95, 0.14, 1.91)
    p.box('shadowstone', 1.61, 0.23, 1.71, 0.72, 0.66, 2.46)
    for x in (-1.51, 1.51):
        p.box('sash', x, -1.61, 0.83, 1.04, 0.08, 0.78)
        p.box('oak', x, -1.67, 0.83, 0.07, 0.07, 0.78)
    for i in range(5):
        x, y = 1.5 + i, 1 + sin(i * 2)
        p = g.at(x, y, 2.67)
        p.cyl('bark', 0, 0, 0, 0.099, 2.9, 7)
        p.cyl('ash', 0, -0.29, 0.27, 0.21, 0.33, 9)
        for j in range(6):
            a = j * tau / 6
            p.rod('oak', (0, 0, 1.51 + j * 0.2), (0.7 * cos(a), 0.7 * sin(a), 3.67 + cos(2 * a)), 0.048, 5)


def raft(g):
    g.box('oak', 0, 0, 0, 10.4, 5.4, 2.23)
    g.box('slate', 0, 0, 2.23, 10.67, 5.59, 0.19)
    for j in range(9):
        x = 1.09 * (j - 4)
        p = g.at(x, 0, 2.42)
        for side in SIDES:
            p.rod('ash', (0, 0.1 * side, 0.53), (0, 2.42 * side, 0.53), 0.51, 12)
            for y in (0.37, 1.92):
                p.rod('steel', (0, y * side, 0.53), (0, (y + 0.12) * side, 0.53), 0.52, 12)
        p.box('pine', 0, 0, 1.03, 0.95, 4.45, 0.096)
    for side in SIDES:
        g.box('oak', 0, side * 1.64, 3.55, 9.8, 0.22, 0.2)


def register(g, tilted=False):
    """Interpreted open and sloping sample mounts after W-184."""
    g.box('walnut', 0, 0, 0, 13.8, 4.96, 0.18)
    for x in (-6, 0, 6):
        if tilted:
            g.box('oak', x, 0.4, 0.18, 0.28, 0.55, 9.28)
        else:
            g.lathe(
                'oak',
                x,
                0,
                [
                    (0.42, 0.18),
                    (0.42, 0.59),
                    (0.31, 0.64),
                    (0.24, 2.29),
                    (0.33, 2.39),
                    (0.24, 2.52),
                    (0.45, 2.74),
                    (0.36, 3.26),
                ],
                10,
            )
    if tilted:
        for i in range(10):
            x = (i - 4.5) * 1.28
            for j in SIDES:
                # Upright and angled boards present two levels to the aisle.
                q = g.at(x, j * 0.9, angle=pi / 2 if j > 0 else -pi / 2)
                q.extrude(WOOD[i % 8], [(-0.78, 0.25), (-0.58, 0.25), (0.74, 4.76), (0.54, 4.76)], 0, 1.21)
                q.box('ivory', 0.47, 0, 4.73, 0.29, 0.83, 0.17)
                q.extrude('ash', [(-0.32, 9.1), (0.49, 5.11), (0.67, 5.11), (-0.14, 9.1)], 0, 1.21)
                if not g.fast:
                    q.box('walnut', 0.24, 0, 5.68, 0.19, 0.81, 0.11)
                    for j1 in range(3):
                        q.box('brass', 0.36 - j1 * 0.142, 0, 6.32 + j1 * 0.71, 0.14, 0.68, 0.11)
        for x in (-6.6, 6.6):
            g.box('oak', x, 0, 0.17, 0.36, 1.86, 9.65)
        g.box('walnut', 0, 0, 9.15, 13.88, 2.78, 0.62)
        g.box('walnut', 0, 0, 4.72, 13.74, 3.36, 0.42)
        for x in (-6.6, 6.6):
            g.lathe('ash', x, 0, [(0.34, 9.75), (0.24, 9.93), (0.37, 10.24), (0.08, 10.83)], 8)
    else:
        g.box('oak', 0, 0, 3.26, 13, 4.1, 0.27)
        for i in range(9):
            x = (i - 4) * 1.4
            g.cyl('bark', x, 0, 3.53, 0.65, 1.12 + 0.48 * cos(i), 10)
            g.cyl(WOOD[i % 8], x, 0, 4.65 + 0.48 * cos(i), 0.62, 0.06, 10)
            for y in SIDES:
                g.box('ivory', x, 1.22 * y, 3.53, 0.78, 0.38, 0.03)


def white_oak(g):
    # T-284 pyramid of 4 to 5 ft white oak samples.
    for k in range(3):
        for j in range(3 - k):
            timber(g.at((j - 1 + 0.5 * k) * 4.48, 0, 3.88 * k), 4.48, 3.7, 'ash', True)


def ware(g):
    g.box('walnut', 0, 0, 0.02, 13.32, 3.22, 0.28)
    for i in SIDES:
        g.box('oak', i * 6.34, 0, 0.3, 0.42, 2.68, 8.33)
    for j in range(4):
        z = 0.3 + j * 2.08
        g.box('ash', 0, 0, z, 12.61, 2.48, 0.133)
        for i in range(6):
            p = g.at((i - 2.5) * 1.98, 0, z + 0.13)
            if j % 2:
                p.lathe(WOOD[i], 0, 0, [(0.66, 0.01), (0.86, 1.52), (0.73, 1.52), (0.54, 0.17)], 12, False)
                for h in (0.23, 1.26):
                    p.cyl('steel', 0, 0, h, 0.71 + h * 0.135, 0.091, 12)
            else:
                for k in range(3):
                    p.at(z=k * 0.33).lathe(
                        WOOD[(i + k) % 8],
                        0,
                        0,
                        [(0.51, 0), (0.79, 0.2), (0.91, 0.52), (0.86, 0.52), (0.58, 0.1)],
                        12,
                    )


def sled(g):
    # W-185. The number of logs and the frame are illustrative.
    for t in SIDES:
        p = g.at(2.8 * t, 0, angle=pi / 2)
        p.extrude(
            'oak',
            [(-12.5, 0.01), (11.4, 0.01), (12.9, 1.16), (12.43, 1.49), (11.14, 0.52), (-12.5, 0.52)],
            0,
            0.46,
        )
        for y in (-8.1, 8.1):
            g.box('oak', 2.78 * t, y, 0.52, 0.53, 0.86, 0.55)
            g.box('bark', 5.69 * t, y, 1.16, 0.38, 0.34, 9.21)
        g.box('oak', 0, 8.1 * t, 1.07, 12.28, 0.8, 0.56)
    for k in range(6):
        for i in range(6 - k // 2):
            p = g.at(1.79 * (i - 2.5 + 0.5 * (k // 2)), 0, 1.63 + k * 1.72)
            timber(p, 1.73, 22.7 + 0.6 * sin(i + 1.4 * k), WOOD[(i + k) % 8])
    for t in SIDES:
        g.chain(
            'umber',
            [
                (-5.65, 6 * t, 1.64),
                (-5.44, 6 * t, 7.78),
                (-3.13, 6 * t, 11.97),
                (3.13, 6 * t, 11.97),
                (5.44, 6 * t, 7.78),
                (5.65, 6 * t, 1.64),
            ],
            0.082,
        )


def gate(g):
    """A timber arch carrying an exhibitor name. Exact joinery unknown."""
    for t in SIDES:
        x = 5.56 * t
        g.box('walnut', x, 0, 0.01, 1.55, 1.42, 0.38)
        g.box('oak', x, 0, 0.39, 1.22, 1.17, 2.28)
        g.box('birch', x, 0, 2.67, 1.42, 1.29, 0.22)
        g.lathe(
            'cedar',
            x,
            0,
            [
                (0.46, 2.89),
                (0.51, 3.31),
                (0.38, 3.46),
                (0.32, 11.8),
                (0.51, 11.9),
                (0.38, 12.18),
                (0.49, 12.52),
            ],
            10,
            False,
        )
        g.box('walnut', x, 0, 12.52, 1.31, 1.22, 0.42)
        g.box('oak', x, 0, 12.94, 1.62, 1.43, 0.42)
        g.rod('oak', (x, 0, 8.84), (2.89 * t, 0, 11), 0.136)
        swag(g, x, 0.03, 11.32, 1.64, 4.97, 'red')
        swag(g, x, -0.12, 11.42, 1.12, 4.39, 'ivory')
    g.box('oak', 0, 0, 11.08, 10.62, 0.68, 1.37)
    g.box('walnut', 0, 0, 12.45, 11.37, 1.07, 0.28)
    g.box('ash', 0, 0, 10.88, 11.17, 0.84, 0.20)


def build(s):
    """Exhibitor aisles at ±80 and ±144 ft. Route around axial display at r=13."""
    s.part(
        AXIS,
        'Center pyramid • California redwood',
        pyramid,
        FRONT,
        tilt=pi,
        note='Half disk 14 ft across. Age and historical girth labels omitted. '
        'Crossing bamboo shortened to clear the model framing. Orientation inferred.',
    )
    s.sign(AXIS, 'GLADSTONE’S AX', -2.25, 2.96, 7.38, 0.32, pi, 'ivory', FRONT)
    s.shot('Center pyramid', (-2.4, 24, 5.8), (0, 0, 4.91), 40, FRONT)
    s.shot('Nave', (-4, 116, 5.43), (3, 0, 10.23), 24, 'W-184 ' + FRONT)
    s.part(
        VISIT,
        'Québec • timber portal',
        quebec,
        CANADA,
        -19,
        -70,
        note='SH-317. Simplified drapery, shield and sample count. Southern position within Canada inferred.',
    )
    for label, y, z, size in [('QUEBEC', -70.69, 9.72, 1.29), ('CANADA', -70.69, 8.66, 0.76)]:
        s.sign(VISIT, label, -19, y, z, size, 0, 'ivory', CANADA)
    s.shot('Quebec', (-3, -90, 5.54), (-19, -69, 7.78), 24, CANADA)
    s.part(
        VISIT,
        'Siam • curved display court',
        siam,
        SIAM,
        -19,
        -126,
        note='SH-315. Cabinet forms, drapery and emblem simplified. Orientation inferred.',
    )
    s.sign(VISIT, 'SIAM', -23.314, -122.056, 8.39, 1.28, pi / 4, 'ivory', SIAM)
    s.shot('Siam', (-2, -142, 5.4), (-19, -126, 5.23), 28, SIAM)

    def put(name, func, sources, x, y, angle=0, note=''):
        refs = sources + ' ' + PLAN
        layer = NORTH if y > 0 else SOUTH
        s.part(layer, name, func, refs, x, y, tilt=angle, note=note)

    def title(name, x, y, a, sources):
        put('Portico • ' + name, gate, sources, x, y, a, 'Name boards inferred from the plan.')
        s.sign(
            NORTH if y > 0 else SOUTH,
            name,
            x + 0.389 * sin(a),
            y - 0.389 * cos(a),
            11.73,
            min(1.31, 13.17 / len(name)),
            a,
            'ivory',
            sources + ' ' + PLAN,
        )

    def show(plot, refs, positions):
        for x, y, a, k in positions:
            builder = {
                'boards': lambda g: cabinet(g, 'boards'),
                'rounds': lambda g: cabinet(g, 'rounds'),
                'cones': lambda g: cabinet(g, 'cones'),
                'herbs': lambda g: cabinet(g, 'herbs'),
                'rack': lambda g: register(g, True),
                'table': register,
            }[k]
            put(
                plot + ' • ' + k,
                builder,
                refs + ' D1-1109 W-184',
                x,
                y,
                a,
                'Display type and arrangement indicative. A selection of the collection.',
            )

    e, w = pi / 2, -pi / 2
    # D1 and NUT agree on the four plots immediately around the center.
    ref = 'NUT-42 NUT-44 W-185'
    put(
        'Australia • 9 ft stockade and cedar',
        stockade,
        ref,
        -21,
        23,
        note='Cedar 6 ft across and 9 ft long. Enclosure footprint and lettering interpreted.',
    )
    s.sign(NORTH, 'AUSTRALIA', -12.33, 23, 9.73, 1.24, e, 'ivory', ref + ' ' + PLAN)
    s.shot('Stockade', (3, 27, 6.4), (-21, 23, 5.01), 22, ref + ' ' + PLAN)
    show('Australia', ref, [(-50, 24, e, 'boards'), (-64, 23, e, 'rounds'), (-76, 27, e, 'boards')])
    ref = 'NUT-44 W-185'
    put('Michigan • sugar camp miniature', camp, ref, 19, 35, w)
    put('Michigan • loaded sled', sled, ref, 27, 58)
    title('MICHIGAN', 13, 25, w, ref)
    show(
        'Michigan',
        ref,
        [(27, 16, 0, 'table'), (13, 56, w, 'rounds'), (52, 57, w, 'boards'), (52, 37, w, 'table')],
    )
    s.shot('Michigan', (4, 39, 6.82), (27, 50, 5.48), 26, ref + ' ' + PLAN)
    ref = 'NUT-45 W-184 W-185'
    put('Washington • Seattle fir', lambda g: timber(g, 7, 24, 'ash', True), ref, 77, 47)
    title('WASHINGTON', 69, 49, w, ref)
    s.shot('Seattle fir', (67, 32, 6.17), (77, 42, 4), 23, ref + ' ' + PLAN)
    show(
        'Canada',
        'NUT-44 T-284 W-187',
        [
            (-20, -20, e, 'table'),
            (-17, -36, e, 'rounds'),
            (-32, -27, e, 'boards'),
            (-33, -59, e, 'rack'),
            (-49, -27, e, 'rounds'),
            (-49, -56, e, 'boards'),
        ],
    )
    title('CANADA', -11, -26, e, 'DC-N32 W-187')
    show(
        'West Virginia',
        'W-185 NUT-45',
        [
            (23, -23, 0, 'table'),
            (14, -36, w, 'rack'),
            (15, -60, w, 'boards'),
            (29, -50, w, 'rounds'),
            (51, -35, w, 'table'),
            (51, -59, w, 'rack'),
        ],
    )
    title('WEST VIRGINIA', 12, -22, w, 'W-185 NUT-45')
    # North aisle, foreign exhibitions on the west and states on the east.
    ref = 'NUT-42 W-186'
    put('Brazil • rustic pavilion', rustic, ref, -23, 98, e)
    s.sign(NORTH, 'BRAZIL', -14.59, 98, 13.22, 1.43, e, 'ivory', ref + ' ' + PLAN)
    s.shot('Brazil', (4, 106, 6.17), (-20, 98, 7.38), 21, ref + ' ' + PLAN)
    put('Oregon • pavilion and spruce disk', lambda g: rustic(g, True), 'NUT-44 NUT-45', 50, 225)
    s.sign(NORTH, 'OREGON', 50, 216.59, 13.22, 1.43, 0, 'ivory', 'NUT-44 NUT-45 ' + PLAN)

    def grove(g):
        for i in range(9):
            bamboo(g, 2.42 * cos(i * 2.4), 2.42 * sin(i * 2.4), 14 + 5 * sin(i), 0.22 + i * 0.036)
        for z in (2, 6):
            g.band('oak', 2.96, z, 0.16, 0.38, 26)

    put('Japan • bamboo', grove, 'NUT-42', -19, 225)
    title('JAPAN', -12, 226, e, 'NUT-42')
    put('Kentucky • white oak pyramid', white_oak, 'T-284', 23, 126, e)
    s.shot('White oak', (0, 134, 5.61), (23, 126, 6.36), 30, 'T-284 ' + PLAN)
    title('MEXICO', -11, 59, e, 'NUT-42 W-185')
    title('PENNSYLVANIA', 11, 226, w, 'NUT-44')
    for plot, ref, x, y, k in [
        ('Mexico', 'NUT-42 W-185', -24, 60, 'boards'),
        ('Argentine Republic', 'T-284 W-187', -24, 127, 'rounds'),
        ('Germany', 'W-187', -25, 162, 'rack'),
        ('Paraguay', 'T-284 W-187', -23, 187, 'table'),
    ]:
        show(plot, ref, [(x, y, e, k), (-51, y, e, k), (-72, y, e, 'table' if k != 'table' else 'rounds')])
    show('Brazil', 'NUT-42 W-186', [(-51, 98, e, 'rounds'), (-73, 98, e, 'boards')])
    show('Mexico', 'NUT-42 W-185', [(-65, 58, e, 'rack')])

    def paraguay(g):
        for j in range(2):
            for i in range(7):
                r = 0.75 + 0.25 * sin(i * 3 + j)
                g.cyl('bark', 2.2 * (i - 3), j * 2.38, 0, r, 3.24, 12)
                g.cyl(WOOD[i], 2.2 * (i - 3), j * 2.38, 3.24, 0.97 * r, 0.041, 12)

    put('Paraguay • metre billets', paraguay, 'T-284', -12, 187, e)
    show('Japan', 'NUT-42 W-186', [(-27, 227, e, 'boards')])
    show('India', 'T-284', [(-71, 220, 0, 'boards'), (-71, 237, 0, 'table')])
    for plot, refs, x, y, k in [
        ('Pennsylvania', 'NUT-44', 24, 225, 'rounds'),
        ('Virginia', 'W-186', 74, 224, 'boards'),
        ('Louisiana', 'NUT-45', 70, 187, 'rounds'),
        ('Spain', 'W-186', 22, 187, 'boards'),
        ('Nebraska', 'T-284', 72, 161, 'rack'),
        ('Minnesota', 'W-186', 23, 161, 'rounds'),
        ('Kentucky', 'NUT-44', 51, 126, 'herbs'),
        ('Wisconsin', 'T-284', 75, 122, 'herbs'),
        ('Wisconsin', 'NUT-45', 75, 98, 'rounds'),
        ('Ohio', 'T-284', 22, 98, 'herbs'),
        ('North Dakota', 'T-284', 52, 98, 'rack'),
    ]:
        show(plot, refs, [(x, y, w, k)])
    # Southern courts and trade exhibits.
    put('Russia • barrel raft', raft, 'NUT-44', -73, -33, e)
    show('Russia', 'NUT-44', [(-73, -57, e, 'rounds'), (-73, -15, e, 'boards')])
    show('Missouri', 'NUT-45 W-184', [(75, -39, w, 'boards'), (75, -61, w, 'rounds')])
    show('France', 'NUT-44', [(-14, -99, e, 'cones'), (-29, -98, e, 'boards'), (-48, -99, e, 'rack')])
    show('Colorado', 'NUT-44', [(-72, -99, e, 'rounds')])
    title('CONNECTICUT', -44, -126, e, 'SH-315 W-187')
    show('Connecticut', 'W-187', [(-52, -126, e, 'boards')])
    show('Idaho', 'NUT-44', [(-21, -191, e, 'rounds')])
    show('North Carolina', 'T-284', [(14, -99, w, 'herbs'), (29, -99, w, 'rack'), (53, -99, w, 'boards')])
    show('Indiana', 'W-187', [(22, -126, w, 'table')])
    show('California', 'NUT-45 T-284', [(16, -162, w, 'boards'), (53, -162, w, 'rounds')])
    put('California • giant firs', lambda g: timber(g, 6.35, 16, 'cedar', True), 'NUT-45', 29, -163)
    title('CALIFORNIA', 11, -163, w, 'NUT-45')
    show('New York • American Museum', 'T-285 NUT-45', [(76, -98, w, 'rounds'), (76, -126, w, 'rounds')])
    for plot, y in [('Utah', -163), ('Trinidad', -190)]:
        show(plot, 'W-187', [(76, y, w, 'table')])
    for t in SIDES:
        for x in (21, 49, 73):
            for y in (-218, -235):
                if x == 73 and y == -218:
                    continue
                put('South aisle • woodenware', ware, 'W-187 D1-1109', t * x, y)
    s.shot('Woodenware', (0, -230, 5.68), (23, -218, 4.45), 33, 'W-187 D1-1109 ' + PLAN)
