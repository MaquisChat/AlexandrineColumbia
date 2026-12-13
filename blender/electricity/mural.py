"""Westinghouse's incandescent mural on the south wall, WI-316 and WI-318.

Barrett specifies 1,988 lamps of 16 candlepower in white and colors.
The portrait outline, company name, two dates and scrolls follow WI-316.
The particular lettering grid, relief depth, bulb distribution, dimensions
and color choices are interpretations. Local building coordinates in feet.
"""

import itertools
from math import cos, hypot, pi, sin

# Rows in a five-by-seven socket matrix, most significant bit to the left.
LETTERS = {
    'A': (14, 17, 17, 31, 17, 17, 17),
    'B': (30, 17, 17, 30, 17, 17, 30),
    'C': (14, 17, 16, 16, 16, 17, 14),
    'D': (30, 17, 17, 17, 17, 17, 30),
    'E': (31, 16, 16, 30, 16, 16, 31),
    'F': (31, 16, 16, 30, 16, 16, 16),
    'G': (14, 17, 16, 23, 17, 17, 14),
    'H': (17, 17, 17, 31, 17, 17, 17),
    'I': (14, 4, 4, 4, 4, 4, 14),
    'L': (16, 16, 16, 16, 16, 16, 31),
    'M': (17, 27, 21, 21, 17, 17, 17),
    'N': (17, 25, 21, 21, 19, 17, 17),
    'O': (14, 17, 17, 17, 17, 17, 14),
    'P': (30, 17, 17, 30, 16, 16, 16),
    'R': (30, 17, 17, 30, 20, 18, 17),
    'S': (15, 16, 16, 14, 1, 1, 30),
    'T': (31, 4, 4, 4, 4, 4, 4),
    'U': (17, 17, 17, 17, 17, 17, 14),
    'W': (17, 17, 17, 21, 21, 21, 10),
    '&': (12, 18, 20, 8, 21, 18, 13),
    '1': (4, 12, 4, 4, 4, 4, 14),
    '2': (14, 17, 1, 2, 4, 8, 31),
    '4': (2, 6, 10, 18, 31, 2, 2),
    '8': (14, 17, 17, 14, 17, 17, 14),
    '9': (14, 17, 17, 15, 1, 2, 12),
    '.': (0, 0, 0, 0, 0, 0, 4),
    ' ': (0,) * 7,
}


def _word(text, x, z, width, height, curved=False):
    # Tangential baseline follows the upper portion of the backing.
    du = width / (6 * len(text) - 1)
    dv = height / 7
    for i, ch in enumerate(text):
        for j, row in enumerate(LETTERS[ch]):
            for bit in range(5):
                if not row & (16 >> bit):
                    continue
                u = (6 * i + bit - 3 * len(text) + 1) * du
                v = (3 - j) * dv
                if curved:
                    r, t = 37.2 + v, u / 37.2
                    a, b = x + r * sin(t), z + r * cos(t)
                else:
                    a, b = x + u, z + v
                yield a, b, 0.25, 0.446 * min(du, dv), 'muralLight'


def _board(g):
    g.box('walnut', 0, 0.42, 0, 92, 0.84, 9)
    pts = [(46 * cos(pi * i / 96), 9 + 46 * sin(pi * i / 96)) for i in range(97)]
    g.extrude('ink', pts, 0.42, 0.84)
    g.box('ink', 0, 0, 0, 91, 0.14, 9.1)
    for r, w, h, m in [
        (45.46, 0.42, 0.48, 'bronze'),
        (45.31, 0.15, 0.35, 'gilding'),
        (44.62, 0.08, 0.24, 'brass'),
    ]:
        g.arc(m, 0, 0, 9, r, w, h, n=120)
        for s in (-1, 1):
            g.box(m, s * (r + w * 0.5), 0, 0, w, h, 9)
    for z, w, h, m in [(0, 1, 0.45, 'bronze'), (0.45, 0.68, 0.14, 'brass'), (1.02, 0.37, 0.13, 'brass')]:
        g.box(m, 0, 0, z, 92, w, h)


def _outline(g, m, points, depth):
    # A shallow lamination parallel to the backing, outward normal -Y.
    area = sum(x * v - z * u for (x, z), (u, v) in zip(points, points[1:] + points[:1], strict=True))
    g.extrude(m, points if area > 0 else points[::-1], -0.5 * depth, depth)


def _portrait(g):
    """Profile facing the viewer's right, with the curled hair and high collar."""

    # Sketch grid in the elevation of WI-316, with vertical foreshortening removed.
    def path(points):
        return [((x - 644) * 0.066, 9 + (715 - y) * 0.066) for x, y in points]

    def relief(mat, depth, points):
        _outline(g, mat, path(points), depth)

    robe = [
        (546, 487),
        (586, 462),
        (603, 428),
        (688, 443),
        (709, 464),
        (739, 491),
        (707, 512),
        (673, 526),
        (641, 533),
        (590, 521),
        (565, 507),
    ]
    neck = [
        (584, 444),
        (669, 411),
        (698, 432),
        (686, 463),
        (706, 505),
        (676, 516),
        (635, 516),
        (596, 493),
        (578, 487),
    ]
    skin = [
        (697, 286),
        (710, 298),
        (716, 318),
        (721, 336),
        (718, 346),
        (724, 355),
        (729, 368),
        (738, 383),
        (737, 388),
        (732, 391),
        (724, 391),
        (722, 397),
        (725, 401),
        (725, 404),
        (720, 406),
        (724, 410),
        (719, 418),
        (723, 429),
        (721, 437),
        (712, 444),
        (692, 446),
        (669, 438),
        (649, 418),
        (647, 362),
        (663, 313),
    ]
    hair = [
        (704, 291),
        (689, 299),
        (679, 319),
        (673, 338),
        (675, 358),
        (664, 381),
        (663, 401),
        (672, 415),
        (657, 427),
        (670, 438),
        (653, 445),
        (620, 450),
        (595, 446),
        (573, 437),
        (567, 413),
        (577, 379),
        (577, 337),
        (586, 314),
        (599, 292),
        (618, 284),
        (651, 278),
        (679, 277),
        (697, 273),
        (704, 278),
    ]
    relief('rose', 0.12, robe)
    relief('limestone', 0.16, neck)
    relief('marble', 0.2, [(593, 471), (635, 499), (686, 474), (704, 509), (676, 523), (641, 531)])
    relief('bronze', 0.21, [(546, 487), (594, 457), (641, 532), (598, 524), (566, 506)])
    relief('bronze', 0.21, [(685, 461), (695, 445), (737, 492), (709, 507)])
    relief('marble', 0.23, skin)
    relief('shadowstone', 0.25, [(667, 388), (690, 369), (710, 377), (694, 392), (696, 423), (677, 411)])
    relief('bronze', 0.28, hair)
    relief(
        'walnut',
        0.31,
        [
            (576, 390),
            (582, 327),
            (610, 296),
            (652, 283),
            (674, 284),
            (650, 317),
            (641, 352),
            (632, 382),
            (627, 417),
            (643, 445),
            (599, 441),
            (581, 427),
        ],
    )
    relief('brass', 0.32, [(660, 421), (648, 408), (658, 364), (675, 329), (665, 368), (664, 397), (668, 413)])
    relief('ink', 0.33, [(684, 346), (698, 338), (713, 340), (716, 345), (702, 343)])
    relief('walnut', 0.34, [(690, 354), (706, 348), (714, 352), (706, 353), (706, 360), (699, 358)])
    relief('walnut', 0.34, [(710, 387), (720, 386), (724, 390), (715, 391)])
    relief('rose', 0.34, [(703, 405), (716, 402), (724, 404), (717, 408)])
    relief('shadowstone', 0.32, [(689, 431), (708, 439), (718, 438), (706, 443), (691, 442)])
    threads = [
        (hair, 'amber'),
        (skin[:21], 'opal'),
        (robe, 'amber'),
        (
            [(698, 282), (677, 284), (658, 308), (650, 341), (642, 361), (628, 391), (624, 412), (637, 438)],
            'opal',
        ),
        (
            [(602, 438), (588, 423), (588, 405), (600, 374), (592, 347), (599, 322), (610, 308), (641, 289)],
            'opal',
        ),
        (
            [(655, 438), (642, 419), (641, 401), (656, 373), (663, 351), (665, 324), (680, 296), (698, 283)],
            'amber',
        ),
        ([(623, 441), (607, 423), (612, 403), (618, 387), (613, 354), (618, 330), (639, 303)], 'amber'),
        ([(583, 459), (609, 487), (637, 533)], 'opal'),
        ([(683, 458), (707, 506)], 'opal'),
        ([(685, 349), (703, 343), (716, 345)], 'amber'),
        ([(703, 353), (707, 353)], 'muralLight'),
    ]
    return [(path(p), m) for p, m in threads]


def _scroll(g):
    """Pairs of inward-facing foliate scrolls flanking the portrait."""
    traces = []
    for side in (-1, 1):

        def p(x, z, side=side):
            return side * (13.9 + x), 26 + z

        def spiral(x, z, start, phase, turns, sign):
            return [
                p(
                    x + start * (1 - j / 104) * cos(phase + sign * turns * j / 100),
                    z + start * (1 - j / 104) * sin(phase + sign * turns * j / 100),
                )
                for j in range(101)
            ]

        main = spiral(-0.65, 3.66, 4.82, -0.43, 12, 1)
        top = spiral(-1.03, 10.91, 1.64, -1.65, 10, -1)
        lower = spiral(-1.99, -2.45, 1.34, -0.86, 9, 1)
        tip = spiral(5.69, -2.02, 1.49, 2.18, 9, -1)
        stem = [main[0], p(4.65, 4.12), p(4.34, 6.23), p(3.31, 8.12), p(1.37, 9.17), top[0]]
        foot = [lower[0], p(0.54, -3.19), p(2.4, -2.26), p(3.41, -0.46), main[0]]
        branch = [p(2.4, -2.26), p(3.62, -1.04), tip[0]]
        for line in [main, top, lower, tip, stem, foot, branch]:
            traces.append((line, 'amber' if line is main or line is foot else 'opal'))
            if not g.fast:
                line2 = line[::5] if len(line) > 18 else line
                g.chain('brass', [(x, -0.13, z) for x, z in line2], 0.06, 5)
        # Small pointed leaf sprays, their inner edges picked out in lights.
        for x, z, a, h in [
            (4.48, 4.8, 2.01, 1.66),
            (4.3, 6.3, 2.69, 1.45),
            (3.15, 8.17, 2.9, 1.68),
            (1.83, 8.9, -2.67, 1.57),
            (0, 9.24, -2.86, 1.34),
            (3.38, -0.53, 1.96, 1.51),
            (1.12, -2.83, 0.94, 1.27),
            (-3.49, 2.93, 1.56, 1.45),
            (-2.73, 5.42, 0.51, 1.22),
            (-1.26, 1.2, 0.23, 1.25),
            (1.54, 4.4, 2.39, 1.38),
        ]:
            leaf = [
                p(x + h * (u * cos(a) - v * sin(a)), z + h * (u * sin(a) + v * cos(a)))
                for u, v in [(0, 0), (0.29, 0.17), (0.65, 0.13), (1, 0), (0.64, -0.14), (0.49, -0.27)]
            ]
            _outline(g, 'gilding', leaf, 0.183)
            traces.append((leaf[:4], 'opal'))
    return traces


def _trace(paths, count, depth, radius):
    # Divide the remaining lamp allowance among paths by arc length.
    lines = []
    for points, m in paths:
        for (x, z), (u, v) in itertools.pairwise(points):
            d = hypot(x - u, z - v)
            if d > 0:
                lines.append((x, z, u, v, m, d))
    step = sum(line[-1] for line in lines) / count
    offset = step * 0.5
    for x, z, u, v, m, d in lines:
        while offset < d:
            t = offset / d
            yield x + (u - x) * t, z + (v - z) * t, depth, radius, m
            offset += step
        offset -= d


def _bulb(g, x, z, depth, r, mat):
    if not g.fast:
        g.oval(mat, x, -depth, z, r, r * 1.2, r, 6)
    else:
        g.mesh(
            mat,
            [
                (x - r, -depth, z),
                (x, -depth, z + r),
                (x + r, -depth, z),
                (x, -depth, z - r),
                (x, -depth + r, z),
                (x, -depth - r, z),
            ],
            [(i, (i + 1) % 4, 4) for i in range(4)] + [((i + 1) % 4, i, 5) for i in range(4)],
        )


def panel(g):
    """Mounted at local y = -309 ft. The sign faces north across the nave."""
    a = g.at(0, -309, 32, angle=pi)
    _board(a)
    sockets = list(_word('WESTINGHOUSE ELECTRIC & MANUFACTURING CO.', 0, 9, 87, 3.19, True))
    sockets.extend(_word('COLUMBUS', 0, 16.54, 22.96, 4.14))
    sockets.extend(_word('1492', -20.2, 16.54, 6.96, 2.34))
    sockets.extend(_word('1892', 20.2, 16.54, 6.96, 2.34))
    sockets.extend(_trace(_portrait(a), 366, 0.403, 0.094))
    sockets.extend(_trace(_scroll(a), 1988 - len(sockets), 0.24, 0.105))
    assert len(sockets) == 1988
    for lamp in sockets:
        _bulb(a, *lamp)
