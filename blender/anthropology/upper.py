"""Upper gallery occupations, read north to south on the Conkey plan.

The lab partitions and neighboring rooms follow the drawn bays. Displays use
the catalogue's categories and representative period fittings. No visitor
records, tests, or individual biological samples have been reconstructed.
"""
from math import cos, sin, pi, tau, hypot

LAB = '08 • Departments and laboratories'
DISP = '08 • Gallery displays'
WARD = '09 • Ward’s natural history'
NORTH = 'D1-Gallery D1-1092 F-52 F-53'
SCI = 'D1-1092 D1-1093 D1'
SOUTH = 'AP-154 DC-238 D1-1092 D1-Gallery-S'
Z = 18


def partitions(g):
    # A timber screen with a continuous skirting and head.
    def screen(x, y, length, a=0, door=None, display=False):
        e = g.at(x, y, angle=a)
        gap = 2.46 if display else 1.8
        spans = [(0, length)] if door is None else [(0, door-gap), (door+gap, length)]
        for i, j in spans:
            if j <= i:
                continue
            mid = (i+j)/2
            e.box('sash', mid, 0, 0, j-i, .24, 3.24 if display else 9)
            if display:
                e.box('caseglass', mid, 0, 3.24, j-i, .03, 4.16)
                e.box('oak', mid, 0, 3.24, .11, .14, 4.16)
                e.box('oak', mid, 0, 7.4, j-i, .26, 1.6)
                for offset in (-1.36,1.36):
                    e.box('oak', mid+offset, -.11, .43, 2.35, .12, 2.45)
                    e.box('sash', mid+offset, -.19, .52, 2.15, .06, 2.25)
            e.box('walnut', mid, 0, 0, j-i, .4, .38)
            e.box('oak', mid, 0, 3.1, j-i, .32, .16)
            for x in (i, j):
                e.box('oak', x, 0, 0, .22, .38, 9)
        if door is not None:
            e.box('celadon', door, 0, 7.5, 2*gap, .25, 1.5)
            e.box('oak', door, 0, 7.4, 2*gap+.1, .4, .21)
        e.box('oak', length/2, 0, 9, length+.12, .45, .25)

    def ns(x, y, length, door=None):
        screen(x, y, length, pi/2, door)

    # A3–B11: alcoves with the gaps in the end walls on the plan.
    for i in range(9):
        ns(-48+i*16, 176, 30 if i in (0, 1, 3, 8) else 24)
    for i in range(8):
        x = -48+16*i
        screen(x, 176, 16, door=8, display=True)
        g.box('blue', x+8, 175.73, 7.65, 12.6, .15, 1.28)
    # Rooms at the west end, traced from the printed divisions A11–D15.
    # The screens stop below the roof. Small fittings are generalized.
    ns(-48, 188, 18)
    screen(-96, 187.9, 48, door=32)
    ns(-64, 192, 14, 5)
    ns(-80, 192, 14, 4)
    screen(-113, 192, 49, door=40)
    ns(-96, 176, 12, 7)
    screen(-112, 176, 16, door=9)
    ns(-112, 165, 41, 10)
    screen(-126, 181, 14, door=11)
    screen(-126, 193, 14, door=12)
    ns(-107, 192, 14, 9)
    ns(-91, 192, 14, 7)
    # Janitor, secretary and guard offices below reception on the plan.
    ns(-96, 139, 37, 32)
    screen(-126, 139, 30)
    screen(-126, 158, 30, door=24)
    ns(-112, 158, 18, 5)
    screen(-126, 168, 14, door=10)
    # East work rooms, office and library-table aisle.
    for y in (128, 160, 192):
        screen(107.5, y, 18.5)
    ns(107.5, 128, 32, 28)
    ns(107.5, 160, 32, 9)
    ns(107.5, 192, 14, 6)


def table(g):
    g.box('walnut', 0, 0, 2.78, 8.5, 3.2, .21)
    g.box('oak', 0, 0, 2.44, 8.1, 2.9, .34)
    for x in (-3.7, 3.7):
        for y in (-1.25, 1.25):
            if g.fast:
                g.box('oak', x, y, 0, .25, .25, 2.5)
            else:
                g.lathe('walnut', x, y, [(.2,0), (.2,.14), (.13,.26), (.1,1.53), (.18,1.92),
                                         (.16,2), (.21,2.18), (.19,2.5)], 8)
        g.box('oak', x, 0, .6, .18, 2.6, .18)
    g.box('oak', 0, 0, .6, 7.5, .17, .18)


def reading(g):
    table(g)
    for i, x in enumerate((-2.95, 0, 2.55)):
        for j in range(i+1):
            book = g.at(x, 0, 3+.19*j, angle=.11*(j-i))
            book.box('marble', 0, 0, .03, 1.18, 1.52, .13)
            book.box(('blue', 'rose', 'slate')[j], 0, 0, .16, 1.23, 1.61, .03)
            book.box('warmgold', 0, 0, .198, .63, .38, .012)
        # Stools pulled slightly away from the reading table.
        g.cyl('oak', x, 2.7, 1.68, .71, .14, 12)
        for j in range(3):
            t = j*tau/3
            g.rod('walnut', (x+.62*cos(t), 2.7+.62*sin(t), 0),
                  (x+.46*cos(t), 2.7+.46*sin(t), 1.72), .085)


def station(g, section):
    # Indicative bench equipment. Charts and cards remain blank grids.
    table(g)
    g.box('staff', -2.5, -.22, 3, 1.85, 1.3, .16)
    g.box('brass', -2.5, -.22, 3.17, 1.5, .06, .035)
    if section in ('ANTHROPOLOGY', 'DEVELOPMENT'):
        g.box('oak', 2.1, 0, 3, 3, 2.3, .26)
        for x in (1, 3.2):
            g.cyl('brass', x, 0, 3.27, .095, 3.6, 10)
        for z in (4.9, 6.52):
            g.box('brass', 2.1, 0, z, 2.4, .3, .14)
        g.box('walnut', -.42, 0, 3, .12, 1, 2.8)
        for x in (-5.6, 5.6):
            g.box('oak', x, 0, 0, 2, 2.6, .4)
            g.box('staff', x, .53, .4, .6, .4, 7)
            g.box('walnut', x, -.02, 5.3, 1.2, 1.65, .15)
            for t in range(14 if g.fast else 42):
                g.box('ink', x, .312, .55+t*(.48 if g.fast else .16),
                      .39 if t%3==0 else .2, .03, .025)
    else:
        # Brass stands, horizontal optical instrument and recording drum.
        for x in (-.25, 2.7):
            g.cyl('steel', x, 0, 3, .68, .16)
            g.cyl('brass', x, .2, 3.1, .09, 2.75)
            g.box('walnut', x, 0, 3.9, 1, 1, .13)
        g.cyl('staff', 2.7, .2, 4.1, .52, 1.37)
        for z in (4.07, 5.48):
            g.cyl('brass', 2.7, .2, z, .55, .08)
        g.rod('brass', (-.2, .2, 5.1), (-.2, -1.1, 5.8), .2)
        g.rod('ink', (-.2, -1.1, 5.8), (-.2, -1.3, 5.91), .14)
        g.rod('steel', (1.32, 0, 3.1), (2.55, -.34, 4.91), .05)
    for side in (-1, 1):
        c = g.at(side*7.72, 1, 0, angle=-side*pi/2)
        c.box('oak', 0, 0, 3.8, 6.6, .16, 4.8)
        c.box('staff', 0, -.1, 4, 6.25, .08, 4.4)
        c.box('blue', 0, -.15, 7.8, 5.8, .025, .12)
        if not g.fast:
            for i in range(10):
                c.box('lead', 0, -.15, 4.4+.34*i, 5.7, .015, .017)
                c.box('lead', -2.7+.6*i, -.16, 4.4, .018, .015, 3.1)


def bird(g, color):
    for x in (-.1, .1):
        g.rod('bronze', (x-.09, 0, 0), (x, 0, .5), .027)
    g.oval(color, .04, 0, .65, .65, .24, .35, 8)
    g.oval('ink', .52, 0, .98, .255, .2, .23, 8)
    g.extrude('brass', [(.72,.94), (1.09,.98), (.72,1.04)], 0, .08)
    g.extrude('steel', [(-.48,.55), (-1.2,.75), (-.48,.68)], 0, .22)
    if not g.fast:
        for k in (-1, 1):
            g.oval('staff', .58, .185*k, 1.02, .043, .03, .043, 6)
            g.oval('blue', -.14, k*.205, .66, .51, .075, .19, 8)


def tall_case(g, kind):
    """Framed glass fronts, stepped bases and cornices after DC-238."""
    g.box('oak', 0, 0, .18, 11.9, 3.48, 1.64)
    g.box('walnut', 0, 0, 0, 12.2, 3.72, .26)
    if kind == 'double-sided jars':
        kind = 'jars'
        g.box('caseglass', 0, 1.58, 2, 11.72, .036, 5.31)
        for x in (-5.88,-1.96,1.96,5.88):
            g.box('oak', x, 1.62, 2, .18, .24, 5.33)
            g.box('brass', x, 1.75, 2, .036, .03, 5.31)
        for x in (-3.92,0,3.92):
            g.box('walnut', x, 1.755, .43, 3.43, .12, 1.09)
            g.box('oak', x, 1.82, .53, 3.2, .05, .89)
    else:
        g.box('celadon', 0, 1.58, 2, 11.78, .16, 5.42)
    for z, w, d, h in ((1.76,12.36,3.8,.32), (7.3,12,3.6,.24), (7.53,12.45,3.88,.18)):
        g.box('walnut', 0, 0, z, w, d, h)
    for x in (-5.88, -1.96, 1.96, 5.88):
        g.box('oak', x, -1.62, 2, .18, .24, 5.33)
        if not g.fast:
            g.box('brass', x, -1.75, 2, .036, .03, 5.31)
    for side in (-1, 1):
        g.box('caseglass', side*5.86, 0, 2, .042, 3.22, 5.29)
    g.box('caseglass', 0, -1.61, 2, 11.66, .036, 5.28)
    for j in range(3):
        z = 2.08+1.72*j
        g.box('sash', 0, 0, z, 11.64, 3, .085)
        for i, x in enumerate((-3.92, 0, 3.92)):
            q = g.at(x, 0, z+.09, mirror=(j+i)%2==1)
            q.box('marble', 0, -1.17, 0, .87, .12, .31)
            if g.fast and (j == 1 or i!=1):
                q.box('bronze', 0, 0, 0, 1.3, .58, .76)
            elif kind == 'birds':
                bird(q, ('rose', 'silver', 'oak')[(j+i)%3])
            elif kind == 'jars':
                for x in ((0,) if g.fast else (-.92,0,.92)):
                    q.lathe('skyglass', x, 0, [(.32,0),(.37,.06),(.37,.91),(.27,1.05),(.27,1.18)], 9)
                    q.cyl('brass', x, 0, 1.18, .31, .1, 8)
                    q.box('staff', x, -.36, .29, .36, .028, .36)
            else:
                q.oval('limestone', 0, .1, .5, .64, .27, .53, 8)
                if not g.fast:
                    q.chain('brass', [(.041*k*cos(.64*k), -.15, .5+.033*k*sin(.64*k))
                                     for k in range(16)], .045, 4)
    for x in (-3.92, 0, 3.92):
        g.box('walnut', x, -1.755, .43, 3.43, .12, 1.09)
        g.box('oak', x, -1.82, .53, 3.2, .05, .89)


def low_case(g, kind):
    for x in (-5.5, 5.5):
        for y in (-1.31, 1.31):
            g.box('oak', x, y, 0, .29, .29, 2.67)
    g.box('walnut', 0, 0, 2.5, 11.7, 3.26, .71)
    g.box('slate', 0, 0, 3.21, 11.56, 3.1, .12)
    for x in (-5.78, -1.94, 1.94, 5.78):
        g.box('oak', x, 0, 3.18, .15, 3.2, .55)
    for y in (-1.55, 1.55):
        g.box('walnut', 0, y, 3.17, 11.7, .16, .52)
    g.box('caseglass', 0, 0, 3.62, 11.53, 3.05, .045)
    for i in range(3):
        x = 3.84*(i-1)
        g.box('square', x, 0, 3.33, 3.21, 2.51, .03)
        if kind == 'papers':
            g.box('marble', x-.3, 0, 3.37, 1.53, 2.16, .025)
            g.box('red', x+.93, -.74, 3.37, .49, .51, .04)
            continue
        for j in range(1 if g.fast else 3):
            for k in range(2 if g.fast else 4):
                u = x+(.75*k-1.125 if not g.fast else k-.5)
                v = (.72*j-.72 if not g.fast else 0)
                if kind == 'coins':
                    g.cyl('brass' if j==0 else 'silver', u, v, 3.37, .26, .074, 9)
                elif kind == 'stamps':
                    g.box(('blue','rose','skyglass')[(j+k+i)%3], u, v, 3.37, .46, .57, .02)
                else:
                    g.oval('sash' if k%2 else 'rose', u, v, 3.44, .24, .16, .07, 6)


def octopus(g):
    """Suspended model seen from below in AP-154. Vary the return of every arm."""
    g.oval('rose', 0, 0, .69, 1.32, 1.19, 1.47, 22)
    g.oval('shadowstone', 0, 0, -.03, 1.29, 1.3, .71, 20)
    for sign in (-1, 1):
        g.oval('rose', -1.02, sign*.73, .52, .39, .38, .38)
        g.oval('brass', -1.32, sign*.75, .51, .14, .24, .21)
        g.oval('ink', -1.445, sign*.75, .51, .060, .215, .077)
        g.rod('steel', (0, sign*.72, .7), (sign, sign*.72, 6.24), .02)
    for k in range(8):
        a = tau*k/8+.31
        arm = g.at(angle=a)
        rings, mesh = [], []
        n, segments = (6, 18) if g.fast else (12, 58)
        bend = (1 if k%2 else -1) * (1.33+.42*cos(k*3.4))
        def p(t):
            r = .72 + 8.7*t - 3.88*t**5 + .28*sin(t*9+k)
            v = bend*sin(6.8*t-.82)*t + sin(k+4*t)*.48*t
            h = -.11 - .77*sin(t*5.8) + .83*sin(k*3.46+t*7)*t + .7*t*sin(t*14+k)
            # Fine returned tips curl toward or away from the lens.
            w = max(0, (t-.67)/.33)
            r += .26*sin(w*tau)
            v += .49*(cos(w*tau)-1)
            h += (.94 if k%2 else -.76)*sin(tau*w)
            return (r, v, h)
        for i in range(segments+1):
            t = i/segments
            pt = p(t)
            r = .46*(1-t)**1.26+.026
            dx, dy, dz = (u-v for u,v in zip(p(t+.001), p(t-.001)))
            w, l = hypot(dx,dy), hypot(dx,dy,dz)
            # Unit tangent to the horizontal circle and the downward normal.
            u = (-dy/w, dx/w, 0)
            v = (dx*dz/(w*l), dy*dz/(w*l), -w/l)
            def surface(angle, radius):
                return tuple(q+radius*(b*cos(angle)+c*sin(angle)) for q,b,c in zip(pt,u,v))
            rings.extend(surface(j*tau/n, r) for j in range(n))
            if i:
                for j in range(n):
                    m=(i-1)*n+j
                    nxt=(i-1)*n+(j+1)%n
                    mesh.append((m, m+n, nxt+n, nxt))
            if i%2==0 and 3 <= i < segments-3 and not g.fast:
                for f in (-.44, .44):
                    arm.rod('limestone', surface(pi/2+f, r*.93), surface(pi/2+f, r*1.19),
                            min(.119, r*.38), 7)
        mesh.append(tuple(range(n)))
        mesh.append(tuple(reversed(range(segments*n, (segments+1)*n))))
        arm.mesh('rose' if k%3 else 'shadowstone', rings, mesh, True)


def board(g):
    g.box('blue', 0, 0, 0, 12.3, .18, 1.14)
    for z in (0, 1.13):
        g.box('warmgold', 0, 0, z, 12.44, .25, .073)


def ontario(g):
    # Dark rectangular nameboard and high crest, the arms are unresolved.
    for x in (-5.42, 5.42):
        g.box('walnut', x, 0, 0, .21, .21, 8.21)
        g.oval('warmgold', x, 0, 8.39, .23, .23, .3)
    g.box('blue', 0, 0, 6.89, 11.33, .34, 1.72)
    g.arc('brass', 0, 0, 8.55, 1.94, .16, .36)
    g.extrude('blue', [(2,8.55),(1.7,9.44),(.75,10.28),(-.75,10.28),
                       (-1.7,9.44),(-2,8.55)], 0, .25)
    g.extrude('warmgold', [(0,8.65),(.77,9.26),(.77,9.96),(-.77,9.96),(-.77,9.26)],
              -.155, .13)


def history_frame(g):
    for x in (-5.6, 5.6):
        g.box('walnut', x, 0, 0, .25, .25, 7.71)
    g.box('oak', 0, 0, 3.1, 11.5, .19, 4.61)
    for i in (-4, 0, 4):
        g.box('blue', i, -.11, 3.54, 3.31, .13, 3.71)
        g.box('square', i, -.18, 3.8, 2.97, .07, 3.18)
        g.box('marble', i, -.22, 3.95, 2.52, .06, 2.9)
        g.box('warmgold', i, -.26, 6.38, 1.92, .03, .17)


def convex(g):
    # Lattin's birds behind convex glass covers, described on T-259.
    g.box('walnut', 0, .3, 0, 12, .33, 7.71)
    for i in (-4,0,4):
        for j in (2.4,5.63):
            u = g.at(i, .08, j)
            u.arc('brass', 0, 0, 0, 1.43, .13, .25, 0, tau, 28)
            u.rod('celadon', (0,-.012,0), (0,.09,0), 1.44, 22)
            u.box('oak', 0, -.3, -.71, 1.59, .41, .11)
            bird(u.at(0,-.43,-.6, mirror=j>4), 'rose' if i==0 else 'silver')
            u.oval('caseglass', 0, 0, 0, 1.47, 1.04, 1.47, 18)


def forest(g):
    # The Pennsylvania tableau is described as birds and mammals in an
    # artificial forest. Trees, mounts and silhouettes here are interpretive.
    g.box('walnut', 0, 0, 0, 12.32, 5.78, 1.2)
    g.box('slate', 0, 0, 1.2, 12.55, 5.9, .15)
    g.box('skyglass', 0, 2.55, 1.3, 12, .18, 6.41)
    for i, x in enumerate((-4.92, -1.78, 1.41, 4.73)):
        y = .79 if i%2==0 else -.15
        h = 5.84+.58*sin(3*i+2)
        g.lathe('oak', x, y, [(.57,1.3),(.34,1.84),(.15,h+1)], 8)
        for j in range(4):
            t = j*2.4
            z = h-.61*j
            g.rod('walnut', (x,y,z), (x+1.36*cos(t),y+1.22*sin(t),z+.59), .104)
            g.oval('celadon' if j%2==0 else 'slate', x+1.18*cos(t),y+1.26*sin(t),z+1.04,
                   1,1,.86,6)
        bird(g.at(x-.41,y-1.12,h-1.11),'silver')
    # Small four-legged mount on the glassed-in verge.
    q = g.at(.4,-1.68,1.35)
    q.oval('oak', 0, 0, .84, 1.19,.31,.47)
    q.oval('oak', 1.02, 0, 1.09,.48,.3,.29)
    q.oval('ink', 1.47, 0, 1.09,.091,.112,.072)
    for side in (-1,1):
        q.extrude('walnut', [(.75,1.25),(1.05,1.28),(.87,1.58)], side*.14, .09)
        for u in (-.75,.75):
            q.rod('oak', (u+.1,side*.22,0),(u,side*.22,.66),.098)
    q.rod('oak', (-.9,0,.89),(-2.32,0,.38),.242)
    for x in (-5.88,5.88):
        g.box('walnut', x, -2.62, 1.3, .2,.22,6.41)
    g.box('caseglass', 0,-2.6,1.35,11.68,.05,6.36)
    g.box('oak', 0,0,7.52,12.45,5.79,.19)


def build(s):
    def add(layer, name, fn, refs, x, y, z=0, a=0, note=''):
        s.part(layer, name, fn, refs, x, y, Z+z, tilt=a, note=note)

    def title(layer, label, x, y, z, a, refs, size=.71, plaque=True):
        if plaque:
            add(layer, 'Gallery • cornice nameboard', board, refs, x, y, z-.56, a)
        s.sign(layer, label, x+.14*sin(a), y-.14*cos(a), Z+z,
               size, a, 'gilding', refs)

    add(LAB, 'North gallery • offices and eight alcoves', partitions, NORTH, 0, 0,
        note='Plan A1–E15. Heights, joinery, wall returns and secondary doors are approximations.')
    # The foldout labels both final bays Development. Flinn (p. 53)
    # identifies Harvard’s display in the last of these spaces.
    for i, kind in enumerate(['ANTHROPOLOGY']*3 + ['NEUROLOGY'] +
                             ['PSYCHOLOGY']*2 + ['DEVELOPMENT']*2):
        x = -40+16*i
        add(LAB, 'Instrument table • '+kind, lambda g: station(g,kind), NORTH, x, 186,
            note='Representative brass apparatus and blank charts. The catalogue records the sections and functions.')
        title(LAB, kind if i!=7 else 'HARVARD', x, 175.71, 8.28, 0, NORTH, .76, False)
        add(LAB, 'Lab • reading desk', reading, NORTH, x, 199)
    for x,y,a in [(-55,197,0),(-72,199,0),(-100,199,0),(-119,199,0),
                  (-104,183,pi/2),(-102,168,pi/2),(-119,147,pi/2),
                  (118,200,-pi/2),(118,183,-pi/2),(118,170,-pi/2),
                  (118,151,-pi/2),(118,136,-pi/2),(90,188,-pi/2),(90,200,-pi/2)]:
        add(LAB, 'Library and offices • desks and stools', reading, NORTH, x,y,a=a)
    for x,y,a,label in [(-55,187.55,0,'DR. BOAS'),(-72,191.65,0,'LABORATORY'),
                        (-103,175.65,0,'RECEPTION'),(-119,137.64,0,'GUARDS'),
                        (-95.65,168,pi/2,'JANITOR'),(107.13,145,-pi/2,'OFFICE'),
                        (107.13,176,-pi/2,'CONFERENCE'),(107.13,199,-pi/2,'WORK ROOM')]:
        title(LAB, label, x,y,8.23,a,'D1-Gallery')

    # West and east: rows between columns. Outer tall cases and lower island cases.
    # The directory identifies occupants by gallery, not by individual bay.
    def specimen(layer, kind, refs, x, y, angle, label=None):
        add(layer, 'Display • '+kind, lambda g: tall_case(g,kind), refs, x,y,a=angle,
            note='General type from DC-238. Specimens, finishes and exact bay are illustrative.')
        if label:
            title(layer, label, x, y, 8.27, angle, refs, min(.84,16/len(label)))
    def tray(layer, kind, refs, x,y,a):
        add(layer, 'Island vitrine • '+kind, lambda g: low_case(g,kind), refs, x,y,a=a)
    states = {0:'MAINE', 2:'NEW YORK', 5:'INDIANA', 6:'OHIO', 9:'MISSOURI',
              10:'NORTH DAKOTA', 12:'COLORADO', 14:'AGASSIZ ASSOCIATION'}
    history = {0:'OHIO', 3:'HISTORY', 6:'POSTAGE STAMPS', 9:'COINS', 12:'NATURALISTS’ SUPPLIES'}
    east = 'T-259 D1-1092 D1-1093'
    west = 'T-258 D1-1092 D1'
    for i in range(17):
        y = 120-i*16
        if abs(y) < 12:
            continue
        if i<16:
            if i in (3,4):
                add(DISP, 'Lattin • convex glazing' if i==3 else 'Pennsylvania • artificial forest',
                    convex if i==3 else forest, east, 121,y,a=-pi/2,
                    note='Kinds of exhibits after T-259. Trees, specimens, finish and case geometry inferred.')
                title(DISP, 'LATTIN' if i==3 else 'PENNSYLVANIA', 121,y,8.27,-pi/2,east)
            else:
                kind = ('birds','jars','fossils')[i%3]
                specimen(DISP, kind, SCI, 121,y,-pi/2, states.get(i))
            tray(DISP, 'shells', SCI, 103,y, -pi/2)
            if i not in (9,10,11,12):
                specimen(DISP, ('birds','fossils')[i%2], SCI, 92,y,-pi/2)
        if i<14:
            kind = 'papers' if i < 6 else ('stamps' if i<8 else ('coins' if i<11 else 'shells'))
            tray(DISP, kind, west, -103,y,pi/2)
            if i in history:
                title(DISP, history[i], -121,y,8.27,pi/2,west,.69)
            if i<10:
                add(DISP, 'Historical gallery • wall mount', history_frame, west, -121,y,a=pi/2)
                add(DISP, 'Historical gallery • tables', reading, west, -117,y,a=pi/2)
            elif i in (10,11):
                specimen(DISP, 'birds', west, -121,y,pi/2,'BOEHM' if i==10 else None)
            else:
                specimen(DISP, 'jars', SCI, -121,y,pi/2)
            tray(DISP, kind, west, -92,y,pi/2)
    add(DISP, 'Ontario • framed header', ontario, 'AP-152', 91,-56,a=-pi/2,
        note='The photograph shows ONTARIO at the gallery edge. Crest, stall dimensions and bay are approximate.')
    s.sign(DISP, 'ONTARIO', 90.79, -56, Z+7.76, 1.46, -pi/2, 'staff', 'AP-152')
    # South display, leaving the front and flanks of the mount accessible.
    add(WARD, 'Suspended octopus', octopus, 'AP-154', -8,-184,13,
        note='The photograph shows the spread arms above the cases beside the mammoth. Curves, size and color inferred.')
    for i in range(16):
        x = i*16-120
        specimen(WARD, ('jars','fossils','birds')[i%3], SOUTH, x,-201,pi,
                 'ROCHESTER, N. Y.' if i in (4,11) else None)
        if abs(x)>24:
            tray(WARD, 'shells', SOUTH, x,-183,pi)
        if abs(x)>24 and (abs(x)>88 or abs(x)<64):
            specimen(WARD, ('jars','birds')[i%2], SOUTH, x,-172,pi,
                     'WARD’S' if abs(x)==40 else None)
    specimen(WARD, 'double-sided jars', SOUTH, -8, -172, 0)
    specimen(WARD, 'double-sided jars', SOUTH, 24, -177, -pi/2)
    for x in (-22, -12, -5):
        tray(WARD, 'shells', SOUTH, x,-184,pi/2)
