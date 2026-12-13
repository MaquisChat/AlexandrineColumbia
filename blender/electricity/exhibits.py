"""G-1 and neighboring Electricity display islands, feet about each island center.

The Bell pavilion is a compressed reading of P2-032. D1-664 entry 386 places
Bell in G-1. The machinery in front of the pavilion has no assumed affiliation.
P2-030 and P2-032 inform the fittings. Apparatus, display tables, colors,
reverse elevations, and exact orientation of the front remain interpretive.
"""

from math import cos, pi, sin, tau

from masonry import order

SIDES = (-1, 1)


def _cupola(g, r, h, central):
    # P2-030 provides an unusually useful view of a low dome and its finial.
    n = 56 if central else 32
    for k, z, s, w in [
        ('limestone', 0, 1, 0.24),
        ('marble', 0.23, 1.034, 0.18),
        ('staff', 0.405, 0.972, 0.36),
        ('marble', 0.76, 1.015, 0.13),
    ]:
        g.cyl(k, 0, 0, z, r * s, w, n)

    def dome(i):
        t = 1.273 * i / 12
        return r * 0.969 * cos(t), 0.89 + h * sin(t)

    g.lathe('staff', 0, 0, [dome(i) for i in range(13)], n)
    radius, z = dome(12)
    if not g.fast and central:
        for i in range(16):
            t = tau * i / 16
            g.chain('marble', [(v * sin(t), v * cos(t), q) for v, q in [dome(j) for j in range(13)]], 0.044, 5)
        for i in range(70):
            t = tau * i / 70
            g.at(angle=t).box('limestone', 0, r * 0.972, 0.46, 0.2, 0.23, 0.2)
    g.lathe(
        'bronze',
        0,
        0,
        [
            (radius, z - 0.03),
            (radius * 1.08, z + 0.12),
            (radius * 0.94, z + 0.25),
            (radius * 1.03, z + 0.53),
            (radius * 1.08, z + 0.61),
        ],
        24,
    )
    if central:
        for i in range(16):
            g.at(angle=tau * i / 16).oval('brass', 0, radius, z + 0.7, 0.12, 0.12, 0.19, 8)
    else:
        g.cyl('brass', 0, 0, z + 0.6, 0.16, 0.64, 12)
        g.oval('opal', 0, 0, z + 1.41, 0.27, 0.27, 0.39, 8)


def _bay(g, w):
    # Blind modelled reveals stand in for the unseen wall thickness.
    g.box('staff', 0, -0.29, 2.5, w, 0.58, 12.1)
    for z, d, h in [(5.88, 0.25, 0.14), (9.89, 0.21, 0.16), (10.76, 0.27, 0.12), (13.76, 0.24, 0.21)]:
        g.box('marble', 0, 0.05, z, w, d, h)
    g.box('ink', 0, 0.05, 6.05, 2.44, 0.18, 3.28)
    g.box('marble', 0, 0.12, 9.33, 2.98, 0.42, 0.32)
    for u in (-1.25, 0, 1.25):
        g.box('sash', u, 0.22, 6.04, 0.1, 0.09, 3.29)
    for u in (-2.57, 0, 2.57):
        g.box('glass', u, 0.045, 10.96, 2.01, 0.11, 2.47)
        for k in SIDES:
            g.box('limestone', u + 1.106 * k, 0.12, 10.89, 0.19, 0.26, 2.6)
            g.box('marble', u + 1.106 * k, 0.19, 13.38, 0.37, 0.26, 0.16)
    for u in (-3.91, 3.91):
        g.box('staff', u, 0.09, 2.46, 0.88, 0.42, 11.7)
        g.box('marble', u, 0.16, 13.72, 1.18, 0.51, 0.45)
    if not g.fast:
        for i in range(-2, 3):
            g.arc('shadowstone', i * 1.65, 0.091, 10.36, 0.13, 0.07, 0.13, 0, tau, 12)
            g.oval('marble', i * 1.65, 0.119, 10.36, 0.108, 0.09, 0.108, 8)
        for h in range(1, 8):
            g.box('limestone', 0, 0.008, 2.66 + h * 0.883, w, 0.024, 0.026)


def _showcase(g):
    # Latticed glass display cabinet visible behind the Ionic colonnade.
    g.box('walnut', 0, 0, 2.48, 5.12, 2.27, 6.86)
    for z, d, h in [
        (2.5, 5.24, 0.29),
        (4.85, 5.26, 0.17),
        (5.06, 5.49, 0.15),
        (8.95, 5.35, 0.17),
        (9.19, 5.54, 0.19),
    ]:
        g.box('oak', 0, 0, z, d, 2.62, h)
        g.box('brass', 0, 1.32, z, d, 0.06, 0.048)
    g.box('glass', 0, 1.14, 5.27, 4.85, 0.07, 3.65)
    for u in range(-2, 3):
        g.box('oak', u, 1.23, 5.28, 0.087, 0.161, 3.65)
        if u < 2:
            g.arc('brass', u + 0.5, 1.25, 8, 0.45, 0.063, 0.087, n=10)
    for z in (6.14, 7.08, 8):
        g.box('brass', 0, 1.22, z, 4.92, 0.12, 0.086)
    for u in (-1.53, 0, 1.53):
        g.box('oak', u, 1.14, 3.03, 1.26, 0.14, 1.52)
        g.oval('brass', u, 1.28, 4.18, 0.09, 0.085, 0.09, 8)
    g.extrude('walnut', [(-2.69, 9.35), (2.69, 9.35), (1.6, 9.97), (-1.6, 9.97)], 0, 2.46)


def _telephone(g):
    # Schematic demonstration set. D1 describes the history of telephony.
    g.box('oak', 0, 0, 0, 1.68, 0.73, 2.83)
    g.box('walnut', 0, 0.35, 0.32, 1.53, 0.12, 2.28)
    g.box('brass', 0, 0.41, 0.56, 1.29, 0.07, 0.52)
    g.box('oak', 0, 0.37, 0.22, 2.06, 1.15, 0.16)
    for s in SIDES:
        g.oval('bronze', s * 0.395, 0.49, 2.29, 0.331, 0.24, 0.331, 10)
        g.oval('gilding', s * 0.395, 0.704, 2.29, 0.077, 0.067, 0.077, 8)
    g.rod('brass', (0, 0.36, 1.57), (0, 0.76, 1.57), 0.12)
    g.rod('ink', (0, 0.74, 1.57), (0, 0.98, 1.57), 0.254, 12)
    g.rod('steel', (-0.65, 0.18, 1.77), (-1.11, 0.18, 1.77), 0.045)
    g.lathe('ink', -1, 0.18, [(0.205, 0.62), (0.23, 0.69), (0.124, 1.2), (0.098, 1.81), (0.17, 1.92)], 10)
    g.rod('brass', (0.84, 0.014, 1.26), (1.075, 0.014, 1.26), 0.045)
    g.rod('brass', (1.075, 0.014, 1.26), (1.075, 0.014, 0.92), 0.05)
    g.rod('walnut', (1.06, 0.014, 0.92), (1.28, 0.014, 0.92), 0.08)
    if not g.fast:
        g.chain(
            'ink',
            [
                (-1.04, 0.2, 0.65),
                (-1.12, 0.2, 0.29),
                (-1.46, 0.2, 0.31),
                (-1.48, 0.17, 1.68),
                (-1.33, 0.18, 2.2),
                (-0.82, 0.11, 2.41),
            ],
            0.029,
        )


def bell(g):
    # Local +Y toward the aisle, so global -X faces the camera.
    g = g.at(angle=pi / 2)
    g.box('limestone', 0, -1.31, 0, 49.18, 19.71, 2.47)
    for i in range(5):
        g.box('marble', 0, 11.37 - i * 0.69, i * 0.494, 21 - i * 0.13, 0.94, 0.494)
        g.box('limestone', 0, 11.73 - i * 0.69, i * 0.494 + 0.396, 21.09 - i * 0.13, 0.34, 0.098)
    g.box('marble', 0, -1.24, 2.34, 49.4, 19.72, 0.18)
    g.box('walnut', 0, -10.77, 2.49, 48.8, 0.63, 12.9)
    g.box('oak', 0, -2.5, 14.32, 48.8, 16.68, 0.82)
    for s in SIDES:
        u = s * 19.95
        g.box('staff', u, -1.7, 2.5, 8.88, 17.93, 12.04)
        _bay(g.at(u, 7.49), 9.03)
        _bay(g.at(u, -11.06, angle=pi), 9.03)
        for y in (-6.35, 2.84):
            _bay(g.at(s * 24.52, y, angle=-s * pi / 2), 9.19)
        for y in (2.05, 5.85):
            g.box('marble', 15.23 * s, y, 2.49, 0.65, 0.97, 11.92)
        _showcase(g.at(s * 12.51, -0.9))
        _showcase(g.at(s * 5.62, -9.12))
        # Narrow balustrade continuing from the stairs to the wing.
        for z in (0.44, 1.49, 2.52):
            g.box('bronze', 17.54 * s, 8.81, z, 13.97, 0.083, 0.084)
        for x in (10.56, 15.17, 19.85, 24.51):
            g.cyl('bronze', x * s, 8.81, 0.08, 0.071, 2.57, 8)
        for x in (3.2, 8.85):
            order(g, s * x, 7.76, 2.51, 11.81, 0.604, True, True)
        for x in (3.2, 8.85):
            if g.fast:
                g.cyl('marble', x * s, 4.26, 2.51, 0.567, 11.81, 14)
            else:
                order(g, s * x, 4.26, 2.51, 11.81, 0.604, True, True)
        g.box('walnut', s * 5.67, 1.6, 2.5, 6.59, 2.83, 2.73)
        g.box('oak', s * 5.67, 1.6, 5.21, 6.82, 3.13, 0.24)
        for x in (4.26, 7.17):
            _telephone(g.at(x * s, 1.67, 5.45))
    for z, h, pad, k in [
        (14.32, 0.26, 0.04, 'marble'),
        (14.58, 0.63, 0, 'staff'),
        (15.21, 0.19, 0.1, 'limestone'),
        (15.40, 1.22, 0.06, 'staff'),
        (16.62, 0.16, 0.19, 'limestone'),
        (16.78, 0.29, 0.38, 'marble'),
        (17.07, 0.21, 0.51, 'staff'),
        (17.28, 0.102, 0.58, 'marble'),
    ]:
        g.box(k, 0, -1.8, z, 49 + 2 * pad, 18.61 + 2 * pad, h)
        g.box(k, 0, 7.09, z, 20.54 + 2 * pad, 3.94 + 2 * pad, h)
    # A centered text object on the front fascia is supplied by build.py.
    for w, y, z, h, k in [
        (10.42, 8.47, 17.37, 3.63, 'marble'),
        (9.65, 9.341, 17.52, 3.06, 'limestone'),
        (8.96, 9.42, 17.63, 2.69, 'staff'),
    ]:
        g.extrude(k, [(-w, z), (w, z), (0, z + h)], y, 1.72 if y < 9 else 0.113)
    for s in SIDES:
        g.rod('marble', (0, 9.54, 21.08), (s * 10.78, 9.54, 17.42), 0.14)
        g.rod('staff', (0, 9.43, 21.28), (s * 10.78, 9.43, 17.62), 0.12)
        _cupola(g.at(s * 19.8, -0.75, 17.36), 4.22, 1.79, False)
    if not g.fast:
        for i in range(-20, 21):
            g.box('marble', i * 0.48, 9.38, 16.68, 0.19, 0.34, 0.25)
        for s in SIDES:
            for j in range(13):
                g.lathe(
                    'marble',
                    s * (10.78 + j * 1.08),
                    7.39,
                    [(0.192, 17.38), (0.198, 17.64), (0.092, 17.86), (0.204, 18.12), (0.054, 18.43)],
                    8,
                )
    _drum(g.at(0, -2.54, 17.37))
    _switchboard(g.at(0, -5.58, 2.5))
    # Winged crest above the rear parapet of P2-030. Its subject is uncertain.
    g.box('staff', 0, 6.98, 17.37, 4.31, 1.59, 3.29)
    g.box('marble', 0, 6.98, 20.65, 4.61, 1.89, 0.35)
    g.oval('marble', 0, 7, 21.69, 0.45, 0.39, 1.13, 12)
    g.oval('marble', 0, 7.27, 22.79, 0.341, 0.481, 0.36, 10)
    for s in SIDES:
        wing = g.at(mirror=s < 0)
        for j in range(6):
            wing.rod('marble', (0.2, 7, 21.49 + j * 0.12), (2.41 - j * 0.16, 7, 22.58 + j * 0.24), 0.17)


def _island(g):
    g = g.at(angle=pi / 2)
    g.box('oak', 0, 0, 0, 47.5, 18.32, 0.39)
    g.box('walnut', 0, 0, 0.39, 47.35, 18.18, 0.17)
    g.box('brass', 0, 8.93, 0.54, 47.08, 0.14, 0.05)
    for j in range(-2, 3):
        g.cyl('bronze', j * 11.71, 8.8, 0.56, 0.076, 2.64, 7)
    for z in (1.53, 3.11):
        g.box('bronze', 0, 8.8, z, 46.87, 0.093, 0.089)
    for x in (-15, 0, 15):
        for z, w, h, m in [
            (0.64, 13, 0.23, 'oak'),
            (3.11, 13.45, 0.31, 'walnut'),
            (3.42, 13.66, 0.11, 'brass'),
        ]:
            g.box(m, x, 5.35, z, w, 3.6, h)
        for s in SIDES:
            for t in SIDES:
                a, b = x + 6 * s, 5.35 + 1.46 * t
                if g.fast:
                    g.box('oak', a, b, 0.56, 0.33, 0.33, 2.55)
                else:
                    g.lathe(
                        'oak',
                        a,
                        b,
                        [
                            (0.31, 0.56),
                            (0.32, 1.1),
                            (0.23, 1.15),
                            (0.18, 2.36),
                            (0.31, 2.48),
                            (0.23, 2.79),
                            (0.27, 3.11),
                        ],
                        8,
                    )
                    g.cyl('gilding', a, b, 2.46, 0.278, 0.108, 8)
    for s in SIDES:
        u = s * 21
        g.cyl('steel', u, -4.71, 0.56, 0.214, 12.7, 8)
        g.box('bronze', u, -4.71, 0.56, 0.94, 0.94, 1.62)
        g.rod('brass', (u, -4.71, 9.7), (s * 17, -4.71, 12.76), 0.09)
        g.cyl('brass', u, -4.71, 13.25, 0.34, 0.63, 8)
        g.oval('opal', u, -4.71, 14.5, 0.7, 0.7, 0.86, 8)
    g.box('bronze', 0, -4.71, 12.43, 42, 0.46, 0.53)
    g.box('gilding', 0, -4.71, 12.94, 42.2, 0.52, 0.11)
    return g


def apparatus(g):
    g = _island(g)
    for s in SIDES:
        a = g.at(9.62 * s, -2.29, 0.56)
        a.box('steel', 0, 0, 0, 13.36, 8.07, 0.81)
        a.box('bronze', 0, 0, 0.81, 12, 7.92, 0.368)
        a.rod('ink', (0, -3.95, 5.37), (0, 1.71, 5.37), 3.62, 22)
        for y in (-3.62, 1.53):
            a.arc('brass', 0, y, 5.37, 3.48, 0.38, 0.53, 0, tau, 24)
        a.arc('steel', 0, 2.54, 5.37, 3.87, 0.43, 1.01, 0, tau, 32)
        a.arc('gilding', 0, 3.04, 5.37, 4.01, 0.17, 0.074, 0, tau, 32)
        for j in range(8):
            dx, dz = 3.97 * sin(tau * j / 8), 3.97 * cos(tau * j / 8)
            a.rod('bronze', (0, 2.54, 5.37), (dx, 2.54, 5.37 + dz), 0.177, 7)
            if not g.fast:
                a.rod(
                    'rose', (0.43 * dx, -3.4, 5.37 + 0.43 * dz), (0.43 * dx, 2.11, 5.37 + 0.43 * dz), 0.464, 9
                )
                a.rod(
                    'oak',
                    (0.945 * dx, -3.41, 5.37 + 0.945 * dz),
                    (0.945 * dx, 1.51, 5.37 + 0.945 * dz),
                    0.344,
                    8,
                )
        a.rod('brass', (0, 1.75, 5.37), (0, 3.66, 5.37), 0.84, 16)
        a.rod('silver', (0, 3.65, 5.37), (0, 4.17, 5.37), 0.437, 12)
        for x in (-4, 4):
            a.box('steel', x, 0, 1.08, 1.61, 5.42, 3.23)
            a.box('bronze', x, 0, 4.31, 1.74, 5.48, 0.26)
    for u in (-15, 0, 15):
        for j in (-1, 0, 1):
            x = u + j * 3.72
            g.box('oak', x, 5.38, 3.53, 2.46, 2.32, 0.23)
            g.cyl('rose', x, 5.38, 3.76, 0.807, 1.39, 12)
            g.cyl('steel', x, 5.38, 5.15, 0.877, 0.19, 12)
            g.cyl('brass', x, 5.38, 5.34, 0.209, 0.34, 8)
            if not g.fast:
                for n in range(4):
                    g.cyl('brass', x, 5.38, 3.81 + n * 0.39, 0.828, 0.064, 12)


def lamps(g):
    g = _island(g)
    for j in range(-8, 9):
        z = 9.41 - 0.061 * j * j
        color = ('ruby', 'opal', 'emerald', 'amber')[(j + 8) % 4]
        g.cyl('bronze', 2.17 * j, -4.71, z + 0.24, 0.042, 12.31 - z, 7)
        g.oval(color, 2.17 * j, -4.71, z, 0.57, 0.57, 0.68, 8)
        if not g.fast:
            g.cyl('brass', 2.17 * j, -4.71, z + 0.45, 0.246, 0.33, 8)
    for r in (2.1, 3.14):
        g.arc('brass', 0, -4.71, 15.62, r, 0.16, 0.22, 0, tau, 28)
    for j in range(16):
        t = j * tau / 16
        u, z = 3.19 * cos(t), 15.62 + 3.19 * sin(t)
        g.oval('opal' if j % 2 else 'ruby', u, -4.54, z, 0.301, 0.301, 0.301, 8)
        if not g.fast:
            g.rod('bronze', (u, -4.71, z), (u * 0.66, -4.71, 15.62 + 2.1 * sin(t)), 0.076)
    for x in (-15, 0, 15):
        for j in (-1, 0, 1):
            u = x + j * 3.73
            z = 6.42 if j else 7.65
            g.cyl('bronze', u, 5.35, 3.53, 0.732, 0.32, 10)
            g.cyl('brass', u, 5.35, 3.85, 0.16, z - 3.85, 8)
            g.oval(('amber', 'opal', 'sapphire')[j + 1], u, 5.35, z, 0.76, 0.76, 0.92, 8)
            if not g.fast:
                g.lathe('brass', u, 5.35, [(0.53, 3.85), (0.38, 4.11), (0.33, 4.96), (0.17, 5.21)], 10)
                g.lathe('gilding', u, 5.35, [(0.2, z - 0.92), (0.63, z - 0.69), (0.69, z - 0.42)], 10)


def _drum(g):
    """The elevated window band in WI-312. Depth is compressed to clear the aisle."""
    g.cyl('staff', 0, 0, 0, 7.88, 4.41, 56)
    g.cyl('marble', 0, 0, 3.94, 8.05, 0.35, 56)
    g.cyl('brass', 0, 0, 4.27, 8.16, 0.16, 56)
    for i in range(12):
        q = g.at(angle=tau * i / 12)
        q.box('glass', 0, 7.88, 0.39, 1.86, 0.14, 3.16)
        q.box('marble', 0, 8.02, 3.55, 2.4, 0.32, 0.18)
        q.box('marble', 0, 8.02, 0.25, 2.37, 0.33, 0.16)
        for x in (-0.99, 0, 0.99):
            q.box('sash', x, 8, 0.39, 0.1, 0.16, 3.16)
        q.box('brass', 0, 8, 2.61, 2.09, 0.12, 0.09)
    _cupola(g.at(z=4.43), 8.35, 6.69, True)


def _switchboard(g):
    """WI-313 refers to about 300 fairground telephones. The panel layout is inferred."""
    g.box('walnut', 0, 0, 0, 8.8, 1.39, 6.55)
    g.box('oak', 0, 0, 6.55, 9.12, 1.76, 0.28)
    g.box('brass', 0, 0, 6.83, 9.23, 1.8, 0.067)
    g.box('walnut', 0, 1.62, 2.38, 9.19, 2.23, 0.32)
    g.box('brass', 0, 2.71, 2.58, 9.23, 0.14, 0.1)
    for s in SIDES:
        g.box('oak', s * 4.21, 1.58, 0, 0.29, 2.22, 2.41)
    for j in range(-2, 3):
        x = j * 1.68
        g.box('ink', x, 0.72, 2.74, 1.58, 0.13, 3.47)
        g.box('marble', x, 0.89, 5.82, 1.33, 0.13, 0.18)
        for i in range(10):
            if g.fast:
                g.box('brass', x, 0.805, 2.94 + i * 0.281, 1.4, 0.079, 0.084)
            else:
                for k in range(6):
                    g.box('brass', x + (k - 2.5) * 0.23, 0.806, 2.94 + i * 0.281, 0.108, 0.079, 0.096)
        for k in range(4):
            u = x + (k - 1.5) * 0.33
            g.cyl('brass', u, 2.02, 2.7, 0.071, 0.23, 6)
        if not g.fast:
            g.chain(
                'rose' if j % 2 else 'ink',
                [(x + 0.49, 2.02, 2.9), (x + 0.42, 1.49, 3.01), (x - 0.1, 1.18, 3.45), (x - 0.32, 0.85, 4.13)],
                0.035,
            )
        for s in SIDES:
            g.oval('opal', x + s * 0.231, 0.846, 6.41, 0.082, 0.108, 0.082, 8)


def _motor(g):
    """A generic exhibition machine after the foreground silhouettes of WI-314."""
    g.box('ink', 0, 0, 0, 6.67, 5.87, 0.46)
    g.box('bronze', 0, 0, 0.46, 6.4, 5.69, 0.24)
    g.box('steel', 0, 0, 0.69, 5.96, 5.42, 0.66)
    g.box('brass', 0, 0, 1.29, 6.1, 5.53, 0.08)
    g.box('ink', 0, 0, 1.37, 4, 3.45, 2.01)
    g.rod('steel', (0, -2.24, 3.31), (0, 1.46, 3.31), 2.04, 20)
    for y in (-2.23, 0.37, 1.42):
        g.arc('brass', 0, y, 3.31, 2, 0.124, 0.22, 0, tau, 24)
    g.rod('silver', (0, 1.39, 3.31), (0, 2.38, 3.31), 0.48, 12)
    g.rod('bronze', (0, 2.21, 3.31), (0, 3.15, 3.31), 1.21, 20)
    g.rod('steel', (0, 3.11, 3.31), (0, 3.31, 3.31), 0.44, 12)
    if not g.fast:
        for i in range(8):
            x, z = 1.62 * sin(i * tau / 8), 3.31 + 1.62 * cos(i * tau / 8)
            g.rod('brass', (x, 1.42, z), (x, 1.63, z), 0.102, 8)


def western(g):
    """Western Electric's Egyptian temple and motors, WI-314, D1-664 A-4 and A-5.

    The inscription and mural imagery cannot be read in the plate. Their
    fields are left unpainted. Dimensions and relative position are estimates.
    """
    g = g.at(angle=pi / 2)
    g.box('oak', 0, 0, 0, 50.7, 22.86, 0.32)
    g.box('limestone', 0, 0, 0.32, 50.55, 22.73, 0.12)
    g.box('walnut', 0, -10.9, 0.44, 33, 0.55, 19.73)
    g.box('staff', 0, -5.12, 19.69, 33.2, 12.82, 0.34)
    for s in SIDES:
        q = g.at(mirror=s < 0)
        q.box('shadowstone', 16, -5.31, 0.44, 0.93, 11.71, 19.6)
        q.box('staff', 9.72, 0.25, 0.44, 13.58, 1.33, 19.61)
        q.box('staff', 5.25, 2.11, 0.44, 4.66, 2.94, 12.14)
        q.extrude('limestone', [(2.91, 0.44), (7.92, 0.44), (7.06, 12.62), (2.91, 12.62)], 3.58, 0.74)
        q.box('brass', 14, 0.99, 1.03, 0.067, 0.08, 15.23)
        q.box('brass', 10.52, 0.99, 16.27, 7.03, 0.08, 0.067)
        q.box('rose', 15.97, 1, 0.44, 0.23, 0.08, 18.24)
        for j in range(10):
            q.extrude(
                'gilding',
                [(14.31, 1.42 + j * 1.67), (15.62, 1.42 + j * 1.67), (14.96, 2.54 + j * 1.67)],
                1,
                0.102,
            )
        q.extrude('patina', [(0.48, 15.23), (3.12, 15.31), (4.52, 16.23), (0.41, 16.13)], 4.44, 0.88)
        if not g.fast:
            for j in range(9):
                q.rod(
                    'brass',
                    (0.62 + j * 0.451, 4.91, 16.17),
                    (0.56 + j * 0.29, 4.91, 15.29 + max(j - 5, 0) * 0.31),
                    0.045,
                    6,
                )
        q.box('brass', 3.02, 3.962, 1, 0.14, 0.16, 11.51)
        q.box('rose', 6.56, 3.962, 1, 0.12, 0.16, 11.51)
        q.box('bronze', 5.32, 3.77, 0.44, 5.17, 0.67, 0.58)
        for n in range(4):
            q.box('brass', 4.55, -5.71, 4 + n * 2.7, 6.3, 0.55, 0.15)
            q.box('oak', 4.55, -5.71, 4.15 + n * 2.7, 6.65, 0.72, 0.18)
        q.cyl('steel', 3, -6, 0.44, 0.23, 14, 10)
        q.oval('opal', 3, -6, 14.44, 0.62, 0.62, 0.68, 10)
    g.box('staff', 0, 2.32, 12.51, 14.09, 3.27, 2.16)
    g.box('brass', 0, 2.32, 14.62, 14.27, 3.34, 0.14)
    for half, y, z, h, r in [(7.28, 1.99, 14.76, 1.73, 1.32), (16.76, 0.46, 18.74, 2.71, 1.65)]:
        for j in range(8):
            u = r * (1 - cos(j * pi / 16)) ** 2
            g.box('limestone', 0, y, z + j * h / 8, half * 2 + u, 2 * y + u * 2, h / 8 + 0.029)
        g.box('marble', 0, y, z + h, half * 2 + r, 2 * y + 2 * r, 0.29)
        g.box('patina', 0, y, z - 0.07, half * 2, 2 * y + 0.13, 0.14)
    g.oval('brass', 0, 4.69, 15.72, 0.62, 0.37, 0.62, 10)
    for i in range(-4, 5):
        g.oval('opal', i * 3.58, 1.56, 20.26, 0.56, 0.57, 0.51, 10)
    for x in (-1, 1):
        _motor(g.at(20.25 * x, 5.83, 0.44, angle=x * 0.47))
        _motor(g.at(10.93 * x, 7, 0.44, angle=x * 0.33))


def _westing_canopy(g):
    """Reading of the polygonal canopy and tasseled interior in WI-317."""
    for i in range(8):
        q = g.at(angle=(i + 0.5) * pi / 4)
        q.box('limestone', 0, 7.31, 0.48, 1.28, 1.28, 0.61)
        q.lathe(
            'staff',
            0,
            7.31,
            [
                (0.62, 1.08),
                (0.63, 1.35),
                (0.49, 1.48),
                (0.43, 10.21),
                (0.61, 10.38),
                (0.55, 10.56),
                (0.64, 10.72),
            ],
            16,
        )
        for z in (1.19, 10.34):
            q.cyl('gilding', 0, 7.31, z, 0.65, 0.11, 14)
        q.box('staff', 0, 7.31, 10.71, 1.31, 1.31, 0.43)
        r = g.at(angle=i * pi / 4)
        for u in range(-3, 4):
            r.oval('gilding', u * 0.89, 7.56, 12.31, 0.093, 0.121, 0.143, 8)
            if not g.fast:
                for sign in SIDES:
                    r.rod('brass', (u * 0.89, 7.57, 11.94), (u * 0.89 + sign * 0.433, 7.57, 12.47), 0.039, 5)
                    r.rod('brass', (u * 0.89, 7.57, 11.94), (u * 0.89 + sign * 0.433, 7.57, 11.5), 0.039, 5)
        if not g.fast:
            for k in (-1, 1):
                r.rod('bronze', (2.77 * k, 6.87, 10.39), (2.77 * k, 6.87, 11.42), 0.047, 6)
                r.oval('amber', k * 2.77, 6.87, 10.24, 0.13, 0.13, 0.19, 8)
            r.chain(
                'brass', [(3 * (v / 6 - 1), 6.91, 10.97 - 1.14 * sin(pi * v / 12)) for v in range(13)], 0.059, 5
            )
    for z, r, h, k in [
        (11.1, 8.35, 0.31, 'marble'),
        (11.41, 8.17, 1.19, 'rose'),
        (12.6, 8.58, 0.16, 'brass'),
        (12.76, 8.79, 0.38, 'staff'),
        (13.14, 8.82, 0.17, 'gilding'),
    ]:
        g.at(angle=pi / 8).lathe(k, 0, 0, [(r, z), (r, z + h)], 8, False)
    g.lathe('staff', 0, 0, [(8.11, 13.31), (7.2, 14.98), (5.29, 16.42), (3.66, 16.96), (2.29, 17.26)], 36)
    g.cyl('brass', 0, 0, 17.26, 2.35, 0.34, 24)
    g.lathe('bronze', 0, 0, [(0.31, 17.6), (0.17, 17.85), (0.66, 18.16), (0.54, 18.57), (0.17, 18.74)], 12)
    g.oval('opal', 0, 0, 18.91, 0.29, 0.29, 0.36, 8)
    if not g.fast:
        for j in range(8):
            q = g.at(angle=j * pi / 4)
            q.chain(
                'brass',
                [
                    (0, v, z)
                    for v, z in [(8.12, 13.32), (7.21, 14.99), (5.3, 16.43), (3.67, 16.97), (2.3, 17.28)]
                ],
                0.056,
                6,
            )


def _rail_truck(g):
    """Unpowered display chassis, simplified from the foreground of WI-318."""
    for s in SIDES:
        g.box('silver', 0, s * 2.69, 0.47, 12, 0.35, 0.24)
        g.box('steel', 0, s * 2.29, 3.01, 11.71, 0.66, 0.54)
        for j in (-1, 0, 1):
            g.cyl('bronze', 0.83 * j, s * 2.41, 1.49, 0.35, 1.49, 12)
            if not g.fast:
                for n in range(5):
                    g.cyl('steel', 0.83 * j, s * 2.41, 1.52 + n * 0.296, 0.4, 0.147, 12)
        for u in (-3.91, 3.91):
            g.arc('steel', u, s * 2.71, 2.1, 1.14, 0.31, 0.44, 0, tau, 20)
            for k in range(8):
                a = k * tau / 8
                g.rod('bronze', (u, s * 2.71, 2.1), (u + 1.2 * cos(a), s * 2.71, 2.1 + 1.2 * sin(a)), 0.093, 6)
            g.rod('ink', (u, s * 2.84, 2.1), (u, s * 3.17, 2.1), 0.47, 10)
            g.rod('brass', (u, s * 3.14, 2.1), (u, s * 3.29, 2.1), 0.22, 10)
    for u in (-3.91, 3.91):
        g.rod('steel', (u, -2.91, 2.1), (u, 2.91, 2.1), 0.244)
        g.box('steel', u, 0, 3.12, 0.86, 4.43, 0.25)
    g.box('ink', 0, 0, 1.24, 5.23, 4.58, 0.49)


def westinghouse(g):
    """Westinghouse machinery, canopy and sign after WI-317 and WI-318.

    The island compresses several neighboring features into one display.
    The Columbus illumination noted in WI-318 belonged on the hall's south wall.
    """
    g = g.at(angle=pi / 2)
    g.box('walnut', 0, 0, 0, 50.52, 22.73, 0.35)
    g.box('oak', 0, 0, 0.35, 50.31, 22.53, 0.136)
    _westing_canopy(g.at(-4.02, -1.51))
    for x, y in [(-4, -2), (-19, -3.69), (-19, 4.69), (17.2, -6.38)]:
        _motor(g.at(x, y, 0.49))
    _rail_truck(g.at(15.72, 4.64))
    # The long high contrast sign sits above the narrow exhibit tables.
    g.box('ink', 0, 9.51, 19.78, 28.17, 0.49, 3.27)
    for z in (19.83, 22.96):
        g.box('gilding', 0, 9.53, z, 28.3, 0.59, 0.102)
    for s in SIDES:
        g.cyl('bronze', s * 14.06, 9.43, 0.48, 0.173, 22.95, 10)
        g.oval('opal', s * 14.06, 9.43, 23.72, 0.424, 0.424, 0.464, 10)
        g.rod('brass', (s * 14.04, 9.49, 17.35), (11.48 * s, 9.49, 19.81), 0.074)
        g.box('gilding', 9.81 * s, 9.785, 20.51, 5.56, 0.064, 0.083)
        g.cyl('steel', s * 23.64, 9.91, 0.48, 0.223, 11.61, 10)
        g.oval('opal', s * 23.64, 9.91, 12.36, 0.58, 0.58, 0.69, 8)
    for i in range(-4, 5):
        g.cyl('brass', i * 3.01, 10.79, 0.49, 0.062, 2.42, 8)
    g.box('silver', 0, 10.79, 2.87, 48.32, 0.14, 0.12)
    for x in (-6.53, 2.72):
        for s in SIDES:
            for t in SIDES:
                g.box('oak', x + 3.87 * s, 8.57 + 1.07 * t, 0.49, 0.29, 0.29, 2.55)
        g.box('walnut', x, 8.57, 2.93, 8.89, 2.86, 0.39)
        g.box('brass', x, 8.57, 3.32, 8.97, 2.96, 0.091)
        for k in range(-1, 2):
            u = x + 2.79 * k
            g.box('steel', u, 8.57, 3.4, 1.88, 2.13, 1.36)
            g.rod('brass', (u, 9.49, 4.1), (u, 9.79, 4.1), 0.4, 12)
            g.rod('marble', (u, 9.79, 4.1), (u, 9.85, 4.1), 0.33, 12)
            g.rod('ink', (u, 9.88, 4.1), (u - 0.179, 9.88, 4.28), 0.019, 6)


def showcase(g):
    """Generic timber case and globe samples, based on the aisle photographs."""
    g.box('walnut', 0, 0, 0, 5.3, 18, 2.96)
    for z, w, m in [
        (0, 5.6, 'oak'),
        (0.46, 5.4, 'brass'),
        (2.87, 5.7, 'oak'),
        (6.8, 5.4, 'brass'),
        (7, 5.65, 'walnut'),
    ]:
        g.box(m, 0, 0, z, w, 12.7 + w, 0.21)
    for s in SIDES:
        for j in range(-2, 3):
            g.box('bronze', s * 2.52, 4.42 * j, 3, 0.18, 0.19, 4)
        for j in (-6.63, -2.21, 2.21, 6.63):
            g.box('oak', s * 2.66, j, 0.91, 0.13, 3.83, 1.71)
            g.box('walnut', s * 2.74, j, 1.14, 0.07, 3.39, 1.26)
            g.cyl('brass', s * 1.24, j, 3, 0.38, 0.89, 8)
            g.oval('opal' if abs(j) > 4 else 'amber', s * 1.24, j, 4.55, 0.59, 0.59, 0.91, 8)
        g.cyl('bronze', 0, s * 8.26, 7, 0.21, 3.35, 10)
        g.cyl('brass', 0, s * 8.26, 10.25, 0.52, 0.37, 12)
        g.oval('opal', 0, s * 8.26, 11.38, 0.8, 0.8, 1, 12)
