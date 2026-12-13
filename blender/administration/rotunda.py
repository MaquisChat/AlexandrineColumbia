"""Administration rotunda and gallery. PW p.113 is the principal lower reference.
Use blank fields where paintings and inscriptions are unresolved.
"""

from math import cos, pi, sin, sqrt, tau

from front import INSIDE, SIGNS, fan, lintel
from masonry import order


def screen(g):
    # Leave the central opening clear for the original 14 ft walking strip.
    g = g.at(y=64)
    for j in range(8):
        u = (1 if j >= 4 else -1) * (7.53 + (abs(j - 3.5) - 1) * 5.67)
        if j not in (3, 4):
            g.box('oak', u, 0, 0, 5.67, 0.46, 10.26)
            g.box('clear', u, -0.28, 3.43, 5.18, 0.19, 5.9)
            for s in SIGNS:
                for z, h, mat in [(0.52, 2.47, 'walnut'), (3.56, 5.76, 'glass')]:
                    g.box(mat, u, 0.27 * s, z, 5.06, 0.13, h)
                g.box('brass', u + 1.99, 0.41 * s, 2.95, 0.18, 0.25, 1.4)
    for j in range(9):
        if j != 4:
            g.box('walnut', (1 if j > 4 else -1) * (7.53 + (abs(j - 4) - 1) * 5.67), 0, 0, 0.42, 0.74, 10.3)
    for j in [10.1, 24.29]:
        g.box('limestone', 0, 1.67, j, 49.95, 5.47, 0.79)
        g.box('brass', 0, 4.38, j + 0.72, 50, 0.31, 0.24)
        g.box('bronze', 0, 4.13, j + 3.71, 50, 0.36, 0.27)
        for i in range(-24, 25, 2 if g.fast else 1):
            g.cyl('bronze', i, 4.16, j + 0.86, 0.078, 2.98, 6)
        for i in range(-22, 23, 4):
            if j > 11 or abs(i) > 7:
                g.rod('limestone', (i, 0.1, j - 1.66), (i, 3.6, j + 0.2), 0.27)
    g.box('clear', 0, 0, 11, 49.6, 0.12, 14)
    fan(g, 0, 0, 25, 24.85, 'clear')
    for i in range(-4, 5):
        u = 6.07 * i
        g.box('bronze', u, 0, 10.9, 0.51, 0.61, 14.1 + sqrt(625 - u * u))
    for z in (11.12, 17.6, 25, 31.01, 37.11, 43.22):
        span = 2 * sqrt(625 - max(0, z - 25) ** 2)
        g.box('bronze', 0, 0, z, span, 0.58, 0.41)
    if not g.fast:
        for i in range(8):
            u = (i - 3.5) * 6.07
            for j, z in enumerate([14.5, 21.13, 28, 34.06, 40.1, 46.12]):
                if max(abs(u) + 2.62, 0) ** 2 + max(z - 25 + 2.66, 0) ** 2 > 625:
                    continue
                for s in SIGNS:
                    g.box('bronze', u + s * 2.43, 0, z, 0.12, 0.34, 5)
                    g.box('bronze', u, 0, z + s * 2.44, 4.82, 0.34, 0.125)
                if j < 2:
                    g.arc('brass', u, 0, z, 1.59, 0.18, 0.27, 0, tau, 20)
                else:
                    g.chain(
                        'bronze',
                        [
                            (u + x, 0, z + v)
                            for x, v in [(0, -2.46), (2.43, 0), (0, 2.46), (-2.43, 0), (0, -2.46)]
                        ],
                        0.122,
                    )


def loggia(g):
    # Diagonal office connections shown as recessed compositions.
    y = INSIDE
    g.box('shadowstone', 0, 89, 0, 32, 2, 52)
    g.box('walnut', 0, 87.6, 0.02, 16, 1, 12)
    g.box('marble', 0, 75, 30, 30, 30, 1.3)
    for x in (-8, 8):
        order(g, x, y + 2.8, 0, 24, 1.29, True, True)
    for s in SIGNS:
        g.box('staff', s * 20, 74.6, 0, 10, 30, 24.6)
        g.box('rose', s * 20, y - 0.8, 0, 10, 0.79, 4.6)
        g.box('limestone', s * 20, y - 0.86, 4.6, 10, 0.97, 0.66)
        g.box('marble', s * 14.83, y + 1, 4.8, 1.06, 3.4, 19.23)
        g.box('staff', s * 16, 75, 0, 2.1, 28, 24)
    for z in (10, 24):
        g.box('marble', 0, 67, z, 30, 8, 1)
        g.box('brass', 0, 63, z + 3.8, 30, 0.37, 0.3)
        for j in range(-14, 15, 2 if g.fast else 1):
            g.cyl('bronze', j, 63, z + 0.95, 0.071, 2.86, 6)
    fan(g, 0, y + 0.32, 25, 24.3, 'glass')
    g.box('marble', 0, y - 0.6, 24, 45, 2.1, 1.24)
    g.box('brass', 0, y - 1.5, 24.67, 46, 0.48, 0.26)
    # The diagonal opening in PW-N116 has two tall mullions and a
    # dark fan with a narrow row of diagonal bars above its transom.
    for sign in SIGNS:
        edge = [(14.33 + (24.26 - 14.33) * i / 20) for i in range(21)]
        points = [(sign * 14.33, 25), (sign * 24.26, 25)]
        points.extend((sign * u, 25 + sqrt(24.3**2 - u * u)) for u in reversed(edge))
        g.extrude('staff', points if sign > 0 else points[::-1], y - 0.24, 1.16)
        for u, w in [(8.15, 0.72), (14.22, 0.85)]:
            g.box('marble', sign * u, y - 0.52, 25, w, 1.49, sqrt(24.3**2 - u * u))
    g.box('marble', 0, y - 0.73, 36.9, 29.2, 1.94, 1.42)
    g.box('brass', 0, y - 0.96, 37.96, 29.2, 1.14, 0.22)
    g.arc('brass', 0, y - 0.9, 25, 23.59, 0.42, 0.81)
    if not g.fast:
        for x in [-5.12, 0, 5.12]:
            for dx, dz in [(2.55, 0), (2.55, 2.61), (0, 2.61), (2.55, -2.61)]:
                g.rod('bronze', (x - dx, y - 0.36, 41.18 - dz), (x + dx, y - 0.36, 41.18 + dz), 0.124)
            g.arc('brass', x, y - 0.39, 41.18, 0.44, 0.22, 0.31, 0, tau, 16)
        g.box('bronze', 0, y - 0.45, 43.78, 15.8, 0.33, 0.25)
        for s in SIGNS:
            g.box('marble', s * 8.14, y - 0.31, 23.5, 2.96, 2.1, 0.69)
            g.rod('gilding', (s * 8.14, y - 1.72, 24.47), (s * 8.14, y - 0.97, 24.47), 0.43, 16)


def chandelier(g):
    """Interpret the three-branched standards seen near the PW-N116 columns."""
    g.lathe(
        'bronze',
        0,
        0,
        [
            (0.98, 0),
            (0.98, 0.4),
            (0.74, 0.69),
            (0.67, 3.81),
            (0.83, 4.12),
            (0.48, 4.68),
            (0.25, 5.3),
            (0.19, 13.6),
            (0.46, 13.8),
            (0.24, 14.23),
            (0.2, 18.7),
        ],
        16,
    )
    for z in [1.1, 4.34, 12.9, 13.37, 14.9]:
        g.cyl('brass', 0, 0, z, 0.76 if z < 5 else 0.41, 0.22, 12)
    for i in (-1, 0, 1):
        x = i * 2.01
        z = 18.7 if i == 0 else 16.36
        if i:
            g.chain(
                'bronze',
                [(x * sin(j * pi / 18), 0, 13.71 + 2.65 * (1 - cos(j * pi / 18))) for j in range(10)],
                0.142,
            )
        g.lathe('brass', x, 0, [(0.18, z - 0.31), (0.54, z - 0.14), (0.51, z + 0.18)], 12)
        g.oval('light', x, 0, z + 0.81, 0.69, 0.69, 0.93, 12)
        g.oval('brass', x, 0, z + 1.76, 0.19, 0.19, 0.25, 8)


def arcade(g):
    y = INSIDE
    lintel(g, 0, y + 1.11, 25, 25, 2.23, 55)
    for r, w, k in [
        (24, 0.43, 'gilding'),
        (24.43, 1.05, 'marble'),
        (25.5, 0.48, 'brass'),
        (25.99, 1.2, 'limestone'),
        (27.19, 0.42, 'gilding'),
    ]:
        g.arc(k, 0, y - 0.57, 25, r, w, 1.32, n=56)
    for s in SIGNS:
        g.box('marble', s * 23.48, y, 0, 3.08, 2.6, 25)
        g.box('rose', s * 23.48, y - 0.45, 0, 3.23, 2.93, 5)
        g.box('marble', s * 23.48, y - 0.65, 24.04, 4.2, 3.18, 1.38)
        g.box('gilding', s * 23.48, y - 0.7, 25.42, 4.22, 3.19, 0.22)
        g.rod('bronze', (20.2 * s, y - 1.1, 48.6), (20.2 * s, y - 0.48, 48.6), 3.05, 28)
        for r in (2.57, 3.14):
            g.arc('gilding', 20.2 * s, y - 1.12, 48.6, r, 0.29, 0.39, 0, tau, 32)
        if not g.fast:
            for j in range(7):
                # Leaves follow the margin between the medallion and arch.
                t = (j - 3) * 0.21
                u = s * (20.2 + 3.91 * sin(t + 0.68))
                v = 48.6 - 3.91 * cos(t + 0.68)
                g.oval('brass', u, y - 1, v, 0.52, 0.32, 0.57, 8)
    g.extrude('marble', [(-0.87, 48.7), (0.87, 48.7), (1.49, 52.84), (-1.49, 52.84)], y - 1.21, 1.2)
    g.box('gilding', 0, y - 1.48, 52.79, 3.82, 1.34, 0.38)
    for z, w, h, mat in [
        (53.2, 2, 0.46, 'gilding'),
        (53.66, 3, 0.85, 'marble'),
        (54.51, 3.8, 0.45, 'brass'),
        (54.96, 3.5, 1.45, 'marble'),
        (56.41, 4.6, 1, 'staff'),
        (57.41, 4.8, 0.41, 'gilding'),
    ]:
        g.box(mat, 0, y, z, 50, w, h)
    # 8 tablets and 16 bronze roundels. Leave titles blank pending a legible view.
    g.box('rose', 0, y + 0.35, 57.8, 50, 1.71, 14.2)
    for w, h, d, mat in [
        (25.8, 11.72, 0.36, 'marble'),
        (24.6, 10.54, 0.56, 'brass'),
        (23.72, 9.65, 0.69, 'gilding'),
        (22.6, 8.64, 0.87, 'slate'),
    ]:
        g.box(mat, 0, y - 0.65, 64.3 - h / 2, w, d, h)
    for s in SIGNS:
        for i in range(5):
            g.rod(
                'gilding', (12.8 * s, y - 1.1, 61.45), (s * (15.5 + i * 1.95), y - 1.15, 68.4 - i * 0.45), 0.26
            )
    for k in range(-11, 12):
        g.box('marble', k * 2.1, y - 1.26, 55.24, 0.75, 1.43, 1.19)
    g.box('marble', 0, y - 0.78, 70.62, 50, 3.8, 1.38)


def balcony(g):
    for z, r, w, h, mat in [
        (70, 53, 13, 1.48, 'marble'),
        (71.48, 52.7, 10, 0.6, 'brass'),
        (72.08, 52.9, 5, 0.44, 'marble'),
        (75.73, 53, 1, 0.33, 'gilding'),
        (107.28, 54.73, 7, 2, 'marble'),
        (109.28, 54.22, 7.1, 0.64, 'gilding'),
        (109.92, 53.74, 7.5, 1.42, 'marble'),
        (111.34, 54.13, 7, 2.7, 'rose'),
        (114.04, 53.1, 8, 1.08, 'marble'),
        (115.12, 53.38, 7, 0.65, 'gilding'),
    ]:
        g.band(mat, r, z, w, h)
    for i in range(144 if not g.fast else 72):
        q = g.at(angle=tau * i / (144 if not g.fast else 72))
        q.lathe(
            'marble',
            0,
            53.5,
            [(0.42, 72.4), (0.47, 73), (0.31, 73.24), (0.22, 74.6), (0.38, 75.18), (0.25, 75.6), (0.43, 75.84)],
            8,
        )


def upper_light(g):
    g.box('shadowstone', 0, 61.23, 71, 12.1, 1.78, 38)
    g.box('skyglass', 0, 60, 77, 8.8, 0.43, 24)
    fan(g, 0, 60, 101, 4.4, 'skyglass')
    for i in range(4):
        g.box('brass', 0, 59.62, 78 + i * 7.3, 8.93, 0.38, 0.3)
    g.box('brass', 0, 59.68, 77, 0.22, 0.34, 28.51)
    g.arc('gilding', 0, 59.54, 101, 4.39, 0.52, 0.72)
    for s in SIGNS:
        g.box('marble', s * 4.64, 59.66, 76.5, 0.74, 1, 24.5)
    a = g.at(angle=pi / 32)
    order(a, 0, 57.32, 72.5, 34.78, 1.47, True, True)


def coffer(g):
    """One radial bay. A separate internal shell terminates on the 50 ft eye."""

    def point(u, t, off=0):
        r = 25 + 29 * cos(t * pi / 2) - off
        return r * sin(u * pi / 12), r * cos(u * pi / 12), 115.75 + 84.25 * sin(t * pi / 2)

    for j in range(9):
        t = j / 9
        pts = [point(k / 6, t + i / 36) for i in range(5) for k in range(7)]
        g.mesh(
            'vault' if j % 2 == 0 else 'celadon',
            pts,
            [(i, i + 1, i + 8, i + 7) for i in range(28) if i % 7 != 6],
            True,
        )
        if not g.fast:
            g.chain('gilding', [point(k / 8, t + 0.012, 0.2) for k in range(9)], 0.125)
            for u in [0.103, 0.897]:
                g.chain('brass', [point(u, t + 0.012 + k * 0.021, 0.13) for k in range(5)], 0.16)
            if j < 7:
                g.oval('gilding', *point(0.5, t + 0.057, 0.28), 0.68, 0.52, 0.87, 10)
        g.chain('marble', [point(k / 6, t, 0.17) for k in range(7)], 0.34)
    g.chain('gilding', [point(0, k / 36, 0.14) for k in range(37)], 0.58)


def eye(g):
    g.band('marble', 25, 198.62, 4, 1.36)
    g.band('gilding', 25, 199.86, 4, 0.14)
    g.cyl('light', 0, 0, 202.03, 26, 0.18, 96)
    for i in range(24):
        g.at(angle=i * tau / 24).box('brass', 0, 12.72, 201.76, 0.28, 25.39, 0.3)
    g.band('brass', 7.5, 201.7, 0.42, 0.5)
    g.band('brass', 19, 201.7, 0.36, 0.5)


def paving(g):
    g.cyl('limestone', 0, 0, -0.53, 66, 0.51, 8 * 16)
    for r in (17, 18, 34, 35, 47, 49, 51.8, 53.42):
        g.band('brass' if r in (17, 34, 49, 53.42) else 'rose', r, -0.018, 0.43, 0.032, 192)
    for k in range(64):
        a = g.at(angle=k * pi / 32)
        a.box('slate', 0, 26.42, -0.017, 0.15, 15.07, 0.027)
        a.at(0, 44, angle=pi / 4).box('rose' if k % 2 else 'slate', 0, 0, -0.016, 2.49, 2.49, 0.029)
        if not g.fast:
            a.at(0, 44, angle=pi / 4).box('brass', 0, 0, 0.012, 0.87, 0.87, 0.01)


def floor(g):
    g.box('limestone', 0, 84, -0.53, 52, 48, 0.50)
    for s in SIGNS:
        g.box('rose', 19 * s, 82, -0.018, 0.62, 46, 0.034)
    for i in range(5):
        g.box('slate', 0, 65 + i * 8, -0.017, 38, 0.09, 0.029)
    q = g.at(angle=pi / 4)
    q.box('marble', 0, 75, -0.52, 38, 31, 0.48)
