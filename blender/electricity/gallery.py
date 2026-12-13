"""Walkable Electricity Building galleries and stairs, local feet, Z up.

D1-649 and D1-650 establish the open cross and gallery circulation. P2-030
shows pale paneled fronts and the raised curved cartouche across the transept.
The stair runs, bridge stations and 26 ft deck preserve the Study 16 walk.
Profiles, secondary framing, decorative colors and repeating bays are studies.
"""

from math import ceil, cos, pi, sin, tau

LEVEL = 26
EDGE = 57.5
END = 346
SIDES = (-1, 1)


def floor(g):
    # Match the fair's parquet walk surface just above the exterior paving.
    g.box('parquet', 0, 0, -1.97, 345, 700, 2)


def _rail(g, span):
    """Wrought-metal balustrade on a local X axis, including terminal posts."""
    count = ceil(span / 5.5)
    width = span / count
    for z, d, h, m in [
        (0, 0.46, 0.23, 'steel'),
        (0.43, 0.2, 0.16, 'bronze'),
        (2.78, 0.23, 0.17, 'steel'),
        (3.08, 0.43, 0.28, 'walnut'),
    ]:
        g.box(m, span / 2, 0, z, span, d, h)
    if not g.fast:
        g.box('brass', span / 2, 0, 3.04, span, 0.46, 0.06)
    for i in range(count + 1):
        x = width * i
        g.box('steel', x, 0, 0, 0.28, 0.28, 3.17)
        if not g.fast:
            g.box('brass', x, 0, 0.2, 0.44, 0.4, 0.37)
            g.box('gilding', x, 0, 2.73, 0.39, 0.39, 0.34)
        if i == count:
            break
        mid = x + width / 2
        if g.fast:
            g.box('bronze', mid, 0, 0.52, 0.13, 0.13, 2.28)
        else:
            # A lozenge between two short uprights, with a boss at each crossing.
            for s in SIDES:
                u = mid + s * (width / 2 - 0.09)
                g.rod('bronze', (mid, 0, 0.52), (u, 0, 1.64), 0.072, 5)
                g.rod('bronze', (mid, 0, 2.8), (u, 0, 1.64), 0.072, 5)
            g.rod('gilding', (x, -0.21, 1.64), (x, 0.21, 1.64), 0.23, 8)


def _stairs(g):
    """Turn the 18 ft stair to face up the positive Y axis from y=78."""
    n = 42
    rise = LEVEL / n
    for i in range(n):
        z = (i + 1) * rise
        g.box('walnut', 108, 78.5 + i, 0, 18, 1, z - 0.14)
        g.box('parquet', 108, 78.5 + i, z - 0.14, 18, 1, 0.14)
        if not g.fast:
            g.box('brass', 108, 78.023 + i, z - 0.115, 17.8, 0.076, 0.103)
    _rail(g.at(99, 78, LEVEL), 18)
    for s in SIDES:
        u = 108 + s * 9
        _rail(g.at(u, 78, LEVEL, pi / 2), 42)
        a = g.at(108 + s * 8.33, 78)
        # Inclined stringer, decorative rail cap and continuous sloped handrail.
        a.at(angle=pi / 2).extrude('oak', [(0, 0), (42, 25.5), (42, 26.6), (0, 0.97)], 0, 0.61)
        for i in range(0, n + 1, 2):
            z = i * rise
            a.box('steel', 0, i, z + 0.29, 0.29, 0.29, 3.34)
            if not g.fast:
                for h in (1.05, 3.03):
                    a.box('brass', 0, i, z + h, 0.38, 0.38, 0.29)
        for m, z, r in [('bronze', 1.14, 0.12), ('walnut', 3.66, 0.26)]:
            a.rod(m, (0, 0, z), (0, 42, z + 26), r, 9)
        for y, z in [(0, 0), (42, 26)]:
            a.box('walnut', 0, y, z, 0.82, 0.82, 4.04)
            a.box('brass', 0, y, z + 3.94, 0.96, 0.96, 0.27)
            a.oval('brass', 0, y, z + 4.46, 0.43, 0.43, 0.47, 8)


def _supports(g):
    """Slender cast columns, ring collars, post caps and paired girders."""
    for i in range(9):
        v = EDGE + 32.5 * i
        g.box('steel', 114.25, v, 22.78, 113.5, 1.15, 1.22)
        if not g.fast:
            g.box('bronze', 114.25, v, 22.68, 113.5, 1.66, 0.19)
        for x in (76, 138):
            a = g.at(x, v)
            a.box('bronze', 0, 0, 0, 2.46, 2.46, 1.31)
            a.cyl('steel', 0, 0, 1.23, 0.76, 19.84, 14)
            a.box('bronze', 0, 0, 21, 2.6, 2.6, 1.8)
            if g.fast:
                continue
            for z in (1.25, 2.06, 19.72, 20.68):
                a.cyl('brass', 0, 0, z, 1.01, 0.25, 12)
            a.lathe('bronze', 0, 0, [(0.84, 19.97), (1.08, 20.4), (1.18, 21.2)], 12)
            for s in SIDES:
                a.rod('bronze', (0, 0, 17.4), (s * 4.32, 0, 22.72), 0.29, 6)
    for x in (76, 138):
        g.box('steel', x, 201.75, 22.77, 1.15, 288.5, 1.23)


def _nave(g):
    # Face the occupied nave. The camera sees the local negative Y elevation.
    span = END - EDGE
    for z, d, h, m in [
        (22.38, 1.37, 0.4, 'brass'),
        (22.77, 1.21, 2.39, 'rose'),
        (25.12, 1.45, 0.44, 'limestone'),
        (25.56, 1.71, 0.43, 'marble'),
    ]:
        g.box(m, span / 2, 0, z, span, d, h)
    for i in range(9):
        x = 32.5 * i
        w = min(32.5, span - x)
        g.box('limestone', x + w / 2, -0.54, 23.07, w - 2.1, 0.5, 1.8)
        if not g.fast:
            for j in range(5):
                u = x + w * (j + 0.5) / 5
                g.box('shadowstone', u, -0.79, 23.32, w / 5 - 1.39, 0.17, 1.29)
                g.box('marble', u, -0.88, 23.51, w / 5 - 1.85, 0.1, 0.92)
        # WI-317 and RM-N129 show pale crossed webs immediately under the
        # balcony over the longitudinal aisles, distinct from the roof trusses.
        g.box('shadowstone', x + w / 2, 0, 16.73, w, 0.67, 0.46)
        for j in range(5):
            left = x + j * w / 5
            right = left + w / 5
            g.rod('sash', (left, -0.12, 17), (right, -0.12, 22.5), 0.17, 5)
            g.rod('sash', (left, 0.12, 22.5), (right, 0.12, 17), 0.17, 5)
        if not g.fast:
            g.box('marble', x + w / 2, -0.36, 16.82, w, 0.12, 0.22)
            for j in (1, 3):
                site = x + j * w / 4
                g.rod('bronze', (site, -0.21, 16.93), (site, -1.47, 16.93), 0.115)
                g.rod('bronze', (site, -1.35, 16.93), (site, -1.35, 15.82), 0.096)
                g.lathe('brass', site, -1.35, [(0.56, 15.59), (0.66, 15.82), (0.16, 16.04)], 9)
                g.oval('opal', site, -1.35, 15.19, 0.53, 0.53, 0.72, 8)
        # The end wall replaces the final free-standing roof post.
        for s in SIDES:
            u = x if s == 1 else x + w
            if s == -1 and i == 8:
                continue
            g.rod('steel', (u, 0, 15.42), (u + s * 6.69, 0, 22.52), 0.39, 6)
            if not g.fast:
                g.rod('brass', (u, -0.24, 17.81), (u + s * 4.2, -0.24, 22.48), 0.16, 6)
                g.box('bronze', u + s * 2.93, 0, 21.79, 3.2, 1.3, 0.67)
                g.rod('brass', (u + s * 2.02, -0.82, 22.73), (u + s * 2.02, -0.34, 22.73), 0.48, 9)


def _transept(g):
    """Molded arcade and raised central crest after the far gallery in P2-030."""
    span = 113.5
    for z, d, h, m in [
        (22.6, 2.74, 2.92, 'staff'),
        (25.4, 3.34, 0.57, 'marble'),
        (25.92, 3.7, 0.22, 'gilding'),
    ]:
        g.box(m, span / 2, -0.83, z, span, d, h)
    for j in range(4):
        x = j * 28.75
        w = min(28.75, span - x)
        g.box('shadowstone', x + w / 2, -2.21, 23.04, w - 3.12, 0.17, 1.87)
        g.box('marble', x + w / 2, -2.32, 23.29, w - 3.62, 0.22, 1.39)
        for s in SIDES:
            a = g.at(x if s == 1 else x + w, -1.16, mirror=s < 0)
            # Rounded upper corners in lieu of a rectangular lintel.
            edge = [(6 - 6 * cos(i * pi / 20), 16.72 + 6 * sin(i * pi / 20)) for i in range(11)]
            a.extrude('staff', edge + [(6, 23.37), (0, 23.37)], 0, 2.07)
            a.arc('limestone', 6, -1.03, 16.72, 5.62, 0.42, 0.49, pi / 2, pi, 20)
    for u in (0, 28.75, 57.5, 86.25, 112):
        a = g.at(u, -1.31)
        a.box('staff', 0, 0, 0, 3.11, 3.65, 22.85)
        a.box('limestone', 0, 0, 0, 3.66, 3.9, 2.48)
        a.box('marble', 0, 0, 2.36, 3.78, 4.13, 0.4)
        a.box('marble', 0, 0, 20.92, 3.78, 4.13, 0.61)
        if not g.fast:
            a.box('shadowstone', 0, -1.86, 3.39, 2.46, 0.18, 16.9)
            a.box('marble', 0, -1.99, 3.67, 2.06, 0.15, 16.34)
            a.rod('gilding', (0, -2.19, 19.12), (0, -2, 19.12), 0.57, 16)
    # Freestanding scroll crest above the rail, with an unlettered roundel.
    a = g.at(57.5, -1.8, 26.08)
    profile = [(-16, 0), (16, 0)]
    profile += [(x, 0.9 + 8.23 * cos(pi * x / 32) ** 3) for x in range(16, -17, -1)]
    a.extrude('staff', profile, 0, 1.18)
    a.chain('limestone', [(x, -0.56, z) for x, z in profile[2:]], 0.31, 5)
    a.arc('gilding', 0, -0.77, 4.71, 2.42, 0.39, 0.61, 0, tau, 32)
    a.rod('rose', (0, -0.94, 4.71), (0, -0.38, 4.71), 2.45, 24)
    if not g.fast:
        for side in SIDES:
            a.chain(
                'brass',
                [(side * (3.55 + 7.19 * i / 14), -0.78, 1.17 + 3.92 * (1 - i / 14) ** 2) for i in range(15)],
                0.14,
                6,
            )
            a.arc('brass', side * 6.61, -0.74, 1.24, 0.76, 0.23, 0.4, 0, tau, 16)


def _lightwell(g):
    """Interpret the blank oblong on D1-650 as a light well.

    The framed glass cover keeps the Study 16 walking surface continuous.
    The plan does not establish the cover, subdivisions or precise dimensions.
    """
    cx, cy = 117.5, 211.5
    g.box('clear', cx, cy, 25.76, 24.48, 130.46, 0.237)
    # Wide side girders set into the edge of the gallery.
    for s in SIDES:
        g.box('steel', cx + s * 12.35, cy, 23.31, 0.48, 131.17, 2.45)
        g.box('steel', cx, cy + s * 65.36, 23.31, 25.4, 0.52, 2.45)
        g.box('brass', cx + s * 12.34, cy, 25.75, 0.37, 131, 0.251)
        g.box('brass', cx, cy + s * 65.32, 25.75, 25.03, 0.38, 0.251)
    for i in range(1, 5):
        g.box('bronze', 105 + 5 * i, cy, 25.22, 0.2, 131, 0.53)
    for i in range(1, 26):
        y = 146 + 131 * i / 26
        g.box('steel', cx, y, 24.78 if i % 2 else 24.13, 25, 0.21, 0.95 if i % 2 else 1.58)
        if i % 2 == 0 and not g.fast:
            g.box('brass', cx, y, 24.02, 25, 0.54, 0.17)


def quarter(g):
    """One north-east gallery quadrant. Mirror independently in X and Y."""
    for l, r, f, t in [
        (EDGE, 99, EDGE, END),
        (117, 171, EDGE, 146),
        (99, 117, EDGE, 78),
        (99, 117, 120, 146),
        (99, 105, 146, 277),
        (130, 171, 146, 277),
        (99, 171, 277, END),
    ]:
        g.box('parquet', (l + r) / 2, (f + t) / 2, 24, r - l, t - f, 2)
    _lightwell(g)
    _stairs(g)
    _supports(g)
    _nave(g.at(EDGE, EDGE, angle=-pi / 2, mirror=True))
    _transept(g.at(EDGE, EDGE))
    for lo, hi in [(58, 295), (311, END)]:
        _rail(g.at(58, lo, LEVEL, pi / 2), hi - lo)
    _rail(g.at(58, 58, LEVEL), 113)


def bridge(g):
    """One north gallery crossing between the open landings. Rotate for south."""
    g.box('parquet', 0, 303, 24, 115, 16, 2)
    for s in SIDES:
        a = g.at(-EDGE, 303 + s * 8)
        _rail(a.at(z=LEVEL), 115)
        for z, d, h, m in [
            (20, 1.05, 0.46, 'brass'),
            (23.61, 1.27, 0.55, 'steel'),
            (25.51, 1.47, 0.48, 'gilding'),
        ]:
            a.box(m, EDGE, 0, z, 115, d, h)
        # The far bridge in plate 30 carries a row of cross-braces.
        for i in range(19):
            l, r = 115 * i / 19, 115 * (i + 1) / 19
            a.rod('marble', (l, 0, 20.33), (r, 0, 23.87), 0.21, 5)
            a.rod('marble', (l, 0, 23.87), (r, 0, 20.33), 0.21, 5)
        if not g.fast:
            for x in range(5, 115, 10):
                a.cyl('bronze', x, 0, 19.17, 0.139, 1.35, 8)
                a.oval('opal', x, 0, 18.86, 0.55, 0.55, 0.71, 8)
