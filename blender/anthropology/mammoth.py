"""Ward’s mounted mammoth. Shape after The Dream City, plate DC-238.

Model the display as seen in 1893. The pose and broad swept tusks are those of
the exhibit. They should not be used as a modern paleontological reference.
Foot coordinates are relative to the mount's sole plane. +X is the head.
"""
from math import sin, cos, pi, tau, hypot, atan
from random import Random

LAYER = '09 • Ward’s mammoth'
SOURCES = 'DC-238 AP-154 D1-1092'

# Sections perpendicular to the spine. Each gives x, half girth, lower and upper z.
SECTIONS = [
    (-10.6, .18, 8.4, 9.2), (-10.45, .91, 7.05, 10.36),
    (-9.9, 1.85, 6.12, 11.27), (-9, 2.61, 5.47, 12.13),
    (-7.91, 3.16, 5.06, 12.86), (-6.4, 3.49, 4.67, 13.53),
    (-4.8, 3.57, 4.56, 14.17), (-3.2, 3.45, 4.61, 14.62),
    (-1.87, 3.33, 4.97, 14.73), (-.68, 3.20, 5.3, 14.24),
    (.58, 2.84, 5.95, 13.87), (1.27, 2.44, 7.4, 14.76),
    (2.02, 2.28, 8.22, 15.65), (2.92, 2.14, 8.39, 15.97),
    (3.69, 2.08, 8.57, 15.89), (4.28, 1.72, 8.8, 15.49),
    (4.51, 1.37, 9.1, 14.48), (4.71, 1.13, 9.72, 13.95),
    (4.91, .73, 10.7, 13.16), (4.99, .15, 11.73, 12.62)
]


def interpolate(rows, u):
    i = min(int(u), len(rows)-2)
    t = u-i
    p, a, b, q = rows[max(0,i-1)], rows[i], rows[i+1], rows[min(len(rows)-1,i+2)]
    return tuple(y + t*.5*((z-x) + t*((2*x-5*y+4*z-r) + t*(3*(y-z)+r-x)))
                 for x,y,z,r in zip(p,a,b,q))


def samples(rows, segments):
    return [interpolate(rows, i/segments) for i in range((len(rows)-1)*segments)] + [rows[-1]]


def join(g, mat, rings):
    n = len(rings[0])
    last = (len(rings)-1)*n
    faces = [(j+i, j+(i+1)%n, j+n+(i+1)%n, j+n+i) for j in range(0,last,n) for i in range(n)]
    faces.extend([tuple(reversed(range(n))), tuple(range(last,last+n))])
    g.mesh(mat, [pt for ring in rings for pt in ring], faces, True)
    g.data[3][-2:] = [False, False]


def tube(g, mat, path, n, divisions):
    """Transport a normal along a tapering centerline, avoiding pole flips."""
    rows = samples(path, 1 if g.fast else divisions)
    n = max(5,n//2) if g.fast else n
    rings = []
    u = (0,1,0)
    for i, (x,y,z,r) in enumerate(rows):
        dif = [b-a for a,b in zip(rows[max(i-1,0)][:3], rows[min(i+1,len(rows)-1)][:3])]
        dx,dy,dz = [v/hypot(*dif) for v in dif]
        dot = dx*u[0]+dy*u[1]+dz*u[2]
        ux,uy,uz = u[0]-dot*dx,u[1]-dot*dy,u[2]-dot*dz
        length = hypot(ux,uy,uz)
        ux,uy,uz = u = (ux/length,uy/length,uz/length)
        v = (dy*uz-dz*uy,dz*ux-dx*uz,dx*uy-dy*ux)
        rings.append([tuple(c+r*(a*cos(t)+b*sin(t)) for c,a,b in zip((x,y,z),u,v))
                      for t in (tau*k/n for k in range(n))])
    join(g, mat, rings)


def outline(row, angle):
    x,width,low,top = row
    # Flatten the sides of the belly slightly.
    y = width*cos(angle)*(1+.165*sin(angle)**2)
    return x,y,(low+top)/2 + (top-low)/2*sin(angle)


def torso(g):
    n = 20 if g.fast else 48
    join(g,'fur',[[outline(row,tau*i/n) for i in range(n)] for row in samples(SECTIONS,1 if g.fast else 3)])
    tube(g,'umber',[(-9.89,0,10.95,.29),(-10.54,0,9.49,.2),(-10.76,.12,7.68,.14),
                    (-10.62,.15,5.31,.1),(-10.7,.08,3.89,.12),(-10.83,0,2.85,.035)],14,4)
    # Lower lip of the mount, behind the trunk in the front view.
    tube(g,'umber',[(2.64,0,9.82,.85),(3.1,0,8.39,.69),
                    (3.71,0,7.94,.41),(3.84,0,7.72,.22)],18,3)
    # Short full brush at the end of the tail.
    for j in range(3 if g.fast else 12):
        a = tau*j/12
        tube(g,'umber',[(-10.7,.08,4.3,.044),(-10.77+.13*cos(a),.1+.13*sin(a),3.5,.074),
                        (-10.85+.24*cos(a),.08+.24*sin(a),2.57+.18*cos(2*a),.012)],7,2)


def legs(g):
    # An offset in each pair gives the mount its stance. From the photograph
    # the front leg on the animal's left is set slightly back.
    for side in (-1,1):
        for front in (True,False):
            x = -.57-.4*side if front else -8.12+.36*side
            y = (2.15 if front else 1.97)*side
            # Height, departure from foot center, outer offset, forward and lateral radii.
            profile = [
                (0, .07, 0, 1.06,.87),(.083, .08, 0, 1.12, .91),(.29, .03,0,1.07,.9),
                (.58,-.063,0, .93,.84),(.88,-.088,-.02,.87,.8),
                (1.36,-.09,-.04,.9,.81),(2.27,-.1,-.085,.98,.86),
                (3.36,-.18 if front else -.53,-.12,1.09,1),
                (4.2,-.31 if front else -.18,-.18,1.18,1.12),
                (5.22,-.41 if front else .32,-.23,1.34 if front else 1.69,1.18),
                (6.45,-.21 if front else .22,-.38,1.58 if front else 1.94,1.41),
                (7.83,-.05 if front else .11,-.51,1.58 if front else 1.89,1.53),
                (9.32,-.16,-.89,1.58,1.55),(10.4,-.24,-1.13,1.25,1.31),
            ]
            n = 12 if g.fast else 28
            steps = 1 if g.fast else 2
            sole = len(g.data[2])
            join(g,'fur',[[(x+dx+rx*cos(i*tau/n),y+side*dy+ry*sin(i*tau/n),z)
                          for i in range(n)] for z,dx,dy,rx,ry in samples(profile,steps)])
            g.data[2][sole:sole+4*n*steps] = ['umber']*(4*n*steps)
            # Vertical piles, overlapping from the upper thighs to the ankles.
            rng = Random((27 if front else 91)+side)
            for j in range(90 if g.fast else 1940):
                u = rng.uniform(5.2,11.98)
                a = rng.uniform(-pi, pi)
                w = rng.uniform(.08,.14) if g.fast else rng.uniform(.021,.064)
                length = rng.uniform(.58,1.31)
                def pt(v,r,t):
                    z,dx,dy,rx,ry = interpolate(profile,v)
                    return x+dx+(rx+r)*cos(t),y+side*dy+(ry+r)*sin(t),z
                coords = [pt(u,-.033,a-w), pt(u,-.033,a+w),
                          pt(u-length*.45,.057,a+w*.58),pt(u-length*.45,.057,a-w*.58),
                          pt(u-length,.12,a+.042*cos(4*j))]
                g.mesh(rng.choice(['fur']*8+['umber']*4+['tawny']),coords,[(3,2,1,0),(4,2,3)],True)
            for i in (-1,0,1):
                a = i*.49
                tip = g.at(x+.083+1.02*cos(a),y+.85*sin(a),0,a)
                tip.oval('bronze',0,0,.153,.104,.214,.151,12)
            if not g.fast:
                # Short coat draping over the ankle.
                for i in range(52):
                    a = i*tau/52
                    r = g.at(x-.08,y,0,a)
                    d = .83+.044*cos(2*a)
                    r.mesh('umber' if i%4 else 'fur',
                           [(d-.05,-.085,1.8),(d-.05,.085,1.8),(d+.07,.063,.92),
                            (d+.075,-.04,.92),(d+.12,.02,.42+.16*sin(i*3.8))],
                           [(0,3,2,1),(3,4,2)],True)


def coat(g):
    """Layer fine tapered locks, following the shoulders and hanging from the flanks."""
    rng = Random(1893238)
    for side in (-1,1):
        for i in range(330 if g.fast else 5500):
            u = rng.uniform(1.4,14.2)
            a = rng.uniform(-1.28,1.34)
            x,y,z = outline(interpolate(SECTIONS,u),a)
            y *= side
            w = rng.uniform(.12,.22) if g.fast else rng.uniform(.017,.067)
            length = rng.uniform(.48,1.32) * (1.07-.34*sin(a))
            if x>1.72:
                length *= .57
            dx = -.068*length + .079*sin(x*2+z*.71)
            dy = side*(.088+.049*cos(z*.8-x*1.7))
            # Draw locks down close to the spine on the upper flank.
            slope = max(0,sin(a)) * .74
            reach = dy + side*slope*length
            wiggle = .046*sin(x*3.9+z)
            p = [(x-w,y-side*.048,z),(x+w,y-side*.048,z),
                 (x+dx*.36+.6*w+wiggle,y+reach*.63,z-length*.57),
                 (x+dx*.36-.6*w+wiggle,y+reach*.63,z-length*.57),
                 (x+dx,y+reach,z-length)]
            f = [(0,1,2,3),(3,2,4)]
            if side<0:
                f = [face[::-1] for face in f]
            mat = rng.choices(['fur','umber','tawny'],[9,6,1])[0]
            g.mesh(mat,p,f,True)


def ears(g):
    for side in (-1,1):
        # Discrete curved ear flaps. Rim projects forward, cheek is concave.
        edge = [(-1.17,-.12),(-1.1,1.05),(-.67,1.76),(.28,2),
                   (1.06,1.81),(1.43,1.34),(1.49,.42),(1.11,-.44),
                   (.63,-1.04),(.16,-1.42),(-.34,-1.64),(-.97,-1.05)]
        edge = samples([edge[-1]]+edge+edge[:2],2)[2:-3]
        loops = []
        for radius,forward in [(.16,-.23),(.77,-.08),(.97,.065),(1,.23),(.9,.34),(.69,.22),(.37,.04),(.12,-.018)]:
            loop = []
            for yy,zz in edge:
                y,z = yy*radius,zz*radius
                loop.append((1.79-.84*y+.24*z+forward,(2.38+y)*side,12.62+z))
            loops.append(loop if side<0 else loop[::-1])
        join(g,'umber',loops)
        for i in range(3 if g.fast else 13):
            u = (i+.5)/13
            tube(g,'fur',[(2.53,1.76*side,12.2,.057),(2.1-.57*u,(2.43+.52*u)*side,12.46-u,.12),
                          (1.81-.61*u,(2.65+.4*u)*side,11.42-u*.31,.023)],8,3)
        # Fur at the temples and brows, overhanging each socket.
        rng = Random(44+side)
        for i in range(22 if g.fast else 600):
            u = rng.uniform(12.9,16.23)
            a = rng.uniform(.12,1.35)
            x,y,z = outline(interpolate(SECTIONS,u),a)
            if abs(x-3.9)<.55 and z<13.82:
                continue
            y *= side
            w = .098 if g.fast else rng.uniform(.018,.051)
            length = rng.uniform(.27,.69)
            taper = side*(.121+.3*length*sin(a))
            p = [(x-w,y-.023*side,z),(x+w,y-.023*side,z),
                 (x+.087+w,y+taper*.83,z-length*.66),(x+.087-w,y+taper*.83,z-length*.66),
                 (x+.11+.04*cos(i),y+taper,z-length)]
            f = [(0,1,2,3),(3,2,4)]
            if side<0:
                f = [face[::-1] for face in f]
            g.mesh(rng.choice(['fur','umber','fur']),p,f,True)
        # Eye, brow and upper lid.
        e = g.at(3.96,1.66*side,12.76,angle=side*.63)
        e.oval('umber',0,0,0,.36,.32,.28,20)
        e.oval('ink',.2,.2*side,.026,.148,.177,.139,16)
        e.oval('ivory',.301,.307*side,.07,.027,.027,.027,8)
        tube(e,'fur',[(-.37,.02*side,.14,.172),(-.062,.256*side,.256,.173),
                      (.254,.219*side,.21,.107),(.41,.025*side,.07,.055)],12,4)


def proboscis(g):
    # Banding on the trunk is especially pronounced in DC-238.
    line = [
        (4.004,0,14.11,.63),(4.246,0,13.29,1.159),(4.38,0,12.4,1.297),
        (4.497,0,11.02,1.305),(4.55,-.06,9.7,1.102),
        (4.61,-.11,8.3,1.039),(4.6,-.17,6.9,.989),
        (4.62,-.18,5.27,.846),(4.63,-.16,3.97,.736),
        (4.68,-.13,2.71,.562),(4.76,-.16,1.81,.41),
        (4.98,-.16,1.32,.316),(5.21,-.2,1.074,.268)
    ]
    rings = []
    n = 12 if g.fast else 28
    for i in range(29):
        for step, bulge in ([(0,-.052),(.42,.027)] if g.fast else
                            [(0,-.059),(.2,.006),(.44,.032),(.71,.024),(.87,-.006)]):
            u=(i+step)/29*(len(line)-1)
            x,y,z,r = interpolate(line,u)
            t = max(0,min(1,(u-9)/3))
            rings.append([(x+(r+bulge)*cos(a)*cos(t*.96),
                           y+(r+bulge)*sin(a),z+.042*sin(a*3+i*.99)+(r+bulge)*cos(a)*sin(t*.96))
                          for a in (tau*k/n for k in range(n-1,-1,-1))])
    join(g,'umber',rings)
    if not g.fast:
        for sign in (-1,1):
            g.oval('ink',5.22,-.2+sign*.113,1.052,.089,.065,.062,12)


def tusks(g):
    # Six feet of advance beyond the sockets. The developed lengths and
    # transverse offsets are estimates, particularly the returned tips.
    for side in (-1,1):
        def points(rows):
            return [(x,side*y,z,r) for x,y,z,r in rows]
        tube(g,'fur',points([(2.83,1.3,11.91,.91),(3.64,1.39,10.87,1.09),
                             (4.18,1.44,9.92,.864),(4.64,1.53,9.12,.675)]),24,4)
        tube(g,'ivory',points([(4.5,1.53,9.38,.574),(5.07,1.67,8.35,.595),
                               (5.88,2.06,7.22,.583),(6.92,2.93,6.47,.536),
                               (7.97,4.38,6.32,.516),(8.99,5.92,7.02,.464),
                               (9.78,7.03,8.37,.4),(10.39,7.6,10.01,.329),
                               (10.72,7.36,11.58,.242),(10.77,6.54,12.56,.152),
                               (10.58,5.49,13.18,.078),(10.19,4.89,13.34,.022)]),28,5)


def setting(g):
    # Light square-edged plinth, open double rails, and narrow sloping signboard.
    for z,w,d,h,m in [(0,15.2,7.4,.47,'limestone'),(.47,15.56,7.8,.095,'staff')]:
        g.box(m,-3.12,0,z,w,d,h)
    for side in (-1,1):
        for x in (-12.8,-6.4,0,6.4,12.8):
            g.box('bronze',x,side*8.5,0,.124,.139,2.78)
        for y in (-4.25,0,4.25):
            g.box('bronze',12.8*side,y,0,.124,.139,2.78)
        for z in (1.08,2.78):
            g.box('oak',0,side*8.5,z,25.82,.183,.131)
            g.box('oak',12.8*side,0,z,.183,16.803,.131)
    board = g.at(10.4,1.3,0,pi/2)
    for side in (-1,1):
        board.box('brass',1.32*side,0,0,.082,.082,2.82)
    board.extrude('walnut',[(-1.6,0),(1.6,0),(1.6,.08),(-1.6,.08)],0,.13)
    board.at(angle=pi/2).extrude('walnut',[(-.85,2.45),(.85,3.11),(.85,3.18),(-.85,2.52)],0,3.14)
    for side in (-1,1):
        board.rod('brass',(side*1.508,-.78,2.55),(side*1.508,.78,3.153),.016,6)
        board.rod('brass',(-1.508,side*.78,2.853+side*.302),(1.508,side*.78,2.853+side*.302),.016,6)
    for z in (2.22,2.38):
        board.box('brass',0,0,z,2.77,.075,.049)


def build(s):
    anchor = (8,-182,18)
    s.part(LAYER,'Ward’s • Plinth, railing and placard',setting,SOURCES,*anchor,tilt=pi/2,
           note='Profile and pale finish after the photograph. Railing extents and label inferred.')
    # Label line breaks are illegible in DC-238. Text comes from its caption
    # and the Directory. The label is editable and separate from the mount.
    pitch = atan(.66/1.7)
    for line,size,offset in [('THE GREAT SIBERIAN MAMMOTH',.155,.33),
                             ('WARD’S NATURAL SCIENCE ESTABLISHMENT',.116,-.09),
                             ('ROCHESTER, N. Y.',.107,-.4)]:
        if s.fast and offset<0:
            continue
        label = s.sign(LAYER,line,6.7,-171.59-offset*cos(pitch),20.868+offset*sin(pitch),
                       size,pi,'staff',SOURCES)
        label.rotation_euler.x = pitch
        label['interpretation'] = 'Wording after DC-238 and D1-1092. Original text unresolved.'
    for name,func in [('Body and tail',torso),('Stance and feet',legs),('Ears and eyes',ears),
                      ('Banded trunk',proboscis),('Tusks',tusks),('Guard coat',coat)]:
        s.part(LAYER,'Ward’s mammoth • '+name,func,SOURCES,8,-182,18.565,tilt=pi/2,
               note='Reconstruction of the 1893 mount, 22 × 16 ft. See DC-238 for the original perspective.')
