"""Circulation in the Manufactures Building, Chicago, 1893.

Feet in the hall's local frame. D1-224 records the widths and counts. D1-230
and ML-GALLERY locate the open well and galleries. The detailed distribution
follows manufacturesPlan.js, including its interpreted gallery height. The
framing and railings are scenic, not an engineering specification.
"""

from math import ceil, pi

FLOOR = '05 • Avenues and galleries'
IRON = '06 • Gallery ironwork and stairs'
PLAN = 'D1-230 D1-224 ML-GALLERY'
PHOTO = 'ML-ASSEMBLY D1-224 ML-GALLERY'
LEVEL = 26
SIDES = (-1, 1)
# Keep in step with the base game's routes, in particular S43 on the west.
LATERAL = (64, 84, 132, 180, 228, 276, 324, 372, 420, 468, 516, 564, 588, 610, 650)
ENDS = (-280, -240, -200, -160, -120, -80, -40, 40, 85, 130, 175, 220, 265)
SIDE_STAIRS = (108, 252, 396, 540, 636)
END_STAIRS = (-260, -180, -100, 98, 242)


def parquet(g):
    """An unobstructed floor at grade, through the four principal portals."""
    g.box('deck', 0, 0, -0.65, 787, 1687, 0.65)
    for t in SIDES:
        # Paving matches the approaches to the inherited fair.
        width = 72.5 if t == 1 else 44.5
        g.box('square', t * (393.5 + width / 2), 0, -0.52, width, 34, 0.46)
        g.box('limestone', t * 392.75, 0, -0.13, 2, 38, 0.15)
        g.box('limestone', 0, t * 842.75, -0.13, 38, 2, 0.15)
        for u in SIDES:
            # Pair of fine brass rules along a contrasting wood border.
            for offset, width, key in ((22, 1.25, 'oak'), (21, 0.18, 'brass'), (23, 0.12, 'pine')):
                g.box(key, t * offset, u * 416, -0.025, width, 769, 0.043)
                g.box(key, t * 203, u * offset, -0.025, 343, width, 0.043)
    g.box('square', 0, 876.5, -0.52, 34, 66, 0.46)


def span(g, length, depth):
    """Gallery module along X with transverse joists under the planking."""
    g.box('deck', 0, 0, LEVEL - 0.84, length, depth, 0.84)
    for sign in SIDES:
        y = sign * (depth * 0.5 - 0.34)
        g.box('iron', 0, y, LEVEL - 2.24, length, 0.27, 1.43)
        g.box('paleiron', 0, y, LEVEL - 2.36, length, 0.72, 0.17)
        g.box('paleiron', 0, y, LEVEL - 0.96, length, 0.74, 0.22)
        if not g.fast:
            g.box('brass', 0, y + sign * 0.18, LEVEL - 1.92, length, 0.1, 0.13)
    if g.fast:
        return
    count = ceil(length / 7)
    for i in range(count):
        x = length * ((i + 0.5) / count - 0.5)
        g.box('iron', x, 0, LEVEL - 1.86, 0.27, depth - 1.03, 1.04)
        g.box('paleiron', x, 0, LEVEL - 1.92, 0.53, depth - 1.03, 0.12)


def rail(g, length):
    """Open iron screen with a hardwood cap on the upper deck."""
    y = 0
    z = LEVEL
    g.box('paleiron', 0, y, z - 0.03, length, 0.41, 0.41)
    g.box('iron', 0, y, z + 1.31, length, 0.17, 0.13)
    g.box('oak', 0, y, z + 3.15, length, 0.36, 0.25)
    count = max(1, ceil(length / 9.4))
    pitch = length / count
    for i in range(count + 1):
        x = i * pitch - length / 2
        g.box('iron', x, y, z, 0.25, 0.25, 3.19)
        if g.fast or pitch < 1.4:
            continue
        g.box('brass', x, y, z + 2.91, 0.32, 0.32, 0.12)
        g.box('iron', x, y, z + 0.25, 0.36, 0.36, 0.34)
        if i == count:
            break
        half = pitch / 2
        for t in (-1, 1):
            a = x + half + t * (half - 0.13)
            g.rod('iron', (a, y, z + 1.39), (x + half, y, z + 3.17), 0.052, 4)
            g.rod('iron', (a, y, z + 3.17), (x + half, y, z + 1.39), 0.052, 4)
        g.box('paleiron', x + half, 0, z + 0.36, 0.118, 0.118, 2.8)
        if pitch > 4:
            g.at(x + half, 0, z + 2.24, pi / 4).box('brass', 0, 0, -0.14, 0.27, 0.27, 0.28)


def pier(g):
    """Octagonal bearing with knee brackets under the gallery."""
    g.box('limestone', 0, 0, 0, 1.95, 1.95, 1.82)
    g.box('shadowstone', 0, 0, 1.82, 2.08, 2.08, 0.25)
    g.lathe(
        'iron',
        0,
        0,
        [(0.89, 2.07), (0.89, 2.4), (0.68, 2.65), (0.56, 21.79), (0.96, 22.33), (0.96, 22.74), (1.61, 23.57)],
        8,
        False,
    )
    g.box('paleiron', 0, 0, 23.54, 3.68, 3.68, 0.5)
    g.box('iron', 0, 0, 24, 3.07, 3.07, 1.17)
    if g.fast:
        return
    for r, z in ((0.74, 2.69), (0.69, 3.03), (0.67, 21.48), (1.03, 22.48)):
        g.cyl('brass', 0, 0, z, r, 0.14, 12)
    for i in range(4):
        side = g.at(angle=i * pi / 2)
        side.extrude('iron', [(0.42, 19.25), (0.8, 19.25), (4.1, 23.58), (4.1, 23.96), (0.42, 23.96)], 0, 0.27)
        side.rod('paleiron', (0.68, 0, 19.24), (4.17, 0, 23.61), 0.15, 6)
        for j in range(3):
            side.rod('brass', (1 + j * 0.9, -0.23, 22.85), (1 + j * 0.9, 0.23, 22.85), 0.11, 8)


def standard(g, height):
    """Vertical connection from the gallery to the wing roof's longitudinal beam."""
    g.box('iron', 0, 0, LEVEL, 1.65, 1.65, 2.37)
    g.box('paleiron', 0, 0, LEVEL + 2.36, 1.84, 1.84, 0.22)
    g.box('iron', 0, 0, LEVEL + 2.56, 0.36, 1.29, height - LEVEL - 2.56)
    for sign in SIDES:
        g.box('paleiron', 0, sign * 0.63, LEVEL + 2.56, 1.3, 0.18, height - LEVEL - 2.56)
        g.rod('iron', (0, 0, height - 9), (sign * 9, 0, height - 0.51), 0.29, 6)
    if not g.fast:
        for z in (LEVEL + 3, height - 9, height - 1.15):
            g.box('brass', 0, 0, z, 1.47, 1.53, 0.21)
        g.box('iron', 0, 0, height - 1, 3.15, 1.6, 0.74)
        for sign in SIDES:
            g.rod('iron', (sign * 4.5, 0, height - 4.7), (sign * 4.5, 0, height - 0.51), 0.18)


def flight(g):
    """An open stair of 44 treads, rising 26 feet over 44 along local +X."""
    rise = LEVEL / 44
    for i in range(44):
        g.box('pine', i + 0.5, 0, i * rise, 1, 12, rise)
        if not g.fast:
            g.box('deck', i + 0.465, 0, (i + 1) * rise - 0.136, 1.07, 12.04, 0.145)
            g.box('brass', i - 0.05, 0, (i + 1) * rise - 0.106, 0.05, 12, 0.09)
    for y in (-5.75, 0, 5.75):
        g.extrude('iron', [(0, 0), (2.4, 0), (44, LEVEL - 2.4 * rise), (44, LEVEL)], y, 0.38)
        if not y:
            continue
        for x in range(0, 45, 4):
            h = x * rise
            g.box('iron', x, y, h - 0.13, 0.41, 0.41, 3.67)
            if not g.fast:
                g.box('brass', x, y, h + 2.98, 0.47, 0.47, 0.18)
                if x in (0, 44):
                    g.oval('brass', x, y, h + 3.63, 0.3, 0.3, 0.33, 10)
                for j in (1, 2, 3):
                    if x < 44:
                        g.box('paleiron', x + j, y, (x + j) * rise, 0.13, 0.13, 3.34)
        for key, h, r in (('oak', 3.41, 0.21), ('iron', 1.23, 0.1)):
            g.rod(key, (0, y, h), (44, y, LEVEL + h), r, 8)
        if not g.fast:
            for x in (12, 24, 36):
                g.box('iron', x, y, 0, 0.6, 0.6, (x - 1) * rise)
                g.box('limestone', x, y, 0, 0.97, 0.97, 0.92)
                g.rod('iron', (x, y, (x - 6) * rise), (x + 6, y, (x + 4) * rise), 0.21, 5)


def projection(g, length):
    span(g, length, 12)
    for sign in SIDES:
        # Flush sill joining the independent planked decks at each end.
        g.box('oak', sign * length / 2, 0, LEVEL - 0.16, 0.52, 12, 0.17)
        rail(g.at(y=sign * 5.8), length)
        # A light open web below the edge beam preserves most of the headroom.
        y = sign * 5.16
        g.box('iron', 0, y, LEVEL - 3.84, length, 0.4, 0.27)
        pitch = length / 12
        for i in range(12):
            x = i * pitch - length / 2
            g.rod('iron', (x, y, LEVEL - 2.29), (x + pitch / 2, y, LEVEL - 3.72), 0.105, 4)
            g.rod('iron', (x + pitch / 2, y, LEVEL - 3.72), (x + pitch, y, LEVEL - 2.29), 0.105, 4)


def girder(g, length):
    """Longitudinal load path under the projecting bays, depth clear of stands."""
    g.box('iron', 0, 0, 22.14, length, 1.07, 0.28)
    g.box('iron', 0, 0, 24.75, length, 1.07, 0.28)
    count = ceil(length / 9)
    pitch = length / count
    for i in range(count):
        x = i * pitch - length / 2
        g.rod('iron', (x, 0, 22.25), (x + pitch / 2, 0, 24.88), 0.145, 5)
        g.rod('iron', (x + pitch / 2, 0, 24.88), (x + pitch, 0, 22.25), 0.145, 5)
        if not g.fast:
            g.box('paleiron', x, 0, 22.32, 0.15, 0.57, 2.51)


def build(s):
    s.part(
        FLOOR,
        'Columbia Avenue • Parquet and borders',
        parquet,
        'D1-224 D1-228 D1-229 ML-AVENUE P2-010',
        note='Two 50 ft avenues. The edging widths and finishes are interpreted.',
    )
    s.root['gallery_feet'] = LEVEL
    s.root['gallery_plan'] = 'D1 p. 224 gives 86 projecting galleries and 30 stairways, each 12 ft wide.'
    s.root['gallery_landing'] = 'Stair positions, gallery height, framing and rail patterns are inferred.'
    s.root['gallery_risers_per_flight'] = 44
    count = {'flights': 0, 'projections': 0}

    def deck(name, x, y, length, depth, a=0):
        s.part(FLOOR, name, lambda g: span(g, length, depth), PLAN, x, y, tilt=a)

    def screen(u, lo, hi, slots=(), vertical=False):
        # Cutting each rail back at the stair and finger ends is important for
        # navigation. Each segment joins the side rails on the projecting strip.
        start = lo
        for v in sorted(slots) + [hi + 5.8]:
            stop = v - 5.8
            if stop - start > 0.2:
                length = stop - start
                mid = (stop + start) / 2
                x, y = (u, mid) if vertical else (mid, u)
                s.part(
                    IRON,
                    f'Open rail • {length:.2f}',
                    lambda g, width=length: rail(g, width),
                    PHOTO,
                    x,
                    y,
                    tilt=pi / 2 if vertical else 0,
                )
            start = v + 5.8

    def beam(x, y, length, a=0):
        s.part(IRON, f'Gallery girder • {length}', lambda g: girder(g, length), PHOTO, x, y, tilt=a)

    def post(x, y, height=None):
        s.part(IRON, 'Gallery pier • bracketed', pier, PHOTO, x, y)
        if height:
            s.part(
                IRON,
                f'Wing standard • top {height}',
                lambda g: standard(g, height),
                PHOTO,
                x,
                y,
                tilt=pi / 2 if height == 71 else 0,
            )

    def bridge(x, y, length, a=0):
        ob = s.part(
            FLOOR,
            f'Projecting gallery • {length} × 12',
            lambda g: projection(g, length),
            PLAN,
            x,
            y,
            tilt=a,
            note='The width and total count are recorded. Spacing is inferred.',
        )
        count['projections'] += 1
        ob['gallery_index'] = count['projections']

    def stair(x, y, a):
        ob = s.part(
            IRON,
            'Stair • 12 ft flight',
            flight,
            PLAN,
            x,
            y,
            tilt=a,
            note='A 44 ft run rises to the 26 ft gallery. The width and total count follow D1 p. 224.',
        )
        count['flights'] += 1
        ob['stair_index'] = count['flights']

    for t in SIDES:
        # Main upper walks along the great truss line.
        deck('Inner side promenade', 211 * t, 0, 1316, 16, pi / 2)
        beam(212 * t, 0, 1316, pi / 2)
        screen(203 * t, -658, 658, vertical=True)
        screen(219 * t, -658, 658, [v * sign for v in LATERAL for sign in SIDES], True)
        for sign in SIDES:
            # There is a break in the outer gallery at each tall portal.
            deck('Side gallery • 50 ft', 332 * t, 407 * sign, 700, 50, pi / 2)
            beam(311 * t, 407 * sign, 700, pi / 2)
            a, b = sorted((57 * sign, 757 * sign))
            screen(307 * t, a, b, [v * sign for v in LATERAL + SIDE_STAIRS], True)
            screen(357 * t, a, b, vertical=True)
            screen(57 * sign, *sorted((307 * t, 357 * t)))
            screen(757 * sign, *sorted((316 * t, 357 * t)))
            for i, v in enumerate(LATERAL):
                bridge(263 * t, v * sign, 88)
                if i % 2:
                    post(212 * t, v * sign)
                    post(311 * t, v * sign, 71)
            for v in SIDE_STAIRS:
                stair(t * 263, sign * v, pi if t < 0 else 0)

        # Return around the north and south ends of the central well.
        deck('Inner end promenade', 0, 666 * t, 590, 16)
        beam(0, 667 * t, 590)
        deck('End gallery • portal recess', 0, 770 * t, 112, 26)
        screen(658 * t, -203, 203)
        screen(674 * t, -295, 295, ENDS)
        screen(757 * t, -307, 307, ENDS + END_STAIRS)
        screen(783 * t, -56, 56)
        for sign in SIDES:
            deck('End gallery • 50 ft', sign * 186, t * 782, 260, 50)
            screen(t * 807, *sorted((56 * sign, 316 * sign)))
            screen(t * 658, *sorted((219 * sign, 295 * sign)))
            for x, lo, hi in ((295, 658, 674), (316, 757, 807), (56, 783, 807)):
                screen(x * sign, *sorted((t * lo, t * hi)), vertical=True)
        for x in ENDS:
            bridge(x, 715.5 * t, 83, pi / 2)
            post(x, 667 * t, 83)
        for x in END_STAIRS:
            stair(x, t * 713, t * pi / 2)
    assert count == {'flights': 30, 'projections': 86}

    s.view('West gallery', (-208, -24, 31.5), (0, 9, 65), 21, 'D1-230 ML-ASSEMBLY ML-GALLERY')
    s.view('Gallery staircase', (-247, -108, 5.5), (-310, -108, 23), 27, PLAN)
    s.view('Gallery walks', (-214, -155, 31.5), (-287, -115, 27), 23, PLAN)
