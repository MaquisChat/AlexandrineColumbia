"""Manufactures · steel nave and stepped roofs. Local coordinates in historic feet.

See greatRoof.js and wings.js for the public model's dimensional assumptions.
D1 fixes the principal section and truss count. The panel points, hip courses,
48 ft spacing and secondary steel are interpolations, not shop drawings.
"""

from itertools import pairwise
from math import ceil, hypot, pi

ARCH = '03 • Great arches'
LIGHTS = '03 • Nave lights and ventilator'
WINGS = '04 • Aisle roofs'
TRUSS = 'D1-67 D1-224 BF-038 BF-045 BF-046 BF-047 ML-ASSEMBLY ML-AVENUE P2-007 P2-008 P2-009 P2-010 P2-011'
GLASS = 'D1-224 P2-003 P2-006 P2-007 BC-001 SH-047 BF-045'
AISLE = 'D1-224 P2-002 P2-003 P2-005 P2-006 BF-046'
DECK = 'D1-224 BC-001 SH-047 BF-140 RA-TOWER'

# Intrados and extrados follow different profiles. 382 overall, 354 clear.
# Each node gives extrados chord centre x,z followed by intrados x,z.
NODES = [
    (0, 212, 0, 203.9),
    (16, 212, 16, 203.9),
    (33, 210.6, 33, 202.2),
    (51, 208.4, 51, 199.6),
    (69, 205.2, 69, 195.6),
    (87, 201, 87, 190.1),
    (105, 196, 104, 182.9),
    (123, 190, 120, 174.1),
    (141, 183, 134, 163.3),
    (159, 175, 147, 150.5),
    (175, 166.7, 159, 134),
    (190, 158, 167, 116),
    (190, 134, 173, 99),
    (190, 109, 178, 81.5),
    (190, 81, 178, 60),
    (190, 60, 178, 46),
    (190, 40, 178, 33),
    (190, 20, 178, 20),
]

# Half-width, half-length, height of each rectangular course.
HIP = [(u, 544 + (u - 69) * 96 / 122, z + 2) for u, z, _, _ in NODES[4:11]] + [(191, 640, 160)]
STEPS = [
    (191, 640, 123),
    (260, 690, 117),
    (260, 690, 99),
    (310, 730, 94),
    (310, 730, 84),
    (337.5, 787.5, 82),
    (337.5, 787.5, 76),
    (369, 814, 73),
    (382, 832, 66),
]


def member(g, p, q, width, depth, mat='iron', y=0, offset=0):
    """Rectangular rolled section from p to q in the elevation plane."""
    x, z = p
    u, h = q
    length = hypot(u - x, h - z)
    dx, dz = (z - h) / length, (u - x) / length
    lo, hi = offset - width / 2, offset + width / 2
    g.extrude(mat, [(a + dx * t, b + dz * t) for (a, b), t in ((p, lo), (q, lo), (q, hi), (p, hi))], y, depth)


def chord(g, p, q, width=2, depth=3.5):
    if g.fast:
        member(g, p, q, width, depth)
        return
    # Two webs between flanges, closed by transverse stiffeners at panel points.
    for side in (-1, 1):
        member(g, p, q, 0.18, depth, 'iron', offset=side * (width / 2 - 0.09))
        member(g, p, q, width - 0.35, 0.17, 'steel', y=side * depth * 0.38)
        for t in (0.07, 0.93):
            at = tuple(a + (b - a) * t for a, b in zip(p, q))
            end = tuple(a + (b - a) * 0.014 for a, b in zip(at, q if t < 0.5 else p))
            member(g, at, end, width - 0.3, depth * 0.17, y=side * depth * 0.41)


def web(g, p, q):
    """Pinched open-web stiffener with flared ends as visible in BF-047."""
    if g.fast:
        member(g, p, q, 1, 1.47)
        return
    x, z = p
    u, h = q
    length = hypot(u - x, h - z)
    dx, dz = (u - x) / length, (h - z) / length

    def pt(t, off=0):
        return x + t * dx - off * dz, z + t * dz + off * dx

    flare = [(0.68, 1.3), (1.03, 1.19), (1.32, 0.98), (1.77, 0.63), (2.2, 0.46), (2.94, 0.38)]
    edge = flare + [(length - t, w) for t, w in reversed(flare)]
    poly = [pt(t, -w) for t, w in edge] + [pt(t, w) for t, w in reversed(edge)]
    # Cheeks in the two faces of the truss, battened across the width.
    for sign in (-1, 1):
        g.extrude('iron', poly, sign * 1.56, 0.21)
    count = ceil((length - 3) / 4)

    def tie(i):
        at = 1.5 + i * (length - 3) / count
        a, b = pt(at)
        return (a, (-1 if i % 2 else 1) * 1.57, b)

    for i in range(count):
        g.rod('steel', tie(i), tie(i + 1), 0.13, 4)


def shoe(g):
    """BF-046 shows a pin at grade, a fan of plates, open cheeks and lacing."""
    g.box('shadowstone', 184, 0, 0, 8.2, 5.6, 0.48)
    g.box('steel', 184, 0, 0.48, 6.8, 5, 0.36)
    # Each side has a V opening above the pin and a rounded return to the foot.
    for mirror in (False, True):
        half = g.at(x=184, mirror=mirror)
        chord(half, (6, 8), (6, 20))
        chord(half, (0, 1.95), (6, 20), 1.65)
        member(half, (0, 1.95), (6, 8), 1.1, 3.5)
        if half.fast:
            continue
        for side in (-1, 1):
            y = side * 1.82
            half.extrude(
                'iron',
                [
                    (0, 1.37),
                    (4.7, 2.37),
                    (5.69, 2.77),
                    (6.42, 3.45),
                    (6.83, 4.26),
                    (7, 5.16),
                    (7, 10.7),
                    (5.44, 10.7),
                    (5.44, 7.27),
                    (5.97, 6.74),
                    (6.15, 5.78),
                    (5.95, 5.07),
                    (5.57, 4.53),
                    (4.87, 4.08),
                    (1.88, 3.23),
                    (0, 2.6),
                ],
                y,
                0.18,
            )
            half.extrude(
                'iron',
                [
                    (0, 2),
                    (1.36, 2.25),
                    (6, 6.94),
                    (6, 9.13),
                    (4.05, 7.18),
                    (3.69, 7.02),
                    (3.36, 7.2),
                    (3.27, 7.71),
                    (6.85, 19.94),
                    (5.17, 20),
                    (1.05, 7.62),
                    (0.64, 6.94),
                    (0, 6.64),
                ],
                y,
                0.14,
            )
            for i in range(2, 24):
                for off in (-0.49, 0.49):
                    x = 0.25 * i + off
                    z = 2 + 0.75 * i
                    if x > 0:
                        half.rod('steel', (x, y, z), (x, side * 2, z), 0.083, 6)
            for z in range(6, 21):
                half.rod('steel', (6.54, y, z), (6.54, side * 2, z), 0.085, 6)
        for i in range(5):
            half.rod(
                'iron',
                (1.22 + i, 1.54 if i % 2 else -1.54, 5.58 + 3 * i),
                (2.22 + i, -1.54 if i % 2 else 1.54, 8.58 + 3 * i),
                0.14,
                5,
            )
    for side in (-1, 1):
        y = side * 1.92
        g.extrude('iron', [(181, 0.8), (187, 0.8), (186, 3.6), (182, 3.6)], y, 0.36)
        g.rod('steel', (184, y, 2), (184, side * 2.24, 2), 1.08, 20)
        g.rod('bronze', (184, side * 2.24, 2), (184, side * 2.43, 2), 0.63, 12)


def cap(station):
    """Clip at the sloping end hip, retaining ten feet of apex depth."""
    for (_, a, z), (_, b, h) in pairwise(HIP):
        if a <= station <= b:
            return z + (h - z) * (station - a) / (b - a) - 2
    return 212


def arch(g, station):
    limit = cap(abs(station))
    lift = station == 384
    start = 8 if lift else 0
    ring = [((x or start, min(z, limit)), (u or start, min(h, limit - 8.1))) for x, z, u, h in NODES]
    if not station:
        ring = ring[:13] + [((190, 109), (178, 82))]
    for mirror in (False, True):
        half = g.at(mirror=mirror)
        for j, ((p, q), (r, t)) in enumerate(pairwise(ring)):
            chord(half, p, r, 1.8 if j < 11 else 2)
            chord(half, q, t)
            if j or not mirror or lift:
                web(half, p, q)
            upper, lower = (p, t) if j % 2 == 0 else (q, r)
            member(half, upper, lower, 0.87, 1.28)
            if 9 <= j <= 13:
                member(half, q if j % 2 == 0 else p, r if j % 2 == 0 else t, 0.55, 0.98)
            if not half.fast and j:
                for side in (-1, 1):
                    # Splice covers with paired rows of rivets along the fascia.
                    for x, z in (p, q):
                        half.box('iron', x, side * 1.77, z - 0.88, 1.96, 0.14, 1.76)
                        for dx in (-0.67, 0.67):
                            for dz in (-0.63, 0.63):
                                half.rod(
                                    'steel',
                                    (x + dx, side * 1.8, z + dz),
                                    (x + dx, side * 1.95, z + dz),
                                    0.105,
                                    6,
                                )
        if not station:
            chord(half, (190, 109), (190, 82))
            member(half, (190, 109), (178, 82), 1, 1.47)
        else:
            shoe(half)
        if abs(station) <= 528 and not lift:
            member(half, (45, 209), (0, 236.7), 1.05, 1.4)
            member(half, (16, 212), (16, 231.9), 1.05, 1.4)
            member(half, (51, 208), (52, 220), 1.05, 1.3)
            if not mirror:
                member(half, (0, 212), (0, 237), 1.15, 1.5)
        if lift:
            # Transfer outside the shaft, below the bridge and above head height.
            member(half, (8, 211), (16, 214), 1, 1.5)
            member(half, (0, 231), (52, 231), 1, 1.5)
            member(half, (0, 237), (24, 231), 0.78, 1)
            member(half, (24, 231), (24, 234.5), 0.78, 1)


def crossing(g):
    for x in (178, 190):
        tie = g.at(x=x, angle=pi / 2)
        for h in (82, 100):
            chord(tie, (-48, h), (48, h), 2, 2)
        for j in range(-4, 4):
            member(tie, (12 * j, 82), (12 * j, 100), 1, 1.3)
            member(tie, (12 * j, 82 if j % 2 else 100), (12 * j + 12, 100 if j % 2 else 82), 1.2, 1.2)


def pendant(g):
    g.cyl('bronze', 0, 0, 150, 0.14, 32.9, 8)
    g.lathe('iron', 0, 0, [(1.96, 147.5), (1.96, 148), (1.35, 148.2), (0.46, 150), (0.46, 151)], 12)
    g.lathe('lamp', 0, 0, [(0.78, 143), (1.55, 144.8), (1.55, 147.6)], 12)
    g.lathe('brass', 0, 0, [(0.18, 141.5), (1.14, 143), (1.14, 143.3)], 12)
    if not g.fast:
        for i in range(8):
            face = g.at(angle=i * pi / 4)
            member(face, (1.58, 148), (1.58, 144.8), 0.13, 0.13, 'bronze')
            member(face, (1.58, 144.8), (0.84, 143), 0.13, 0.13, 'bronze')


def levels(rings, end):
    return [(y, x, z) if end else (x, y, z) for x, y, z in rings]


def sash(g, x, length, top, sill, gap=0, brace=False, pitch=12):
    """One outward-facing tier of upright glazing, with separate sash and ties."""
    for start, stop in ((-length, -gap), (gap, length)):
        mid = (start + stop) / 2
        w = stop - start
        g.mesh('skylight', [(x, start, top), (x, start, sill), (x, stop, sill), (x, stop, top)], [(0, 1, 2, 3)])
        for h in (sill, top - 1.16):
            g.box('paleiron', x - 0.61, mid, h, 2.15, w, 1.16)
            if not g.fast:
                g.box('lead', x + 0.47, mid, h + 0.62, 0.36, w, 0.36)
        rows = ceil((top - sill - 1) / 9)
        for j in range(1, rows):
            h = sill + (top - sill) * j / rows
            g.box('iron', x - 0.28, mid, h - 0.27, 1.17, w, 0.54)
        if not g.fast:
            for i in range(rows):
                h = sill + (top - sill) * (i + 0.5) / rows
                g.box('paleiron', x, mid, h - 0.09, 0.32, w, 0.18)

    for side in (-1, 1):
        y = gap
        while y < length:
            stop = min(length, y + pitch)
            if side == 1 or y:
                large = (y - gap) % (4 * pitch) == 0
                g.box('iron', x - 0.44, side * y, sill, 1.39, 1.22 if large else 0.61, top - sill)
                if not g.fast:
                    g.box(
                        'paleiron',
                        x + 0.27,
                        side * y,
                        sill + 0.14,
                        0.22,
                        0.84 if large else 0.45,
                        top - sill - 0.28,
                    )
            if not g.fast:
                for i in range(1, 4):
                    g.box('paleiron', x, side * (y + (stop - y) * i / 4), sill, 0.28, 0.17, top - sill)
            if brace:
                plane = g.at(x=x - 1.3, angle=pi / 2)
                for low, high in ((top - 10, top - 1), (top - 1, top - 10)):
                    member(plane, (side * y, low), (side * stop, high), 0.42, 0.58)
            y = stop
        g.box('iron', x - 0.34, side * length, sill, 1.25, 1.35, top - sill)
    if brace:
        # End lights have conspicuous diagonal ties in construction photographs.
        every, width = (3, 3) if length == 191 else (16, 4)
        for side in (-1, 1):
            for start in range(0, length, every * pitch):
                finish = min(length, start + width * pitch)
                for a, b in ((sill + 1, top - 1), (top - 1, sill + 1)):
                    member(g.at(x=x - 1.77, angle=pi / 2), (side * start, a), (side * finish, b), 0.52, 0.52)


def skin(g, ring_a, ring_b, mat, gap=0, nave=False):
    """A trapezoidal roof panel between consecutive hips, including its purlins."""
    x, y, z = ring_a
    u, v, h = ring_b
    for sign in (-1, 1):
        start, stop = (-y, -gap) if sign < 0 else (gap, y)
        out_a, out_b = (-v, -gap) if sign < 0 else (gap, v)
        g.mesh(mat, [(x, start, z), (u, out_a, h), (u, out_b, h), (x, stop, z)], [(0, 1, 2, 3)])
        # Carry a full hip rafter on one side only. The adjacent return shares it.
        if sign == 1:
            g.rod('iron', (x, y, z - 0.42), (u, v, h - 0.42), 0.79, 8)
        g.box('iron', x, (start + stop) / 2, z - 1.8, 1.16, stop - start, 1.8)
        if not g.fast:
            g.box('paleiron', x, (start + stop) / 2, z - 1.93, 1.42, stop - start, 0.22)
            count = ceil(hypot(u - x, z - h) / (5.5 if nave else 12))
            for i in range(1, count):
                xi = x + (u - x) * i / count
                yi = y + (v - y) * i / count
                zi = z + (h - z) * i / count
                g.box('paleiron', xi, sign * (yi + gap) / 2, zi - 0.36, 0.32, yi - gap, 0.41)
        # The outermost lights shorten as their rake meets the hip.
        pitch = (12 if nave else 24) if g.fast else (3 if nave else 6)
        for at in range(int(gap), ceil(v), pitch):
            if sign < 0 and at == 0:
                continue
            ratio = max(0, (at - y) / (v - y))
            w = (1.05 if at % 48 == 0 else 0.46) if at % 12 == 0 else 0.17
            off = -0.36 * w if nave or at % 24 == 0 else 0.015
            member(
                g,
                (x + ratio * (u - x), z + ratio * (h - z) + off),
                (u, h + off),
                w,
                w,
                'iron' if w > 0.4 else 'paleiron',
                sign * at,
            )


def clerestory(g, end):
    courses = levels(HIP, end)
    for i, (p, q) in enumerate(pairwise(courses)):
        skin(g, p, q, 'lead' if i == 2 else 'skylight', nave=True)
    x, y, z = courses[-1]
    sash(g, x, y, z, 123, brace=True)
    x, y, z = courses[0]
    sash(g, x, y, 219.54, z, pitch=8)


def ventilator(g):
    """One slope of the central lantern. Raise the eave at the elevator landing."""
    for start, stop, h in ((-528, 376, 221), (376, 424, 232), (424, 528, 221)):
        length, mid = stop - start, (start + stop) / 2
        g.mesh('lead', [(0, start, 237.6), (53, start, h), (53, stop, h), (0, stop, 237.6)], [(0, 1, 2, 3)])
        g.box('iron', 52.58, mid, h - 1.13, 0.91, length, 1.13)
        g.box('paleiron', 53, mid, h - 0.68, 0.57, length, 0.67)
        for y in range(start, stop, 12 if g.fast else 4):
            if (y - start) % 12 == 0:
                member(g, (0, 237), (53, h - 0.59), 1.02, 0.71, 'iron', y)
            elif not g.fast:
                member(g, (0, 237.48), (53, h + 0.015), 0.19, 0.16, 'silver', y)
        for x in range(8, 49, 8):
            z = 237.6 + x * (h - 237.6) / 53
            g.box('iron', x, mid, z - 0.87, 0.53, length, 0.74)
        if h == 221:
            # A screen between the promenade and the hall.
            g.box('paleiron', 52.53, mid, 211, 0.45, length, 8.88)
            g.box('iron', 52.47, mid, 208, 1.23, length, 3)
    g.box('iron', 0.33, 0, 236.53, 0.66, 1056, 1.07)
    for y in (-528, 528):
        g.extrude('lead', [(0, 219.32), (53, 219.32), (53, 221), (0, 237.6)], y, 0.36)
        member(g, (0, 237), (53, 220.4), 1, 0.8, 'paleiron', y)
        for x in range(4, 50, 8 if g.fast else 4):
            top = 237.6 - x * 16.6 / 53
            g.box('paleiron', x, y, 219.5, 0.35, 0.55, top - 219.8)
        if not g.fast:
            for i in range(8):
                g.box('iron', 6, y, 222 + i * 0.92, 12, 0.59, 0.51)
    for y in (376, 424):
        g.extrude('skylight', [(0, 237.6), (53, 221), (53, 232)], y, 0.11)
        for x in range(6, 54, 6):
            member(g, (x, 237.6 - x * 16.6 / 53), (x, 237.6 - x * 5.6 / 53), 0.45, 0.48, 'paleiron', y)
        for h in (221, 232):
            member(g, (0, 237), (53, h - 0.5), 0.83, 0.91, 'iron', y)


def aisle_steel(g, end, bay):
    """A transverse truss follows each step, terminating at the entrance when needed."""
    courses = levels(STEPS, end)
    a, b, c, d, e = (courses[i][0] for i in (0, 1, 3, 5, 8))
    upper = [(a, 121), ((a + b) / 2, 118), (b, 115), (b, 97), ((b + c) / 2, 94.5), (c, 92), (c, 82), (d, 80)]
    # A girder under the hall lights transfers to the upper gallery standards.
    # Keep the transverse and longitudinal avenues open below 80 ft.
    if bay == 'portal':
        lower = [(a, 89), ((a + b) / 2, 85), (b, 85), ((b + c) / 2, 85), (c, 85)]
        upper = upper[:6]
    else:
        lower = [(a, 89), ((a + b) / 2, 83 if end else 84), (b, 78), ((b + c) / 2, 74), (c, 71), (d, 69)]
    for row in (upper, lower):
        for p, q in pairwise(row):
            chord(g, p, q, 1.52, 1.68)
    for i, j in [(0, 0), (0, 1), (1, 1), (2, 1), (3, 2), (3, 3), (4, 3), (5, 3), (5, 4)]:
        member(g, upper[i], lower[j], 0.95, 1)
    if bay != 'portal':
        member(g, upper[6], lower[5], 0.93, 1.05)
        member(g, upper[7], lower[5], 0.99, 1.05)
    if bay == 'standard':
        chord(g, (d, 75), (e, 65.5), 1.35, 1.38)
        chord(g, lower[5], (e, 65.5), 1.41, 1.38)
        member(g, lower[5], ((d + e) / 2, 70), 0.82, 0.91)
    if not g.fast:
        for x, z in lower:
            for side in (-1, 1):
                g.box('paleiron', x, side * 0.79, z - 0.84, 1.88, 0.18, 1.91)
                for dx in (-0.61, 0.61):
                    g.rod('steel', (x + dx, side * 0.86, z), (x + dx, side * 1.01, z), 0.14, 6)


def aisle_cover(g, end):
    courses = levels(STEPS, end)
    for i, (p, q) in enumerate(pairwise(courses)):
        gap = 54 if i >= 5 else 0
        if p[0] == q[0]:
            sash(g, p[0], p[1], p[2], q[2], gap)
        else:
            skin(g, p, q, 'vault', gap)
    # Longitudinal ties around the light wells, propped from gallery.py.
    for i, z in ((0, 89), (2, 78), (4, 71)):
        x, y, _ = courses[i]
        if i == 4 and not end:
            x = 311
        if not i:
            g.box('iron', x, 0, z - 1, 2, 2 * y, 2)
        else:
            for sign in (-1, 1):
                g.box('iron', x, sign * (y + 36) / 2, z - 1, 2, y - 36, 2)
                g.box('paleiron', x, sign * (y + 36) / 2, z - 1.22, 2.35, y - 36, 0.26)
    if end:
        g.box('iron', 667, 0, 82.72, 3.2, 620, 1.46)
        g.box('paleiron', 667, 0, 82.6, 3.53, 620, 0.22)
    # Diagonal braces pick up the four corners where side and end rafters turn.
    line = [(x, y, z) for (x, y, _), z in zip(courses[::2], (89, 78, 71, 69, 65.5))]
    for (x, y, z), (u, v, h) in pairwise(line):
        g.rod('iron', (x, y, z), (u, v, h), 0.94, 8)
    for (x, y, z), (_, _, h) in zip(line[:-1], courses[::2]):
        g.box('iron', x, y, z, 1.68, 1.68, h - z)


def build(s):
    for i in range(-13, 14):
        y = i * 48
        form = {0: 'Crossing', 384: 'Elevator clearance', 576: 'Hip I', 624: 'Hip II'}.get(
            abs(y) if abs(y) >= 576 else y, 'Typical'
        )
        s.part(
            ARCH,
            '382 ft arch · ' + form,
            lambda g, y=y: arch(g, y),
            TRUSS,
            y=y,
            note='27 frames. Estimated 48 ft pitch, panelization, bearings and end profiles.',
        )
        if i % 2:
            for side in (-1, 1):
                s.part(
                    ARCH,
                    'High pendant',
                    pendant,
                    'P2-007 ML-AVENUE D1-224',
                    x=side * 104,
                    y=y,
                    z=min(0, cap(abs(y)) - 8.1 - 182.9),
                    note='Position, finish and spacing inferred.',
                )
    for flip in (False, True):
        s.part(ARCH, 'Transfer over transverse avenue', crossing, TRUSS, flip=flip)
        s.part(
            LIGHTS,
            'Ventilator and bridge lantern',
            ventilator,
            DECK,
            flip=flip,
            note='Reconstructed roof profile and access bay. The directory gives the crown elevation.',
        )

    for end in (False, True):
        face = 'Return' if end else 'Flank'
        count, pitch = (4, 46) if end else (13, 48)
        for a in (0, pi):
            angle = a + (pi / 2 if end else 0)
            s.part(
                LIGHTS,
                face + ' · clerestory and hipped glass',
                lambda g, end=end: clerestory(g, end),
                GLASS,
                a=angle,
                note='Light divisions, bracing and purlins inferred from photographs.',
            )
            s.part(
                WINGS,
                face + ' · stepped roofs',
                lambda g, end=end: aisle_cover(g, end),
                AISLE,
                a=angle,
                note='The roof courses and their supporting ironwork are estimated.',
            )
            for j in range(-count, count + 1):
                bay = 'standard' if abs(j) > 1 else 'short' if j else 'portal'
                s.part(
                    WINGS,
                    face + ' · ' + bay + ' truss',
                    lambda g, end=end, bay=bay: aisle_steel(g, end, bay),
                    AISLE,
                    y=j * pitch,
                    a=angle,
                )
    s.view('Steel · Under the arch ribs', (30, -510, 83), (0, -221, 160), 27, 'BF-045 ML-ASSEMBLY P2-007')
    s.view('Steel · Slopes of the lantern', (-480, -928, 365), (0, -251, 142), 33, 'BC-001 SH-047 P2-003')
    s.view('Steel · Between the hanging lamps', (106, -271, 173), (124, -136, 180), 30, 'P2-007 BF-047')
