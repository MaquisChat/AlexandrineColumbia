"""Small architectural mesh vocabulary. Local dimensions in feet, Z up.

Objects share vertex data through Blender links. Marks are added in a local
frame and combined by component, never across the whole building.
"""

import itertools
from math import cos, hypot, pi, sin, tau


class Part:
    def __init__(self, fast=False, data=None, frame=(1, 0, 0, 1, 0, 0, 0)):
        self.fast = fast
        self.data = data or ([], [], [], [])
        self.frame = frame

    def at(self, x=0, y=0, z=0, angle=0, mirror=False):
        a, b, c, d, u, v, w = self.frame
        co, si, f = cos(angle), sin(angle), (-1 if mirror else 1)
        return Part(
            self.fast,
            self.data,
            (
                f * (co * a + si * b),
                co * b - si * a,
                f * (co * c + si * d),
                co * d - si * c,
                a * x + b * y + u,
                c * x + d * y + v,
                w + z,
            ),
        )

    def mesh(self, mat, vertices, faces, smooth=False):
        pts, polys, keys, shading = self.data
        a, b, c, d, u, v, w = self.frame
        flip = a * d - b * c < 0
        base = len(pts)
        pts.extend((a * x + b * y + u, c * x + d * y + v, z + w) for x, y, z in vertices)
        for face in faces:
            polys.append(tuple(base + i for i in (face[::-1] if flip else face)))
            keys.append(mat)
            shading.append(smooth)

    def box(self, mat, x, y, z, w, d, h):
        a, b = x - w / 2, x + w / 2
        l, r = y - d / 2, y + d / 2
        self.mesh(
            mat,
            [
                (a, l, z),
                (b, l, z),
                (b, r, z),
                (a, r, z),
                (a, l, z + h),
                (b, l, z + h),
                (b, r, z + h),
                (a, r, z + h),
            ],
            [(3, 2, 1, 0), (4, 5, 6, 7), (0, 1, 5, 4), (1, 2, 6, 5), (2, 3, 7, 6), (3, 0, 4, 7)],
        )

    def extrude(self, mat, points, y, depth):
        """Extrude a counterclockwise section in the XZ elevation."""
        n = len(points)
        self.mesh(
            mat,
            [(x, k, z) for k in (y - depth / 2, y + depth / 2) for x, z in points],
            [tuple(range(n)), tuple(reversed(range(n, 2 * n)))]
            + [(i, i + n, n + (i + 1) % n, (i + 1) % n) for i in range(n)],
        )

    def lathe(self, mat, x, y, profile, n=24, smooth=True, cap=True):
        n = max(6, n // 2) if self.fast and n > 10 else n
        pts = [(x + r * cos(i * tau / n), y + r * sin(i * tau / n), z) for r, z in profile for i in range(n)]
        faces = [
            (j + i, j + (i + 1) % n, j + n + (i + 1) % n, j + n + i)
            for j in range(0, len(pts) - n, n)
            for i in range(n)
        ]
        if cap:
            faces.extend([tuple(reversed(range(n))), tuple(range(len(pts) - n, len(pts)))])
        self.mesh(mat, pts, faces, smooth)
        if cap and smooth:
            self.data[3][-2:] = [False, False]

    def cyl(self, mat, x, y, z, r, h, n=24):
        self.lathe(mat, x, y, [(r, z), (r, z + h)], n)

    def oval(self, mat, x, y, z, rx, ry, rz, n=12):
        n = max(6, n // 2) if self.fast else n
        m = max(4, n // 2)

        def pos(a, b):
            return x + rx * cos(a) * sin(b), y + ry * sin(a) * sin(b), z - rz * cos(b)

        pts = (
            [(x, y, z - rz)]
            + [pos(i * tau / n, j * pi / m) for j in range(1, m) for i in range(n)]
            + [(x, y, z + rz)]
        )
        f = [(0, 1 + (i + 1) % n, 1 + i) for i in range(n)]
        for j in range(1, len(pts) - n - 1, n):
            f.extend((j + i, j + (i + 1) % n, j + (i + 1) % n + n, j + i + n) for i in range(n))
        j = len(pts) - n - 1
        f.extend((j + i, j + (i + 1) % n, len(pts) - 1) for i in range(n))
        self.mesh(mat, pts, f, True)

    def rod(self, mat, p1, p2, r, n=8):
        dx, dy, dz = (b - a for a, b in zip(p1, p2))
        dist = hypot(dx, dy, dz)
        if dist < 1e-7:
            return
        n = min(5, n) if self.fast else n
        h = hypot(dx, dy)
        ax, ay = (-dy / h, dx / h) if h > 1e-7 else (1, 0)
        bx, by, bz = -ay * dz / dist, ax * dz / dist, (ay * dx - ax * dy) / dist

        def pos(p, t):
            u, v = r * cos(t), r * sin(t)
            return p[0] + ax * u + bx * v, p[1] + ay * u + by * v, p[2] + bz * v

        self.mesh(
            mat,
            [pos(p, j * tau / n) for p in (p1, p2) for j in range(n)],
            [(j, (j + 1) % n, (j + 1) % n + n, j + n) for j in range(n)]
            + [tuple(reversed(range(n))), tuple(range(n, 2 * n))],
            True,
        )

    def chain(self, mat, points, r, n=6):
        for p, q in itertools.pairwise(points):
            self.rod(mat, p, q, r, n)

    def arc(self, mat, x, y, z, r, width, depth, a=0, b=pi, n=36):
        """Annular molding in an elevation, starts at the inner radius."""
        if self.fast:
            n = max(3, n // 2)
        pts = []
        for i in range(n + 1):
            t = a + (b - a) * i / n
            for rr, v in [(r, -1), (r + width, -1), (r + width, 1), (r, 1)]:
                pts.append((x + rr * cos(t), y + v * depth / 2, z + rr * sin(t)))
        f = [
            (j + k, j + (k + 1) % 4, j + 4 + (k + 1) % 4, j + 4 + k)
            for j in range(0, n * 4, 4)
            for k in range(4)
        ]
        if b - a < tau - 0.001:
            f.extend([(3, 2, 1, 0), tuple(range(n * 4, n * 4 + 4))])
        self.mesh(mat, pts, f)

    def band(self, mat, r, z, width, h, n=128, angle=0):
        """Closed horizontal circular or polygonal course. r is the inner radius."""
        self.at(angle=angle).lathe(
            mat, 0, 0, [(r, z), (r + width, z), (r + width, z + h), (r, z + h), (r, z)], n, False, False
        )


def order(g, x, y, z, h, r, ionic=False, indoor=False):
    """Modular pedestal, torus, tapered shaft, echinus, abacus and volutes."""
    a = g.at(x, y, z)
    key = 'marble' if indoor else 'staff'
    a.box('limestone', 0, 0, 0, r * 2.68, r * 2.68, r * 0.25)
    a.lathe(
        key,
        0,
        0,
        [
            (r * w, r * t)
            for w, t in [
                (1.29, 0.25),
                (1.29, 0.36),
                (1.17, 0.43),
                (1.22, 0.53),
                (1.2, 0.62),
                (1.04, 0.7),
                (1.04, 0.86),
                (1.11, 0.92),
                (1.11, 1.0),
                (1, 1.05),
            ]
        ],
        32,
    )
    top = h - r * (2.0 if ionic else 1.58)
    a.lathe(key, 0, 0, [(r, 1.03 * r), (0.985 * r, 0.33 * h), (0.85 * r, top)], 40)
    a.lathe(
        key,
        0,
        0,
        [
            (w * r, top + t * r)
            for w, t in [
                (0.87, 0),
                (0.94, 0.05),
                (0.94, 0.15),
                (0.88, 0.2),
                (0.87, 0.43),
                (0.98, 0.53),
                (0.98, 0.64),
                (1.09, 0.73),
                (1.19, 0.91),
                (1.21, 1.08),
            ]
        ],
        32,
    )
    if indoor:
        for v in (top + 0.13 * r, 0.67 * r, top + 0.6 * r):
            a.cyl('gilding', 0, 0, v, 1.205 * r if v < r else 0.99 * r, 0.065 * r)
    a.box('marble', 0, 0, h - 0.51 * r, 2.52 * r, 2.52 * r, 0.38 * r)
    a.box('staff', 0, 0, h - 0.13 * r, 2.72 * r, 2.72 * r, 0.13 * r)
    if ionic:
        a.box(key, 0, 0, top + r, 2.3 * r, 2.22 * r, 0.55 * r)
        for s in (-1, 1):
            u = s * 1.035 * r
            a.rod(key, (u, -1.16 * r, top + r), (u, 1.16 * r, top + r), 0.54 * r, 20)
            if a.fast:
                continue
            for k in (-1, 1):
                cy = k * 1.19 * r
                a.arc('shadowstone', u, cy, top + r, 0.31 * r, 0.145 * r, 0.09 * r, 0, tau, 18)
                a.oval('brass' if indoor else 'marble', u, cy, top + r, 0.2 * r, 0.12 * r, 0.2 * r, 10)
                a.chain(
                    'marble',
                    [
                        (
                            u + s * r * (0.5 - 0.018 * j) * cos(0.39 * j),
                            cy * 1.04,
                            top + r * (1 + (0.5 - 0.018 * j) * sin(0.39 * j)),
                        )
                        for j in range(20)
                    ],
                    0.054 * r,
                )
