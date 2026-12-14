"""Rustic order of the Forestry Building, local feet. X east and Y north."""

from math import cos, pi, sin, tau
from random import Random

PORTICO = '02 • Veranda'
WALL = '03 • Hall envelope'
FRAME = '04 • Structure'
ROOF = '05 • Roof'
SIDES = (-1, 1)
POST_REFS = 'PI-240 D1-1107 D1-1108 RM-N45'
BAY_REFS = 'RM-N45 D1-1108 PW-N98'
TRUSS_REFS = 'W-184 SH-315 SH-317 D1-1108'


def trunk(g, seed):
    r = Random(seed)
    # Two smaller specimens set beside a single 16–20 inch stem.
    for j in (-1, 0, 1):
        x, y = j * 1.38, 0.22 * abs(j)
        radius = r.uniform(0.68, 0.81) if not j else r.uniform(0.375, 0.5)
        wood = r.choice(('bark', 'cedar', 'birch', 'ash', 'umber'))
        n = 8 if g.fast else 30
        levels = (0, 25) if g.fast else (0, 0.68, 3, 8, 13, 19, 24, 25)
        vs, faces = [], []
        ribs = [r.uniform(0.92, 1.06) for _ in range(n)]
        for k, z in enumerate(levels):
            u, v = r.uniform(-0.072, 0.072), r.uniform(-0.076, 0.076)
            for i in range(n):
                a = tau * i / n + 0.026 * sin(z)
                d = radius * ribs[i] * (1 - 0.009 * z + 0.18 * max(0, 1 - z / 1.6))
                vs.append((x + u + d * cos(a), y + v + d * sin(a), z))
                if k:
                    l, m = (k - 1) * n + i, (k - 1) * n + (i + 1) % n
                    faces.append((l, m, m + n, l + n))
        faces.extend([tuple(reversed(range(n))), tuple(range(len(vs) - n, len(vs)))])
        g.mesh(wood, vs, faces)
        if not g.fast:
            for _ in range(6):
                a, h = r.uniform(0, tau), r.uniform(7, 21)
                p = (x + 0.75 * radius * cos(a), y + 0.75 * radius * sin(a), h)
                q = (x + (radius + 0.08) * cos(a), y + (radius + 0.08) * sin(a), h + 0.12)
                g.rod(wood, p, q, 0.142, 7)
            # A tablet for each stem. No conjectural legible inscriptions.
            g.box('brass', x, y - radius, 4.63, 0.78, 0.074, 0.58)
            g.box('ivory', x, y - radius - 0.04, 4.68, 0.68, 0.018, 0.48)
            for k in range(3):
                g.box('oak', x, y - radius - 0.05, 4.8 + 0.099 * k, 0.48 - 0.08 * k, 0.012, 0.022)
        else:
            g.box('ivory', x, y - radius, 4.63, 0.78, 0.08, 0.58)
    for z in (15.35, 22.6, 24.2):
        g.box('oak', 0, 0.03, z, 3.98, 1.44, 0.24)
        if not g.fast:
            for i in (-1, 0, 1):
                g.rod('birch', (1.37 * i, -0.64, z + 0.12), (1.37 * i, -0.79, z + 0.12), 0.088)
    g.box('cedar', 0, 0.03, 24.96, 4.65, 1.82, 0.51)


def fret(g):
    # Two crossed diamonds per span, tied to the posts by three rails.
    def bar(x, z, u, w, r=0.131, mat='sapwood', v=-0.34):
        g.rod(mat, (x, v, z), (u, v, w), r, 8)

    for z in (15.48, 17.18, 22.78, 24.75):
        bar(-8, z, 8, z, 0.184, 'birch')
    for j in (-1, 1):
        bar(0, 13.71, j * 1.86, 15.45)
        for x in (1.14, 5.73):
            bar(j * x, 15.48, j * x, 24.8)
        x = 3.435 * j
        bar(x, 17.15, x, 22.8)
        bar(x - 2.38, 19.97, x + 2.38, 19.97)
        for s in SIDES:
            for t in SIDES:
                bar(x, 19.97 + t * 2.29, x + s * 2.29, 19.97, 0.139, 'birch', -0.53)
                if not g.fast:
                    bar(x, 22.82, x + s * 1.68, 24.7, 0.082, 'cedar')
            if not g.fast:
                bar(x + s * 1.53, 15.38, x + s * 1.53, 17.15, 0.095, 'ash')
        if not g.fast:
            for z in (17.17, 19.97, 22.78):
                g.rod('oak', (x, -0.42, z), (x, -0.68, z), 0.12)
    bar(0, 13.72, 0, 24.74, 0.18, 'birch')
    g.box('cedar', 0, 0, 25.16, 16, 1.2, 0.79)


def flag(g, scheme):
    """Simple wind deformation shared across differently colored flags."""
    us = scheme == 3
    styles = [('red', 'ivory', 'red'), ('ink', 'ivory', 'red'), ('blue', 'ivory', 'red')]
    h, w, pole = (10.8, 17.1, 26) if us else (4.43, 7.1, 15.7)
    g.lathe('birch', 0, 0, [(0.15, -1.1), (0.083, pole)], 10)
    g.oval('warmgold', 0, 0, pole + 0.14, 0.211, 0.211, 0.275, 8)
    n = 13 if us else 3

    def pt(f, t):
        return (
            w * f + 0.09,
            f * (1.22 * sin(7 * f + 1.5 * t) + 0.35 * cos(15 * f - 1.1 * t)),
            pole - 0.86 - h * t - 2 * f + 0.43 * f * sin(f * 8),
        )

    for j in range(n):
        for i in range(16):
            x, y, a, b = i / 16, (i + 1) / 16, j / n, (j + 1) / n
            mat = ('red', 'ivory')[j % 2] if us else styles[scheme][j]
            if us and j < 7 and i < 7:
                mat = 'blue'
            g.mesh(mat, [pt(x, a), pt(x, b), pt(y, b), pt(y, a)], [(0, 1, 2, 3)])
    if us and not g.fast:
        for j in range(5):
            for i in range((9, 9, 8, 9, 9)[j]):
                u, v, z = pt(0.026 + 0.048 * i + 0.024 * (j == 2), 0.063 + j * 0.1)
                g.oval('ivory', u, v, z, 0.133, 0.118, 0.122, 6)


def window(g, door):
    """Typical infill, viewed from veranda toward +Y."""
    for x in (-7.82, 7.82):
        g.box('oak', x, 0, 0, 0.38, 0.98, 29.4)
    for x in (-6.53, 6.53):
        g.box('pine', x, 0, 0, 2.26, 0.48, 23)
    if not door:
        g.box('cedar', 0, 0, 0, 10.8, 0.44, 2.94)
    for x in (-5.41, 5.41):
        g.box('ash', x, 0, 0, 0.41, 0.88, 22.81)
    if door:
        # Swing leaves folded into the room, leaving the passage free.
        for t in SIDES:
            a = g.at(x=5.13 * t, angle=t * pi / 2)
            a.box('pine', 2.48 * t, 0, 0, 4.96, 0.31, 3.72)
            for k in (0, 1):
                a.box('oak', t * (0.11 + 4.73 * k), 0, 3.72, 0.22, 0.36, 10.12)
            a.box('window', 2.48 * t, 0, 3.72, 4.66, 0.09, 9.95)
            for z in (8, 13.72):
                a.box('ash', 2.48 * t, 0, z, 4.98, 0.33, 0.25)
    for a, b in (
        ((14, 17.73), (17.73, 22.64)) if door else ((2.94, 8.96), (8.96, 14), (14, 17.73), (17.73, 22.64))
    ):
        g.box('window', 0, 0, a, 10.54, 0.06, b - a)
        g.box('ash', 0, 0, a, 10.76, 0.63, 0.22)
        for x in [-2.67, 0, 2.67] if not g.fast else [0]:
            g.box('pine', x, 0, a, 0.134, 0.28, b - a)
        if not g.fast and a > 17:
            for x in (-2.66, 2.66):
                pane = g.at(x, -0.24, a)
                for u in (-2.57, 2.57):
                    pane.rod('ash', (u, 0, 0), (u, -1, 4.35), 0.078)
                pane.rod('ash', (-2.57, -1, 4.35), (2.57, -1, 4.35), 0.078)
    g.box('pine', 0, 0, 22.64, 15.33, 0.46, 6.93)
    g.box('cedar', 0, 0, 22.64, 15.43, 0.68, 0.29)
    if not g.fast:
        for i in range(-7, 8):
            g.box('ash', i, -0.27, 22.97, 0.093, 0.11, 6.52)
            g.box('ash', i, 0.27, 22.97, 0.093, 0.11, 6.52)


def attic(g):
    g.box('cedar', 0, 0, 39.7, 16, 0.36, 1.22)
    g.box('cedar', 0, 0, 45.68, 16, 0.36, 0.72)
    for x in (-6.67, 6.67):
        g.box('ash', x, 0, 40.92, 2.67, 0.38, 4.76)
    g.box('clerestory', 0, 0, 40.92, 10.7, 0.065, 4.76)
    for i in range(-2, 3):
        g.box('ash', i * 2.66, 0, 40.94, 0.138, 0.34, 4.74)
    for z in (40.89, 45.58):
        g.box('pine', 0, 0, z, 11.2, 0.74, 0.24)
    if not g.fast:
        for i in range(-2, 2):
            g.rod('ash', (2.66 * i, 0.16, 41), (2.66 * (i + 1), 0.16, 45.54), 0.064)


def vestibule(g):
    """Interpreted finish in yellow pine, on the D1 east entrance footprint."""
    for t in SIDES:
        # Lateral screens open onto north and south exhibit aisles.
        for j in range(4):
            y = t * (4.35 + 6.32 * j)
            x = 39.4
            g.box('pine', x, y, 0, 1.76, 1.76, 1.31)
            g.lathe(
                'sapwood',
                x,
                y,
                [
                    (0.82, 1.29),
                    (0.77, 1.48),
                    (0.83, 1.61),
                    (0.63, 1.84),
                    (0.49, 14.6),
                    (0.66, 14.8),
                    (0.65, 15.3),
                    (0.96, 15.96),
                ],
                16,
            )
            for z in (1.62, 14.8):
                g.cyl('cedar', x, y, z, 0.71, 0.13, 16)
            g.box('pine', x, y, 15.9, 2, 2, 0.54)
        g.box('pine', 39.4, t * 13.85, 16.44, 2, 21.1, 1.1)
        for i in range(3):
            g.at(39.4, t * (7.51 + 6.32 * i), 0, pi / 2).arc('sapwood', 0, 0, 12.72, 2.65, 0.51, 0.79, n=20)
        for x in (46, 56, 72, 82):
            g.box('cedar', x, t * 23.26, 0, 0.69, 0.69, 17.49)
            g.box('pine', x, t * 23.26, 17, 12, 0.61, 0.82)
        g.box('cypress', 64, t * 23.26, 16.51, 48, 0.67, 0.47)
        for a, b in ((40, 57), (71, 88)):
            g.box('pine', (a + b) / 2, t * 23.26, 0, b - a, 0.4, 3.42)
            for k in range(4):
                u = a + (k + 0.5) * (b - a) / 4
                g.box('cypress', u, t * 23.26, 0.35, 3.87, 0.49, 2.68)
                g.box('sapwood', u, t * 23.26, 0.46, 3.65, 0.54, 2.46)
                g.box('cypress', u, t * 23.26, 0.55, 3.47, 0.58, 2.28)
            g.box('sapwood', (a + b) / 2, t * 23.26, 3.4, b - a, 0.67, 0.21)
            for i in range(8):
                g.box('ash', a + i * 2.1 + 0.65, t * 23.26, 3.61, 0.124, 0.21, 13.5)
    arch = g.at(39.4, 0, 0, pi / 2)
    arch.arc('pine', 0, 0, 15.4, 3.8, 0.68, 1.01)
    arch.arc('sapwood', 0, 0, 15.4, 4.49, 0.24, 1.26)
    # East portal faces the lakeshore.
    portal = g.at(89, 0, 0, pi / 2)
    for t in SIDES:
        portal.box('pine', t * 5.42, 0, 0, 1.03, 1.97, 14)
        portal.box('cedar', t * 5.42, 0, 0, 1.57, 2.42, 1.21)
        portal.box('sapwood', t * 5.42, 0, 12.94, 1.72, 2.27, 0.82)
    portal.arc('pine', 0, 0, 13.7, 4.9, 1.13, 1.93)
    portal.arc('sapwood', 0, 0, 13.7, 6.06, 0.32, 1.71)
    for j in range(15):
        a = (j + 0.5) * pi / 15
        portal.rod(
            'cedar', (5 * cos(a), -0.99, 13.7 + 5 * sin(a)), (6 * cos(a), -0.99, 13.7 + 6 * sin(a)), 0.07
        )


def plank(g, mat, p, q, w=0.36, depth=0.36, y=0):
    # Sawn beam, precise width measured perpendicular to slope.
    x, z = p
    u, v = q
    k = 0.5 * w / ((x - u) ** 2 + (z - v) ** 2) ** 0.5
    a, b = (z - v) * k, (u - x) * k
    g.extrude(mat, [(x - a, z - b), (u - a, v - b), (u + a, v + b), (x + a, z + b)], y, depth)


def end_gable(g):
    g.extrude('pine', [(-40, 46), (40, 46), (0, 59.46)], 0, 0.47)
    g.box('birch', 0, -0.32, 46, 81, 0.32, 0.27)
    g.box('birch', 0, -0.32, 53.15, 38, 0.32, 0.31)
    g.box('cedar', 0, -0.52, 53.15, 32, 0.47, 0.45)
    for i in range(-39, 40):
        h = 12.94 - abs(i) * 0.33
        if h > 0 and not g.fast:
            g.box('ash', i, -0.28, 46.36, 0.109, 0.13, h)
    for j in range(-4, 5):
        length = 5.62 - abs(j) * 1.34
        g.box('sapwood', j * 4, -0.83, 53.56, 0.31, 0.31, length)
        if j != 4:
            z = 58.85 - abs(4 * j + 2) * 0.329
            for t in SIDES:
                plank(g, 'birch', (4 * j + 2 - 2 * t, 53.51), (4 * j + 2 + 2 * t, z), 0.186, 0.18, -0.86)


def hip(g):
    for j in range(4):
        m = g.at(angle=j * pi / 2)
        a, b = (200, 40) if j % 2 else (40, 200)
        corners = [(-a - 67, -b - 67, 25.87), (a + 67, -b - 67, 25.87), (a, -b, 41), (-a, -b, 41)]
        m.mesh(
            'thatch',
            corners + [(x, y, z - 0.48) for x, y, z in corners],
            [(0, 1, 2, 3), (7, 6, 5, 4), (4, 5, 1, 0), (5, 6, 2, 1), (6, 7, 3, 2), (7, 4, 0, 3)],
        )
        m.rod('cedar', corners[0], corners[3], 0.27)
        m.box('cedar', 0, -b - 67, 25, 2 * a + 134, 0.38, 0.94)
        m.box('birch', 0, -b - 67.11, 25.8, 2 * a + 134, 0.23, 0.18)
        if not g.fast:
            for i in range(1, 31):
                t = i / 31
                m.box('ash', 0, -b - 67 * t, 40.96 - t * 15.13, 2 * a + 134 * t, 0.13, 0.074)
            for i in range(1, 22):
                t = i / 22
                m.box('ash', 0, -b - 67 * t, 40 - t * 15.13, 2 * a + 134 * t, 0.38, 0.63)
        # Intermediate rafters shorten on either side of the seam.
        for i in range(-a - 64, a + 65, 8 if g.fast else 4):
            e = max(abs(i) - a, 0)
            plank(m.at(i, angle=pi / 2), 'pine', (-b - 67, 24.86), (-b - e, 40 - e * 15.13 / 67), 0.68, 0.38)


def ridge(g):
    for t in SIDES:
        a = g.at(angle=pi if t == -1 else 0)
        a.extrude('thatch', [(24, 51.247), (42, 45.19), (42, 45.88), (24, 51.93)], 0, 405)
        # Upper lights extend down to the truss knees as in W-184.
        a.extrude('clerestory', [(0, 59.87), (24, 51.81), (24, 51.93), (0, 60)], 0, 405)
        for i in range(-200, 201, 8 if g.fast else 4):
            plank(a, 'ash', (0, 60), (24, 51.93), 0.209, 0.156, i)
        a.box('cedar', 42, 0, 44.85, 0.73, 405, 1.12)
        a.box('birch', 42.23, 0, 45.82, 0.44, 405, 0.23)
        if not g.fast:
            for i in range(1, 14):
                x = i * 3
                a.box('ash', x, 0, 58.72 - 0.336 * x, 0.45, 404, 0.55)
                if x >= 24:
                    a.box('cedar', x, 0, 59.97 - 0.336 * x, 0.095, 404, 0.06)
            for i in range(-201, 202, 3):
                plank(a, 'ash', (0, 58.62), (42, 44.5), 0.37, 0.24, i)
    g.rod('cedar', (0, -203, 60), (0, 203, 60), 0.24, 10)


def crown(g, rake):
    # Crossed twigs rising above the eaves.
    h = lambda x: x * 0.336 if rake else 0
    w = 4.2 if rake else 4
    for z in (0, 2.72):
        g.rod('ash', (0, 0, z), (w, 0, z + h(w)), 0.1, 6)
    for t in SIDES:
        x = w / 2 - 1.94 * t
        y = w / 2 + 2.28 * t
        g.rod('cedar', (x, 0, h(x)), (y, 0, h(y) + 3.26), 0.107, 6)
    g.rod('birch', (0, 0, -0.34), (0, 0, 3.32), 0.098, 6)


def bearing(g):
    g.box('pine', 0, 0, 0, 1.19, 1.19, 46.2)
    g.box('cedar', 0, 0, 0, 1.42, 1.42, 0.61)
    for z in (19.2, 29.16, 39.97):
        g.box('ash', 0, 0, z, 1.41, 1.41, 0.49)
    for t in SIDES:
        plank(g.at(angle=pi / 2), 'pine', (0, 21.91), (6.2 * t, 29), 0.58, 0.53)


def bay(g):
    g.box('pine', 0, 0, 29.05, 16, 0.78, 0.87)
    g.box('ash', 0, 0, 39.48, 16, 0.78, 0.65)
    for t in SIDES:
        plank(g, 'pine', (-7.4 * t, 29.9), (7.4 * t, 39.57), 0.39, 0.37, 0.21 * t)
    if not g.fast:
        for x in (-7, -4, 0, 4, 7):
            g.box('cedar', x, 0, 39.15, 0.22, 1.18, 1.12)


def pendant(g):
    g.cyl('ink', 0, 0, 31.74, 0.047, 13, 8)
    g.lathe('steel', 0, 0, [(0.87, 30.2), (0.89, 30.35), (0.38, 30.63), (0.41, 31.52), (0.21, 31.92)], 12)
    g.oval('light', 0, 0, 29.64, 0.64, 0.64, 0.81, 12)
    g.cyl('ink', 0, 0, 28.71, 0.29, 0.23, 8)


def truss(g):
    g.box('ash', 0, 0, 44.46, 80, 1, 1.36)
    for t in SIDES:
        plank(g, 'cedar', (0, 58.32), (40 * t, 44.9), 1, 0.84)
        plank(g, 'pine', (40 * t, 34.23), (30 * t, 44.68), 0.68, 0.77)
        for j in range(4):
            x = t * j * 10
            if j or t == 1:
                g.box('pine', x, 0, 45.62, 0.6, 0.74, 12.69 - j * 3.36)
            plank(g, 'pine', (x, 58.16 - j * 3.36), (x + 10 * t, 45.47), 0.48, 0.58)
            if not g.fast:
                g.box('cedar', x, 0, 43.9, 1.2, 1.41, 1.23)
                plank(g, 'sapwood', (x, 45.64), (x + 10 * t, 54.77 - j * 3.36), 0.258, 0.29, 0.43)


def wing(g):
    plank(g, 'ash', (0, 39.84), (48, 28.99), 0.95, 0.77)
    g.box('pine', 24, 0, 28.5, 48, 0.72, 0.85)
    plank(g, 'pine', (0, 21.72), (6.77, 28.75), 0.63, 0.7)
    for j in range(4):
        x = j * 12
        if j:
            g.box('pine', x, 0, 29.26, 0.47, 0.53, 10.45 - 2.732 * j)
        plank(g, 'pine', (x, 39.62 - j * 2.718), (x + 12, 29.09), 0.42, 0.58)


def build(s):
    s.part(
        '01 • Platform',
        'Boardwalk and hall floor',
        lambda g: g.box('deck', 0, 0, -1, 211.9, 531.9, 1),
        'D1-1108 RM-N45',
    )
    s.part(
        WALL,
        'Polished yellow pine and cypress vestibule',
        vestibule,
        'D1-1108 T-283 D1-1107',
        note='Plan perimeter and wood selection documented. Interior design reconstructed.',
    )
    s.part(ROOF, 'Four-sided bark roof', hip, 'PI-240 RM-N45 COL-FOR')
    s.part(ROOF, 'Upper pitch', ridge, 'W-184 RM-N45 D1-1107')
    for j in (-168, -104, -40, 40, 104, 168):
        s.part(FRAME, 'Pendant', pendant, 'W-184', 0, j)
    pole = 0
    for j in range(4):
        angle = j * pi / 2
        length, span = (264, 104) if j % 2 else (104, 264)
        # Turn the corners once, retaining the same full sixteen-foot grid.
        for x in range(-length, length, 16):
            k = (13 * pole + 3) % 15
            s.part(
                PORTICO,
                'Specimen triple %02d' % k,
                lambda g: trunk(g, k),
                POST_REFS,
                x,
                -span,
                a=angle,
                note='Species order and exact jointing unverified.',
            )
            s.part(PORTICO, 'Interlaced diamond panels', fret, 'RM-N45 BANK-290', x + 8, -span, a=angle)
            f = (pole // 4) % 3
            if pole % 4:
                s.part(
                    PORTICO,
                    'Hoist',
                    lambda g: g.cyl('birch', 0, 0, -0.85, 0.091, 16.72, 7),
                    'RM-N45',
                    x,
                    -span,
                    25.86,
                    angle,
                )
            else:
                s.part(
                    PORTICO,
                    'Veranda colors %d' % f,
                    lambda g: flag(g, f),
                    'RM-N45 D1-1107',
                    x,
                    -span,
                    25.86,
                    angle,
                    tilt=-angle + 0.34,
                    note='Indicative color blocks only.',
                )
            pole += 1
        for x in range(-length + 24, length - 23, 16):
            door = abs(x) in (0, 80, 144, 208) if j % 2 else x == 0
            s.part(
                WALL,
                'Open doorway' if door else 'Double sash',
                lambda g: window(g, door),
                'D1-1108 SH-315',
                x,
                16 - span,
                a=angle,
            )
        # Longitudinal truss lines follow the four lettering runs on the plan.
        for x in range(64 - length, length - 64, 16):
            if not j % 2:
                # End posts carry a shorter transverse tie.
                s.part(
                    FRAME,
                    'End post',
                    lambda g: g.box('pine', 0, 0, 0, 1.19, 1.19, 46.2),
                    TRUSS_REFS,
                    x,
                    64 - span,
                    a=angle,
                )
            else:
                s.part(FRAME, 'Timber post', bearing, TRUSS_REFS, x, 64 - span, a=angle)
            s.part(FRAME, 'Braced girder', bay, TRUSS_REFS, x + 8, 64 - span, a=angle)
            s.part(FRAME, 'Side aisle truss', wing, TRUSS_REFS, x, 64 - span, a=angle, tilt=-pi / 2)
            if j % 2 or abs(x + 8) <= 16:
                s.part(ROOF, 'Monitor light', attic, 'RM-N45 SH-317', x + 8, 64 - span, a=angle)
            else:
                s.part(
                    ROOF,
                    'Monitor infill',
                    lambda g: g.box('pine', 0, 0, 39.68, 16, 0.47, 6.62),
                    'RM-N45',
                    x + 8,
                    64 - span,
                    a=angle,
                )
        if j % 2:
            for x in range(-202, 202, 4):
                s.part(ROOF, 'Eave crossings', lambda g: crown(g, False), 'RM-N45', x, -42, 46, angle)
        else:
            s.part(ROOF, 'Peak lattice', end_gable, 'RM-N45 COL-FOR', 0, -200, a=angle)
            s.part(
                ROOF,
                'Gable colors',
                lambda g: flag(g, 3),
                'COL-FOR RM-N45',
                0,
                -201,
                59,
                angle,
                tilt=0.31 - angle,
            )
            for t in SIDES:
                for i in range(10):
                    s.part(
                        ROOF,
                        'Rake crossings',
                        lambda g: crown(g, True),
                        'RM-N45',
                        t * (42 - 4.2 * i),
                        -202.5,
                        45.895 + 1.4112 * i,
                        angle,
                        flip=t == 1,
                    )
    for y in range(-200, 201, 16):
        s.part(FRAME, 'Nave truss', truss, TRUSS_REFS, 0, y)
