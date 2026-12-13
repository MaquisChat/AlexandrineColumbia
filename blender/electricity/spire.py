"""Tower at the crossing, local feet. Compare P2-030 and P2-031.

D1 pp. 662 and 677 support the Phoenix Glass display below the tower.
WI-322 and WI-323 describe a 32 ft pavilion, 82 ft tower and 8 × 4 ft lamp.
Use 82 ft overall including the lamp. The text does not define the datum.
The stepped apron extends beyond the cornice. The lamp pattern, sample
wares, exact distribution of red, white and blue lights and color timing
are interpretations. The prismatic lamp uses clusters for the tiny pieces.
"""

from itertools import pairwise
from math import cos, sin, tau

BAY = tau / 12
JEWELS = ('opal', 'amber', 'opal', 'emerald', 'opal', 'crystal', 'opal', 'crystal')
CIRCUITS = ('ruby', 'pearl', 'sapphire')
PAVILION_DIAMETER = 32
PAVILION_HEIGHT = 26


def _round(g, material, profile, count=96):
    g.lathe(material, 0, 0, profile, count)


def _twelve(g, material, profile):
    # Keep twelve flat fronts aligned with the case mullions at both LODs.
    g.at(angle=BAY / 2).lathe(material, 0, 0, profile, 24 if g.fast else 12, smooth=False)


def _vessel(g, k, high):
    """Sample silhouettes after P2-031. Centers of profiles start at shelf level."""
    if high:
        profiles = (
            [(0.32, 0), (0.54, 0.36), (0.46, 0.89), (0.21, 1.16), (0.42, 1.54)],
            [(0.32, 0), (0.47, 0.13), (0.42, 0.94), (0.28, 1.02)],
            [(0.15, 0), (0.38, 0.26), (0.4, 0.51), (0.26, 0.95), (0.09, 1.25)],
            [(0.31, 0), (0.53, 0.67), (0.44, 0.9), (0.58, 1.08)],
        )
        mat = ('crystal', 'skyglass', 'crystal', 'marble')[k % 4]
    else:
        profiles = (
            [(0.41, 0), (0.35, 0.19), (0.15, 0.57), (0.21, 0.68)],
            [(0.26, 0), (0.36, 0.32), (0.26, 0.62), (0.16, 0.63)],
            [(0.12, 0), (0.12, 0.14), (0.34, 0.28), (0.38, 0.61)],
            [(0.34, 0), (0.39, 0.21), (0.14, 0.52), (0.12, 0.71)],
            [(0.32, 0), (0.42, 0.45), (0.22, 0.42)],
        )
        mat = ('marble', 'crystal', 'celadon', 'crystal', 'staff')[k % 5]
    profile = profiles[k % len(profiles)]
    if g.fast:
        _round(g, mat, profile[:2] + profile[-1:], 6)
        return
    r, z = profile[-1]
    _round(g, mat, profile + [(r * 0.83, z), (r * 0.75, z - 0.16)], 12 if high else 8)
    if high:
        g.cyl('silver', 0, 0, z - 0.04, r + 0.01, 0.04, 12)


def _display(g):
    """Three treads surround the twelve-sided stepped glassware case."""
    for i in range(3):
        z = 0.54 * i
        r = 21 - 1.04 * i
        g.cyl('walnut', 0, 0, z, r - 0.11, 0.45, 120)
        _round(g, 'limestone', [(r, z + 0.45), (r, z + 0.5), (r - 0.09, z + 0.54)], 120)
        if not g.fast:
            g.band('bronze', r - 0.19, z + 0.38, 0.14, 0.08, 120)
    _twelve(g, 'marble', [(8.36, 1.62), (8.36, 3.97), (8.53, 4.05)])
    _twelve(g, 'bronze', [(8.49, 3.34), (8.49, 3.43)])
    _twelve(g, 'brass', [(8.62, 3.86), (8.62, 3.95)])
    _twelve(g, 'walnut', [(5.82, 4), (5.82, 18.96)])
    _twelve(g, 'silver', [(5.97, 9.94), (5.97, 13.62)])
    _twelve(g, 'steel', [(6.17, 13.69), (6.17, 19.05)])
    for z in [9.82, 13.59]:
        _twelve(g, 'brass', [(6.11, z), (6.21, z + 0.05), (6.21, z + 0.16)])
    for level in range(5):
        z = 4.06 + level * 1.245
        r = 8.57 if level in (0, 4) else 8.16
        _twelve(g, 'limestone' if level in (0, 4) else 'crystal', [(r, z), (r, z + 0.105)])
        _twelve(g, 'brass', [(r + 0.03, z), (r + 0.03, z + 0.048)])
    for i in range(12):
        a = g.at(angle=BAY * i)
        b = a.at(angle=BAY / 2)
        b.cyl('bronze', 0, 8.08, 4.05, 0.071, 5, 8)
        b.cyl('brass', 0, 6, 9.1, 0.075, 4.58, 8)
        for z in [4.18, 8.8]:
            b.cyl('brass', 0, 8.08, z, 0.12, 0.26, 8)
        if not g.fast:
            b.oval('opal', 0, 8.08, 9.28, 0.31, 0.31, 0.36, 10)
            a.box('brass', 0, 8.11, 2.59, 2.16, 0.05, 0.64)
            a.box('staff', 0, 8.15, 2.63, 2.08, 0.04, 0.56)
        for level in range(4):
            n = 2 if g.fast else 4
            for j in range(n):
                _vessel(
                    a.at((j - (n - 1) / 2) * 3.64 / n, 7.28, 4.17 + level * 1.245), i + level * 2 + j, False
                )
        for j in range(3 if not g.fast else 1):
            x = 0 if g.fast else 1.18 * (j - 1)
            _vessel(a.at(x, 7.1, 9.15), i + j, True)


def _column(g):
    # P2-031 shows a slender, plain shaft beneath a dark Ionic capital.
    _round(
        g,
        'marble',
        [
            (1.44, 0),
            (1.49, 0.16),
            (1.38, 0.35),
            (1.22, 0.44),
            (1.29, 0.59),
            (1.2, 0.77),
            (1.13, 0.84),
            (1.09, 6.5),
            (0.93, 15.88),
        ],
        36,
    )
    for r, z, h in [(1.36, 0.35, 0.1), (1.15, 0.84, 0.12), (1, 15.76, 0.14)]:
        g.cyl('brass', 0, 0, z, r, h, 24)
    _round(g, 'bronze', [(0.95, 15.87), (1.14, 16), (1.23, 16.48), (1.28, 16.91)], 24)
    g.box('bronze', 0, 0, 16.85, 3.05, 2.57, 0.54)
    g.box('gilding', 0, 0, 17.14, 3.22, 2.59, 0.1)
    for sign in (-1, 1):
        x = sign * 1.01
        g.rod('bronze', (x, -1.14, 16.53), (x, 1.14, 16.53), 0.49, 16)
        for side in (-1, 1):
            y = side * 1.16
            g.arc('gilding', x, y, 16.53, 0.35, 0.084, 0.11, 0, tau, 14)
            if not g.fast:
                g.chain(
                    'brass',
                    [
                        (
                            x + sign * (0.35 - 0.02 * j) * cos(0.46 * j),
                            y,
                            16.53 + (0.35 - 0.02 * j) * sin(0.46 * j),
                        )
                        for j in range(15)
                    ],
                    0.052,
                    5,
                )
    if not g.fast:
        for j in range(14):
            a = g.at(angle=tau * j / 14)
            a.oval('gilding', 0, 1.17, 16.46, 0.18, 0.09, 0.33, 8)


def _drop(g, z, key, pointed):
    """Brass caps above long inverted shades and small globes."""
    g.cyl('steel', 0, 0, z, 0.022, 19.14 - z, 6)
    _round(g, 'brass', [(0.156, z - 0.11), (0.158, z), (0.065, z + 0.16)], 8)
    if pointed:
        _round(
            g,
            key,
            [(0.033, z - 2.22), (0.34, z - 1.14), (0.409, z - 0.53), (0.32, z - 0.23), (0.12, z - 0.09)],
            12,
        )
        if not g.fast:
            g.cyl('brass', 0, 0, z - 0.25, 0.33, 0.048, 12)
            for j in range(6):
                g.at(angle=j * tau / 6).chain(
                    'crystal',
                    [(0, 0.34, z - 0.23), (0, 0.415, z - 0.56), (0, 0.35, z - 1.14), (0, 0.047, z - 2.17)],
                    0.018,
                    4,
                )
    else:
        g.oval(key, 0, 0, z - 0.48, 0.365, 0.365, 0.45, 10)


def _colonnade(g):
    """Open colonnade with pendant glass, dentils and ribbed white cap."""
    for i in range(12):
        a = g.at(angle=(i + 0.5) * BAY)
        _column(a.at(0, 16.1, 1.62))
        for j in range(5):
            if g.fast and j % 2:
                continue
            b = a.at(angle=(j + 1) * BAY / 6)
            _drop(b.at(0, 15.42), 15.74 + 0.21 * abs(2 - j), 'crystal' if j % 2 == 0 else 'opal', j % 2 == 0)
            if not g.fast:
                _drop(b.at(0, 12.61), 16.12 + (j % 3) * 0.4, JEWELS[(j + 3 * i) % 8], j == 1)
                _drop(b.at(0, 9.81), 15.19 + ((j * 7 + i) % 6) * 0.44, JEWELS[(i + 2 * j) % 8], False)
    g.cyl('walnut', 0, 0, 19, 17.76, 0.34, 96)
    _round(
        g,
        'marble',
        [(17.76, 19.31), (17.8, 19.76), (17.54, 19.94), (17.54, 22.22), (18.17, 22.45), (18.44, 22.86)],
        120,
    )
    for z, r, h, m in [
        (19.1, 17.82, 0.08, 'brass'),
        (19.72, 17.89, 0.1, 'bronze'),
        (20.73, 17.63, 0.11, 'brass'),
        (22.13, 17.85, 0.46, 'bronze'),
        (22.58, 18.48, 0.17, 'gilding'),
        (22.83, 18.76, 0.5, 'marble'),
    ]:
        g.cyl(m, 0, 0, z, r, h, 120)
    if not g.fast:
        for j in range(184):
            g.at(angle=tau * j / 184).box('marble', 0, 17.87, 22.21, 0.3, 0.37, 0.32)
    pts = [(18.14 * cos(j * 1.21 / 14), 23.3 + 8.3 * sin(j * 1.21 / 14)) for j in range(15)]
    _round(g, 'staff', pts, 96)
    for j in range(32 if not g.fast else 16):
        a = g.at(angle=tau * j / (32 if not g.fast else 16))
        a.chain('brass', [(0, r, z) for r, z in pts], 0.069, 5)
    _round(g, 'marble', [(6.9, 30.97), (7.06, 31.34), (6.47, 31.85), (6.23, 33.38), (6.49, 34)], 72)
    for z, r in [(31.24, 7.09), (31.8, 6.64), (33.36, 6.36), (33.87, 6.55)]:
        g.cyl('gilding', 0, 0, z, r, 0.12, 72)


def _jewel(g, material, x, y, z, r):
    """Small faceted appliqué on a frontal plane. Positive local Y is out."""
    g.mesh(
        material,
        [(x - r, y, z), (x, y, z + r), (x + r, y, z), (x, y, z - r), (x, y + r, z), (x, y - r * 0.24, z)],
        [(i, (i + 1) % 4, 4) for i in range(4)] + [((i + 1) % 4, i, 5) for i in range(4)],
    )


def _pavilion(g, draw):
    # Fit both sets of profile measurements from P2-031 to the 32 ft
    # cornice of WI-322. Normalize once about the module's local origin.
    x0, y0, z0 = g.frame[4:]
    points = g.data[0]
    start = len(points)
    draw(g)
    radial = PAVILION_DIAMETER / (2 * 18.76)
    vertical = PAVILION_HEIGHT / 34
    for i in range(start, len(points)):
        x, y, z = points[i]
        points[i] = (x0 + radial * (x - x0), y0 + radial * (y - y0), z0 + vertical * (z - z0))


def base(g):
    _pavilion(g, _display)


def canopy(g):
    _pavilion(g, _colonnade)


def _tracery(g):
    """12 × 25 lozenges with 16 lights each. Two additional 100-lamp collars."""
    _twelve(g, 'staff', [(4.6, 25.98), (4.6, 66.58)])
    for i in range(12):
        a = g.at(angle=BAY * i)
        b = a.at(angle=BAY / 2)
        b.cyl('bronze', 0, 4.61, 26, 0.052, 40.52, 8)
        for j in range(25):
            z = 26 + (j + 0.5) * 40.5 / 25
            # Outer and inner edges of a dark molding on white staff.
            pts = [(0, -0.81), (-1.08, 0), (0, 0.81), (1.08, 0)]
            ring = [(x * s, 4.46, z + v * s) for s in (1, 0.80) for x, v in pts]
            a.mesh('bronze', ring, [(k, (k + 1) % 4, 4 + (k + 1) % 4, 4 + k) for k in range(4)])
            _jewel(a, 'bronze', 0, 4.46, z, 0.245)
            _jewel(a, 'brass', 0, 4.64, z, 0.104)
            for k in range(4):
                x, y = pts[k]
                u, v = pts[(k + 1) % 4]
                key = CIRCUITS[(j + k // 2) % 3]
                for q in [0.5] if g.fast else [0.125, 0.375, 0.625, 0.875]:
                    _jewel(
                        a,
                        key,
                        0.9 * (x + q * (u - x)),
                        4.483,
                        z + 0.9 * (y + q * (v - y)),
                        0.094 if g.fast else 0.062,
                    )


def _crown(g):
    _round(g, 'marble', [(4.49, 66.45), (4.63, 66.9), (4.24, 67.28), (4.29, 68.7)], 72)
    _round(g, 'brass', [(4.29, 68.68), (5.02, 70.68), (5.74, 71.36), (6.15, 71.88)], 72)
    for z, r, h in [(66.51, 4.68, 0.26), (67.03, 4.66, 0.16), (68.66, 4.65, 0.28), (71.25, 5.94, 0.31)]:
        g.cyl('gilding', 0, 0, z, r, h, 72)
    for i in range(32):
        a = g.at(angle=tau * i / 32)
        a.oval('bronze', 0, 4.26, 67.96, 0.37, 0.15, 0.39, 8)
        a.oval('gilding', 0, 4.42, 67.96, 0.19, 0.13, 0.2, 8)
        a.rod('gilding', (0, 4.43, 68.87), (0, 5.33, 71.08), 0.1)
    # The WI-322 engraving shows a square abacus with a molded rim.
    for w, z, h, m in [
        (11.48, 71.61, 0.45, 'bronze'),
        (12.16, 72.06, 0.31, 'gilding'),
        (12.54, 72.37, 0.39, 'brass'),
    ]:
        g.box(m, 0, 0, z, w, w, h)
    for i in range(100):
        a = g.at(angle=tau * i / 100)
        _jewel(a, CIRCUITS[i % 3], 0, 4.68, 66.64, 0.094)
        _jewel(a, CIRCUITS[(i + 1) % 3], 0, 5.94, 71.39, 0.094)
    _round(g, 'brass', [(4.79, 72.73), (3.1, 73.15), (1, 73.4)], 64)
    g.cyl('bronze', 0, 0, 73.36, 0.88, 0.64, 24)


def _lamp(g):
    """Eight-foot lamp. The diagonal prism grid stands in for the cut glass."""
    profile = [
        (0.72, 74),
        (0.76, 74.8),
        (0.84, 75.72),
        (1.2, 76.9),
        (1.66, 77.99),
        (1.94, 78.83),
        (2, 79.54),
        (1.84, 80.43),
        (1.45, 81.11),
        (0.86, 81.59),
        (0.19, 81.82),
        (0.065, 82),
    ]
    _round(g, 'opal', profile, 48)
    for i in range(8):
        a = g.at(angle=tau * i / 8)
        a.chain('bronze', [(0, r - 0.025, z) for r, z in profile[:-1]], 0.025, 5)
    for i in range(3):
        g.cyl('brass', 0, 0, 74.05 + i * 0.27, 0.79, 0.134, 24)
    if g.fast:
        return
    for j, ((r, z), (rr, zz)) in enumerate(pairwise(profile[:-1])):
        for k in range(3):
            t = (k + 0.5) / 3
            b = (1 - t) * r + t * rr
            for i in range(32):
                a = g.at(angle=tau * (i + 0.5 * ((k + j) % 2)) / 32)
                _jewel(a, 'crystal', 0, b - 0.009, z + t * (zz - z), min(0.095, b * 0.091, 2.009 - b))


def spire(g):
    _tracery(g)
    _crown(g)
    _lamp(g)
