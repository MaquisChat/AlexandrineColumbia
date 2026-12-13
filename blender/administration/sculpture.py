"""Interpretive architectural sculpture in feet, for the Administration master.

The silhouettes come from Buel's portal photograph A1, Official Views
BC-026, Dream City n87 and White & Igleheart pp. 80, 83 and 87.
Small details are studies of the drapery, poses and massing only.
This is a collection of closed, overlapping solids for architectural viewing.
+Y projects from the facade. Numerical winding is right handed.
"""

import itertools
from math import cos, pi, sin, sqrt


def _add(a, b):
    return tuple(x + y for x, y in zip(a, b))


def _sub(a, b):
    return tuple(x - y for x, y in zip(a, b))


def _mul(a, k):
    return tuple(x * k for x in a)


def _lerp(a, b, t):
    return _add(a, _mul(_sub(b, a), t))


def _dot(a, b):
    return sum(x * y for x, y in zip(a, b))


def _unit(a):
    return _mul(a, 1.0 / sqrt(_dot(a, a)))


def _cross(a, b):
    return (a[1] * b[2] - a[2] * b[1], a[2] * b[0] - a[0] * b[2], a[0] * b[1] - a[1] * b[0])


class _Carving:
    """Sweep elliptical sections along a spine. Keep flutes aligned at bends."""

    def __init__(self, g):
        self.pieces = []
        self.fast = getattr(g, "fast", False)

    def sweep(self, rings, n=10, mat='marble', folds=0, axis=(1, 0, 0)):
        points, faces = [], []
        # Add a half-step between profile sections along the larger curves.
        # The original knots keep the turn at a knee or a wave crest.
        step = 0.63
        if self.fast:
            n = max(6, 2 * n // 3)
        elif len(rings) > 4 and (n >= 13 or (n == 9 and len(rings) > 6)):
            spline = []
            for i, (a, b) in enumerate(itertools.pairwise(rings)):
                u = rings[max(0, i - 1)]
                v = rings[min(i + 2, len(rings) - 1)]
                spline.append(a)
                spline.append(_add(_lerp(a, b, 0.5), _mul(_add(_sub(a, u), _sub(b, v)), 0.0625)))
            rings = spline + rings[-1:]
            step *= 0.5
        u = axis
        for i, p in enumerate(rings):
            center = p[:3]
            rx, ry = p[3], p[4] if len(p) > 4 else p[3]
            tangent = _unit(_sub(rings[min(i + 1, len(rings) - 1)][:3], rings[max(i - 1, 0)][:3]))
            if abs(_dot(u, tangent)) > 0.99:
                u = (0, 1, 0) if abs(tangent[1]) < 0.95 else (0, 0, 1)
            v = _unit(_cross(tangent, u))
            u = _cross(v, tangent)
            for j in range(n):
                a = 2 * pi * j / n
                r = 1 + 0.155 * sin(folds * a + step * i) if folds else 1
                points.append(_add(center, _add(_mul(u, rx * r * cos(a)), _mul(v, ry * r * sin(a)))))
                if i:
                    h = (i - 1) * n
                    k = (j + 1) % n
                    faces.append((h + j, h + k, h + k + n, h + j + n))
        faces.append(tuple(reversed(range(n))))
        faces.append(tuple(range(len(points) - n, len(points))))
        self.pieces.append((mat, points, faces))

    def oval(self, x, y, z, a, b, c, n=8, mat='marble'):
        self.sweep(
            [(x, y, z + c * sin(t), a * cos(t), b * cos(t)) for t in (-1.43, -0.68, 0, 0.68, 1.43)], n, mat
        )

    def place(self, g, width, depth, height, y0, x0=0, z0=0):
        # The small compression along the relief axis keeps the modeled
        # feathers and the upper surface of the trumpet inside the reveal.
        a = [p for _, points, _ in self.pieces for p in points]
        x, y, z = zip(*a)
        sx = min(1, width / (max(x) - min(x)))
        sy = depth / (max(y) - min(y))
        sz = height / (max(z) - min(z))
        offset = (x0 - (max(x) + min(x)) * 0.5 * sx, y0 - min(y) * sy, z0 - min(z) * sz)
        for m, points, faces in self.pieces:
            g.mesh(m, [_add((x * sx, y * sy, z * sz), offset) for x, y, z in points], faces, True)


def _head(c, center, size, turn, tilt=0, simple=False):
    """Jaw, brow, projecting bridge and bound locks. Local +y is the face."""
    h = cos(turn), -sin(turn), 0
    f = sin(turn) * cos(tilt), cos(turn) * cos(tilt), sin(tilt)
    up = _cross(h, f)

    def at(x, y, z):
        return _add(center, _mul(_add(_mul(h, x), _add(_mul(f, y), _mul(up, z))), size))

    def part(rings, n=8, mat='marble'):
        c.sweep([(*at(x, y, z), sx * size, sy * size) for x, y, z, sx, sy in rings], n, mat, axis=h)

    part(
        [
            (0, 0.185, -0.49, 0.108, 0.1),
            (0, 0.08, -0.43, 0.226, 0.25),
            (0, 0.025, -0.28, 0.288, 0.32),
            (0, 0, -0.08, 0.341, 0.37),
            (0, -0.009, 0.02, 0.34, 0.302),
            (0, 0.004, 0.09, 0.345, 0.36),
            (0, -0.01, 0.245, 0.345, 0.323),
            (0, -0.03, 0.392, 0.27, 0.298),
            (0, -0.034, 0.471, 0.115, 0.138),
        ],
        12,
    )
    part([(0, 0.32, -0.194, 0.09, 0.046), (0, 0.364, -0.15, 0.073, 0.105), (0, 0.314, 0.097, 0.041, 0.05)], 6)
    part(
        [
            (0, -0.138, -0.155, 0.303, 0.248),
            (0, -0.115, 0.17, 0.395, 0.339),
            (0, -0.038, 0.337, 0.395, 0.404),
            (0, -0.048, 0.495, 0.283, 0.29),
            (0, -0.06, 0.565, 0.09, 0.125),
        ],
        10,
        'staff',
    )
    if simple:
        return
    part(
        [(0, 0.319, -0.318, 0.068, 0.022), (0, 0.346, -0.285, 0.099, 0.039), (0, 0.323, -0.252, 0.062, 0.022)],
        6,
    )
    for s in (-1, 1):
        part(
            [
                (0.038 * s, 0.338, 0.055, 0.012, 0.011),
                (0.16 * s, 0.312, 0.071, 0.038, 0.045),
                (0.30 * s, 0.177, 0.031, 0.024, 0.024),
            ],
            6,
        )
        part(
            [
                (0.074 * s, 0.31, -0.026, 0.016, 0.013),
                (0.147 * s, 0.304, -0.008, 0.037, 0.035),
                (0.251 * s, 0.223, -0.018, 0.018, 0.013),
            ],
            6,
        )
        for i in range(3):
            part(
                [
                    (0.026 * s, 0.324 - 0.055 * i, 0.262 + 0.091 * i, 0.052, 0.045),
                    (0.196 * s, 0.274 - 0.026 * i, 0.335 + 0.063 * i, 0.076, 0.075),
                    (0.362 * s, 0.122 - 0.076 * i, 0.207 + 0.047 * i, 0.09, 0.092),
                    (0.342 * s, -0.018 - 0.081 * i, -0.032 + 0.047 * i, 0.073, 0.08),
                    (0.28 * s, -0.153 - 0.05 * i, -0.21 + 0.064 * i, 0.047, 0.06),
                ],
                7,
                'staff',
            )
    part(
        [(0, -0.402, -0.164, 0.143, 0.146), (0, -0.397, 0.016, 0.246, 0.195), (0, -0.365, 0.176, 0.163, 0.131)],
        8,
        'staff',
    )


def _limb(c, s, start, mid, tip, leg=False):
    # Taper through joints instead of using spheres at the elbow or knee.
    if leg:
        r = (0.305, 0.393, 0.353, 0.222, 0.236, 0.213, 0.252, 0.206, 0.122, 0.127)
    else:
        r = (0.224, 0.263, 0.205, 0.152, 0.164, 0.148, 0.183, 0.135, 0.09, 0.095)
    spine = [_lerp(start, mid, t) for t in (-0.054, 0.14, 0.48, 0.82, 1)]
    spine.extend(_lerp(mid, tip, t) for t in (0.072, 0.27, 0.56, 0.92, 1.01))
    c.sweep([(*p, radius * s) for p, radius in zip(spine, r)], 9)
    if leg:
        c.sweep(
            [
                (*_add(tip, (0, s * y, s * z)), s * w, s * d)
                for y, z, w, d in [
                    (-0.157, -0.056, 0.114, 0.108),
                    (0.021, -0.085, 0.146, 0.15),
                    (0.337, -0.135, 0.181, 0.097),
                    (0.531, -0.163, 0.135, 0.058),
                ]
            ],
            8,
        )
    else:
        direction = _unit(_sub(tip, mid))
        c.sweep(
            [
                (*_add(tip, _mul(direction, s * t)), s * w, s * d)
                for t, w, d in [
                    (-0.057, 0.081, 0.081),
                    (0.146, 0.14, 0.09),
                    (0.292, 0.122, 0.083),
                    (0.397, 0.054, 0.048),
                ]
            ],
            8,
        )


def _figure(c, size, hips, throat, turn, arms, legs=(), *, tilt=0, simple=False):
    """Use a head as the unit of proportion. The tunic sits below the throat."""
    s = size
    p = lambda t: _lerp(hips, throat, t)
    lateral = cos(turn * 0.47), -sin(turn * 0.47), 0
    torso = [
        (-0.20, 0.59, 0.456),
        (-0.09, 0.759, 0.532),
        (0.035, 0.78, 0.546),
        (0.214, 0.61, 0.42),
        (0.352, 0.56, 0.41),
        (0.602, 0.694, 0.492),
        (0.768, 0.825, 0.56),
        (0.857, 0.84, 0.463),
        (0.93, 0.628, 0.351),
        (0.994, 0.31, 0.252),
    ]
    c.sweep([(*p(t), rx * s, ry * s) for t, rx, ry in torso], 18, 'marble', folds=5, axis=lateral)
    c.sweep(
        [
            (*p(t), s * rx, s * ry)
            for t, rx, ry in [(0.24, 0.65, 0.492), (0.28, 0.68, 0.5), (0.335, 0.62, 0.464)]
        ],
        12,
        'staff',
        axis=lateral,
    )
    center = _add(throat, (s * 0.135 * sin(turn), s * 0.083, s * 0.55))
    c.sweep([(*p(0.857), s * 0.33), (*throat, s * 0.26), (*_lerp(throat, center, 0.79), s * 0.269)], 9)
    _head(c, center, s, turn, tilt, simple)
    for sign, (elbow, wrist) in zip((-1, 1), arms):
        shoulder = _add(p(0.823), _mul(lateral, sign * 0.74 * s))
        _limb(c, s, shoulder, elbow, wrist)
        c.sweep(
            [
                (*_lerp(shoulder, elbow, t), s * radius)
                for t, radius in [(-0.092, 0.206), (0.08, 0.304), (0.245, 0.267), (0.31, 0.286)]
            ],
            14,
            'staff',
            folds=4,
        )
    for sign, (knee, ankle) in zip((-1, 1), legs):
        _limb(c, s, _add(hips, _mul(lateral, sign * 0.353 * s)), knee, ankle, True)


def victory(g):
    """Left spandrel. A1 shows the trumpet reaching toward the keystone."""
    c = _Carving(g)
    # Two ranks of long overlapping remiges. Fan tips back from the crown.
    for j in range(2):
        for i in range(10 - j):
            t = i / (9 - j)
            x = -9.85 + t * 3.02 + j * 0.36
            z = 8.12 + 11.9 * t + j * 0.14
            y = -1.15 + j * 0.48 + 0.21 * t
            c.sweep(
                [
                    (-2.58, y, 16.67, 0.181, 0.14),
                    (-4.22, y, 15.38 + 4.11 * t, 0.772, 0.26),
                    (-6.97 + 1.21 * t, y, 13.83 + 6.16 * t, 0.849, 0.236),
                    (x + 0.31, y, 11.21 + 8.89 * t, 0.744, 0.123),
                    (x, y, z, 0.057, 0.054),
                ],
                8,
                'staff',
                axis=(0, 0, 1),
            )
    c.sweep(
        [
            (-2.362, -0.32, 15.93, 0.59),
            (-4.46, -0.414, 18.52, 1.12),
            (-6.3, -0.44, 18.11, 0.83),
            (-8.18, -0.69, 15.85, 0.545),
            (-9.86, -0.802, 11.86, 0.041),
        ],
        13,
        'marble',
        folds=4,
    )
    _figure(
        c,
        2.08,
        (-3.27, 0.2, 12.71),
        (-1.97, 0.259, 17.14),
        1.172,
        [((-1.09, 1.63, 15.18), (1.77, 1.25, 17.98)), ((2.16, -0.405, 16.391), (4.367, 0.76, 18.38))],
        [((-6.34, -0.481, 9.66), (-9.11, -0.236, 7.12)), ((-3.39, 1.171, 8.96), (-8.196, 1.318, 4.63))],
        tilt=0.176,
    )
    # Trailing robe and two curled hems.
    c.sweep(
        [
            (-3.03, 0.175, 13.66, 1.31, 1.12),
            (-3.87, 0.196, 11.73, 1.87, 1.37),
            (-5.32, -0.04, 10.08, 2.041, 1.11),
            (-7.24, 0.26, 8.91, 1.56, 0.861),
            (-9.031, 0.486, 9.15, 1.22, 0.595),
            (-9.98, 0.22, 10.67, 0.073, 0.091),
        ],
        30,
        'staff',
        9,
    )
    for n in range(3):
        c.sweep(
            [
                (-2.51, 1.31, 13.56 - 0.44 * n, 0.12),
                (-4.66, 1.481, 12.384 - 0.54 * n, 0.18),
                (-6.66, 1.28, 10.386 - 0.65 * n, 0.22),
                (-8.21, 0.981, 9.622 - 0.538 * n, 0.164),
                (-9.84, 0.728, 10.285 - 0.544 * n, 0.041),
            ],
            7,
        )
    c.sweep(
        [
            (-1.322, 0.84, 18.114, 0.173),
            (1.084, 1, 18.34, 0.091),
            (6.88, 1, 19.103, 0.126),
            (8.1, 1, 19.246, 0.288),
            (9.196, 1, 19.416, 0.63),
            (9.327, 1, 19.441, 0.704),
        ],
        16,
        axis=(0, 0, 1),
    )
    c.oval(-8.497, 0.949, 3.234, 0.989, 0.961, 1.436, 16)
    c.place(g, 18.72, 1.77, 19.45, 0.01, x0=-0.924, z0=1.405)


def water(g, controlled=True):
    """Bitter's Water. Mirror the raised-arm Uncontrolled group per p. 80."""
    c = _Carving(g)
    # Interlocking curling plumes of water support the central figure.
    for n in range(4):
        y = -2.49 + n * 0.844
        sign = (-1) ** n
        c.sweep(
            [
                (0, y, 0.123, 3.32, 1.425),
                (0.62 * sign, y, 2.681, 3.253, 1.295),
                (2.15 * sign, y, 5.162, 2.178, 1.171),
                (2.421 * sign, y, 8.922, 1.877, 1.096),
                (1.525 * sign, y, 11.172 + n * 0.47, 1.99, 1.174),
                (-0.726 * sign, y, 12.59 + n * 0.53, 1.921, 1.153),
                (-3.721 * sign, y, 12.141 + n * 0.567, 1.163, 0.969),
                (-4.52 * sign, y, 10.761 + n * 0.477, 0.052, 0.089),
            ],
            24,
            'staff' if n % 2 else 'shadowstone',
            7,
        )
    # Rolled edges and spray breaking from the lower curl.
    for side in (-1, 1):
        for j in range(5):
            y = -0.602 + j * 0.667
            z = 2.426 + j * 0.344
            c.sweep(
                [
                    (0.267 * side, y, 0.608, 0.594),
                    (2.772 * side, y, z - 0.82, 0.913),
                    (3.966 * side, y, z + 0.297, 0.703),
                    (4.328 * side, y, z + 1.546, 0.591),
                    (3.687 * side, y, z + 2.592, 0.531),
                    (3.096 * side, y, z + 2.484, 0.362),
                    (3.12 * side, y, z + 1.849, 0.077),
                ],
                13,
                'marble',
                4,
            )
    for n in range(3):
        y = 1.376 + 0.369 * n
        c.sweep(
            [
                (-0.712, y, 1.2, 0.782),
                (1.756, y, 3.171, 0.543),
                (1.596 - 0.58 * n, y, 4.184 + n, 0.42),
                (-1.164 - 0.55 * n, y, 6.88 + n, 0.603),
                (-3.683 - 0.65 * n, y, 5.65 + n, 0.106),
            ],
            10,
        )
    for side in (-1, 1):
        a = 1.8 * side
        z = 7.863 - 1.546 * side
        _figure(
            c,
            1.26,
            (a, 2.816, z),
            (a * 1.74, 3.227, z + 2.69),
            0.84 * side,
            [
                ((a - 2.226, 3.415, z + 1.91), (a - 2.61, 3.671, z + 3.935)),
                ((a + 2.09, 3.51, z + 3.266), (a + 2.63, 3.379, z + 4.908)),
            ],
            tilt=0.58,
            simple=True,
        )
        c.sweep(
            [
                (a, 2.655, z + 0.647, 0.762),
                (a, 2.67, z - 0.41, 1.286),
                (1.847 * a, 1.447, z - 1.606, 1.241),
                (2.63 * a, 1.04, z - 1.25, 0.926),
                (2.816 * a, 1.399, z - 0.036, 0.192),
            ],
            18,
            'staff',
            5,
        )
    # The two upper silhouettes in A1 have different gestures.
    if not controlled:
        arms = [
            ((-2.946, 0.343, 25.446), (-2.33, 0.427, 28.731)),
            ((3.672, 0.541, 21.26), (0.963, 1.933, 19.33)),
        ]
    else:
        arms = [
            ((-3.77, -0.98, 19.998), (-2.881, -0.973, 17.632)),
            ((3.46, 1.587, 21.883), (4.91, 0.812, 24.621)),
        ]
    _figure(
        c,
        2.123,
        (0.19, 0.1, 18.952),
        (-0.385, -0.061, 23.948),
        0.698,
        arms,
        [((-1.763, 1.011, 16.47), (-1.602, 2.302, 12.592)), ((2.329, -0.112, 16.595), (3.109, -0.351, 12.815))],
        tilt=0.18 if controlled else -0.237,
    )
    c.sweep(
        [
            (-0.279, -0.34, 19.39, 1.75, 1.126),
            (-0.07, -0.192, 18.56, 2.145, 1.34),
            (1.35, -0.175, 16.89, 2.318, 1.549),
            (2.217, -0.151, 15.25, 1.928, 1.12),
            (4.412, -0.636, 14.549, 1.354, 0.73),
            (5.039, -0.86, 16.21, 0.097, 0.12),
        ],
        26,
        'staff',
        8,
    )
    for n in range(3):
        c.sweep(
            [
                (-2.415, 0.142, 23.14 - 0.359 * n, 0.18),
                (-1.302, 1.135, 22.093 - 0.344 * n, 0.209),
                (0.276, 1.384, 20.944 - 0.32 * n, 0.216),
                (1.797, 1.241, 19.498 - 0.327 * n, 0.214),
                (2.748, 0.862, 16.49 - 0.378 * n, 0.061),
            ],
            8,
        )
    # A furled length of fabric, gripped high against the wind.
    if not controlled:
        c.sweep(
            [
                (-2.413, 0.482, 29.067, 0.16),
                (-1.596, 0.196, 28.367, 0.431),
                (-1.119, -0.262, 27.491, 0.559),
                (-0.385, -0.882, 26.906, 0.164),
            ],
            16,
            'marble',
            4,
        )
    c.sweep(
        [
            (-1.172, -1.355, 18.18, 1.483, 0.993),
            (-1.685, -1.64, 20.198, 1.015, 0.974),
            (-1.37, -1.949, 23.25, 1.103, 0.83),
            (-1.318, -1.357, 26.241, 1.219, 0.782),
            (0.208, -0.728, 28.237, 1.03, 0.625),
            (1.408, 0.147, 29.704, 0.21, 0.123),
        ],
        24,
        'staff',
        7,
    )
    c.place(g, 11.93, 9.92, 29.97, -4.96)


def roof(g):
    """Parapet pair. BC-026 establishes outlines, not the precise attributes."""
    c = _Carving(g)
    for side in (-1, 1):
        x = 3.373 * side

        def coord(u, y, z, x=x, side=side):
            return x + side * u, y, z

        arms = [
            (coord(-1.553, 1.16, 6.173), coord(-2.739, 1.21, 7.567)),
            (coord(2.08, -0.36, 5.981), coord(1.937, 0.704, 4.094)),
        ]
        legs = [
            (coord(-0.728, 1.102, 3.538), coord(-1.206, 1.375, 0.388)),
            (coord(1.24, 0.668, 3.513), coord(1.637, 1.637, 0.328)),
        ]
        _figure(
            c,
            1.586,
            coord(0.02, -1.703, 4.141),
            coord(-0.327, -0.692, 8.078),
            -0.677 * side,
            arms[::side],
            legs[::side],
            tilt=-0.165,
        )
        c.sweep(
            [
                (*coord(0.016, -1.537, 5.252), 1.27, 0.934),
                (*coord(0.167, -1.098, 4.257), 1.34, 1.367),
                (*coord(0.38, 0.16, 3.871), 1.709, 1.314),
                (*coord(0.37, 0.777, 3.133), 1.759, 1.126),
                (*coord(0.11, 0.711, 1.282), 1.636, 1.039),
                (*coord(0.026, 0.852, 0.274), 2.157, 1.366),
            ],
            24,
            'staff',
            7,
        )
        for j in range(3):
            c.sweep(
                [
                    (*coord(-1.146, 0.104, 7.741 - 0.21 * j), 0.122),
                    (*coord(-0.305, 0.32, 6.783 - 0.182 * j), 0.167),
                    (*coord(0.681, 0.177, 6.642 - 0.197 * j), 0.134),
                    (*coord(1.083, -0.41, 7.212 - 0.235 * j), 0.119),
                ],
                8,
            )
    c.sweep(
        [
            (0, -0.583, 0.144, 2.907, 1.816),
            (0, -0.583, 0.517, 2.804, 1.795),
            (0, -0.583, 1.91, 1.306, 0.822),
            (0, -0.583, 6.799, 1.572, 0.921),
        ],
        12,
        'shadowstone',
    )
    c.sweep(
        [
            (0, 0.22, 2.116, 0.226, 0.122),
            (0, 0.22, 2.996, 1.23, 0.522),
            (0, 0.22, 4.814, 1.759, 0.661),
            (0, 0.22, 7.471, 1.808, 0.689),
            (0, 0.22, 8.156, 0.294, 0.226),
        ],
        14,
    )
    c.oval(0, 0.764, 5.764, 1.166, 0.243, 1.468, 18, 'staff')
    for j in range(8):
        t = pi * j / 4
        c.oval(0.392 * cos(t), 1.019, 5.764 + 0.55 * sin(t), 0.176, 0.103, 0.236)
    c.oval(0, 1.027, 5.764, 0.253, 0.121, 0.309)
    c.place(g, 11.899, 5.932, 10.938, -2.966)


def trumpet(g):
    """Attic group after Dream City n87 and White & Igleheart p. 87.

    The winged seated figure is supported by a scroll, with smaller
    musicians blowing the two out-turned trumpets below the wings.
    """
    c = _Carving(g)
    c.sweep(
        [
            (0, -0.62, -0.15, 3.432, 1.893),
            (0, -0.62, 0.286, 3.442, 1.891),
            (0, -0.62, 1.237, 2.581, 1.325),
            (0, -0.62, 2.413, 2.56, 1.414),
            (0, -0.62, 3.482, 1.53, 1.226),
            (0, -0.62, 4.188, 1.364, 1.129),
        ],
        18,
        'staff',
    )
    for s in (-1, 1):
        # Attendant seat, with a curled return to the front.
        path = [
            (x * s, 0, z, r, d)
            for x, z, r, d in [
                (1.352, 0.314, 0.353, 0.704),
                (2.656, 0.757, 0.553, 0.937),
                (3.537, 1.244, 0.564, 0.919),
                (4.389, 1.491, 0.42, 0.838),
                (4.71, 1.201, 0.363, 0.721),
                (4.74, 0.876, 0.292, 0.732),
                (4.387, 0.708, 0.222, 0.718),
                (4.165, 0.961, 0.143, 0.603),
            ]
        ]
        c.sweep(path, 12, axis=(0, 0, 1))
        for row in range(2):
            for j in range(12 - row * 2):
                v = j / (11 - row * 2)
                x = 2.685 + v * 4.782 - row * 0.791
                z = 6.834 + v * 6.83 + row * 0.17
                y = -2.062 + row * 0.425 + 0.37 * v
                c.sweep(
                    [
                        (0.807 * s, y, 7.952, 0.26, 0.218),
                        (1.632 * s, y, 7.713 + 1.73 * v, 0.569, 0.216),
                        ((1.781 + v * 2.46) * s, y, 7.283 + v * 4.042, 0.412, 0.219),
                        ((x - 0.419) * s, y, z + 0.264 - 0.493 * v, 0.392, 0.151),
                        (x * s, y, z, 0.081, 0.062),
                    ],
                    8,
                    'staff',
                    axis=(0, 0, 1),
                )
        c.sweep(
            [
                (0.48 * s, -1.34, 7.7, 0.493),
                (1.601 * s, -1.684, 8.814, 0.682),
                (3.172 * s, -1.868, 10.843, 0.385),
                (4.675 * s, -1.962, 12.187, 0.186),
                (7.44 * s, -1.703, 13.679, 0.039),
            ],
            9,
        )
        # Shorter secondary feathers reinforce the wing at the shoulder.
        for j in range(8):
            t = j / 7
            c.sweep(
                [
                    (0.73 * s, -1.054, 8.07, 0.216),
                    ((1.53 + t) * s, -1.268, 7.476 + t * 2.662, 0.381),
                    ((2.328 + 2.012 * t) * s, -1.226, 6.969 + t * 4.996, 0.151),
                ],
                8,
            )
        # Left and right figures reach to their respective trumpet shafts.
        h = 4.775 + 0.15 * s
        a = [(2.949 * s, 0.832, 2.413), (2.11 * s, 1.301, 2.493)]
        b = [(5.046 * s, 0.65, h - 0.792), (6.343 * s, 0.681, h - 0.151)]
        k = [(4.156 * s, 0.789, 1.796), (3.994 * s, 0.798, 0.104)]
        l = [(2.693 * s, 1.582, 1.364), (1.99 * s, 1.971, 0.19)]
        _figure(
            c,
            0.986,
            (3.102 * s, 0.346, 2.652),
            (4.37 * s, 0.404, h - 0.477),
            1.118 * s,
            [a, b][::s],
            [l, k][::s],
            tilt=0.109,
        )
        c.sweep(
            [
                (3.121 * s, 0.311, 3.442, 0.614, 0.426),
                (3.158 * s, 0.404, 2.873, 0.814, 0.608),
                (3.321 * s, 0.829, 2.352, 1.068, 0.655),
                (3.286 * s, 1.036, 1.856, 1.166, 0.712),
                (3.519 * s, 1.173, 1.531, 0.977, 0.512),
            ],
            22,
            'staff',
            6,
        )
        c.sweep(
            [
                (4.745 * s, 0.654, h - 0.115, 0.124),
                (5.314 * s, 0.686, h - 0.124, 0.068),
                (7.361 * s, 0.697, h - 0.201, 0.093),
                (8.018 * s, 0.702, h - 0.272, 0.212),
                (8.413 * s, 0.707, h - 0.304, 0.466),
                (8.501 * s, 0.715, h - 0.308, 0.517),
            ],
            14,
            axis=(0, 0, 1),
        )
    _figure(
        c,
        1.783,
        (0.013, -0.731, 4.628),
        (0.23, -0.531, 8.922),
        -0.983,
        [((-3.015, 0.253, 7.453), (-5.796, 0.59, 7.968)), ((1.881, 0.433, 6.079), (0.196, 1.094, 5.57))],
        [((-1.823, 1.467, 3.652), (-3.148, 2.038, 0.21)), ((-0.28, 1.898, 3.821), (-1.761, 2.85, 0.339))],
        tilt=0.156,
    )
    c.sweep(
        [
            (0.219, -0.039, 5.462, 1.172, 0.938),
            (0.053, -0.041, 4.653, 1.423, 1.084),
            (-0.579, 0.738, 4.044, 1.838, 1.263),
            (-1.174, 1.14, 3.213, 1.878, 1.087),
            (-1.966, 1.361, 1.714, 1.682, 0.887),
            (-2.626, 1.683, 0.798, 1.424, 0.645),
            (-2.469, 1.807, 0.497, 1.157, 0.384),
        ],
        28,
        'staff',
        9,
    )
    for j in range(3):
        c.sweep(
            [
                (1.244, -0.123, 8.214, 0.124),
                (0.858, 0.491, 7.541 - 0.26 * j, 0.151),
                (-0.139, 0.606, 6.531 - 0.266 * j, 0.123),
                (-1.365, 0.103, 6.169 - 0.235 * j, 0.095),
            ],
            8,
        )
    c.place(g, 17.43, 6.67, 14, -3.335)
