"""Removable grade, furniture, standards and lamp posts for scale."""

from math import cos, pi, sin


def standard(g):
    # US flag as an example for the façade. Individual designs are inferred.
    g.lathe(
        'steel',
        0,
        0,
        [(1.72, 0), (1.72, 0.6), (1.45, 1.7), (0.9, 2), (0.78, 6), (0.55, 7), (0.32, 7.2), (0.14, 94)],
        16,
    )
    g.oval('brass', 0, 0, 94.07, 0.46, 0.46, 0.68)

    def p(u, v, d=0):
        return (
            u * 17.5,
            2.37 * u * sin(8 * u + v) + 0.45 * sin(4 * u) + d,
            92 - v * 9.35 - 2.19 * u + 0.8 * sin(7 * u) * u,
        )

    for j in range(13):
        pts = [p(i / 32, v / 13) for i in range(33) for v in [j, j + 1]]
        g.mesh('red' if j % 2 == 0 else 'staff', pts, [(i, i + 1, i + 3, i + 2) for i in range(0, 64, 2)], True)
    for s in [-1, 1]:
        g.mesh(
            'blue',
            [p(i * 0.412 / 14, j / 13, s * 0.09) for i in range(15) for j in range(8)],
            [(i, i + 1, i + 9, i + 8) for i in range(112) if i % 8 != 7],
            True,
        )
        if g.fast:
            continue
        for j, n in enumerate((8, 7, 7, 7, 7, 8)):
            for k in range(n):
                cx = (k + 0.5) * 0.412 / n
                v = (j + 0.5) * 7 / 78
                g.mesh(
                    'marble',
                    [
                        p(
                            cx + (0.006 if i % 2 else 0.014) * sin(i * pi / 5),
                            v - (0.01 if i % 2 else 0.026) * cos(i * pi / 5),
                            s * 0.137,
                        )
                        for i in range(10)
                    ],
                    [tuple(range(10))],
                )


def lamp(g):
    g.lathe(
        'steel',
        0,
        0,
        [
            (0.95, 0),
            (0.95, 0.44),
            (0.76, 0.54),
            (0.72, 0.82),
            (0.6, 1.13),
            (0.58, 3.97),
            (0.73, 4.24),
            (0.68, 4.48),
            (0.44, 4.8),
            (0.32, 5.13),
            (0.24, 14.37),
            (0.53, 14.48),
            (0.52, 14.94),
            (0.32, 15.22),
            (0.49, 15.9),
            (0.88, 16.28),
        ],
        16,
    )
    g.lathe('light', 0, 0, [(0.84, 16.21), (1.17, 18.46), (0.8, 19.18)], 8, False)
    g.lathe(
        'steel',
        0,
        0,
        [(1.22, 18.56), (1.35, 18.83), (1.3, 19), (0.39, 19.48), (0.35, 19.9), (0.08, 20.19)],
        8,
        False,
    )
    for j in range(8):
        a = g.at(angle=j * pi / 4)
        a.rod('steel', (0, 0.84, 16.17), (0, 1.22, 18.84), 0.082)
        a.rod('brass', (0, 1.04, 18.99), (0, 1.19, 19.49), 0.052)
    for s in (-1, 1):
        g.chain('steel', [(0, 0, 13), (1.15 * s, 0, 14.25), (1.22 * s, 0, 15.45), (0.32 * s, 0, 16.23)], 0.097)
    for r, h in [(0.71, 4.29), (0.58, 14.75), (0.88, 16.19)]:
        g.cyl('brass', 0, 0, h, r, 0.14, 14)


def settee(g):
    for i in range(6):
        g.box('oak', 0, -0.77 + 0.31 * i, 1.31, 8, 0.265, 0.177)
    for i in range(4):
        g.box('oak', 0, 0.89 + 0.096 * i, 1.78 + 0.34 * i, 8, 0.14, 0.3)
    for s in (-3.23, 3.23):
        g.box('steel', s, 0, 1.12, 0.31, 2, 0.23)
        for t in (-1, 1):
            g.chain(
                'steel',
                [(s, t * 1.01, 0), (s, t * 0.64, 0.41), (s, t * 0.64, 1.3), (s, t * 0.71, 2.08), (s, 0, 2.21)],
                0.11,
            )
        g.rod('steel', (s, 0.64, 1.3), (s, 1.15, 3.04), 0.11)
