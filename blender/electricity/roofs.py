"""Exposed roof frames for the Electricity Building, in local feet.

D1-648 fixes the widths and ridge height and places glass at the eaves.
BF-043 records the frame before enclosure. P2-030 and P2-032 show the
lattice posts, arched bottom chords, pendants and hanging decorations.
RM-N14 and RM-N27 document pennants and the suspended drapery at the
end of the nave. The bay rhythm, connections, colors and pitch are estimates.
"""

from itertools import pairwise
from math import hypot, pi, sin, sqrt

HALF = 57.5
RIDGE = 114
GLASS = 34.0
EAVE = 85.25


def _height(x):
    return RIDGE - x / 2


def _spar(g, a, b, width, material='shadowstone'):
    """Square section with flat faces, aligned to the elevation's normal."""
    x, y, z = (v - u for u, v in zip(a, b))
    h = hypot(x, y)
    length = hypot(h, z)
    if h == 0:
        g.box(material, a[0], a[1], min(a[2], b[2]), width, width, abs(z))
        return
    r = width * 0.5
    across = (-y * r / h, x * r / h, 0)
    up = (-x * z * r / (h * length), -y * z * r / (h * length), h * r / length)
    pts = [
        tuple(p[i] + s * across[i] + t * up[i] for i in range(3))
        for p in (a, b)
        for s, t in [(-1, -1), (1, -1), (1, 1), (-1, 1)]
    ]
    g.mesh(material, pts, [(0, 3, 2, 1), (4, 5, 6, 7), (0, 1, 5, 4), (1, 2, 6, 5), (2, 3, 7, 6), (3, 0, 4, 7)])


def _chord(x):
    return 47.75 + sqrt(max(0, HALF**2 - x**2))


def _post(g):
    """Paired angles with an open diamond lattice above the gallery."""
    g.box('limestone', 0, 0, 0, 2.8, 2.8, 1.12)
    g.box('bronze', 0, 0, 1.12, 2.42, 2.42, 2.96)
    for z, h in [(3.91, 0.4), (22.9, 0.8), (25.5, 0.68), (46.9, 0.85), (61.1, 0.89)]:
        g.box('brass', 0, 0, z, 2.65, 2.65, h)
    if g.fast:
        g.box('shadowstone', 0, 0, 4, 1.84, 1.84, EAVE - 4)
        return
    for j in range(4):
        q = g.at(angle=j * pi / 2)
        q.box('limestone', 0.9, 0.9, 4, 0.38, 0.38, EAVE - 4)
        # Open the web above floor level. Two triangular diagonals meet
        # on each outside edge of the angle section.
        for i in range(26):
            x = 0.9 if i % 2 else -0.9
            _spar(q, (x, 0.92, 4 + i * 3.1), (-x, 0.92, 4 + (i + 1) * 3.1), 0.19, 'sash')
        for z in (4, 22, 26, 46.1, 48, 61.95):
            q.box('sash', 0, 0.98, z, 1.98, 0.17, 0.86)
            for s in (-1, 1):
                q.rod('bronze', (0.69 * s, 1, z + 0.44), (0.69 * s, 1.15, z + 0.44), 0.1, 6)


def _half_frame(g, mirrored):
    """Curved chord with a flange on either face of the gusset plates."""
    g.arc('shadowstone', 0, 0, 47.75, 57, 1.04, 0.69, 0, pi / 2, 38)
    if not g.fast:
        for r in (56.92, 57.97):
            g.arc('sash', 0, 0, 47.75, r, 0.15, 1.17, 0, pi / 2, 38)
    _spar(g, (0, 0, 113.16), (HALF, 0, EAVE - 0.84), 1.04, 'limestone')
    # Small panels near the spring follow the arch rather than taking
    # equal horizontal widths, as on the unglazed construction view.
    grid = [0, 7, 14, 21, 28, 35, 41, 46, 50, 53, 55.4, 56.9, 57.5]
    for i, (a, b) in enumerate(pairwise(grid)):
        if i or not mirrored:
            _spar(g, (a, 0, _chord(a)), (a, 0, _height(a) - 1), 0.32, 'shadowstone')
        if i % 2:
            _spar(g, (a, 0, _height(a) - 1), (b, 0, _chord(b)), 0.33, 'sash')
        else:
            _spar(g, (a, 0, _chord(a)), (b, 0, _height(b) - 1), 0.33, 'sash')
        if g.fast:
            continue
        z = _chord(b)
        g.box('sash', b, 0, z - 0.52, 1.08, 1.18, 1.1)
        g.rod('bronze', (b, -0.65, z), (b, 0.65, z), 0.145, 6)
        if i >= 7:
            lo = _chord(a) if i % 2 else _height(a) - 1
            hi = _height(b) - 1 if i % 2 else _chord(b)
            _spar(g, (a, 0, lo), (b, 0, hi), 0.23, 'shadowstone')


def _pendant(g):
    z = 42.0
    g.cyl('steel', 0, 0, z, 0.083, _chord(35) - z, 6)
    g.lathe('bronze', 0, 0, [(0.46, z - 0.26), (0.65, z - 0.08), (0.64, z + 1.37), (0.34, z + 1.49)], 10)
    g.oval('opal', 0, 0, z - 1.65, 1.46, 1.46, 1.64, 10)
    if g.fast:
        return
    for h in (-0.05, 0.96, 1.32):
        g.cyl('brass', 0, 0, z + h, 0.67, 0.115, 10)
    g.lathe('brass', 0, 0, [(0.13, z - 3.63), (0.4, z - 3.31), (0.43, z - 3.14)], 10)


def _pennant(g, key):
    """Split hem and softly sagging top edge, without invented lettering."""
    _spar(g, (44.6, 0, 69), (HALF, 0, 69), 0.23, 'brass')
    g.rod('brass', (45.8, 0, 69), (56.7, 0, 75), 0.057, 5)

    def point(i, j):
        u = i / 8
        v = j / 8
        return (
            45.8 + 9.1 * u,
            0.39 * sin(4 * pi * u + 0.76 * v) * v,
            69 - 24.5 * v - (1 - v) * 1.18 * sin(pi * u) + v**6 * 3.2 * (1 - abs(2 * u - 1)),
        )

    for j in range(8):
        vertices = [point(i, j + k) for k in (0, 1) for i in range(9)]
        g.mesh('gilding' if j == 6 else key, vertices, [(i, i + 9, i + 10, i + 1) for i in range(8)], True)


def _drape(g, y):
    # The distant arch in P2-030 is framed by two high swags.
    for k, mat in enumerate(('red', 'staff', 'blue')):
        pts = []
        for j in range(25):
            u = j / 24
            for s in (0, 1):
                pts.append(
                    (1.5 + 52 * u, y + 0.38 * sin(6 * pi * u), 91 - 31 * u - 21 * sin(pi * u) - 1.52 * (k + s))
                )
        g.mesh(mat, pts, [(i, i + 1, i + 3, i + 2) for i in range(0, 48, 2)], True)
    g.rod('brass', (53.5, y, 55), (53.5, y, _chord(53.5)), 0.09, 6)
    g.rod('brass', (1.5, y, 86), (1.5, y, _chord(1.5)), 0.1, 6)


def _roof(g, end, hip):
    """Half of an arm or an eighth of the crossing, on the positive X side."""
    for x0, x1, mat in [(0, GLASS, 'lead'), (GLASS, HALF, 'daylight')]:
        y0, y1 = (x0, x1) if hip else (HALF, HALF)
        outline = [(x0, y0), (x1, y1), (x1, end), (x0, end)]
        if y1 == end:
            del outline[2]
        g.mesh(mat, [(x, y, _height(x)) for x, y in outline], [tuple(range(len(outline)))])
        if x0 == 0:
            g.mesh(
                'walnut',
                [(x, y, _height(x) - 0.29) for x, y in outline],
                [tuple(reversed(range(len(outline))))],
            )
    for x in (GLASS, 45.75, 57.25):
        y0 = x if hip else HALF
        _spar(g, (x, y0, _height(x) - 0.23), (x, end, _height(x) - 0.23), 0.58, 'sash')
    n = 4 if g.fast else 17
    for j in range(n):
        x = (j + 0.5) * GLASS / n
        y0 = x if hip else HALF
        _spar(g, (x, y0, _height(x) - 0.44), (x, end, _height(x) - 0.44), 0.43, 'oak')


def _clerestory(g, pitch):
    """Glazed eaves, tall lights and the parallel lattice girders below."""
    g.mesh('daylight', [(HALF, 0, 62), (HALF, pitch, 62), (HALF, pitch, EAVE), (HALF, 0, EAVE)], [(0, 1, 2, 3)])
    for z in (62.12, 69.7, 77.3, 84.91):
        g.box('sash', HALF, pitch / 2, z - 0.25, 0.52, pitch, 0.5)
    divisions = 4 if g.fast else 8
    for j in range(divisions):
        y = pitch * j / divisions
        g.box('sash', HALF, y, 62, 0.37, 0.34, 23.25)
        _spar(g, (GLASS, y, _height(GLASS) - 0.05), (HALF, y, EAVE - 0.05), 0.33, 'sash')
    for z in (45.7, 52.5, 60.2):
        g.box('limestone', HALF, pitch / 2, z, 1.03, pitch, 0.93)
    for i in range(5):
        a, b = i * pitch / 5, (i + 1) * pitch / 5
        _spar(g, (HALF, a, 46), (HALF, b, 53), 0.38, 'sash')
        _spar(g, (HALF, a, 53), (HALF, b, 46), 0.38, 'sash')
        if not g.fast:
            _spar(g, (HALF, a, 53), (HALF, b, 60.5), 0.3, 'shadowstone')
            _spar(g, (HALF, a, 60.5), (HALF, b, 53), 0.3, 'shadowstone')


def arm(g, transverse=False):
    """From the square crossing to a gable. Rotate this instance in plan."""
    end, bays = (172.5, 4) if transverse else (350, 9)
    pitch = (end - HALF) / bays
    g.box('lead', 0, (HALF + end) / 2, 113.56, 1.47, end - HALF, 0.44)
    for reflected in (False, True):
        side = g.at(mirror=reflected)
        _roof(side, end, False)
        for i in range(bays):
            bay = side.at(y=HALF + pitch * i)
            _half_frame(bay, reflected)
            _clerestory(bay, pitch)
            if i:
                _post(bay.at(HALF, 0))
            _pendant(bay.at(35, 0))
            if i % 3 == 1 and not g.fast:
                _pennant(bay, 'blue' if reflected else 'rose')
        if not transverse and not g.fast:
            _drape(side, end - pitch)


def crossing(g):
    """Each arm owns its outer trusses. Here four diagonals meet at the ridge."""
    for i in range(4):
        q = g.at(angle=i * pi / 2)
        _post(q.at(HALF, HALF))
        for reflected in (False, True):
            _roof(q.at(mirror=reflected), HALF, True)
        _spar(q, (0, 0, 113.34), (HALF, HALF, EAVE - 0.66), 1.24, 'limestone')
        # The diagonal truss clears the tower finial at the crossing.
        for j in range(1, 11):
            x = j * HALF / 10
            h = _height(x)
            _spar(q, (x, x, h - 1), (x, x, h - 3.6), 0.36)
            _spar(q, (x - HALF / 10, x - HALF / 10, h - 0.725), (x, x, h - 3.6), 0.56, 'sash')
            _spar(q, (x - HALF / 10, x - HALF / 10, h + 1.875), (x, x, h - 3.6), 0.32)
        q.box('lead', 0, HALF / 2, 113.45, 1.48, HALF, 0.55)


def _outer_post(g):
    """Iron angle supports and the diagonal braces beneath the low roof."""
    g.box('bronze', 0, 0, 0, 2.25, 2.25, 1.68)
    g.box('shadowstone', 0, 0, 1.68, 1.56, 1.56, 24.32)
    g.box('limestone', 0, 0, 26, 2.26, 2.26, 1.42)
    g.box('sash', 0, 0, 54, 2.5, 2.5, 1)
    if g.fast:
        g.box('shadowstone', 0, 0, 26, 1.61, 1.61, 35)
        return
    for j in range(4):
        side = g.at(angle=j * pi / 2)
        side.box('sash', 0.8, 0.8, 27, 0.34, 0.34, 34)
        _spar(side, (0, 0, 48.85), (0, 6.12, 54.99), 0.4, 'limestone')
        for k in range(11):
            x = 0.8 if k % 2 else -0.8
            _spar(side, (x, 0.8, 27.2 + k * 3.03), (-x, 0.8, 27.2 + (k + 1) * 3.03), 0.17, 'sash')


def flat(g):
    """A single low quadrant with framed roof lights outside the nave."""
    for a, b in ((HALF, 80), (94, 133), (147, 172.5)):
        g.box('lead', (a + b) * 0.5, 203.75, 61.31, b - a, 292.5, 0.69)
        if not g.fast:
            strips = round((b - a) / 4.1)
            for index in range(1, strips):
                g.box('shadowstone', a + (b - a) * index / strips, 203.75, 62, 0.106, 292.5, 0.13)
        g.box('shadowstone', (a + b) * 0.5, 203.75, 61.06, b - a, 292.5, 0.25)
    for x in (87, 140):
        g.mesh(
            'daylight',
            [(x - 7, HALF, 61.9), (x + 7, HALF, 61.9), (x + 7, 350, 61.9), (x - 7, 350, 61.9)],
            [(0, 1, 2, 3)],
        )
        for u in (x - 7, x, x + 7):
            g.box('sash', u, 203.75, 61, 0.62, 292.5, 1.27)
        for j in range(36):
            g.box('sash', x, HALF + 8.125 * j, 61.5, 14, 0.41, 0.74)
    for j in range(9):
        q = g.at(y=HALF + 32.5 * j)
        if j:
            _outer_post(q.at(155, 0))
        for z in (54.6, 60):
            q.box('sash', 155, 16.25, z + 0.12, 1.15, 32.5, 0.81)
        for k in range(6):
            x = 155
            y = k * 32.5 / 6
            z = 55 if k % 2 else 60.5
            _spar(q, (x, y, z), (x, y + 32.5 / 6, 115.5 - z), 0.37, 'sash')
        for z in (54.6, 60):
            q.box('sash', 115, 0, z, 115, 0.91, 1)
        n = 12 if g.fast else 18
        for k in range(n):
            x = HALF + 115 * k / n
            z = 55 if k % 2 else 60.5
            _spar(q, (x, 0, z), (x + 115 / n, 0, 115.5 - z), 0.42, 'limestone')
            if not g.fast:
                q.box('sash', x, 0, 55.2, 0.39, 0.46, 5.2)
