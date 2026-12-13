"""The four 84-foot pavilions and the 50-foot vaulted approaches.
Dimensions from D1, details after P2-023, BC-026, A1, PW 77 and PW 113.
"""

from math import cos, pi, sin, sqrt

from masonry import order

SIGNS = (-1, 1)
INSIDE = 25 * (1 + sqrt(2))  # apothem of regular octagon with 50-foot faces


def lintel(g, x, y, z, r, depth, top, mat='staff', n=40):
    """Spandrels over the true opening. A single curved reveal on each side."""
    for s in SIGNS:
        section = [(x + s * r * cos(i * pi / n), z + r * sin(i * pi / n)) for i in range(n // 2 + 1)]
        section.extend([(x, top), (x + s * r, top)])
        g.extrude(mat, section[::-1] if s == 1 else section, y, depth)


def fan(g, x, y, z, r, mat):
    g.extrude(mat, [(x + r * cos(i * pi / 36), z + r * sin(i * pi / 36)) for i in range(37)], y, 0.13)


def tracery(g, x, y, z, span, count, h):
    """Open geometric balustrade seen on the rooftop in N1."""
    w = span / count
    for d, k, t in [(0, 'limestone', 0.7), (h - 0.6, 'marble', 0.6)]:
        g.box(k, x, y, z + d, span, 1.34, t)
    for j in range(count):
        u = x - span / 2 + (j + 0.5) * w
        g.box('staff', u - w / 2, y, z + 0.6, 0.46, 0.89, h - 1.12)
        if g.fast:
            continue
        for s in SIGNS:
            g.rod('marble', (u + s * w * 0.46, y, z + 0.58), (u - s * w * 0.46, y, z + h - 0.58), 0.28, 6)
        g.oval('staff', u, y, z + h / 2, 0.77, 0.5, 0.77, 8)


def pavilion(g):
    # Local origin is the centre of the square office block. The 30-foot
    # diagonal loggia is returned into the clipped inside corner.
    g.box('shadowstone', 0, 0, 57.1, 84, 84, 2)
    g.box('lead', 0, 0, 59.1, 83.6, 83.6, 0.28)
    for j in range(4):
        s = g.at(angle=j * pi / 2)
        if j in (0, 3):
            s.box('shadowstone', 0, 39.55, 0, 82, 1, 57.4)
        else:
            # Diagonal wall for the inaccessible office wing.
            s.box('limestone', -12, 40.5, 0, 29, 2.95, 58)
    g.at(angle=3 * pi / 4).box('shadowstone', 0, 32, 0, 54, 1, 57)
    for z, h, w, m in [
        (0, 1.2, 84, 'limestone'),
        (9.5, 0.8, 84.7, 'limestone'),
        (10.3, 0.55, 85.7, 'marble'),
        (53.8, 0.6, 85, 'staff'),
        (54.4, 0.4, 86, 'marble'),
        (54.8, 3.1, 84, 'staff'),
        (57.9, 0.52, 85, 'limestone'),
        (58.42, 0.58, 86, 'staff'),
        (59, 1, 87, 'marble'),
        (60, 0.4, 86, 'limestone'),
    ]:
        if z < 11:
            # Cut back the office plinth at the inner corner for the diagonal hall.
            g.box(m, 21, 0, z, w - 42, w, h)
            g.box(m, -w / 2 + 21, 21, z, 42, w - 42, h)
        else:
            g.box(m, 0, 0, z, w, w, h)
    for i in range(4):
        d = g.at(angle=pi * i / 2)
        if i in (0, 3):
            tracery(d, 0, 41, 60.4, 78, 16, 5.3)
        else:
            d.box('limestone', -29, 41, 60.4, 25, 1.6, 4.5)
            d.box('staff', -29, 41, 64.9, 25, 2.3, 0.6)
        if i == 2:
            continue
        d.box('staff', 41, 41, 60.4, 6, 6, 5.5)
        d.box('marble', 41, 41, 65.9, 7, 7, 0.62)


def windows(g):
    # Two tiers of divided lights below a semicircular fan. The deep
    # masonry reveal shelters the glazing, as in AF-ADMIN.
    for j in range(5):
        for side in SIGNS:
            g.box('limestone', side * 33.25, -0.78, 1.2 + 1.66 * j, 17.5, 1.73, 1.60)
        g.box('limestone', 0, -0.76, 1.2 + 1.66 * j, 6, 1.75, 1.6)
    for i in range(-5, 6):
        g.box('staff', 4.42 * i, -0.24, 1.13, 0.57, 1.6, 8.46)
    for s in SIGNS:
        x = s * 14.7
        g.box('glass', x, -1.55, 1, 24.6, 0.22, 8.6)
        g.box('glass', x, -1.57, 10.5, 24, 0.22, 28.5)
        fan(g, x, -1.57, 39, 11.88, 'glass')
        lintel(g, x, -0.94, 39, 11.85, 1.88, 54)
        for i in range(-2, 3):
            u = 4.03 * i
            h = 28.1 + sqrt(11.75**2 - u**2)
            g.box('sash', x + u, -1.17, 10.8, 0.3 if i % 2 else 0.48, 0.48, h)
        for k in [17.2, 25, 31.7, 39, 44.8]:
            r = 11.74 if k <= 39 else 10.23
            g.box('sash', x, -1.02, k, r * 2, 0.56, 0.36)
        for k in [24.1, 37.95]:
            g.box('staff', x, -0.52, k, 23.6, 1.46, 1.45)
            g.box('marble', x, -0.37, k + 1.45, 24.7, 2.15, 0.47)
        for t in SIGNS:
            g.box('staff', x + t * 12.38, -0.74, 10.68, 1.17, 2.1, 28.6)
        for r, w, d, m in [
            (11.85, 0.54, 1.18, 'marble'),
            (12.39, 0.86, 0.48, 'limestone'),
            (13.25, 0.36, 0.97, 'staff'),
        ]:
            g.arc(m, x, 0, 39, r, w, d)
        g.extrude('marble', [(x - 1.07, 50), (x + 1.07, 50), (x + 1.76, 53.92), (x - 1.76, 53.92)], 0.38, 1.18)
    g.box('staff', 0, -1.02, 10.7, 6, 2.22, 43.52)
    for s in SIGNS:
        x = 34.4 * s
        g.box('limestone', x, -1.05, 10.7, 15.2, 1.86, 43.46)
        for j in range(19):
            g.box('staff', x, -0.07, 10.9 + j * 2.26, 15.45, 0.62, 2.18)
        order(g, s * 28.1, 0, 10.85, 43, 1.82)
    order(g, 0, 0.28, 10.85, 43, 1.94)
    if g.fast:
        return
    for j in range(-6, 7):
        for off in [-0.67, 0, 0.67]:
            g.box('limestone', j * 6.5 + off, 0.22, 55.2, 0.37, 0.57, 2.5)
    for j in range(-20, 21):
        g.box('staff', j * 2.06, 0.72, 58.12, 0.87, 1.23, 0.77)


def surround(g):
    # Side returns to the doorway reduce the clear recess from 92 to 82.
    for s in SIGNS:
        g.box('staff', s * 43.5, 97.7, 0, 5, 4.4, 57.2)
        g.box('staff', s * 42, 110, 0, 8, 40, 9.7)
        g.box('marble', s * 41.1, 111, 9.7, 10, 38, 1)
        g.box('limestone', s * 44.5, 113, 10.7, 3, 32.2, 43.6)
        # Inner return window, partly concealed behind sculpture.
        q = g.at(s * 42, 115, 0, s * pi / 2)
        q.box('glass', 0, -0.24, 11, 17, 0.22, 28.05)
        fan(q, 0, -0.24, 39, 8.5, 'glass')
        q.arc('staff', 0, 0.05, 39, 8.5, 1.1, 0.9)
        for k in (-1, 0, 1):
            q.box('staff', 4.2 * k, 0.03, 10.7, 0.4, 0.52, 34.4)
        for k in (24, 38):
            q.box('staff', 0, 0.21, k, 17.1, 1.21, 1.36)
        for k in (-13, 13):
            for i in range(19):
                q.box('staff', k, -0.27, 10.8 + 2.26 * i, 8.4, 1.98, 2.18)
        g.box('staff', s * 33, 80, 0, 16, 36, 54.8)
        for j in range(22):
            g.box('staff', s * 37.1, 98.11, 11.3 + j * 1.92, 9.82, 0.23, 1.83)
        g.box('limestone', s * 32, 100, 0.05, 9, 8.4, 10.52)
        g.box('marble', s * 32, 100, 10.5, 11, 10, 0.94)
        order(g, s * 32, 100, 11.42, 42.58, 2.75)
        order(g, s * 23.62, 96, 0, 25, 1.43)
        g.box('marble', s * 25.9, 96, 24, 9, 7, 1)
        g.box('staff', s * 25.9, 96, 25, 9.62, 7.45, 0.53)
        # The tall corner sculpture projects into the recess.
        for k, w, d, z, h in [
            ('limestone', 11.4, 11.4, 0, 1),
            ('staff', 10.1, 10.1, 1, 9.6),
            ('marble', 11.6, 11.6, 10.6, 0.9),
            ('staff', 10.5, 10.5, 11.5, 0.7),
        ]:
            g.box(k, s * 39.2, 107, z, w, d, h)
        g.box('staff', s * 32, 100, 54, 8, 8, 6)
        g.box('marble', s * 32, 100, 60, 9.2, 9.2, 0.9)
        for x in range(-2, 3):
            g.box('limestone', s * 32 + x * 1.25, 104.03, 55.08, 0.71, 0.92, 4.25)
        # Moulded plinths and the narrow inscription ledge above the triglyphs.
        for u, v, w in [(s * 32, 100, 9.22), (s * 39.2, 107, 10.19)]:
            for z, d, h in [(0, 1.2, 0.91), (0.91, 0.68, 0.83), (1.74, 0.45, 0.25), (9.97, 0.5, 0.32)]:
                g.box('marble', u, v, z, w + d, w + d, h)
    lintel(g, 0, 80.1, 25, 25, 35.8, 54.72, 'limestone')
    for r, w, d, k in [
        (25, 0.51, 1.51, 'marble'),
        (25.51, 0.36, 1.31, 'limestone'),
        (25.87, 1.4, 0.8, 'staff'),
        (27.27, 0.48, 1.25, 'marble'),
        (27.75, 0.37, 1.5, 'staff'),
    ]:
        g.arc(k, 0, 98.1, 25, r, w, d, n=64)
    g.extrude('marble', [(-1.42, 49), (1.42, 49), (2.26, 54.8), (-2.26, 54.8)], 98.85, 2.21)
    for z, h, d, k in [
        (53.9, 0.6, 3, 'marble'),
        (54.5, 3.4, 2, 'staff'),
        (57.9, 0.6, 3.1, 'limestone'),
        (58.5, 1, 4.6, 'marble'),
        (59.5, 6, 2, 'staff'),
        (65.5, 0.56, 4.8, 'marble'),
    ]:
        g.box(k, 0, 98, z, 93, d, h)
    for j in range(-7, 8):
        for off in [-0.72, 0, 0.72]:
            g.box('limestone', j * 6 + off, 99.1, 54.67, 0.39, 0.55, 3)
    g.box('staff', 0, 79.1, 54.69, 94, 37.8, 10.31)
    # Paint and molding on the intrados. Two intersecting sets of ribs
    # frame recessed cassettes, each with a central gilded boss.
    for j in range(6):
        g.arc('marble', 0, 63 + 6.55 * j, 25, 24.42, 0.68, 1.12, n=56)
    for i in range(15):
        a = i * pi / 14
        x, z = 24.68 * cos(a), 25 + 24.68 * sin(a)
        g.box('staff', x, 79.1, z - 0.37, 0.72, 33, 0.74)
        if i == 14 or g.fast:
            continue
        t = a + pi / 28
        for j in range(5):
            y = 66.26 + 6.55 * j
            g.oval('brass', 24.83 * cos(t), y, 25 + 24.83 * sin(t), 0.55, 0.6, 0.57, 8)
            for s in SIGNS:
                g.arc('staff', 0, y + s * 2.1, 25, 24.71, 0.38, 0.27, a + 0.035, a + pi / 14 - 0.035, n=4)
