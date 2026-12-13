"""Souvenir half-dollar exhibit under the Administration dome, local feet.

The Photographic World’s Fair, p. 113, scan n116
https://archive.org/details/photographicworl00unse/page/n116/mode/1up

The caption identifies a Treasury building made from half dollars. The image
shows a light colonnade on a dark base, end porticoes, spiked railings and a
shield-shaped sign. Dimensions, orientation, colors and hidden faces are
estimates. Raised courses suggest coin stacks at architectural viewing scale.
"""

from math import atan2, cos, sin


def _gable(g, x, y, z, w, d, h, material):
    """A pediment with a ridge parallel to local Y."""
    points = [
        (x + dx, y + dy, z + dz) for dy in (-d / 2, d / 2) for dx, dz in ((-w / 2, 0), (w / 2, 0), (0, h))
    ]
    g.mesh(material, points, [(0, 1, 2), (3, 5, 4), (0, 3, 4, 1), (1, 4, 5, 2), (2, 5, 3, 0)])


def _model(g):
    # A dark table with a stepped footing and a narrow moulded lip.
    for z, w, d, h, mat in [
        (0, 17.4, 9.4, 0.18, 'ink'),
        (0.18, 17.15, 9.15, 0.17, 'walnut'),
        (0.35, 16.9, 8.9, 0.05, 'brass'),
        (0.4, 16.8, 8.8, 2.34, 'walnut'),
        (2.74, 17.1, 9.1, 0.1, 'bronze'),
        (2.84, 17.18, 9.18, 0.05, 'brass'),
        (2.89, 17.4, 9.4, 0.14, 'ink'),
    ]:
        g.box(mat, 0, 0, z, w, d, h)

    # The photograph does not resolve individual coin edges.
    # Ring the shafts at intervals so highlights break across their height.
    def stack(x, y):
        if g.fast:
            g.box('silver', x, y, 3.72, 0.183, 0.183, 1.635)
            return
        g.box('silver', x, y, 3.72, 0.21, 0.21, 0.07)
        g.cyl('silver', x, y, 3.79, 0.085, 1.44, 10)
        for j in range(9):
            g.cyl('silver', x, y, 3.81 + 0.17 * j, 0.098, 0.022, 8)
        g.cyl('silver', x, y, 5.21, 0.114, 0.08, 8)
        g.box('silver', x, y, 5.29, 0.235, 0.235, 0.065)

    for z, w, d, h, mat in [
        (3.03, 14.6, 7.1, 0.12, 'silver'),
        (3.15, 14.3, 6.85, 0.44, 'steel'),
        (3.59, 14.55, 7.08, 0.13, 'silver'),
        (3.72, 13.9, 6, 1.64, 'steel'),
        (5.35, 14.48, 7.07, 0.09, 'silver'),
        (5.44, 14.32, 6.89, 0.13, 'silver'),
        (5.57, 14.6, 7.13, 0.075, 'silver'),
        (5.645, 14.4, 6.98, 0.065, 'silver'),
        (5.71, 13.86, 6.53, 0.09, 'steel'),
    ]:
        g.box(mat, 0, 0, z, w, d, h)

    for s in (-1, 1):
        # Slender columns and a darker backing along the long elevation.
        y = s * 3.36
        for j in range(19):
            stack(-5.13 + j * 0.57, y)
        for j in range(18):
            x = (j - 8.5) * 0.57
            g.box('ink', x, s * 3.015, 3.83, 0.36, 0.04, 1.36)
            g.box('silver', x, s * 3.05, 4.42, 0.37, 0.04, 0.04)
            g.box('ink', x, s * 3.43, 3.2, 0.27, 0.04, 0.31)
        g.box('silver', 0, s * 3.19, 5.8, 14.15, 0.18, 0.085)

        for j in range(6):
            stack(s * 7.09, -3.08 + 1.232 * j)
        for j in range(4):
            g.box('silver', s * (7.59 - j * 0.14), 0, 3.03, 0.185, 2.35, (j + 1) * 0.165)

        # The projecting wings carry shallow triangular pediments.
        for end in (-1, 1):
            cx, cy = end * 6.28, s * 3.61
            g.box('silver', cx, cy, 3.03, 2.04, 0.63, 0.69)
            for j in range(6):
                stack(cx + (j - 2.5) * 0.335, s * 3.765)
            g.box('silver', cx, cy, 5.35, 2.08, 0.72, 0.27)
            g.box('silver', cx, cy, 5.62, 2.19, 0.79, 0.08)
            _gable(g, cx, s * 3.18, 5.7, 2.15, 1.48, 0.42, 'silver')
            _gable(g, cx, s * 3.92, 5.72, 1.65, 0.025, 0.29, 'steel')
            # A few exposed disc rims along the lip convey the medium.
            if g.fast:
                continue
            for j in range(19):
                g.cyl('silver', cx + (j - 9) * 0.103, s * 3.909, 3.706, 0.05, 0.02, 8)
        g.box('silver', s * 6.85, 0, 5.8, 0.16, 5.1, 0.085)

    # A narrow central mast is visible above the roof in PW.
    g.cyl('silver', 0, 0, 5.8, 0.22, 0.12, 12)
    g.cyl('bronze', 0, 0, 5.92, 0.033, 3.28, 8)
    g.oval('brass', 0, 0, 9.22, 0.068, 0.068, 0.09, 8)


def _shield(g, x, y):
    # The shield's lettering is indistinct. Preserve its silhouette and
    # metallic edging without inventing a text.
    a = atan2(y, x)
    nx, ny = cos(a), sin(a)
    outline = [(-0.78, 1), (-0.78, -0.52), (0, -1.02), (0.78, -0.52), (0.78, 1)]
    for mat, size, offset in [('brass', 1, 0.02), ('ink', 0.91, 0.135)]:
        vertices = [
            (x - u * size * ny + r * nx, y + u * size * nx + r * ny, 8.05 + v * size)
            for r in (offset, offset + 0.12)
            for u, v in outline
        ]
        # Local horizontal tangent crossed with +Z points outwards.
        faces = [tuple(reversed(range(5))), tuple(range(5, 10))]
        for i in range(5):
            j = (i + 1) % 5
            faces.append((i, j, j + 5, i + 5))
        g.mesh(mat, vertices, faces)


def _railing(g):
    # Estimated from the guards' scale and the apparent fence picket spacing.
    for side in (-1, 1):
        for along_x, length, radius, count in [(True, 25, 8, 62), (False, 16, 12.5, 40)]:

            def pos(u, side=side, radius=radius, along_x=along_x):
                return (u, side * radius) if along_x else (side * radius, u)

            for z, w, h, mat in [
                (0, 0.23, 0.14, 'bronze'),
                (0.26, 0.103, 0.09, 'brass'),
                (2.97, 0.11, 0.13, 'bronze'),
                (3.1, 0.13, 0.04, 'brass'),
            ]:
                dims = (length, w) if along_x else (w, length)
                g.box(mat, *pos(0), z, *dims, h)
            for j in range(1, count, 2 if g.fast else 1):
                x, y = pos(length * (j / count - 0.5))
                if g.fast:
                    g.box('bronze', x, y, 0.13, 0.096, 0.096, 3.17)
                    continue
                g.cyl('bronze', x, y, 0.13, 0.04, 3.05, 6)
                g.lathe('brass', x, y, [(0.05, 3.16), (0.072, 3.23), (0.009, 3.435)], 6)

        for x in (-12.5, 12.5):
            y = side * 8
            g.cyl('bronze', x, y, 0, 0.125, 3.09, 10)
            g.cyl('brass', x, y, 3.09, 0.063, 6.07, 10)
            for z in (0.12, 2.88, 3.12, 6.55, 9.08):
                g.cyl('brass', x, y, z, 0.149, 0.085, 10)
            g.oval('brass', x, y, 9.28, 0.125, 0.125, 0.19, 10)
            if x > 0 and y < 0:
                _shield(g, x, y)


def treasury(g):
    """Place the fenced miniature, centered below the oculus, at grade."""
    _model(g)
    _railing(g)
