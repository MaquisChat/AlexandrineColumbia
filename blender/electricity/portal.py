"""The south hemicycle and the three secondary nave entrances, in feet."""

from math import cos, pi, sin, sqrt, tau

from front import fan, lintel
from masonry import order
from sculpture import _Carving, _figure

from orders import SIGNS, corinthian, cornice, pediment, surround


def shell(g):
    # Five open doorways beneath a screen of colored scagliola. At the 29 ft
    # radius each flat is about 19 feet across. Leave the visitor route clear.
    for i in range(-2, 3):
        a = i * pi / 5
        t = g.at(29 * sin(a), 29 * cos(a), angle=-a)
        t.box('scagliola', 0, 0, 26, 19, 2.44, 34.5)
        t.box('staff', 0, 0, 24, 19, 3.2, 2.5)
        t.box('limestone', 0, -0.4, 28.1, 19, 2.74, 1.6)
        t.box('marble', 0, -0.45, 29.7, 19, 3, 0.45)
        t.box('brass', 0, 0, 30.1, 19, 3.74, 0.41)
        t.box('marble', 0, -0.72, 47.92, 19, 2.73, 1.55)
        t.box('brass', 0, -0.78, 50.5, 19, 2.53, 0.36)
        cornice(t.at(y=-1.56), 19, depth=3, top=False)
        t.box('lead', 0, 1, 58.1, 19, 5.4, 4.14)
        t.box('bronze', 0, -0.78, 61.62, 19, 3.82, 0.99)
        t.box('marble', 0, -0.93, 62.61, 19, 4.5, 1.5)
        surround(t.at(y=-1.2), 6.46, 32.26, 43.72)
        for s in SIGNS:
            t.box('limestone', s * 8.42, -0.2, 0, 2.94, 3.96, 25.1)
            order(t, s * 7.76, -1.8, 0, 24, 1.01, True, True)
            t.box('bronze', s * 8.62, -1.2, 30, 1.58, 2.96, 18)
            if not g.fast:
                for k in range(3):
                    t.arc('gilding', s * 5.86, -1.52, 34.17 + 4.13 * k, 1.19, 0.18, 0.57, 0, tau, 18)
                t.oval('opal', s * 7.88, -2.18, 26.94, 0.38, 0.53, 0.51)

    # Ribbed, recessed half dome above the doorway. Its backing closes the nave.
    def sph(a, b, r=29):
        return r * cos(a) * cos(b), r * sin(a) * cos(b), 64 + r * sin(b)

    n = 28 if g.fast else 56
    for k in range(9):
        b = pi * k / 18
        t = pi * (k + 1) / 18 - 0.0001
        g.mesh(
            'vault' if k % 2 else 'celadon',
            [sph(pi * j / n, v) for j in range(n + 1) for v in (b, t)],
            [(j, j + 1, j + 3, j + 2) for j in range(0, 2 * n, 2)],
            True,
        )
        g.chain('brass', [sph(pi * j / n, b, 28.8) for j in range(n + 1)], 0.14)
    for j in range(11):
        g.chain('limestone', [sph(j * pi / 10, k * pi / 32, 28.68) for k in range(17)], 0.57)
        if not g.fast:
            g.chain('gilding', [sph(j * pi / 10, k * pi / 32, 28.14) for k in range(17)], 0.12)
    # Return the inner cornice right around the niche, leaving clear
    # space under the half dome. The half-ring stops at the front plane.
    for z, ri, h, mat in [
        (58, 26, 3.82, 'scagliola'),
        (61.82, 25.9, 0.53, 'gilding'),
        (62.35, 25.2, 1.2, 'marble'),
        (63.55, 25.6, 0.69, 'brass'),
    ]:
        for i in range(36):
            t = (i + 0.5) * pi / 36
            q = g.at(ri * cos(t), ri * sin(t), z, t - pi / 2)
            q.box(mat, 0, (33 - ri) / 2, 0, 2.95, 33 - ri, h)


def mounting(g):
    """Suspended frame on the south bridge, above the circulation envelope."""
    for x in (-45, -23, 0, 23, 45):
        g.box('bronze', x, -310, 26, 1.08, 1, 9.68)
        g.box('steel', x, -310.41, 35, 1.16, 0.94, 62.8 - 0.48 * abs(x))
    g.box('walnut', 0, -310, 34.1, 94.36, 3, 1.18)
    for x in (-40, 40):
        g.rod('steel', (x, -310.7, 48), (x, -310.94, 26), 0.38)


def scroll(g):
    # S consoles with two rolled ends between the attic and the medallions.
    curve = []
    for i in range(19):
        r = 0.31 + 0.166 * i
        t = -2 * pi + i * pi / 9
        curve.append((13 + r * cos(t), 0, 2.76 + r * sin(t)))
    curve.extend([(16.28, 0, 4.66), (15.44, 0, 6.72), (14.2, 0, 8.19), (11, 0, 10.12), (7.2, 0, 12.39)])
    for i in range(19):
        t = -pi / 2 - i * pi / 9
        r = 3.39 - 0.167 * i
        curve.append((4 + r * cos(t), 0, 16.8 + r * sin(t)))
    g.chain('marble', curve, 0.72, 8)
    for x, z in [(4, 16.8), (13, 2.76)]:
        g.oval('staff', x, 0, z, 1.48, 0.69, 1.47, 10)
    g.extrude('staff', [(0, -0.44), (14, -0.44), (13, 6.26), (4.4, 14), (0, 18)], 1.63, 2.89)
    for j in range(4):
        g.rod('limestone', (2, 0, 2), (4 + 2 * j, 0, 8 - j * 1.3), 0.42)


def south(g):
    # Elevation at the south reference line. PHW-087 describes a 58 ft
    # opening. Flanking pylons, rosettes, returns and attic after PW-N84.
    lintel(g, 0, -2, 64, 29, 7, 98.34, 'staff', 64)
    for r, w, d, k in [
        (29, 0.54, 3.2, 'marble'),
        (29.54, 1.79, 2.33, 'limestone'),
        (31.33, 0.52, 3.1, 'marble'),
        (31.85, 0.65, 1.52, 'staff'),
        (32.5, 0.32, 1.96, 'gilding'),
    ]:
        g.arc(k, 0, -5.25, 64, r, w, d, n=56)
    for j in range(39):
        a = (j + 0.5) * pi / 39
        g.oval('light', 30.31 * cos(a), -6.47, 64 + 30.31 * sin(a), 0.205, 0.21, 0.22, 8)
        if not g.fast:
            g.arc('marble', 0, -2.41, 64, 28.53, 0.5, 4.21, a - 0.032, a + 0.032, 4)
    g.extrude('marble', [(-1.56, 91.96), (1.56, 91.96), (2.44, 98.35), (-2.44, 98.35)], -6.38, 3.46)
    g.oval('brass', 0, -8.01, 94.6, 1.18, 0.61, 1.69)
    for s in SIGNS:
        t = g.at(mirror=s == -1)
        t.box('staff', 44.78, 1.35, 0, 31.56, 17.7, 59)
        t.box('limestone', 44.78, -0.22, 0, 31.91, 16.44, 8.49)
        t.box('marble', 44.78, -0.61, 7.63, 32.6, 16.76, 0.91)
        t.box('staff', 35.4, 1.41, 58.12, 12.82, 13.82, 40.21)
        t.box('limestone', 51.12, -0.3, 58.09, 18.75, 12.43, 13.84)
        t.box('marble', 51, -0.2, 71.88, 19, 13.92, 1.17)
        for x in (31.82, 38.05):
            order(t, x, -9.64, 8.5, 42, 1.86)
            for h, r in [(46.63, 2.14), (48.23, 2.37), (49.17, 2.61)]:
                t.cyl('bronze', x, -9.64, h, r, 0.95, 16)
            t.box('marble', x, -9.67, 49.98, 5.53, 5.54, 0.52)
            if not g.fast:
                for j in range(10):
                    v = t.at(x, -9.64, angle=tau * j / 10)
                    v.oval('brass', 0, -2.35, 48.43, 0.53, 0.53, 1.06, 8)
        corinthian(t, 42.01, -7.53)
        surround(t.at(50.75, -7.6), 6.66, 31.7, 43.5)
        cornice(t.at(x=44.47, y=-11.51), 33.11, depth=20, top=False)
        corinthian(t, 38.57, -5.78, 58.13, 40.18)
        t.rod('staff', (51.03, -7, 64.99), (51.03, -5, 64.99), 5.22, 36)
        for r in (3.87, 4.75):
            t.arc('marble', 51.03, -7.11, 64.99, r, 0.48, 0.55, 0, tau, 32)
        t.oval('gilding', 51.03, -7.44, 65, 1.43, 0.56, 2.32)
        scroll(t.at(41.35, -5.57, 74.4))
        # Relief in each triangular arch spandrel.
        t.oval('marble', 26.35, -5.87, 89.74, 1.19, 0.91, 1.44)
        for j in range(7):
            t.rod('marble', (25.72, -5.92, 87.63), (13.1 + j * 1.5, -5.98, 96.43 - 0.43 * j), 0.49)
            t.rod('marble', (26.51, -5.98, 88.25), (35.14, -5.86, 76.88 + j * 1.28), 0.5)
        t.rod('marble', (25.4, -5.91, 88.65), (32.2, -6.21, 83.94), 1.27)
        t.box('staff', 48.3, 7.32, 58, 23.16, 8.11, 11)
        # Small curved returns below the pedestal in the arch.
        for j in range(2):
            t.box('limestone', 29.4 + j * 0.6, -2.7, 58 + j * 2.5, 2.1, 9, 2.67)
    cornice(g.at(y=-7.32), 92, 98.25, depth=27, top=False)
    pediment(g.at(y=-7.71), 45.83, 105.88, 15.93, 22)
    g.box('staff', 0, 9.2, 105.6, 82, 18.69, 26.34)
    cornice(g.at(y=-0.36), 83.2, 129.42, depth=19.11, top=False)
    for j in range(-5, 6):
        g.arc('limestone', 7.39 * j, -0.4, 130.85, 2.81, 0.47, 0.55, pi, 2 * pi, 14)
    for j in range(-20, 21):
        g.oval('light', j * 2.21, -9.56, 106.2, 0.24, 0.22, 0.21, 7)
    # Infill for the visible ridge and its interior face, above the half dome.
    g.box('shadowstone', 0, 14, 95, 81, 3, 11)
    for s in SIGNS:
        t = g.at(mirror=s == -1)
        t.extrude('lead', [(29, 63), (57.5, 63), (57.5, 85.25), (29, 99.5)], 12.5, 2)
        t.box('shadowstone', 43, 11, 59, 28, 3, 5)


def allegory(g):
    """Seated centre and two reclining companions. Attributes and faces inferred."""
    # Carving helper faces +Y, so turn the design towards the Court.
    a = g.at(y=-7.9, z=106.42, angle=pi)
    c = _Carving(a)
    _figure(
        c,
        2.18,
        (0, 0, 3.76),
        (0, 0.22, 9.12),
        0.05,
        [((-3, 0.62, 7.15), (-4.05, 0.87, 11.2)), ((2.73, 0.36, 8.7), (4.74, 0.45, 10.57))],
        [((-2.52, 2.55, 3.91), (-2.02, 2.66, 0.58)), ((1.62, 2.63, 4.16), (3.06, 2.43, 0.55))],
        simple=True,
    )
    for s in SIGNS:
        _figure(
            c,
            1.95,
            (12 * s, 0.43, 2.09),
            (8.41 * s, 0.19, 5.53),
            -0.3 * s,
            [
                ((6.34 * s, 0.42, 5.25), (5.37 * s, 0.65, 7.89)),
                ((12.2 * s, 0.98, 4.66), (14.6 * s, 0.77, 3.62)),
            ],
            [((16 * s, 1.63, 4.91), (19.9 * s, 1.77, 0.64)), ((15 * s, 2.12, 1.93), (21.62 * s, 1.39, 0.63))],
            simple=True,
        )
        for j in range(6):
            a.rod('staff', (s * 1, 0.41, 2.32), (s * (4.52 + j * 1.94), 0.28, 8.76 - j * 0.84), 0.4)
            a.rod('marble', (s * 16, 0.37, 1.08), (s * (22 + 2 * j), 0.34, 0.71 + 2.85 * cos(j * 0.31)), 0.44)
    c.place(a, 47, 3.2, 11.53, -0.19)


def end(g, north=False):
    """Recessed north glazing and pedimented return on the transept ends."""
    for s in SIGNS:
        for u in (43,):
            t = g.at(s * u, -2.19)
            t.box('staff', 0, 5.37, 0, 29.03, 10.78, 86.12)
            t.box('limestone', 0, -0.15, 0, 29.21, 2.1, 8.5)
            t.box('marble', 0, -1, 7.73, 29.31, 2.21, 0.8)
            surround(t)
            surround(t, 6.52, 64, 75)
            for x in (-11, 11):
                corinthian(t, x, -0.72)
            cornice(t, 29.12, depth=11, top=False)
            pediment(t, 14.64, 86.09, 6.53, 16)
        g.box('limestone', 39.5 * s, 3, 85, 21, 15, 12.18)
    lintel(g, 0, 3.4, 60, 29.2, 5.5, 94, 'limestone', 56)
    g.box('glass', 0, 1.21, 0, 58, 0.42, 60)
    fan(g, 0, 1.19, 60, 29.2, 'glass')
    for j in range(-5, 6):
        x = 5.49 * j
        g.box('sash', x, 1.12, 0, 0.41, 1.49, 60 + sqrt(29.2**2 - x * x))
    for z in (9, 18, 27, 36, 45, 54, 63, 72, 81):
        g.box('sash', 0, 1.12, z, 2 * sqrt(29.2**2 - max(z - 60, 0) ** 2), 1.42, 0.56)
    for x in [-11, 11]:
        g.box('marble', x, 0.72, 48, 1.92, 2.56, 38.73)
    g.box('marble', 0, 0.71, 65, 58.1, 2.59, 1.87)
    for k in range(2):
        g.arc('marble', 0, 0.22, 60, 29.1 + k * 1.41, 1.29, 3.1 - 1.47 * k)
    if north:
        g.box('limestone', 0, -0.7, 30, 58, 4.8, 18)
        for i in range(-2, 3):
            t = g.at(i * 11.5, -8)
            for s in SIGNS:
                t.box('marble', 5.13 * s, 1, 0, 1.31, 2.21, 26.01)
            lintel(t, 0, 1, 18, 4.51, 2.2, 26)
            t.box('staff', 0, 3, 26, 11.5, 7.45, 4)
        g.box('marble', 0, -3.36, 29.78, 58.9, 12, 0.72)
        g.box('staff', 0, -0.16, 92, 61.23, 5, 3.5)
    else:
        for i in range(-3, 4):
            order(g, i * 8.66, -6.4, 0, 49.7, 1.81, True)
        cornice(g.at(y=-8.66), 60.5, 49.68, depth=12, top=False)
        pediment(g.at(y=-6.22), 41.2, 92, 18, 12)
    g.extrude('lead', [(-57.5, 85.25), (57.5, 85.25), (0, 114)], 6.7, 1.26)
