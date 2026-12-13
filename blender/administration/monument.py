"""Mary T. Lawrence's Columbus, east portal, Administration Building.

A1 and Photographic World's Fair p. 77 show substantially the same front
view. Profile, rear, drapery folds, the raised hand and facial details are
interpretive. Dimensions in feet are estimated from the figures and portal.
The statue can be placed or omitted independently of the door and vault.
"""

from math import cos, exp, pi, sin, sqrt, tau


def _sub(a, b):
    return tuple(i - j for i, j in zip(a, b))


def _cross(a, b):
    x, y, z = a
    u, v, w = b
    return (y * w - z * v, z * u - x * w, x * v - y * u)


def _unit(p):
    length = sqrt(sum(v * v for v in p))
    return tuple(v / length for v in p)


def _loft(g, rings, mat='marble', smooth=True):
    """Connect successive rings normal to the longitudinal axis."""
    n = len(rings[0])
    end = n * (len(rings) - 1)
    faces = [tuple(reversed(range(n))), tuple(range(end, end + n))]
    for i in range(0, end, n):
        for j in range(n):
            a, b = i + j, i + (j + 1) % n
            faces.append((a, b, b + n, a + n))
    g.mesh(mat, [v for row in rings for v in row], faces, smooth)


def _tube(g, path, n=8, mat='marble'):
    """Swept, tapered circular sections. Each knot is (x,y,z,radius)."""
    if g.fast:
        n = max(4, n // 2)
        if len(path) >= 9:
            path = path[:-1:2] + path[-1:]
    rings = []
    for j, (x, y, z, r) in enumerate(path):
        direction = _unit(_sub(path[min(j + 1, len(path) - 1)][:3], path[max(0, j - 1)][:3]))
        if not j:
            u = (0, 1, 0) if abs(direction[1]) < 0.92 else (0, 0, 1)
        v = _unit(_cross(direction, u))
        u = _cross(v, direction)
        rings.append(
            [
                tuple(c + r * (cos(tau * k / n) * a + sin(tau * k / n) * b) for c, a, b in zip((x, y, z), u, v))
                for k in range(n)
            ]
        )
    _loft(g, rings, mat)


def _profile(g, rows, n=20, transform=None, mat='marble'):
    """Horizontal ovals as (z, x, y, lateral radius, depth radius)."""
    if g.fast:
        n = max(7, n // 2)
    rings = []
    for z, x, y, a, b in rows:
        ring = []
        for i in range(n):
            t = tau * i / n
            v = (x + a * cos(t), y + b * sin(t), z)
            ring.append(transform(*v, t) if transform else v)
        rings.append(ring)
    _loft(g, rings, mat)


def _cloth(g, sample, nx, ny, thickness):
    """Two-sided carved fabric with a continuous edge across the hem."""
    if g.fast:
        nx, ny = nx // 2, ny // 2
    points = [sample(i / nx, j / ny) for j in range(ny + 1) for i in range(nx + 1)]
    w = nx + 1
    n = len(points)
    verts, back, faces = [], [], []
    for k, center in enumerate(points):
        i, j = k % w, k // w
        a = _sub(points[k + (i < nx)], points[k - (i > 0)])
        b = _sub(points[k + w * (j < ny)], points[k - w * (j > 0)])
        normal = _unit(_cross(a, b))
        verts.append(tuple(c + thickness * d / 2 for c, d in zip(center, normal)))
        back.append(tuple(c - thickness * d / 2 for c, d in zip(center, normal)))
        if i < nx and j < ny:
            faces.extend([(k, k + 1, k + w + 1, k + w), (k + n + w, k + n + w + 1, k + n + 1, k + n)])
    edge = (
        list(range(nx))
        + [nx + w * j for j in range(ny)]
        + [n - 1 - i for i in range(nx)]
        + [w * (ny - j) for j in range(ny)]
    )
    faces.extend((a, a + n, b + n, b) for a, b in zip(edge, edge[1:] + edge[:1]))
    g.mesh('marble', verts + back, faces, True)


def _face(g):
    # Slightly lifted chin, head turned towards the raised hand.
    def turn(x, y, z):
        h = z - 20.4
        y, z = 0.985 * y - 0.173 * h, 20.4 + 0.173 * y + 0.985 * h
        return (-0.25 + 0.957 * x - 0.29 * y, 0.06 + 0.29 * x + 0.957 * y, z)

    def plane(x, y, z, t):
        if y > 0:
            # Recesses at eyes, high cheekbones and the mouth plane.
            def bump(cx, cz, rx, rz):
                return exp(-(((abs(x) - cx) / rx) ** 2) - ((z - cz) / rz) ** 2)

            y += (
                0.055 * bump(0.33, 20.16, 0.22, 0.11)
                - 0.108 * bump(0.255, 20.42, 0.17, 0.09)
                + 0.045 * bump(0.25, 20.58, 0.19, 0.1)
                + 0.056 * bump(0, 19.9, 0.2, 0.13)
            )
        return turn(x, y, z)

    def feature(rows, n=7):
        _tube(g, [(*turn(x, y, z), r) for x, y, z, r in rows], n)

    _profile(
        g,
        [
            (19.48, 0, 0.34, 0.12, 0.15),
            (19.54, 0, 0.26, 0.28, 0.32),
            (19.64, 0, 0.09, 0.41, 0.53),
            (19.78, 0, 0.02, 0.53, 0.59),
            (19.88, 0, 0, 0.56, 0.62),
            (20.03, 0, 0, 0.61, 0.64),
            (20.18, 0, -0.02, 0.655, 0.68),
            (20.3, 0, -0.04, 0.66, 0.69),
            (20.42, 0, -0.05, 0.66, 0.69),
            (20.5, 0, -0.05, 0.655, 0.69),
            (20.59, 0, -0.04, 0.65, 0.73),
            (20.72, 0, -0.06, 0.67, 0.73),
            (20.92, 0, -0.06, 0.66, 0.695),
            (21.17, 0, -0.08, 0.55, 0.56),
            (21.33, 0, -0.07, 0.35, 0.39),
            (21.39, 0, -0.07, 0.16, 0.17),
        ],
        44,
        plane,
    )
    _profile(
        g,
        [
            (20.03, 0, 0.71, 0.065, 0.062),
            (20.08, 0, 0.74, 0.115, 0.117),
            (20.14, 0, 0.74, 0.107, 0.159),
            (20.26, 0, 0.703, 0.081, 0.121),
            (20.49, 0, 0.632, 0.084, 0.096),
            (20.61, 0, 0.617, 0.12, 0.065),
        ],
        12,
        lambda x, y, z, t: turn(x, y, z),
    )
    feature(
        [
            (-0.216, 0.588, 19.878, 0.009),
            (-0.144, 0.638, 19.903, 0.036),
            (-0.067, 0.667, 19.92, 0.044),
            (0, 0.673, 19.91, 0.031),
            (0.067, 0.667, 19.92, 0.044),
            (0.144, 0.638, 19.903, 0.036),
            (0.216, 0.588, 19.878, 0.009),
        ],
        10,
    )
    feature(
        [
            (-0.191, 0.61, 19.863, 0.011),
            (-0.113, 0.633, 19.839, 0.034),
            (0, 0.658, 19.835, 0.046),
            (0.113, 0.633, 19.839, 0.034),
            (0.191, 0.61, 19.863, 0.011),
        ],
        10,
    )
    for s in (-1, 1):
        # Inset stone eyeballs sit between the narrow eyelids.
        g.oval('marble', *turn(0.253 * s, 0.448, 20.423), 0.134, 0.112, 0.092, 12)
        feature(
            [
                (0.133 * s, 0.628, 20.14, 0.037),
                (0.118 * s, 0.699, 20.105, 0.073),
                (0.093 * s, 0.744, 20.11, 0.043),
            ]
        )
        feature(
            [
                (0.09 * s, 0.646, 20.53, 0.034),
                (0.21 * s, 0.652, 20.594, 0.066),
                (0.35 * s, 0.573, 20.61, 0.073),
                (0.49 * s, 0.451, 20.57, 0.018),
            ]
        )
        for top in (-1, 1):
            feature(
                [
                    (0.118 * s, 0.6, 20.411, 0.012),
                    (0.218 * s, 0.562, 20.42 + 0.041 * top, 0.032),
                    (0.314 * s, 0.528, 20.42 + 0.042 * top, 0.031),
                    (0.43 * s, 0.458, 20.416, 0.014),
                ]
            )
        # Clusters of curls trailing down over the collar.
        for j in range(0, 14, 2 if g.fast else 1):
            q = 0.617 + j * 0.185
            reach = 0.61 + 0.553 * sin(q) + 0.13 * cos(j * 4) + 0.41 * min(1, j / 5)
            path = []
            for k in range(12):
                u = k / 11
                a = q + 0.114 * sin(9 * u + j * 0.92) + (0.31 if j < 4 else 0) * u
                r = 0.651 + 0.124 * u + 0.083 * sin(8 * u + j * 0.837)
                z = 21.11 + 0.035 * cos(j * 3) - reach * u
                path.append(
                    (
                        *turn(r * s * sin(a), r * cos(a) - 0.144, z),
                        (0.081 + 0.091 * sin(pi * (0.15 + u * 0.78))) * (1 - 0.78 * u**6),
                    )
                )
            _tube(g, path, 9, 'staff')
            if j < 10 and not g.fast:
                feature(
                    [
                        (
                            s * (0.636 + 0.145 * u) * sin(q + 0.098 * sin(9 * u + j * 0.92) + 0.231 * u),
                            (0.622 + 0.198 * u) * cos(q + 0.131 * sin(9 * u + j * 0.92) + 0.293 * u) - 0.076,
                            21.081 - reach * u,
                            0.062 - 0.039 * u,
                        )
                        for u in (k / 13 for k in range(14))
                    ]
                )
        for j in range(0, 9, 2 if g.fast else 1):
            a = j / 8
            path = []
            for k in range(12):
                t = -0.32 + 2.34 * k / 11
                x = 0.09 + 0.62 * sin(t) + 0.04 * sin(5 * t + j)
                y = (0.538 - 1.2 * a) + 0.088 * cos(t * 3 + j)
                z = (
                    20.88
                    + (0.492 - 0.238 * (2 * a - 1) ** 2) * cos(t)
                    - 0.32 * max(t - 1, 0)
                    + 0.035 * cos(7 * t + j)
                )
                path.append(
                    (*turn(s * x, y, z), (0.118 + 0.028 * sin(t * 2 + j)) * (0.35 if k in (0, 11) else 1))
                )
            _tube(g, path, 7, 'staff')


def _figure(g):
    # Left foot planted, the other leg behind and relaxed at the knee.
    for s in (-1, 1):
        x = s * 1.08 + 0.103
        y = -0.42 * s
        _profile(
            g,
            [
                (7.52, x + s * 0.133, y + 0.38, 0.369, 0.796),
                (7.635, x + s * 0.133, y + 0.38, 0.378, 0.832),
                (7.829, x + s * 0.108, y + 0.36, 0.348, 0.812),
                (7.971, x + 0.047 * s, y + 0.15, 0.31, 0.512),
                (8.154, x, y, 0.29, 0.329),
                (8.229, x, y, 0.272, 0.301),
            ],
            18,
            mat='staff',
        )
        _profile(
            g,
            [
                (7.927, x, y, 0.252, 0.29),
                (8.33, x, y, 0.251, 0.277),
                (8.73, x, y - 0.067, 0.286, 0.316),
                (9.498, 0.985 * s, y - 0.092, 0.422, 0.453),
                (9.881, 0.92 * s, y - 0.054, 0.45, 0.498),
                (10.36, 0.886 * s, y + 0.139, 0.376, 0.431),
                (10.713, 0.853 * s, y + 0.225, 0.421, 0.479),
                (11.04, 0.83 * s, y + 0.237, 0.415, 0.482),
                (11.41, 0.789 * s, y + 0.16, 0.492, 0.521),
                (12.86, 0.646 * s, y * 0.571, 0.607, 0.691),
                (14.48, 0.536 * s, y * 0.312, 0.634, 0.71),
            ],
        )
        _tube(
            g,
            [
                (x - 0.28, y + 0.14, 7.86, 0.044),
                (x, y + 0.45, 7.965, 0.073),
                (x + 0.28, y + 0.136, 7.86, 0.045),
            ],
        )

    def folds(x, y, z, t):
        f = sin(12 * t + 0.38 * z) + 0.6 * sin(17 * t - 0.6 * z)
        return x, y + 0.057 * f, z + 0.073 * f * max(0, 14 - z)

    _profile(
        g,
        [
            (13.16, 0.06, 0, 1.54, 1),
            (13.28, 0.06, 0, 1.542, 1.03),
            (14.62, 0, 0, 1.23, 0.91),
            (15.51, -0.06, 0, 1.065, 0.815),
            (15.84, -0.103, 0, 1.17, 0.85),
            (16.87, -0.169, 0, 1.305, 0.87),
            (17.73, -0.21, 0.04, 1.5, 0.95),
            (18.308, -0.214, 0, 1.74, 0.839),
            (18.66, -0.225, 0, 1.56, 0.715),
            (19.106, -0.247, 0, 0.662, 0.557),
        ],
        52,
        folds,
        'staff',
    )
    _profile(
        g,
        [
            (15.31, -0.06, 0, 1.124, 0.901),
            (15.37, -0.06, 0, 1.15, 0.94),
            (15.61, -0.06, 0, 1.146, 0.939),
            (15.65, -0.06, 0, 1.121, 0.908),
        ],
        mat='shadowstone',
    )
    g.box('marble', -0.076, 0.941, 15.295, 0.443, 0.106, 0.391)
    _profile(
        g,
        [
            (18.58, -0.227, 0, 0.58, 0.48),
            (19.107, -0.235, 0.018, 0.461, 0.489),
            (19.69, -0.239, 0.01, 0.479, 0.484),
            (20.02, -0.249, -0.062, 0.58, 0.511),
        ],
    )

    # Mantle is open along its full length. Stone hems stand proud at the edges.
    def cloak(u, v):
        z = 11.42 + 7.36 * v
        a = pi / 2 + 0.318 + (tau - 0.636) * u + 0.063 * sin(4 * pi * u + 4 * v)
        r = 2.84 - 1.26 * v + 0.39 * v**12
        fold = 0.223 * cos(18 * pi * u + 0.831 * v) + 0.084 * sin(29 * pi * u - 1.33 * v)
        x = -0.167 + (r + fold) * cos(a)
        y = -0.275 + (1.52 - 0.22 * v + fold) * sin(a)
        z += (0.251 * sin(6 * pi * u) + fold) * (1 - v) ** 2
        return x, y, z

    _cloth(g, cloak, 88, 18, 0.132)
    for side in (0, 1):
        _tube(g, [(*cloak(side, i / 18), 0.103) for i in range(19)], 8, 'staff')
    _tube(g, [(*cloak(i / 64, 0), 0.085) for i in range(65)], 7, 'staff')
    # Gather the mantle between the shoulder points and the nape.
    for i in range(0, 4, 2 if g.fast else 1):
        _tube(
            g,
            [
                (
                    -0.226 + (1.861 - 0.286 * i) * cos(t),
                    -0.281 + (0.976 - 0.122 * i) * sin(t),
                    18.59 + 0.161 * i + 0.149 * sin(3 * t + i * 0.47),
                    0.263 - 0.014 * i,
                )
                for t in (tau * k / 44 for k in range(45))
            ],
            8,
            'staff',
        )
    for s in (-1, 1):
        _tube(
            g,
            [
                (-0.21, -0.59, 19.33, 0.26),
                (-0.25 + 0.766 * s, -0.37, 19.16, 0.409),
                (-0.21 + 1.245 * s, 0.14, 18.914, 0.52),
                (-0.21 + 1.353 * s, 0.649, 18.53, 0.449),
                (-0.18 + 1.025 * s, 0.914, 17.897, 0.32),
                (-0.21 + 0.763 * s, 0.972, 16.474, 0.13),
                (-0.11 + 0.885 * s, 0.931, 14.66, 0.059),
            ],
            14,
        )
        # Puffed sleeves narrow to scalloped cuffs.
        wrist = (3.78, -0.08, 19.154) if s > 0 else (-3.36, 0.94, 18.992)
        elbow = (2.774, 0.082, 18.021) if s > 0 else (-2.498, 0.45, 17.987)
        shoulder = (-0.21 + 1.26 * s, 0, 18.45)
        arm = []
        for a, b, radii in [
            (shoulder, elbow, [0.467, 0.704, 0.671, 0.573, 0.491, 0.463]),
            (elbow, wrist, [0.435, 0.494, 0.45, 0.352, 0.335, 0.45, 0.401, 0.31]),
        ]:
            for i, r in enumerate(radii):
                if i == 0 and arm:
                    continue
                u = i / (len(radii) - 1)
                arm.append((*[j + (k - j) * u for j, k in zip(a, b)], r))
        _tube(g, arm, 18, 'staff')
        for i in (4, 10):
            _tube(
                g,
                [
                    (*arm[i - 1][:3], arm[i - 1][3] * 0.999),
                    (*arm[i][:3], arm[i][3] + 0.071),
                    (*arm[i + 1][:3], arm[i + 1][3] * 0.999),
                ],
                16,
            )
    # Clasp and chain over the doublet.
    _tube(
        g,
        [
            (
                -1.305 + 2.265 * k / 18,
                1.091 + 0.158 * sin(k * pi / 18),
                18.243 - 0.751 * sin(k * pi / 18),
                0.059,
            )
            for k in range(19)
        ],
    )
    g.oval('marble', -0.184, 1.27, 17.369, 0.195, 0.084, 0.25)
    _face(g)
    # Right hand in the photograph grips the pole, left hand lifted clear.
    _tube(g, [(3.68, -0.03, 19.04, 0.233), (3.944, -0.125, 19.32, 0.319), (4.01, -0.113, 19.547, 0.23)])
    for j in range(4):
        z = 19.141 + 0.134 * j
        _tube(
            g,
            [
                (4.01, -0.199, z, 0.091),
                (4.18, 0.047, z, 0.095),
                (4.147, 0.224, z, 0.079),
                (3.973, 0.26, z - 0.014, 0.06),
            ],
        )
    _tube(g, [(3.737, 0.057, 19.325, 0.148), (3.785, 0.181, 19.493, 0.108), (3.979, 0.26, 19.592, 0.07)])
    _tube(g, [(-3.335, 0.95, 18.951, 0.218), (-3.549, 1.045, 19.137, 0.303), (-3.773, 1.126, 19.322, 0.207)])
    for i in range(4):
        y = 0.926 + 0.119 * i
        _tube(
            g,
            [
                (-3.737, y, 19.252, 0.087),
                (-3.89 - 0.036 * i, y + 0.05, 19.38 - 0.051 * i, 0.084),
                (-4.041 - 0.037 * i, y + 0.136, 19.58 - 0.071 * i, 0.065),
                (-4.137 - 0.042 * i, y + 0.147, 19.744 - 0.101 * i, 0.04),
            ],
        )
    _tube(g, [(-3.54, 1.175, 19.137, 0.143), (-3.603, 1.301, 19.44, 0.117), (-3.785, 1.318, 19.688, 0.067)])


def _standard(g):
    def pole(z):
        return (3.391 + 0.051 * (z - 7.46), 0.049, z)

    g.rod('marble', pole(7.393), pole(29.922), 0.131, 16)
    x, y, z = pole(29.26)
    g.rod('marble', (x - 0.711, y, z + 0.037), (x + 0.711, y, z - 0.037), 0.112, 12)
    g.oval('marble', *pole(29.924), 0.105, 0.105, 0.076)
    for z in (19.983, 27.461):
        g.oval('staff', *pole(z), 0.178, 0.158, 0.144)

    # Folded freely at the far end. The inner edge remains tied to the staff.
    def sail(u, v):
        z = 19.988 + 7.398 * v - 3.34 * u - 3.78 * v * u**1.52
        z += (0.49 * sin(3.42 * pi * u + 0.61 * v) + 0.27 * sin(10 * u + 4 * v)) * u**2
        x = pole(19.988 + 7.398 * v)[0] - 9.914 * u + 0.421 * u**4 * sin(8 * v + 0.62)
        y = 0.027 - 1.911 * sin(2.62 * u) - 0.648 * u + 0.47 * u * sin(9 * u + 3 * v)
        y += 0.303 * u**2 * cos(13 * u + 6 * v) + 0.44 * (1 - v) ** 3 * sin(pi * u)
        y += 0.224 * u * sin(13 * v + 8 * u) + 0.228 * sin(17 * u - 4 * v) * sin(pi * u)
        z += 0.358 * sin(7 * u + 1.8 * v) * sin(pi * u)
        return x, y, z

    _cloth(g, sail, 39, 24, 0.085)
    for edge in (0, 1):
        _tube(g, [(*sail(k / 39, edge), 0.062) for k in range(40)], 6, 'staff')


def monument(g):
    """Assemble the stepped plinth, cloaked figure, draped banner and finial."""
    # Profiles taken from the front of the plinth. Side dimensions are inferred.
    for z, w, h in [
        (0, 10.26, 0.27),
        (0.27, 9.78, 0.32),
        (0.59, 9.19, 0.31),
        (0.9, 8.83, 0.5),
        (1.4, 8.52, 0.29),
        (1.69, 8.238, 0.17),
        (1.86, 8, 4.461),
        (6.321, 8.234, 0.142),
        (6.463, 8.51, 0.17),
        (6.633, 8.842, 0.21),
        (6.843, 8.472, 0.361),
        (7.204, 6.57, 0.168),
        (7.372, 5.497, 0.152),
    ]:
        g.box('limestone' if z < 0.9 else 'staff', 0, 0, z, w, w * 0.934, h)
    _figure(g)
    _standard(g)
