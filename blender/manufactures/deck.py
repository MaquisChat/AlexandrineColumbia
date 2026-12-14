"""Grand View Tower, roof walk, searchlights and five suspended coronas.

Local feet. Keep the routes in roofWalk.js clear and the lamp centres in
avenue.js reproducible. RA-TOWER sets the 220 ft landing. Widths, ironwork,
signs, fixture details and colours are scenic readings of the cited plates.
"""

from math import atan2, cos, hypot, pi, sin, sqrt, tau

WALK = '07 • Promenade'
TOWER = '07 • Grand View Tower'
ARCS = '07 • Arc lighting'
LIGHTS = '07 • Searchlights'
ROOF = 'BF-140 BC-001 RA-TOWER'
OTIS = 'BF-143 ML-GROUND RA-TOWER SH-044 D1-238'
PROJECTOR = 'SH-057 WI-309 SH-056'
CORONA = 'WI-304 WI-305 BF-143 RA-TOWER'
SIDES = (-1, 1)
LEVEL = 220


def boards(g):
    """Sixteen feet across, eight along. Top of flooring at local zero."""
    # Dark, shallow reveals keep navigation rays on the load-bearing surface.
    g.box('steel', 0, 0, -0.48, 16.002, 8.002, 0.45)
    if g.fast:
        g.box('plank', 0, 0, -0.03, 16, 8, 0.03)
    else:
        for i in range(12):
            y = (i - 5.5) * 2 / 3
            g.box('plank2' if i in (3, 8) else 'plank', 0, y, -0.03, 16, 0.648, 0.03)
        for x in [-7.8, -4, 0, 4, 7.8]:
            g.box('iron', x, 0, -1.1, 0.21, 8, 0.62)
            g.box('steel', x, 0, -1.15, 0.4, 8, 0.1)
        g.box('iron', 0, 0, -1.05, 15.6, 0.16, 0.58)


def guard(g):
    # BF-140. Individual wires can be silhouetted against the ground below.
    g.box('oak', 0, 0, 0, 8, 0.24, 0.34)
    g.rod('bronze', (-4, 0, 3.49), (4, 0, 3.49), 0.103, 12)
    g.cyl('iron', -4, 0, 0, 0.092, 3.5, 8)
    if not g.fast:
        g.cyl('bronze', -4, 0, 3.33, 0.14, 0.29, 12)
        g.box('steel', -4, 0, 0.32, 0.32, 0.32, 0.11)
    nx, nz = (8, 4) if g.fast else (36, 14)
    r = 0.022 if g.fast else 0.011
    for j in range(1, nx):
        x = -4 + 8 * j / nx
        g.rod('iron', (x, 0, 0.31), (x, 0, 3.47), r, 4)
    for j in range(1, nz):
        z = 0.34 + j * 3.1 / nz
        g.rod('iron', (-4, r, z), (4, r, z), r, 4)


def seat(g):
    for j in range(-2, 3):
        g.box('oak', 0.36 * j, 0, 1.28, 0.338, 18, 0.16)
    for y in (-8.5, -3, 3, 8.5):
        g.box('steel', 0, y, 1.09, 1.86, 0.28, 0.2)
        if not g.fast:
            g.arc('steel', 0, y, 0.55, 0.53, 0.08, 0.14, 0, pi, 16)
        for sign in SIDES:
            g.box('bronze', 0.65 * sign, y, 0, 0.38, 0.46, 0.11)
            g.box('iron', 0.65 * sign, y, 0.11, 0.16, 0.23, 1.01)
            if not g.fast:
                for x in (0.36, 0.72):
                    g.cyl('bronze', x * sign, y, 1.44, 0.027, 0.006, 6)


def long_rail(g):
    for x in range(-28, 29, 8):
        guard(g.at(x=x))


def long_boards(g):
    for y in range(-20, 21, 8):
        boards(g.at(y=y))


def promenade(s):
    def run(x0, y0, x1, y1):
        # Turn the last post onto the next run at each outside corner.
        dx, dy = x1 - x0, y1 - y0
        length = hypot(dx, dy)
        n = round(length / 8)
        # Eight adjoining panels per linked mesh keep the export compact.
        j = 0
        while j < n:
            span = 8 if n - j >= 8 else 1
            f = (j + span / 2) / n
            j += span
            s.part(
                WALK,
                'Woven guard · eight panels' if span == 8 else 'Woven guard',
                long_rail if span == 8 else guard,
                'BF-140 SH-057',
                x0 + f * dx,
                y0 + f * dy,
                LEVEL,
                tilt=atan2(dy, dx),
                scale=(length / (8 * n), 1, 1),
                note='Inferred 3½ ft rail. Wire spacing approximate.',
            )

    for sign in SIDES:
        for y in range(-504, 528, 48):
            s.part(WALK, 'Transverse planking · 48 ft', long_boards, ROOF, sign * 61, y, LEVEL)
        for j in range(-8, 9):
            s.part(
                WALK,
                'Transverse planking',
                boards,
                ROOF,
                j * 138 / 17,
                sign * 536,
                LEVEL,
                tilt=pi / 2,
                scale=(1, 138 / 136, 1),
            )
        run(68.8 * sign, -543.8 * sign, 68.8 * sign, 543.8 * sign)
        run(68.8 * sign, 543.8 * sign, -68.8 * sign, 543.8 * sign)
        for low, high in [(-528.2, 376.2), (423.8, 528.2)]:
            a, b = (low, high) if sign == 1 else (high, low)
            run(53.2 * sign, a, 53.2 * sign, b)
        run(53.2 * sign, sign * 528.2, -53.2 * sign, sign * 528.2)
        run(-53.2 * sign, 400 + 23.8 * sign, 53.2 * sign, 400 + 23.8 * sign)
        for y in (-491, -397, -302, -206, -110, -14, 82, 178, 274, 344, 461, 505):
            s.part(WALK, 'Slatted seat', seat, ROOF, sign * 54.55, y, LEVEL)
        for end in SIDES:
            nw = sign == -1 and end == 1
            s.part(
                LIGHTS,
                'Schuckert · six feet' if nw else 'Electric projector',
                lambda g, nw=nw: projector(g, nw),
                PROJECTOR,
                sign * 64,
                end * 539,
                LEVEL,
                tilt=atan2(0.62 * end, sign),
                note=('Northwest location in WI-309.' if nw else 'Conjectural repeat of northwest instrument.')
                + ' Stationary aim. Housing estimated from attendant in SH-057.',
            )


def bridge(g):
    """Clear paths on four sides of the shaft. Floor carried by two edge trusses."""
    for sign in SIDES:
        y = 24 * sign
        g.box('steel', 0, y, -2, 106, 0.62, 1.2)
        g.box('bronze', 0, y, -2.08, 106, 0.86, 0.14)
        g.box('iron', 0, y, 11.7, 106, 0.89, 1.1)
        for x in range(-40, 41, 10):
            g.box('iron', x, y, -1.85, 0.37, 0.51, 13.6)
            g.box('steel', x, y, -0.04, 0.72, 0.96, 0.37)
            g.rod('iron', (x, y, 9), (x - 3, y, 11.8), 0.14)
            g.rod('iron', (x, y, 9), (x + 3, y, 11.8), 0.14)
        for hand in SIDES:
            g.box('iron', hand * 53, y, -13, 0.84, 0.87, 25)
            g.rod('steel', (hand * 53, y, 4), (hand * 43, y, 12), 0.21)
        g.box('iron', 5.25 * sign, 0, -2, 0.5, 47.8, 1.23)
        for x in (15, 30, 46):
            g.box('iron', sign * x, 0, -1.87, 0.35, 47.6, 0.73)
        # An inferred cable tray supplies the row of six pendant arcs.
        g.box('iron', sign * 38, 0, 12.1, 0.27, 48, 0.32)
        for v in (-19, 0, 19):
            g.cyl('bronze', sign * 38, v, 10.7, 0.073, 1.5, 8)
            g.lathe('bronze', sign * 38, v, [(1.08, 10.42), (1.08, 10.49), (0.4, 10.83)], 16)
            g.oval('lamp', sign * 38, v, 10, 0.62, 0.62, 0.62, 14)


def landing(g, roof):
    """Four side-by-side iron gates. No gate through the central lift wells."""
    header = 8.8 if roof else 10
    height = 10.9 if roof else 13.3
    for sign in SIDES:
        a = g.at(angle=sign * pi / 2)
        d = -5.52 if roof else -4.81
        a.box('walnut', 0, d, header, 33, 0.66, height - header)
        for z in (header, height - 0.22):
            a.box('brass', 0, d, z, 33.2, 0.81, 0.21)
        for k in range(-16, 17, 8):
            a.box('bronze', k, d, 0, 0.51, 0.49, header)
            for z in (0.32, 2.45, header - 0.5):
                a.box('warmgold', k, d, z, 0.73, 0.72, 0.21)
        for k in (-12, -4, 4, 12):
            a.box('bronze', k, d, 0.05, 7.45, 0.24, 2.45)
            for j in (-2.4, 0, 2.4):
                a.box('oak', k + j, d - 0.13, 0.51, 2.11, 0.12, 1.64)
                a.box('walnut', k + j, d - 0.19, 0.64, 1.85, 0.05, 1.38)
            for z in (2.42, header - 0.52):
                a.box('brass', k, d, z, 7.52, 0.4, 0.16)
            for j in range(-3, 4):
                a.box('iron', k + j, d, 2.45, 0.105, 0.1, header - 2.45)
                for t in SIDES:
                    a.rod(
                        'warmgold',
                        (k + j - t * 0.48, d - 0.09, 2.49),
                        (k + j + t * 0.48, d - 0.09, header - 0.46),
                        0.034,
                        6,
                    )
        b = g.at(angle=0 if sign < 0 else pi)
        e = -16.5 if roof else -16
        b.box('bronze', 0, e, 0, 10.4, 0.36, 2.55)
        for j in range(-8, 9):
            b.box('iron', j * 0.56, e, 2.55, 0.13, 0.15, header - 2.55)
        for z in (2.55, header - 0.5):
            b.box('brass', 0, e, z, 10.3, 0.44, 0.18)
        b.box('oak', 0, e, header, 10.55, 0.88, height - header)
    if roof:
        g.box('bronze', 0, 0, height, 12.6, 34.3, 0.59)
    else:
        g.box('limestone', 0, 0, -0.45, 10.6, 33, 0.45)


def tower(g):
    for sign in SIDES:
        a = sign * 4.7
        for y in range(-16, 17, 8):
            g.box('iron', a, y, 0, 0.53, 0.49, LEVEL)
            g.box('steel', a + sign * 0.23, y, 0, 0.16, 0.81, LEVEL)
            g.box('bronze', a, y, 0, 0.94, 0.95, 2.1)
        for y in (-12, -4, 4, 12):
            g.box('bronze', 4.05 * sign, y, 0, 0.13, 0.15, LEVEL + 10)
        # Open braced shaft like BF-143. A shorter top panel carries the bridge.
        for z in range(16, 220, 16):
            g.box('steel', a, 0, z, 0.62, 32.57, 0.65)
            g.box('steel', 0, 16 * sign, z, 9.51, 0.56, 0.66)
            top = min(z + 16, 219)
            for t in SIDES:
                g.rod('iron', (-4.65 * t, 16 * sign, z), (4.65 * t, 16 * sign, top), 0.14, 6)
                for y in (-8, 8):
                    g.rod('iron', (a, y - 8 * t, z), (a, y + 8 * t, top), 0.15, 6)
            if not g.fast:
                for y in range(-16, 17, 8):
                    g.box('iron', a, y, z - 0.4, 0.74, 1.32, 1.45)
                    for v in (-0.46, 0.46):
                        g.rod('bronze', (a, y + v, z + 0.32), (a + sign * 0.45, y + v, z + 0.32), 0.092, 6)


def car(g):
    for z in (0, 2.28, 8.93, 9.6):
        g.box('brass' if z == 2.28 else 'oak', 0, 0, z, 7.61, 7.33, 0.3)
    for sign in SIDES:
        g.box('velvet', sign * 3.67, 0, 0.24, 0.23, 7.3, 2.05)
        g.box('velvet', 0, sign * 3.53, 0.24, 7.3, 0.21, 2.05)
        for x in (-3.52, 0, 3.52):
            g.cyl('warmgold', x, sign * 3.51, 2.53, 0.14, 6.5, 10)
        g.box('brass', 0, sign * 3.51, 9, 7.41, 0.21, 0.88)
        g.box('brass', sign * 3.65, 0, 9, 0.21, 7.2, 0.88)
        g.box('iron', sign * 3.69, 0, 2.52, 0.2, 0.2, 6.55)
    g.cyl('brass', 0, 0, 8.74, 0.86, 0.2)
    g.oval('lamp', 0, 0, 8.55, 0.61, 0.61, 0.35)


def lifts(s):
    s.part(
        TOWER,
        'Open elevator tower',
        tower,
        OTIS,
        0,
        400,
        note='Four inline lifts. Bracing, casing and signage illustrative.',
    )
    for y, z in zip((388, 396, 404, 412), (0.45, 78, 145, 220)):
        s.part(
            TOWER,
            'Otis car',
            car,
            OTIS,
            0,
            y,
            z,
            note='Static car pose. SH-044 reports a minute for the ascent.',
        )
        s.part(TOWER, 'Hoisting cables', hoists, OTIS, 0, y, z + 9.9, scale=(1, 1, 231 - z - 9.9))
    for z, label in [(0.45, 'OTIS  ·  ELECTRIC ELEVATORS'), (LEVEL, 'OTIS  ·  COLUMBIA AVENUE')]:
        upper = z == LEVEL
        s.part(
            TOWER,
            'Bridge gates' if upper else 'Avenue gates',
            lambda g, upper=upper: landing(g, upper),
            OTIS,
            0,
            400,
            z,
            note='Scenic gate pattern, lettering and colours.',
        )
        for sign in SIDES:
            h = z + (9.85 if upper else 11.65)
            s.sign(
                TOWER,
                label,
                (5.87 if upper else 5.16) * sign,
                400,
                h,
                1.78 if upper else 2.04,
                sign * pi / 2,
                'gilding',
                OTIS,
            )
            s.sign(
                TOWER,
                'TO AVENUE' if upper else 'TO ROOF',
                0,
                400 + (16.96 if upper else 16.46) * sign,
                h,
                1.48 if upper else 1.96,
                pi if sign > 0 else 0,
                'gilding',
                OTIS,
            )
    s.part(
        WALK,
        'Bridge framing',
        bridge,
        OTIS,
        0,
        400,
        LEVEL,
        note='Internal bridge reported. One-bay footprint and additional six pendants estimated.',
    )
    for sign in SIDES:
        # Match the transverse orientation on the walks. Cut out the wells.
        for y in (384, 400, 416):
            s.part(WALK, 'Transverse planking · 48 ft', long_boards, ROOF, sign * 29, y, LEVEL, tilt=pi / 2)
        s.part(
            WALK,
            'Transverse planking',
            boards,
            ROOF,
            0,
            400 + sign * 20.25,
            LEVEL,
            tilt=pi / 2,
            scale=(7.5 / 16, 10 / 8, 1),
        )


def hoists(g):
    for x in (-0.36, 0.36):
        g.cyl('steel', x, 0, 0, 0.074, 1, 8)


def projector(g, schuckert=False):
    """SH-057, from the sleepers to the tie rods and front divisions.

    WI-309 states a six-foot diameter at the northwest corner. Adapt the
    smaller album silhouette here with a taller, wider fork at that corner.
    """
    k = 3 / 2.14 if schuckert else 1
    axis = 5.9 if schuckert else 4.97
    for y in (-1.68, -0.56, 0.56, 1.68):
        g.box('oak', 0, y, 0, 4.56, 1.108, 0.47)
    g.lathe('bronze', 0, 0, [(2.13, 0.47), (2.13, 0.6), (1.92, 0.64)], 36)
    g.lathe('steel', 0, 0, [(1.97, 0.6), (1.82, 1.15), (1.91, 1.15), (1.91, 1.29), (2, 1.3), (2, 1.63)], 36)
    g.cyl('bronze', 0, 0, 1.13, 1.94, 0.13, 36)
    for j in range(12):
        a = g.at(angle=tau * j / 12)
        a.cyl('steel', 2.026, 0, 0.6, 0.088, 0.11, 6)
        if not g.fast and j % 3 == 1:
            a.box('bronze', 1.895, 0, 0.63, 0.26, 0.36, 0.58)
    for sign in SIDES:
        a = g.at(angle=sign * pi / 2)
        a.extrude(
            'steel',
            [
                (1.14, 1.39),
                (1.94, 1.35),
                (2.22 * k, 1.61),
                (2.59 * k, 2.94),
                (2.7 * k, 4.08),
                (2.67 * k, axis),
                (2.35 * k, axis),
                (2.34 * k, 4.22),
                (2.22 * k, 3.14),
                (1.8 * k, 1.96),
                (1.14, 1.69),
            ],
            0,
            0.44,
        )
        for r, start, end, mat in [
            (0.335, 2.15, 2.69, 'steel'),
            (0.233, 2.69, 2.77, 'bronze'),
            (0.119, 2.77, 2.84, 'iron'),
        ]:
            a.rod(mat, (start * k, 0, axis), (end * k, 0, axis), r * k, 16)
        if not g.fast:
            y = 1.16 * sign
            g.box('bronze', 0.53, y, 1.63, 0.73, 0.4, 0.23)
            g.rod('steel', (0.6, y, 1.86), (0.98, y, 2.12), 0.055)
            g.arc('bronze', 0.98, y, 2.12, 0.21, 0.05, 0.05, 0, tau, 16)
            g.box('brass', 0.98, y, 2.1, 0.46, 0.04, 0.04)
            g.box('brass', 0.98, y, 1.89, 0.04, 0.04, 0.46)

    # Revolve about local Z, then turn the entire head around its trunnions.
    pts = g.data[0]
    base = len(pts)
    g.lathe(
        'steel',
        0,
        0,
        [
            (0.08, -1.89),
            (1.69, -1.85),
            (2.1, -1.63),
            (2.21, -1.49),
            (2.25, 1.78),
            (2.15, 1.78),
            (2.11, -1.35),
            (1.98, -1.44),
            (1.55, -1.74),
            (0.08, -1.85),
        ],
        48,
    )
    g.lathe('silver', 0, 0, [(2.02, -1.41), (1.44, -1.6), (0.81, -1.72), (0.035, -1.78)], 48, cap=False)
    g.lathe('bronze', 0, 0, [(2.18, -1.54), (2.27, -1.49), (2.27, -1.34), (2.195, -1.32)], 48, cap=False)
    g.lathe(
        'bronze',
        0,
        0,
        [
            (2.24, 1.62),
            (2.31, 1.64),
            (2.31, 1.8),
            (2.28, 1.86),
            (2.14, 1.86),
            (2.14, 1.76),
        ],
        48,
        cap=False,
    )
    g.box('steel', -2.22, 0, -0.9, 0.26, 0.94, 1.06)
    g.box('bronze', -2.37, 0, -0.96, 0.08, 1.05, 1.18)
    g.box('steel', 2.28, 0, 0.125, 0.41, 0.89, 0.97)
    for sign in SIDES:
        g.rod('steel', (2.01, 0.77 * sign, -0.45), (0.06, 0, -0.14), 0.044)
        for x in (-0.32, 0.32):
            g.rod('bronze', (x, 2.28 * sign, 0.09), (x, 2.28 * sign, 1.72), 0.045)
            for z in (0.02, 1.58):
                g.box('steel', x, 2.24 * sign, z, 0.15, 0.22, 0.18)
    if not g.fast:
        for j in range(12):
            g.at(angle=tau * j / 12).cyl('iron', 2.21, 0, 1.86, 0.046, 0.059, 6)
    for i in range(-5, 6):
        v = i * 0.377
        g.box('iron', 0, v, 1.776, 2 * sqrt(2.17**2 - v * v), 0.014, 0.019)
    g.cyl('steel', 0, 0, -1.78, 0.045, 1.66, 8)
    g.cyl('bronze', 0, 0, -0.36, 0.125, 0.36, 12)
    g.oval('lamp', 0, 0, 0.022, 0.108, 0.108, 0.108, 10)
    c, t = cos(0.24), sin(0.24)
    for i in range(base, len(pts)):
        x, y, z = pts[i]
        pts[i] = (k * (z * c + x * t), k * y, axis + k * (z * t - x * c))


def corona(g, r):
    """Opal globes and service gallery, about the gallery centre at 140 ft."""
    g.band('iron', r - 4.16, 1.3, 4.32, 0.35, 96)
    for radius, count, phase in ((r, 54 if r > 30 else 42, 0), (r - 4, 48 if r > 30 else 36, 0.5)):
        g.band('brass', radius - 0.09, 4.56, 0.18, 0.18, 96)
        g.band('steel', radius - 0.1, 1.26, 0.2, 0.7, 96)
        if not g.fast:
            g.band('bronze', radius - 0.05, 3.15, 0.1, 0.1, 96)
        for j in range(16):
            g.at(angle=tau * j / 16).box('iron', radius, 0, 1.65, 0.15, 0.15, 3)
        for j in range(count):
            a = g.at(angle=tau * (j + phase) / count)
            a.lathe('bronze', radius, 0, [(0.42, 0.47), (0.46, 0.62), (0.16, 1.34)], 12)
            a.oval('lamp', radius, 0, 0, 0.67, 0.67, 0.67, 14)
            if not g.fast:
                a.cyl('brass', radius, 0, 0.53, 0.5, 0.08, 12)
    if not g.fast:
        for j in range(32):
            g.at(angle=tau * j / 32).box('steel', r - 2, 0, 1.08, 4.35, 0.19, 0.26)


def suspension(g, r, y):
    # Transfer to neighbouring 48 ft arch bays, clearing all four cars.
    u = r / sqrt(2)
    for i in SIDES:
        for j in SIDES:
            top = (i * u, 48 * round((y + j * u) / 48) - y, 203.3)
            g.rod('iron', (i * u, j * u, 141.31), top, 0.11)
            g.box('bronze', top[0], top[1], 202.72, 0.72, 0.81, 0.62)
    v = 48 * round(y / 48) - y
    x = sqrt((r - 3) ** 2 - v * v)
    for i in SIDES:
        g.box('iron', x + i * 0.83, v, 141.65, 0.15, 0.15, 61.65)
    for j in range(50):
        g.box('iron', x, v, 142.65 + 1.24 * j, 1.65, 0.12, 0.12)


def build(s):
    promenade(s)
    lifts(s)
    for y in (-400, -200, 0, 200, 400):
        r = 30 if y else 37.5
        s.part(
            ARCS,
            'Corona · 78 lamps' if y else 'Corona · 102 lamps',
            lambda g, r=r: corona(g, r),
            CORONA,
            0,
            y,
            140,
            note='Recorded diameter, height and total lamps. Spacing and division between circuits inferred.',
        )
        s.part(
            ARCS,
            f'Suspension · {y:+d}',
            lambda g, r=r, y=y: suspension(g, r, y),
            CORONA,
            0,
            y,
            note='Ladder, bridle and truss attachment estimated from structure.',
        )
    s.view('Northwest lamp', (-69.5, 556.5, 227), (-63.7, 538.45, 224.9), 31, PROJECTOR)
    s.view('Ridge walk', (-60, 353, 224.8), (-61, 321, 219.4), 25, ROOF)
    s.view('Otis tower', (26, 281, 54), (0, 400, 90), 17, OTIS)
