"""Upper order and metalwork. Counted from SH p.33, AF-ADMIN and BC-026."""

from math import cos, pi, sin, sqrt, tau

from masonry import order

OCT = pi / 8


def podium(g):
    # Clipped 175 ft square. The open middle admits light to the rotunda.
    for r, d, z, h, m in [
        (84, 24, 60, 5, 'staff'),
        (85.5, 25.5, 65, 2, 'limestone'),
        (86.5, 26.5, 67, 1, 'marble'),
        (85, 25, 68, 1, 'limestone'),
        (85, 24, 109, 2, 'staff'),
        (86.4, 25.4, 111, 0.9, 'marble'),
        (86.9, 25.9, 112, 3.8, 'limestone'),
        (87.65, 26.65, 115.8, 0.85, 'staff'),
        (88.25, 27.25, 116.65, 0.83, 'marble'),
        (87.5, 26.5, 117.48, 0.52, 'lead'),
    ]:
        # Planar wedge with all four joints meeting at the clipped corners.
        for j in range(8):
            a = g.at(angle=j * pi / 4)
            x, y = 54 + r - 85, r
            w, v = (x, y) if j % 2 == 0 else ((y - x) / sqrt(2), (x + y) / sqrt(2))
            # Inner edges follow the same polar sector boundaries as the outside.
            outline = [(w * 60 / v, 60), (w, v), (-w, v), (-w * 60 / v, 60)]
            a.mesh(
                m,
                [(u, t, k) for k in [z, z + h] for u, t in outline],
                [(3, 2, 1, 0), (4, 5, 6, 7), (0, 1, 5, 4), (1, 2, 6, 5), (2, 3, 7, 6), (3, 0, 4, 7)],
            )
    for z, h, r, w, m in [(66, 2, 56, 6, 'staff'), (109, 9, 57, 5, 'staff')]:
        g.band(m, r, z, w, h, 96)


def colonnade(g):
    # Eight shafts on a long face and two at each recessed corner.
    for i in range(8):
        x = (i - 3.5) * 11.8
        g.box('marble', x, 82, 65, 6.8, 6.8, 4.3)
        order(g, x, 82, 69, 40, 2, ionic=True)
    for s in [-1, 1]:
        g.box('staff', s * 51.4, 80, 64, 7.2, 10, 45)
        for w, h, z in [(9, 1.5, 68), (7.7, 1.35, 105.8), (9, 1.1, 107.9)]:
            g.box('marble', s * 51.4, 80, z, w, 11, h)
        g.box('limestone', s * 51.4, 85.1, 72, 5, 0.26, 31)
        g.box('staff', s * 51.4, 85.3, 72.5, 4.45, 0.23, 30)
    q = g.at(angle=pi / 4)
    for s in [-1, 1]:
        order(q, 7.5 * s, 96.9, 69, 40, 2, ionic=True)
    for x in range(-52, 53, 2):
        if not g.fast:
            g.box('marble', x, 87.14, 114.7, 0.95, 1.2, 1.36)
    for z, w, d, h, m in [(118, 111, 1.8, 3.8, 'staff'), (121.8, 112, 2.1, 0.65, 'marble')]:
        g.box(m, 0, 86, z, w, d, h)
    for i in range(11):
        x = (i - 5) * 10.34
        g.box('limestone', x, 86, 118, 2, 2.3, 5)
        g.box('staff', x, 86, 122.6, 2.7, 2.7, 0.57)
        g.lathe(
            'bronze',
            x,
            86,
            [
                (0.72, 123.1),
                (0.73, 123.65),
                (0.46, 123.87),
                (0.27, 124.35),
                (0.18, 130.4),
                (0.92, 130.65),
                (0.8, 131.02),
            ],
            12,
        )
        g.oval('light', x, 86, 131.18, 0.44, 0.44, 0.54, 8)
        if not g.fast:
            for s in [-1, 1]:
                g.rod('marble', (x + s * 1.32, 86.9, 119), (x + s * 0.42, 86.9, 123.1), 0.31)
    # Four round belvederes at the cut corners.
    for z, r, h, k in [
        (108.8, 11.44, 2.4, 'marble'),
        (111.2, 10.74, 4.1, 'staff'),
        (115.3, 11.65, 1.7, 'marble'),
        (117, 10.32, 1.8, 'limestone'),
    ]:
        q.cyl(k, 0, 95, z, r, h, 48)
    q.lathe(
        'roofgold', 0, 95, [(9.85 * cos(j * pi / 40), 118.8 + 8.68 * sin(j * pi / 40)) for j in range(20)], 48
    )
    q.lathe('brass', 0, 95, [(1.36, 127.25), (0.95, 128.3), (0.26, 129.35)], 16)
    q.oval('gilding', 0, 95, 129.42, 0.52, 0.52, 0.62)


def drum(g):
    for r, z, w, h, mat in [
        (57, 117, 7.6, 3, 'staff'),
        (57, 120, 7.2, 1, 'limestone'),
        (57, 121, 6.65, 21, 'staff'),
        (57, 142, 7.4, 1, 'limestone'),
        (57, 143, 8.3, 1.5, 'marble'),
        (57, 144.5, 7.75, 0.78, 'staff'),
    ]:
        # Octagonal inner flats must clear the circular coffered shell.
        g.band(mat, r + 2.5, z, w - 2.5, h, 8, OCT)
    g.band('gilding', 56, 145.28, 5, 1.1, 144)
    g.band('brass', 56, 146.38, 4.75, 1.36, 144)


def drum_face(g):
    for i in range(3):
        u = (i - 1) * 16.15
        g.box('limestone', u, 58.98, 124, 13.45, 0.44, 15.8)
        g.box('staff', u, 59.29, 124.36, 12.56, 0.43, 15)
        g.rod('glass', (u, 59.47, 132.5), (u, 60.23, 132.5), 3.06, 40)
        for r, b, d, k in [
            (2.66, 0.36, 1.07, 'brass'),
            (3.03, 0.6, 0.99, 'marble'),
            (3.64, 0.35, 0.64, 'limestone'),
        ]:
            g.arc(k, u, 59.92, 132.5, r, b, d, 0, tau)
    for i in range(4):
        x = (i - 1.5) * 15.95
        g.box('marble', x, 59.4, 120.88, 1.82, 1.12, 21.4)
        g.box('staff', x, 59.7, 139.85, 2.4, 1.68, 1.9)


def roof_point(t, a, off=0):
    # Outer rise is fitted between the drum and the Directory's 220 ft crown.
    r = (60 + off) * cos(t)
    return r * sin(a), r * cos(a), 146 + (68 + off) * sin(t)


def roof_patch(g, mat, a, b, t0, t1, off, nu, nv):
    pts = [
        roof_point(t0 + (t1 - t0) * i / nv, a + (b - a) * j / nu, off)
        for i in range(nv + 1)
        for j in range(nu + 1)
    ]
    g.mesh(
        mat, pts, [(k, k + nu + 1, k + nu + 2, k + 1) for k in range(nv * (nu + 1)) if k % (nu + 1) != nu], True
    )


def panel(g):
    # One octant. Three chased fields, six garland scallops, one skylight.
    for i in (-1, 0, 1):
        a = i * pi / 12
        roof_patch(g, 'roofgold', a - pi / 24, a + pi / 24, 0, 1.058, 0, 8, 32)
        roof_patch(g, 'warmgold', a - 0.103, a + 0.103, 0.127, 1.017, 0.08, 8, 26)
        for t in (0.111, 1.036):
            roof_patch(g, 'gilding', a - 0.128, a + 0.128, t - 0.009, t + 0.009, 0.44, 9, 1)
        t = a - pi / 24
        for w, k, d in [(0.028, 'brass', 0.29), (0.018, 'gilding', 0.65), (0.009, 'marble', 0.98)]:
            roof_patch(g, k, t - w, t + w, 0, 1.07, d, 4, 29)
        if not g.fast:
            for i2 in range(14):
                g.oval('light', *roof_point(0.025 + 0.075 * i2, t, 1.08), 0.21, 0.21, 0.22, 8)
            for s in [-1, 1]:
                g.chain(
                    'gilding',
                    [roof_point(0.149 + 0.842 * j / 21, a + s * 0.098, 0.26) for j in range(22)],
                    0.16,
                )
            # A pendant relief composed of a boss, paired leaves and pearls.
            for j in range(7):
                v = 0.44 + 0.056 * j
                for s in [-1, 1]:
                    w = 0.063 * sin((j + 1) * pi / 8)
                    g.chain(
                        'gilding',
                        [roof_point(v + 0.039 * k / 4, a + s * w * sin(pi * k / 4), 0.6) for k in range(5)],
                        0.48,
                        7,
                    )
                g.oval('marble', *roof_point(v, a, 0.73), 0.64, 0.64, 0.82, 10)
            g.oval('gilding', *roof_point(0.386, a, 0.51), 1.19, 1.22, 1.43)
        for s in (-1, 1):
            u = a + s * pi / 48
            g.chain(
                'gilding',
                [roof_point(0.078 - 0.045 * sin(j * pi / 10), u + (j - 5) * pi / 240, 0.66) for j in range(11)],
                0.38,
            )
            g.oval('marble', *roof_point(0.084, u - pi / 48, 0.57), 0.72, 0.72, 0.88)
    roof_patch(g, 'gilding', -OCT, OCT, 1.056, 1.36, 0, 26, 12)
    roof_patch(g, 'skyglass', -0.313, 0.313, 1.09, 1.293, 0.29, 20, 7)
    for j in range(-3, 4):
        g.chain('brass', [roof_point(1.087 + k * 0.03, j * 0.089, 0.54) for k in range(8)], 0.13)
    for t in [1.09, 1.195, 1.30]:
        g.chain('gilding', [roof_point(t, j * 0.0314, 0.55) for j in range(-10, 11)], 0.13)


def lantern(g):
    for z, r, h, k in [
        (205.20, 30.3, 1.19, 'marble'),
        (206.35, 29.4, 0.62, 'gilding'),
        (211.4, 15.9, 1.26, 'brass'),
        (212.65, 16.81, 0.94, 'gilding'),
        (213.57, 15.38, 1.95, 'limestone'),
        (215.51, 16.21, 0.88, 'gilding'),
    ]:
        g.band(k, r - 2, z, 2, h, 96)
    g.lathe('skyglass', 0, 0, [(15.85, 216.34), (12, 217.6), (0.14, 218.5)], 80)
    g.cyl('gilding', 0, 0, 218.36, 0.37, 1.64)
    for i in range(16):
        a = g.at(angle=tau * i / 16)
        a.lathe('gilding', 0, 15, [(0.72, 216.33), (0.63, 217.23), (0.26, 217.76)], 10)
        a.oval('brass', 0, 15, 218.3, 0.65, 0.65, 0.84)
        a.oval('light', 0, 15, 219.3, 0.34, 0.34, 0.39)
