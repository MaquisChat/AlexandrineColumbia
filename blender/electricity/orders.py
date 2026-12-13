"""Street elevations in local feet. The outside of each bay faces -Y."""

from math import cos, pi, sin, sqrt, tan, tau

from front import fan, lintel
from masonry import order

SIGNS = (-1, 1)


def cornice(g, w, z=50.5, depth=3.5, top=True):
    for h, d, t, mat in [
        (0, 0.55, 0.84, 'marble'),
        (0.84, 0.33, 1.58, 'limestone'),
        (2.42, 0.81, 0.42, 'marble'),
        (2.84, 0.24, 2.58, 'staff'),
        (5.42, 0.97, 0.65, 'limestone'),
        (6.07, 1.97, 0.84, 'marble'),
        (6.91, 1.63, 0.73, 'staff'),
    ]:
        g.box(mat, 0, depth / 2 - d / 2, z + h, w, depth + d, t)
    if top:
        g.box('staff', 0, depth / 2, z + 7.64, w, depth, 9.46)
        g.box('marble', 0, depth / 2, z + 17.1, w, depth + 0.96, 0.9)
        g.box('limestone', 0, depth / 2, z + 8, w, depth + 0.61, 0.51)
        g.box('limestone', 0, -0.08, z + 9.64, w * 0.86, 0.46, 5.8)
        g.box('staff', 0, -0.24, z + 10, w * 0.82, 0.37, 5.08)
    if g.fast:
        return
    for j in range(round(w / 1.15)):
        x = w * ((j + 0.5) / round(w / 1.15) - 0.5)
        g.box('marble', x, -0.67, z + 4.82, 0.61, 1.18, 1.02)
        g.box('brass', x, -1.43, z + 5.78, 0.28, 0.23, 0.28)
    for i in range(round(w / 3)):
        g.oval('light', w * ((i + 0.5) / round(w / 3) - 0.5), -2.02, z + 6.52, 0.16, 0.19, 0.18, 6)


def corinthian(g, x, y, z=8.5, h=42, metal=False, flute=True):
    """3 ft 6 in continuous order, stylized acanthus, caulicoli and abacus."""
    a = g.at(x, y, z)
    m = 'bronze' if metal else 'marble'
    a.box('staff', 0, 0, 0, 3.5, 2.32, h - 3.6)
    for w, d, t, k in [
        (4.49, 3, 0, 0.8),
        (4.16, 2.78, 0.8, 0.44),
        (3.89, 2.62, 1.24, 0.56),
        (3.98, 2.75, h - 4.5, 0.55),
        (4.33, 3.12, h - 3.95, 3.08),
        (5.34, 3.8, h - 0.87, 0.43),
        (5.73, 3.96, h - 0.44, 0.44),
    ]:
        a.box(m if t > 3 else 'marble', 0, 0, t, w, d, k)
    if g.fast:
        return
    if flute:
        for j in range(-3, 4):
            a.box('limestone', j * 0.43, -1.14, 2, 0.192, 0.13, h - 6.64)
    for j in (-1, 0, 1):
        a.oval(m, j * 1.42, -1.75, h - 2.46, 0.52, 0.5, 1.19, 7)
        a.oval(m, j * 1.42, -2.11, h - 2.13, 0.48, 0.4, 0.44, 7)
    for s in SIGNS:
        a.arc(m, 1.98 * s, -1.94, h - 1.26, 0.33, 0.25, 0.63, 0, tau, 10)
        a.rod(m, (s * 0.83, -1.68, h - 2.53), (s * 1.77, -1.94, h - 1.02), 0.23)
    a.oval('gilding' if metal else 'staff', 0, -1.91, h - 0.62, 0.55, 0.47, 0.58, 8)


def sash(g, w, base=8.5, top=40.5):
    g.box('glass', 0, 1.07, base, w, 0.24, top - base)
    for x in (-w / 4, 0, w / 4):
        g.box('sash', x, 1.06, base, 0.4, 0.53, top - base)
    for z in (15, 22, 30.2, 36.23):
        if base < z < top:
            g.box('sash', 0, 1.05, z, w, 0.52, 0.37)


def bay(g, width=21, open_screen=False):
    """One arched bay, including the pilaster on the left."""
    w = width
    r = (w - 4.6) / 2
    spring = 49.27 - r
    u = -w / 2
    for s in SIGNS:
        g.box('staff', s * (w / 2 - 1.15), 1.7, 0, 2.3, 3.4, 50.5)
    cornice(g, w)
    lintel(g, 0, 1.7, spring, r, 3.4, 50.5, 'staff', 22)
    fan(g, 0, 1.03, spring, r, 'glass')
    for m, rr, b, d in [('marble', r, 0.63, 1.13), ('limestone', r + 0.63, 0.45, 0.75)]:
        g.arc(m, 0, -0.3, spring, rr, b, d, n=22)
    for i in (-1, 0, 1):
        g.box('sash', i * r * 0.52, 1.06, spring, 0.37, 0.46, sqrt(r * r - (i * r * 0.52) ** 2))
    g.box('sash', 0, 1, spring, 2 * r, 0.54, 0.45)
    g.box('staff', 0, -0.08, 49, 2.4, 2.15, 1.47)
    if not open_screen:
        g.box('limestone', 0, 1.67, 0, w, 3.45, 8.5)
        g.box('marble', 0, 1.43, 7.51, w, 4.23, 0.99)
        sash(g, 2 * r, 8.5, spring)
    else:
        for s in SIGNS:
            order(g, s * (r - 1.65), 0.9, 0, 26.04, 0.96, ionic=True)
        sash(g, 2 * r, 31.2, spring)
        g.box('lead', 0, 12.66, 25.4, w, 21, 1)
        g.box('glass', 0, 20.83, 0, w, 0.37, 25.75)
        for x in (-w * 0.42, -w * 0.21, 0, w * 0.21, w * 0.42):
            g.box('bronze', x, 20.64, 0, 0.4, 0.5, 25.6)
        g.box('brass', 0, 20.56, 18, w, 0.64, 0.51)
    g.box('limestone', 0, 1.44, 26, w, 4.44, 5.25)
    g.box('marble', 0, 1.42, 26, w, 4.8, 0.81)
    g.box('staff', 0, -0.69, 27.31, w - 6, 0.47, 2.79)
    g.box('marble', 0, 1.22, 30.56, w, 5.14, 0.87)
    corinthian(g, u, 0)
    g.box('limestone', u, 1, 0, 5.35, 5, 8.5)
    g.box('marble', u, 1, 7.65, 5.84, 5.8, 0.85)
    g.box('marble', u, 0.3, 58.2, 3.8, 3.3, 9.9)
    g.box('staff', u, 0.23, 67.2, 4.25, 3.78, 1.31)
    if g.fast:
        return
    for s in SIGNS:
        g.arc('limestone', s * (r - 1.15), -0.1, 48.18, 0.78, 0.35, 0.57, 0, tau, 12)
    g.oval('gilding', 0, -0.58, 63.1, 1.42, 0.39, 1.19, 8)
    for s in SIGNS:
        g.chain(
            'marble', [(s * t * (w - 3) / 16, -0.52, 63.15 - 1.54 * sin(t * pi / 7)) for t in range(8)], 0.29
        )


def surround(g, w=7.7, base=32, top=45):
    g.box('glass', 0, -0.33, base, w, 0.4, top - base)
    for z, h in [(base - 0.71, 0.76), (top, 0.81), (top + 0.81, 0.4)]:
        g.box('marble', 0, -0.5, z, w + 2.42, 1.79, h)
    for z in [base + 4.22, top - 3.3]:
        g.box('sash', 0, -0.66, z, w, 0.36, 0.33)
    for s in SIGNS:
        g.box('staff', s * (w * 0.5 + 0.42), -0.47, base, 0.85, 1.23, top - base)
        g.box('limestone', s * (w * 0.5 + 0.71), -1.27, top - 2.47, 1.44, 1.23, 2.46)
    g.arc('marble', 0, -0.73, top - 6.1, 8.6, 0.62, 1.16, 0.94, pi - 0.94, 16)


def pediment(g, half, z, h, depth=5):
    g.extrude('staff', [(-half, z), (half, z), (0, z + h)], depth / 2, depth)
    g.extrude('limestone', [(-half * 0.84, z + 1), (half * 0.84, z + 1), (0, z + h - 1)], -0.15, 0.48)
    for s in SIGNS:
        for t, m, d in [(0, 'marble', 0.81), (1, 'staff', 0.56)]:
            g.rod(m, (s * half, -1, z + t), (0, -1, z + t + h), d, 10)
    g.box('marble', 0, 0, z - 0.52, half * 2 + 2, 4.7, 1.32)


def pavilion(g, width=28, small=False):
    g.box('staff', 0, 3.5, 0, width, 7, 51)
    cornice(g, width, depth=7)
    g.box('limestone', 0, -0.52, 0.02, width + 0.3, 2, 8.48)
    g.box('marble', 0, -0.53, 7.47, width + 0.5, 2.84, 1.03)
    for s in SIGNS:
        corinthian(g, s * (width / 2 - 2.37), -0.69)
        g.box('staff', s * (width / 2 - 2.37), 0, 58.2, 4, 3.7, 9.45)
    surround(g, 9.15, 31, 44.5)
    surround(g, 8.1, 9.05, 22.14)
    g.box('marble', 0, -2.99, 25, 15.29, 6.53, 1)
    g.box('staff', 0, -5.37, 28.59, 15.29, 0.81, 0.6)
    for x in range(-7, 8):
        g.cyl('limestone', x, -5.37, 26, 0.21, 2.62, 8)
    for s in SIGNS:
        g.box('staff', s * 7, -3.12, 26, 0.85, 5.7, 3.1)
    if not small:
        pediment(g, width / 2, 68.4, 5.71, 9.7)


def lantern(g, corner=False):
    """Pierced lantern and ribbed cap. Base at z=0 and finial at z=100."""
    for z, w, h, m in [
        (0, 26, 9, 'staff'),
        (9, 27.6, 1.5, 'marble'),
        (10.5, 23, 5.7, 'limestone'),
        (16.2, 24.6, 1.46, 'staff'),
        (17.66, 25.92, 1, 'marble'),
        (59, 23.6, 1.7, 'marble'),
        (60.7, 25.61, 1.44, 'limestone'),
        (62.14, 28.2, 1.04, 'marble'),
        (63.18, 22.85, 5.22, 'staff'),
        (68.4, 24.1, 1.3, 'marble'),
    ]:
        g.box(m, 0, 0, z, w, w, h)
    for j in range(4):
        a = g.at(angle=j * pi / 2)
        if corner:
            # Empty arch in the tower, including the framing on the inner face.
            for s in SIGNS:
                a.box('staff', s * 8.52, -9.64, 18.66, 5.83, 3.58, 40.45)
                a.box('marble', s * 8.95, -11.68, 19.1, 3.39, 1.4, 33.25)
                a.box('limestone', s * 8.91, -11.75, 48.73, 4.28, 2.12, 3.89)
            lintel(a, 0, -9.54, 48.88, 5.68, 3.74, 59.62, 'staff', 24)
            a.arc('marble', 0, -11.56, 48.88, 5.68, 1.18, 1.09, n=24)
        else:
            for s in SIGNS:
                a.box('staff', s * 9, -9, 18.66, 4.25, 4.13, 40.37)
                order(a, s * 7.36, -11.22, 18.66, 40.4, 1.49, True)
        a.box('marble', 0, -11.51, 30.5, 22.4, 1.71, 1)
        a.box('limestone', 0, -11.19, 19.12, 22.45, 1.26, 1.43)
        for s in SIGNS:
            a.lathe(
                'staff', s * 10, -10, [(1.11, 69.5), (1.06, 70.34), (0.52, 71), (1.13, 72.7), (0.22, 74.7)], 10
            )
        if not g.fast:
            for x in range(-11, 12, 2):
                a.box('staff', x, -12.64, 61.56, 1.28, 2, 0.84)
                a.oval('light', x, -12.83, 68.92, 0.18, 0.19, 0.21, 6)
            for k in [-1, 0, 1]:
                a.box('bronze', k * 2.5, -10.68, 18.7, 0.29, 0.31, 12)
    g.lathe('limestone', 0, 0, [(11.76, 69.62), (10.82, 72.2), (11.2, 75.22), (11.7, 75.7)], 40)

    def cap(t, a):
        return 10.71 * cos(t) * sin(a), 10.71 * cos(t) * cos(a), 75.58 + 14.4 * sin(t)

    g.lathe('patina', 0, 0, [(cap(i * pi / 40, 0)[1], cap(i * pi / 40, 0)[2]) for i in range(20)], 36)
    for j in range(12):
        g.chain('brass', [cap(i * pi / 16, j * pi / 6) for i in range(9)], 0.21)
    g.lathe('gilding', 0, 0, [(1.71, 89.64), (0.79, 91.23), (0.42, 96.88), (0.16, 100)], 12)
    g.oval('light', 0, 0, 95.77, 0.81, 0.81, 0.88)


def low_dome(g):
    # Intermediate pavilion with a low, square cap on an open lantern.
    g.box('limestone', 0, 0, 0, 31, 31, 2)
    for i in range(4):
        a = g.at(angle=i * pi / 2)
        for s in SIGNS:
            a.box('staff', s * 11, -11, 2, 4, 4, 10)
            a.box('marble', s * 11, -11, 10.72, 4.76, 5.36, 1.23)
        a.box('staff', 0, -11, 11.75, 27.81, 5.26, 1.98)
        for k in range(4):
            profile = [(14.32, 13.72), (13.01, 19.28), (10.2, 23.5), (5.81, 26.27), (2.28, 27.13)]
            (r, z), (u, t) = profile[k : k + 2]
            a.mesh('patina', [(-r, -r, z), (r, -r, z), (u, -u, t), (-u, -u, t)], [(0, 1, 2, 3)])
            for s in (-1, 0, 1):
                a.rod('brass', (s * r, -r, z), (s * u, -u, t), 0.16)
    g.box('brass', 0, 0, 27.12, 4.66, 4.66, 0.71)
    g.oval('gilding', 0, 0, 29, 1, 1, 1.6)


def cafe(g):
    """Segmented lagoon bow from D1-650. Origin on the straight north front."""
    r = 55.4
    for i in range(9):
        q = (i - 4) * pi / 9
        a = g.at(-r * sin(q), r * cos(q), angle=pi + q)
        bay(a, width=2 * r * tan(pi / 18))
    for z, m, h in [(0, 'limestone', 0.03), (24, 'parquet', 2), (60.63, 'lead', 1.37)]:
        pts = [(56 * cos(i * pi / 36), 56 * sin(i * pi / 36), z) for i in range(37)]
        g.mesh(
            m,
            pts + [(x, y, z + h) for x, y, z in pts],
            [tuple(reversed(range(37))), tuple(range(37, 74))]
            + [(i, i + 1, i + 38, i + 37) for i in range(36)],
        )
    for x in (-52, 52):
        g.box('staff', x, -1, 0, 11, 3, 60.61)
        g.box('marble', x, -1.31, 58.21, 11, 3, 10.33)
    for i in range(7):
        a = g.at(angle=(i - 3) * 0.4)
        a.cyl('walnut', 0, 40, 26, 0.53, 2.6, 12)
        a.cyl('marble', 0, 40, 28.6, 3.48, 0.23, 24)
        for s in SIGNS:
            a.cyl('oak', s * 4.2, 40, 27.63, 1.28, 0.22, 10)
            a.box('oak', s * 5.38, 40, 26, 0.26, 2.14, 3.5)
            a.box('walnut', s * 4.24, 40, 26, 0.64, 0.83, 1.73)
