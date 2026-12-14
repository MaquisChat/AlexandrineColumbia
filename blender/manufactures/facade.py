"""Manufactures facades. Feet, X right and Y into a south-facing elevation.

D1 p224 fixes the envelope and four principal archways. Other dimensions,
including the bay counts and recesses, follow the provisional fit in wings.js.
P2-003 is the template for all four portals and P2-005 for both faces of each
corner. Relief figures and eagles are studies of the masses in those plates.
"""

from math import cos, pi, sin, sqrt, tau

WALL = '01 • Arcades and flags'
DOORS = '02 • Triumphal arches and corner pavilions'
BAYS = 'P2-003 P2-002 P2-001 D1-224'
MAIN = 'P2-003-XL D1-224 P2-003'
CORNER = 'P2-005-XL D1-224 P2-005 P2-002'
SIDES = (-1, 1)


def arch(g, r, z, top, front, back, n=32, rise=None):
    """A through opening, with masonry above the springing and a returned soffit."""
    rise = r if rise is None else rise
    n = n // 2 if g.fast else n
    section = [(-r * cos(pi * i / n), z + rise * sin(pi * i / n)) for i in range(n + 1)]
    section += [(r, top), (-r, top)]
    g.extrude('staff', section, (front + back) / 2, back - front)


def panel(g, w, h, relief=0.28):
    """Recessed field and two fillets, origin at bottom centre."""
    g.box('limestone', 0, 0, 0, w, 0.18, h)
    if g.fast:
        return
    t = min(0.42, 0.07 * w)
    for side in SIDES:
        g.box('marble', side * (w - t) / 2, -0.09, 0, t, relief, h)
    for z in (0, h - t):
        g.box('marble', 0, -0.09, z, w - 2 * t, relief, t)
    g.box('staff', 0, -0.08, 1.5 * t, w - 3 * t, 0.12, h - 3 * t)


def leaf(g, x, y, z, w, h, bend, relief):
    """Faceted cast frond with a raised central vein."""
    base = (x, y, z)
    end = (x + bend, y, z + h)
    outer = (x + 0.61 * bend, y - relief, z + 0.61 * h)
    left = (outer[0] - w / 2, y, outer[2])
    right = (outer[0] + w / 2, y, outer[2])
    g.mesh('marble', [base, right, end, left, outer], [(i, (i + 1) % 4, 4) for i in range(4)])


def flower(g, x, y, z, r, n=10):
    def ring(i, radius, depth):
        t = i * tau / n
        return (x + radius * r * cos(t), y - depth * r, z + radius * r * sin(t))

    pts = [(x, y - 0.23 * r, z)]
    for i in range(n):
        pts.extend((ring(i, 0.68, 0), ring(i + 0.5, 1, 0), ring(i + 0.5, 0.54, 0.44)))
    faces = []
    for i in range(n):
        j, k = 3 * i + 1, 3 * ((i + 1) % n) + 1
        faces.extend(((0, j, j + 2), (j, j + 1, j + 2), (j + 1, k, j + 2), (k, 0, j + 2)))
    g.mesh('marble', pts, faces)


def window(g, r, z, bottom):
    """True semicircular head with two primary mullions to the intrados."""
    n = 12 if g.fast else 24
    points = [(-r, bottom), (r, bottom)]
    points.extend((r * cos(i * pi / n), z + r * sin(i * pi / n)) for i in range(n + 1))
    g.extrude('window', points, 0, 0.18)
    g.box('staff', 0, 0, z - 0.35, 2 * r, 0.94, 0.7)
    for side in SIDES:
        g.box('sash', side * r / 3, 0, bottom, 0.5, 0.86, z - bottom + 0.943 * r)
    if g.fast:
        return
    for i in (-5, -4, -3, -1, 0, 1, 3, 4, 5):
        g.box('sash', i * r / 6, 0, bottom, 0.12, 0.3, z - bottom + r * sqrt(1 - (i / 6) ** 2))
    for i in range(1, 4):
        g.box('sash', 0, 0, bottom + i * (z - bottom) / 4, 2 * r, 0.38, 0.14)
    for f in (0.33, 0.67):
        g.box('sash', 0, 0, z + f * r, 2 * r * sqrt(1 - f * f), 0.38, 0.14)


def doors(g, r):
    g.box('glass', 0, 0, 0, 2 * r, 0.45, 16.65)
    for i in range(-2, 3):
        g.box('bronze', i * r / 2, 0, 0, 0.33, 0.87, 12.3)
    for z in (0, 3.4, 9.9, 12.3):
        g.box('sash', 0, 0, z, 2 * r, 0.75, 0.4)
    if not g.fast:
        for i in (-1.5, -0.5, 0.5, 1.5):
            g.box('oak', i * r / 2, 0, 0.4, r / 2 - 0.32, 0.59, 3)
            g.box('walnut', i * r / 2, 0, 0.85, r / 2 - 1.15, 0.69, 2.08)
            handle = (1 if i > 0 else -1) * r * (0.55 if abs(i) > 1 else 0.45)
            g.box('brass', handle, -0.35, 4, 0.18, 0.28, 1.1)


def bay(g, pitch):
    """Two stacked openings per bay. The doors are closed at the rear."""
    r = pitch * 0.366
    for side in SIDES:
        g.box('staff', side * (pitch / 2 + r) / 2, 7.8, 0, pitch / 2 - r, 12.4, 53)
    arch(g, r, 12.6, 17, 1.6, 14, n=16, rise=3.4)
    doors(g.at(y=13.65), r)
    g.box('staff', 0, 7.8, 17, 2 * r, 12.4, 5.4)
    g.box('limestone', 0, 7.25, 16.85, pitch, 13.9, 0.62)
    g.box('marble', 0, 7.25, 20.45, pitch, 14.3, 0.81)
    arch(g, r, 40, 53, 1.6, 14)
    window(g.at(y=5.8), r, 40, 22.4)
    g.arc('marble', 0, 1.2, 40, r, 1.44, 1.08, n=28)
    g.extrude('marble', [(-0.71, 50), (0.71, 50), (1.23, 52.93), (-1.23, 52.93)], 0.56, 2.15)
    g.box('staff', 0, 7.8, 53, pitch, 12.4, 7.7)
    g.box('marble', 0, 7, 52.9, pitch, 14.5, 0.87)
    g.box('limestone', 0, 7, 57.2, pitch, 14.5, 1.81)
    g.box('marble', 0, 6, 59, pitch, 16, 1.7)
    g.box('marble', 0, 6.2, 65.2, pitch, 15.6, 0.8)
    g.box('shadowstone', 0, 10, 60.7, pitch, 8, 4.5)
    if g.fast:
        g.box('limestone', 0, 0.62, 60.7, pitch, 0.72, 4.5)
        return
    g.arc('limestone', 0, 0.84, 40, r, 0.36, 1.52, n=32)
    g.arc('marble', 0, 14, 40, r, 0.85, 1.26, n=32)
    for side in SIDES:
        g.box('marble', side * (r + 0.38), 14, 22.4, 0.76, 1.26, 17.6)
    for i in range(7):
        x = (i - 3) * pitch / 7
        g.box('staff', x, -0.47, 57.72, 1.63, 2.65, 1.32)
        for side in SIDES:
            g.rod('staff', (x - side * pitch / 14, 0.51, 60.7), (x + side * pitch / 14, 0.51, 65.2), 0.27, 5)
    for i in range(13):
        g.box('marble', (i - 6) * pitch / 13, -0.34, 56.85, 0.82, 1.27, 0.55)
    g.box('staff', 0, 0.33, 56.64, pitch, 3.24, 0.4)


def pier(g):
    g.box('limestone', 0, 0.55, 0, 5.44, 3.28, 1.9)
    g.box('staff', 0, 0.64, 1.9, 4.73, 2.6, 37)
    g.box('marble', 0, 0.28, 38.9, 6.31, 3.25, 1.22)
    g.box('staff', 0, 14.13, 0, 3.7, 1.81, 54.4)
    g.box('staff', 0, 0.21, 60.7, 4.2, 4.5, 5.3)
    g.lathe('marble', 0, 0.21, [(1.8, 66), (0.83, 67), (1.56, 68), (1, 69), (0.37, 69.48)], 10)
    g.cyl('bronze', 0, 0.21, 69.45, 0.18, 15, 8)
    if g.fast:
        return
    for side in SIDES:
        leaf(g, side * 1.24, -0.66, 36.43, 1.9, 2.6, 0.68 * side, 0.94)
        leaf(g, side * 1.37, 1.56, 45.3, 2.42, 6.65, 3.15 * side, 1.39)
        leaf(g, side * 1.04, 0.27, 66, 1.61, 2.73, side * 1.11, 0.92)
    flower(g, 0, 1.58, 48.63, 2.79)
    flower(g, 0, 1.58, 55.36, 1.46, 8)
    g.box('marble', 0, 0, 65.54, 4.65, 4.86, 0.86)
    g.oval('brass', 0, 0.21, 84.4, 0.31, 0.31, 0.46, 8)


def order(g, base, neck, r):
    """Fluted Corinthian order with two tiers of leaves and curled volutes."""
    g.box('limestone', 0, 0.66, 0, 3.31 * r, 3.79 * r, base - 1.8)
    g.box('marble', 0, 0.66, 0.76, 3.4 * r, 4 * r, 0.82)
    g.box('marble', 0, 0.66, base - 1.8, 3.58 * r, 4.1 * r, 1.3)
    panel(g.at(0, 0.66 - 1.9 * r, 2.42), 2.66 * r, base - 5.11)
    if not g.fast:
        g.box('staff', 0, 0.66, base - 2.49, 3.43 * r, 3.91 * r, 0.72)
        g.box('staff', 0, 0.4, base - 0.53, 3.08 * r, 3.26 * r, 0.68)
    g.lathe(
        'marble',
        0,
        0,
        [
            (r * w, base + h)
            for w, h in [(1.36, -0.52), (1.36, 0.14), (1.18, 0.43), (1.23, 0.72), (1.22, 1), (1, 1.28)]
        ],
        28,
    )
    if g.fast:
        g.lathe('marble', 0, 0, [(r, base + 1.26), (0.85 * r, neck)], 36)
    else:
        # Narrow flat fillets separate the concave flute profiles.
        flute = [(0.03, 1), (0.19, 0.956), (0.5, 0.93), (0.81, 0.956), (0.97, 1)]
        n = 24 * len(flute)
        points = []
        for z, k in ((base + 1.26, 1), (base + 11, 0.994), (neck, 0.85)):
            for i in range(24):
                for f, w in flute:
                    a = (i + f) * tau / 24
                    points.append((r * w * k * cos(a), r * w * k * sin(a), z))
        g.mesh(
            'marble',
            points,
            [(i + j, i + (j + 1) % n, i + n + (j + 1) % n, i + j + n) for i in (0, n) for j in range(n)],
        )
    g.lathe(
        'staff',
        0,
        0,
        [
            (r * w, neck + r * h)
            for w, h in [(0.88, -0.04), (1, 0.03), (1, 0.1), (0.87, 0.17), (1.06, 1.12), (1.36, 1.64)]
        ],
        24,
    )
    g.box('marble', 0, 0, neck + 1.61 * r, 2.97 * r, 2.97 * r, 0.39 * r)
    if g.fast:
        return
    for i in range(12):
        leaf(g.at(angle=tau * i / 12), 0, -0.95 * r, neck + 0.15 * r, 0.72 * r, r, 0, 0.52 * r)
        leaf(g.at(angle=tau * (i + 0.5) / 12), 0, -1.08 * r, neck + 0.45 * r, 0.72 * r, 1.1 * r, 0, 0.54 * r)
    for i in range(4):
        p = g.at(angle=i * pi / 2)
        flower(p, 0, -1.38 * r, neck + 1.4 * r, 0.39 * r, 8)
        for side in SIDES:
            q = p.at(side * r, -1.21 * r, neck + 1.22 * r, mirror=side < 0)
            q.arc('marble', 0, 0, 0, 0.27 * r, 0.19 * r, 0.56 * r, -0.54 * pi, 1.24 * pi, n=14)
            q.oval('staff', 0, 0, 0, 0.23 * r, 0.33 * r, 0.23 * r, 8)
            leaf(q, -0.72 * r, 0.05 * r, -0.92 * r, 0.49 * r, 0.85 * r, 0.31 * r, 0.39 * r)


def surround(g, r, z, y, large=True):
    n = 40 if large else 24
    k = 1 if large else 0.62
    g.arc('marble', 0, y, z, r, 2.39 * k, 1.15 * k, n=n)
    if not g.fast:
        g.arc('staff', 0, y - 0.44 * k, z, r, 0.44 * k, 1.28 * k, n=n)
        g.arc('limestone', 0, y - 0.56 * k, z, r + 0.97 * k, 0.39 * k, 0.64 * k, n=n)
        g.arc('marble', 0, y - 0.48 * k, z, r + 1.91 * k, 0.39 * k, 1.56 * k, n=n)
    key = [(-1.38 * k, z + r), (1.38 * k, z + r), (2 * k, z + r + 2.8 * k), (-2 * k, z + r + 2.8 * k)]
    g.extrude('marble', key, y - 0.54 * k, 2.69 * k)


def vault(g, r, z, start, end, n, rows):
    """Profiled plaster coffers and ribs concentric with the through arch."""

    def point(i, j, radius):
        t = pi * i / n
        return -radius * cos(t), start + (end - start) * j / rows, z + radius * sin(t)

    if g.fast:
        for y in (start, (start + end) / 2, end):
            g.arc('limestone', 0, y, z, r - 0.12, 0.55, 0.8, n=24)
        return
    for i in range(n):
        for j in range(rows):
            pts = []
            for a, d in ((0.05, 0.38), (0.12, 0.38), (0.17, 0.19), (0.2, 0.15)):
                for u, v in ((a, a), (1 - a, a), (1 - a, 1 - a), (a, 1 - a)):
                    pts.append(point(i + u, j + v, r - d))
            faces = [
                (p + j0, p + (j0 + 1) % 4, p + 4 + (j0 + 1) % 4, p + 4 + j0)
                for p in (0, 4, 8)
                for j0 in range(4)
            ]
            g.mesh('marble', pts, [face[::-1] for face in faces])
            g.mesh('limestone', pts[-4:], [(3, 2, 1, 0)])
    for y in (start, end):
        g.arc('marble', 0, y, z, r - 0.31, 0.64, 0.64, n=40)


def figure(g):
    """Draped figure with one extended arm, modelled as a shallow cast.

    The pose and garment folds are suggestions. No identification of the
    different allegories is attempted.
    """
    if g.fast:
        leaf(g, 0, 0, 0, 5, 9, -0.6, 1.45)
        g.oval('marble', -0.7, 0, 9.25, 0.95, 0.81, 1.18, 8)
        return
    # Shift the axis through the hips and shoulders. Compress the back
    # into the wall, pleat the skirt more deeply at the hem.
    pts = []
    n = 36
    for x, z, rx, ry, fold in (
        (0.7, 0, 1.78, 0.82, 0.39),
        (0.18, 1.64, 1.51, 1, 0.29),
        (-0.27, 4.47, 1.16, 1.17, 0.22),
        (-0.51, 5.61, 0.93, 0.94, 0.16),
        (-0.45, 7.51, 1.47, 1.15, 0.12),
        (-0.56, 8, 0.55, 0.68, 0.05),
    ):
        for j in range(n):
            t = j * tau / n
            pts.append((x + (rx + fold * cos(9 * t)) * cos(t), -0.1 + (ry + fold * cos(9 * t)) * sin(t), z))
    g.mesh(
        'staff',
        pts,
        [
            (k + i, k + (i + 1) % n, k + (i + 1) % n + n, k + i + n)
            for k in range(0, len(pts) - n, n)
            for i in range(n)
        ],
        True,
    )
    g.oval('marble', -0.62, -0.21, 8.19, 0.51, 0.56, 0.73)
    g.oval('marble', -0.82, -0.46, 9.16, 0.92, 0.78, 1.21)
    g.oval('staff', -0.62, -0.19, 9.66, 1.12, 0.86, 0.89)
    g.oval('staff', 0.25, -0.28, 9.42, 0.59, 0.69, 0.68, 10)
    g.oval('marble', -1.26, -1.11, 9.07, 0.19, 0.22, 0.34, 8)
    g.chain('marble', [(-1.38, -0.4, 7.25), (-3.51, -0.72, 8.1), (-5.46, -0.44, 9.84)], 0.43)
    g.oval('marble', -5.46, -0.42, 9.84, 0.53, 0.43, 0.57, 8)
    g.chain('marble', [(0.44, -0.5, 7.46), (1.42, -0.8, 5.81), (-0.75, -1.11, 5.72)], 0.43)
    for i in range(3):
        g.chain(
            'marble',
            [(-1.56, -0.47, 7.56 - 0.42 * i), (-0.57, -1.31, 6.41 - 0.36 * i), (1.02, -0.53, 6.22 - 0.38 * i)],
            0.13,
            5,
        )


def spandrels(g, r, z, front):
    for side in SIDES:
        p = g.at(side * (r + 1.7), front - 0.03, z + 9.42, mirror=side < 0)
        figure(p)
        if not g.fast:
            for i in range(4):
                leaf(p, 0, 0, 5 + i * 0.77, 1.73, 7.6 - i * 0.74, -3.6 + i * 0.83, 1)
            flower(p, -2.03, 0, 11.63, 1.12, 8)


def cornice(g, width, z, front, n):
    g.box('marble', 0, front, z, width + 1.5, 3, 0.98)
    g.box('limestone', 0, front, z + 1, width + 1.26, 2.4, 0.8)
    g.box('marble', 0, front, z + 5.2, width + 1.66, 3.2, 0.94)
    g.box('shadowstone', 0, front, z + 6.14, width + 1.48, 3, 1.65)
    g.box('marble', 0, front, z + 7.79, width + 5, 8.3, 1.57)
    g.box('limestone', 0, front, z + 9.36, width + 3.4, 6.5, 0.86)
    if g.fast:
        return
    for i in range(n):
        x = width * ((i + 0.5) / n - 0.5)
        g.box('staff', x, front - 1.87, z + 6.18, 1.6, 3, 1.65)
        g.box('marble', x, front - 1.87, z + 7.31, 2.12, 3.8, 0.55)
    for i in range(3 * n):
        g.box('staff', width * ((i + 0.5) / (3 * n) - 0.5), front - 1.17, z + 4.31, 0.56, 1.16, 0.89)
    g.box('marble', 0, front, z + 2.83, width + 1.3, 2.73, 0.4)


def flag(g):
    """A shallow fold in two-sided cloth. Pattern and colours conjectural."""
    g.cyl('bronze', 0, 0, 0, 0.23, 32, 12)
    g.oval('brass', 0, 0, 32, 0.52, 0.52, 0.74, 10)
    seg = 6 if g.fast else 18
    for j, mat in enumerate(('crimson', 'ivory', 'flagblue')):
        pts = []
        for i in range(seg + 1):
            t = i / seg
            for k in (j, j + 1):
                pts.append(
                    (
                        15 * t,
                        t * 1.55 * sin(9 * t + 0.28 * k),
                        30 - 2.48 * k - t + 1.14 * t * sin(6 * t + 0.16 * k),
                    )
                )
        g.mesh(mat, pts, [(i, i + 1, i + 3, i + 2) for i in range(0, seg * 2, 2)], True)


def corner_flag(g):
    """The shared outside corner receives only one pole, as in P2-002."""
    g.lathe('staff', 0, 0, [(4.1, 0), (2.69, 1.8), (1.8, 2.4), (2.41, 4), (1.31, 5.16), (0.55, 5.91)], 18)
    if not g.fast:
        for i in range(8):
            leaf(g.at(angle=i * tau / 8), 0, -1.95, 0.5, 2.6, 4.56, 0, 1.63)
    flag(g.at(z=5))


def eagle(g):
    """Raised wings and globe seen along the west attic, P2-003."""
    g.box('staff', 0, 1.57, -5.87, 8.7, 7, 3.76)
    g.oval('staff', 0, 0, -2, 2.85, 2.85, 2.85, 16)
    g.oval('staff', 0, -0.43, 6, 2.53, 2.1, 4.85, 16)
    g.oval('marble', -0.63, -1.38, 10.77, 1.44, 1.32, 1.63, 14)
    g.extrude('marble', [(-3.09, 10), (-1.71, 10.49), (-1.43, 11.47), (-2.78, 11.26)], -1.92, 1.25)
    for side in SIDES:
        wing = g.at(mirror=side < 0)
        wing.rod('staff', (1, -1, 0.55), (1.45, -0.41, 4), 0.66)
        wing.extrude('staff', [(1, 4), (5, 9), (6, 16), (3, 11), (1, 9)], 0.43, 1.41)
        if g.fast:
            leaf(wing, 1, -0.34, 6, 3, 12, 5, 1)
            continue
        for i in range(8):
            # The longest primaries reach 18 feet above the feet.
            leaf(wing, 1.48 + 0.18 * i, -0.14, 4.62 + 0.54 * i, 1.81, 5.68 + 0.56 * i, 5.3 - 0.27 * i, 1.29)
            leaf(wing, 0.58 + 0.16 * i, -0.93, 4.69 + 0.51 * i, 1.27, 3.47, 2.9, 0.91)
        for i in range(3):
            wing.rod('marble', (0.66 + 0.34 * i, -1, 1), (0.51 + 0.44 * i, -1.87, 0.22), 0.18)


def main_gate(g):
    # Maintain a 40 ft clear span and an 80 ft crown beneath the finish.
    arch(g, 20.4, 60, 83, -4, 56, n=48)
    surround(g, 20, 60, -4)
    vault(g, 20.4, 60, -3.36, 55.36, 16, 10)
    surround(g.at(y=56, angle=pi), 20, 60, 0)
    spandrels(g, 20.4, 60, -4)
    for side in SIDES:
        p = g.at(mirror=side < 0)
        # The flank of the barrel has its own arched and glazed return.
        p.box('staff', 26.95, 26, 0, 5.88, 60, 60)
        p.box('staff', 50.555, 26, 0, 6.89, 60, 60)
        p.box('staff', 22.005, 26, 56, 4.01, 60, 4)
        p.box('staff', 37.2, 26, 60, 33.6, 60, 23)
        q = p.at(20, 26, angle=-pi / 2)
        for t in SIDES:
            jamb = q.at(20 * t)
            jamb.box('staff', 0, 2.005, 0, 20, 4.01, 56)
            panel(jamb.at(0, -0.09, 10.4), 12.6, 31.38)
            panel(jamb.at(0, -0.09, 45.12), 12.6, 8.84)
            if not g.fast:
                flower(jamb, 0, -0.36, 49.54, 3.66, 12)
                figure(jamb.at(0.68, -0.22, 29.49))
                for sign in SIDES:
                    leaf(jamb, 0, -0.21, 19.8, 3.87, 9, 3 * sign, 1.14)
                jamb.box('marble', 0, -0.41, 28.66, 6.68, 2, 0.93)
        arch(q, 10, 39, 56, 0, 4.01, 24)
        surround(q, 10, 39, 0, False)
        window(q.at(y=3.45), 10, 39, 16.5)
        doors(q.at(y=3.45), 10)
        q.box('staff', 0, 3.37, 15.9, 20, 1.4, 3.2)
        q.box('limestone', 0, 0, 54.6, 60, 1.36, 1.4)
        q.box('marble', 0, 0.23, 58.8, 60, 1.14, 1.2)
        # Subsidiary portals at the front, with blank inscription fields.
        h = p.at(38.5, -4)
        arch(h, 8.61, 37.39, 60, 0, 60, 24)
        surround(h, 8.61, 37.39, 0, False)
        vault(h, 8.61, 37.39, 0.47, 9.5, 12, 3)
        window(h.at(y=10), 8.61, 37.39, 16.5)
        doors(h.at(y=10), 8.61)
        panel(h.at(y=-0.17, z=55), 19.8, 24.35, 0.81)
        h.box('marble', 0, -0.56, 54.34, 20.54, 2.78, 1.28)
        if not g.fast:
            for i in range(-4, 5):
                h.box('limestone', i * 2, -0.56, 53.12, 1.1, 2.2, 1.24)
            for sign in SIDES:
                flower(h, sign * 6.75, -0.06, 48.6, 1.72)
                leaf(h, sign * 8.2, -0.04, 45, 1.4, 4.8, -sign * 2.1, 1.24)
                panel(h.at(sign * 8.57, 5, 9, angle=-sign * pi / 2), 8.74, 23)
    g.box('staff', 0, 26, 83, 108, 60, 34)
    g.box('marble', 0, 26, 91, 112, 66, 4.7)
    g.box('limestone', 0, 26, 95.7, 111, 64.6, 1.3)
    g.box('limestone', 0, 26, 117, 110, 63, 2)
    g.box('marble', 0, 26, 119, 112, 66, 3)
    cornice(g, 108, 83, -5.68, 32)
    panel(g.at(0, -4.14, 100), 42, 14.4, 0.88)
    for z in (99, 114.8):
        g.box('marble', 0, -4.25, z, 108, 1.78, 1.16)
    for side in SIDES:
        for x in (27, 50):
            p = g.at(side * x)
            p.box('staff', 0, -6.7, 83.49, 11.4, 6, 34.4)
            p.box('marble', 0, -6, 90.36, 13.54, 9.8, 3.48)
            p.box('limestone', 0, -6, 95.74, 12.14, 8.82, 1.35)
            p.box('marble', 0, -6, 115.4, 13.36, 10, 4.15)


def loggia(g):
    """One perpendicular face of the corner vestibule, P2-005.

    The paired smaller arches open into a shared chamber. No rear mural
    imagery has been guessed from the monochrome photograph.
    """
    arch(g, 18.9, 43.5, 68, -3, 19.1, n=40)
    surround(g, 18.9, 43.5, -3)
    vault(g, 18.9, 43.5, -2.39, 10.51, 18, 3)
    spandrels(g, 18.9, 43.5, -3)
    # Lunette with a reserved field for the painted program.
    lunette = [(16.6 * cos(i * pi / 24), 43.5 + 16.6 * sin(i * pi / 24)) for i in range(25)]
    g.extrude('limestone', lunette, 11.36, 0.46)
    g.arc('marble', 0, 11.19, 43.5, 16.6, 1.49, 0.93)
    g.arc('staff', 0, 15.22, 43.5, 16.76, 2.21, 7.76, n=40)
    g.box('staff', 0, 15.22, 37.65, 37.8, 7.76, 5.85)
    g.box('marble', 0, 14.73, 41.67, 37.8, 8.74, 1.83)
    g.box('staff', 0, 15.22, 0, 3.04, 7.76, 37.65)
    g.box('marble', 0, 14.95, 27.51, 4.27, 8.68, 1.1)
    for side in SIDES:
        p = g.at(mirror=side < 0)
        p.box('staff', 28.45, 8.05, 0, 19.1, 22.1, 68)
        p.box('staff', 17.79, 15.22, 0, 2.22, 7.76, 37.65)
        p.box('marble', 18.92, 4.45, 42, 2.27, 15, 1.5)
        jamb = p.at(18.85, 4.26, angle=-pi / 2)
        panel(jamb.at(z=8), 12.61, 31.77)
        if not g.fast:
            figure(jamb.at(0.36, -0.23, 25.1))
            jamb.box('marble', 0, -0.42, 24.2, 6.7, 1.89, 1.13)
            for t in SIDES:
                leaf(jamb, 0, -0.26, 17.2, 3.38, 7.51, t * 2.38, 1.32)
            flower(p, 9.1, 11.24, 39.67, 1.66, 9)
            for j in range(6):
                leaf(jamb, j * 2.33 - 5.83, -0.1, 39.9, 1.9, 2.24, 0, 0.88)
        arch(p.at(9.1), 7.58, 28.42, 37.65, 11.34, 19.1, 24)
        surround(p.at(9.1), 7.58, 28.42, 11.34, False)
        window(p.at(9.1, 14), 7.58, 28.42, 14.41)
        p.box('marble', 9.1, 14, 13.4, 15.16, 1.58, 1.23)
        # Attic projections over paired shafts.
        p.box('staff', 28.8, -1.54, 66.53, 18.4, 6.03, 27.47)
        p.box('marble', 28.8, -3.49, 93, 19.2, 5.61, 2)
        panel(p.at(28.8, -4.63, 80.6), 12.4, 11.3)
        flower(p, 28.8, -4.81, 86.2, 4.39, 16)
        p.box('marble', 28.8, -2.51, 94.98, 20, 10.1, 2.02)
    cornice(g, 76, 66.34, -4.44, 23)
    g.box('staff', 0, -1.86, 68, 76, 5.4, 26)
    for z in (77.36, 79.22, 92.4):
        g.box('marble', 0, -4.31, z, 76, 2.27, 0.81)


def cap(g):
    g.box('staff', 0, 0, 68, 76, 76, 26)
    g.box('limestone', 0, 0, 94, 78, 78, 1)
    g.box('marble', 0, 0, 95, 79, 79, 2)
    # The cornices and attic turn the exposed corner of the two loggias.
    for mat, z, h, d in (
        ('staff', 66.34, 27.66, 4.56),
        ('marble', 66.34, 0.98, 5.94),
        ('limestone', 67.34, 0.8, 5.64),
        ('marble', 71.54, 0.94, 6.04),
        ('shadowstone', 72.48, 1.65, 5.94),
        ('marble', 74.13, 1.57, 8.59),
        ('limestone', 75.7, 0.86, 7.69),
        ('marble', 77.36, 0.81, 5.445),
        ('marble', 79.22, 0.81, 5.445),
        ('marble', 92.4, 0.81, 5.445),
        ('marble', 93, 2, 6.295),
        ('marble', 95, 2, 7.56),
    ):
        g.box(mat, 38 + d / 2, -38 - d / 2, z, d, d, h)


def build(s):
    for a, long in ((0, False), (pi / 2, True), (pi, False), (-pi / 2, True)):
        half, y, count = (843.5, -393.5, 24) if long else (393.5, -843.5, 9)
        pitch = (half - 130) / count

        s.part(
            DOORS,
            'Principal barrel and attic',
            main_gate,
            MAIN,
            y=y,
            a=a,
            note='40 × 80 ft principal arch. Springing at 60 ft and passage depth of 60 ft inferred.',
        )
        for side in SIDES:
            for u in (27, 50):
                x = side * u
                s.part(
                    DOORS, 'Principal Corinthian order', lambda g: order(g, 17.58, 77.6, 3), MAIN, x, y - 6, a=a
                )
                s.part(
                    DOORS,
                    'Attic eagle and globe',
                    eagle,
                    MAIN,
                    x,
                    y - 10,
                    104,
                    a=a,
                    note='18 ft eagle. Raised wings and globe after P2-003, individual feathers interpretive.',
                )
                s.part(
                    DOORS,
                    'Portal standard',
                    flag,
                    'P2-001 P2-002',
                    x,
                    y - 4.4,
                    122,
                    a=a,
                    tilt=0.27 - a,
                    note='Illustrative cloth and colours.',
                )
            u = side * (half - 38)
            if not long:
                s.part(DOORS, 'Corner pavilion cap', cap, CORNER, u, y + 38, a=a, flip=side < 0)
                s.part(
                    DOORS,
                    'Corner standard',
                    corner_flag,
                    CORNER,
                    u + side * 33,
                    y + 5,
                    97,
                    a=a,
                    tilt=0.27 - a,
                    note='Illustrative cloth and colours.',
                )
            s.part(
                DOORS,
                'Corner loggia and twin doorways',
                loggia,
                CORNER,
                u,
                y,
                a=a,
                note='One face of a 97 ft corner pavilion. Lunette left plain, twin thresholds shown open.',
            )
            for t in SIDES:
                for dx in (24, 33.4):
                    s.part(
                        DOORS,
                        'Corner Corinthian order',
                        lambda g: order(g, 12.7, 61.1, 2.62),
                        CORNER,
                        u + t * dx,
                        y - 4.6,
                        a=a,
                    )
                if t != side:
                    s.part(
                        DOORS,
                        'Corner standard',
                        corner_flag,
                        CORNER,
                        u + t * 28.8,
                        y,
                        97,
                        a=a,
                        tilt=0.27 - a,
                        note='Illustrative cloth and colours.',
                    )
            # Separate meshes permit changing a single bay or pier in Blender
            # by making its data single-user. Pitch differs on the end walls.
            label = 'Long arcade' if long else 'End arcade'
            for i in range(count):
                x = side * (54 + (i + 0.5) * pitch)
                s.part(
                    WALL,
                    label,
                    lambda g, pitch=pitch: bay(g, pitch),
                    BAYS,
                    x,
                    y,
                    a=a,
                    note='Bay count, glazing bars and rear doors inferred. Upper and lower reveals after P2-003.',
                )
                if i:
                    s.part(WALL, 'Pier, relief and parapet finial', pier, BAYS, side * (54 + i * pitch), y, a=a)
    # The directory records the inscription but gives no measured position.
    heading = s.sign(DOORS, 'TO THE LIBERAL ARTS', 0, -848.16, 107.25, 3.53, 0, 'bronze', 'D1-365')
    heading['interpretation'] = (
        'South front identified by the approach on p. 365. Attic position and type estimated.'
    )
    s.view('West • view along the lagoon', (-706, -353, 24), (-393.5, 128, 42), 35, 'P2-003')
    s.view('Southwest • twin loggias', (-544, -1017, 16), (-355, -804, 57), 31, 'P2-005 P2-002')
    s.view('South • under the great arch', (-18, -995, 7), (0, -819, 77), 22, 'P2-003 D1-365')
