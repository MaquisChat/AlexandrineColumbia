"""North Pond, federal hall and South Grounds.

Detail fitted to the lot frames of fairHalls.js and satellite.js. All
dimensions are in local feet. Exterior elevations follow the printed views.
Directory citations are inclusive line numbers in references/directory.txt.
"""
from math import cos, sin, pi, sqrt, atan2, hypot, tau

PAIR = (-1, 1)


class Front:
    """Elevation coordinates (u right, v out, z up) facing a visitor."""
    def __init__(self, k, x=0, y=0, a=0):
        self.k, self.x, self.y, self.a = k, x, y, a
        self.c, self.s = cos(a), sin(a)

    def p(self, x, v, z):
        return (self.x + self.c*x + self.s*v, self.y + self.s*x - self.c*v, z)

    def block(self, x, v, z, w, d, h, m):
        self.k.box(*self.p(x, v, z), w, d, h, m, self.a)

    def bar(self, x, v, z, u, h, r, m):
        self.k.rod(self.p(x, v, z), self.p(u, v, h), r, m, n=6)

    def disk(self, x, v, z, r, m, n=20):
        self.k.rod(self.p(x, v-.14, z), self.p(x, v, z), r, m, n=n)

    def band(self, x, v, z, r, thick, m, n=12, spread=pi, joints=0):
        """Radial stone and timber profiles, with or without open joints."""
        for i in range(n):
            a, b = spread*i/n+joints, spread*(i+1)/n-joints
            self.k.face([self.p(x+R*cos(t), v, z+R*sin(t))
                         for t, R in [(a, r), (a, r+thick), (b, r+thick), (b, r)]], m)

    def frame(self, x, v, z, w, h, gauge, m):
        for t in PAIR:
            self.block(x+t*w/2, v, z, gauge, gauge, h, m)
            self.block(x, v, z+t*h/2, w+gauge, gauge, gauge, m)


def arts(k):
    k.site('Palace of Fine Arts', 'The Ionic portico',
           ['P2-060', 'P2-059', 'P2-061', 'D1-875'],
           'From the North Pond, the long colonnades framed the south entrance. The close photograph shows Ionic scrolls, a carved frieze, terrace lamps and planters. The relief figures and railing patterns are interpretations.',
           (100,-307,25), (13,-153,44), 39)
    # P2-059/060. The frontal elevation uses a level passage for S61.
    f = Front(k)
    for z, w, v, h, m in [(51.7,106,169,.74,'ivory'), (52.25,106,169.1,.25,'shade'),
                          (52.9,108,169.38,.68,'white'), (60.8,108,169.65,.47,'ivory'),
                          (61.4,109,170,.56,'shade'), (63.6,111,170,1.15,'ivory')]:
        f.block(0,v-1,z,w,2,h,m)
    # A gabled facing ahead of the existing hipped mass.
    k.prism([(-54,-169.5,64),(54,-169.5,64),(0,-169.5,80.7)],(0,4,0),'stone')
    for s in PAIR:
        f.bar(0,169.85,81,55*s,63.9,.88,'ivory')
        f.bar(0,169.78,78.6,46*s,64.3,.4,'shade')
        f.bar(0,170,78.1,43*s,64.6,.23,'white')
        # Frieze returns and the long pierced parapet above each colonnade.
        for z, h, m in [(39,.65,'shade'), (40,.5,'ivory'), (42.6,1,'white'),
                        (43.4,.48,'granite'), (48,.74,'ivory'), (48.7,.24,'stone')]:
            f.block(129*s,138.8,z,153,1.7,h,m)
        for i in range(10):
            x = s*(60.5+i*15)
            f.block(x,138.85,45.7,2.45,1.48,4.44,'staff')
            for dx in (3.1, 9.45):
                for t in PAIR:
                    f.bar(x+s*(1.2+dx-2.99),138.8,45.7+2*t,x+s*(1.2+dx+2.99),45.7-2*t,.19,'ivory')
        # Side portico Ionic cushions are small at this distance.
        for i in range(10):
            x=s*(63+i*15)
            for t in PAIR:
                f.disk(x+1.65*t,139.05,37.45,1.06,'ivory',12)
                f.disk(x+1.65*t,139.14,37.45,.51,'stone',10)
            k.rod((x,-136,10.1),(x,-136,10.75),2.21,'stone',1.84,16)
            k.fine(True)
            for j in range(11):
                a=j*pi/10
                k.rod((x+1.82*cos(a),-136-1.82*sin(a),10.6),
                      (x+1.5*cos(a),-136-1.5*sin(a),35.84),.091,'ivory',.073,5)
            k.fine(False)
        # A small shrine with paired pilasters on each side of the portico.
        x=62*s
        f.block(x,142,16,11,7,29,'staff')
        f.block(x,145.6,19.7,8,.35,17,'shade')
        for t in PAIR:
            f.block(x+4.33*t,146,19.8,1,1.6,17.5,'ivory')
            f.bar(x,147.35,34.75,x+t*7.2,30.4,.64,'ivory')
        f.block(x,146,29.6,14,4,1.45,'stone')
        k.prism([(x-6.6,-147,30),(x+6.6,-147,30),(x,-147,34.6)],(0,6,0),'staff')
        # Classical draped figure. The photograph does not resolve its subject.
        k.rod((x,-146.2,11.4),(x,-146.3,20),1.86,'ivory',1.06,12)
        k.ball(x,-146.3,21,1.35,1,2,'white')
        k.ball(x,-146.45,23.85,.88,.92,1.14,'ivory')
        for t in PAIR:
            k.rod((x+1.18*t,-146.45,21.65),(x+2*t,-147.25,18.5+t),.53,'ivory',.37,8)
        # Dark fluted standards with milk-glass lanterns.
        for dx in (77,142,211):
            X,Y=s*dx,-159
            for z0, z1, r, R, m in [(0,1.5,1.64,1.64,'granite'),(1.5,2.4,1.4,.85,'bronze'),
                                      (2.4,6,.85,.61,'iron'),(6,6.55,.96,.81,'brass'),
                                      (6.55,19,.48,.32,'iron'),(19,20.6,.5,1.31,'bronze'),
                                      (20.6,23.3,.9,1.15,'opal'),(23.3,24.4,1.42,.14,'bronze')]:
                k.rod((X,Y,z0),(X,Y,z1),r,m,R,8)
            k.ball(X,Y,24.55,.22,.22,.3,'brass')
            for t in PAIR:
                f.bar(X+.24*t,159,16,X+1.08*t,20.5,.1,'bronze')
        for dx in (109,179):
            X,Y=s*dx,-155
            k.rod((X,Y,0),(X,Y,3.75),1.93,'terra',2.9,12)
            k.rod((X,Y,3.65),(X,Y,4.2),3,'clay',3,12)
            for i in range(22):
                a=i*2.4
                k.face([(X-.72*sin(a),Y+.72*cos(a),4),
                        (X+.72*sin(a),Y-.72*cos(a),4),
                        (X+4*cos(a),Y+4*sin(a),7+i%5)],'foliage')
        # Large Ionic shafts, graduated bases and bolection.
        for u in (17,32,47):
            X=s*u
            for z,r,R,h in ((.2,4.87,4.87,.64),(3.42,4.62,4.5,.56),(4,4.69,4.05,1.13),
                            (5.13,3.85,3.32,.65),(45.55,2.75,2.93,.5),(46,2.98,3.42,.67)):
                k.rod((X,-161.7,z),(X,-161.7,z+h),r,'ivory',R,20)
            f.block(X,165.99,48.83,8.66,1.36,.42,'ivory')
            for t in PAIR:
                cx=X+2.84*t
                f.disk(cx,166.66,50,1.02,'stone')
                f.disk(cx,166.8,50,.32,'ivory')
                k.fine(True)
                k.line([(cx+t*(1.55-.034*i)*cos(i*pi/9),
                         -166.91,50+(1.55-.034*i)*sin(i*pi/9)) for i in range(39)],.106,'white',5)
                k.fine(False)
            k.fine(True)
            for j in range(24):
                a=tau*j/24
                k.rod((X+3.09*cos(a),-161.7+3.09*sin(a),5.68),
                      (X+2.57*cos(a),-161.7+2.57*sin(a),45.74),.132,'white',.106,5)
            k.fine(False)
    f.disk(0,169.83,71.22,4.9,'shade')
    f.disk(0,169.99,71.22,4.29,'ivory')
    f.disk(0,170.2,71.22,3.67,'stone')
    for s in PAIR:
        for j in range(7):
            x=s*(6+j*3.43)
            k.prism([(x,-169.95,65.5),(x+3*s,-169.95,65.5),
                     (x+4.7*s,-169.95,72-j*.8)],(0,.64,0),'ivory')
    for i in range(-3,4):
        x=i*14
        for t in PAIR:
            f.block(x+5.94*t,169.47,56.79,.62,.84,7.1,'ivory')
            f.block(x+5.94*t,169.66,59.98,1.33,1,.73,'white')
        k.fine(True)
        for j in range(16):
            a=tau*j/16
            k.ball(x+2.38*cos(a),-169.76,56.7+2.38*sin(a),.19,.14,.19,'ivory',6)
        k.fine(False)
    # Glazed slots in the clerestory and stepped lotus band on the high drum.
    for t in PAIR:
        for i in range(14):
            x=t*(59.7+13.55*i)
            f.block(x,50.58,57,9.5,.54,10,'shade')
            f.block(x,50.91,57,8.6,.27,9.28,'glass')
            for j in (-1,0,1):
                f.block(x+j*2.1,51.14,57,.21,.2,9.28,'ivory')
            f.block(x,51.14,57,8.8,.2,.22,'ivory')
    for z,r,h,m in [(84,36.52,.76,'shade'),(91,36.83,.89,'stone'),
                      (95.7,38.6,.61,'ivory'),(99.65,39.6,.64,'staff')]:
        k.rod((0,0,z),(0,0,z+h),r,m,n=64)
    for i in range(32):
        a=(i+.5)*tau/32
        g=Front(k,a=a)
        g.disk(0,36.4,87.6,2.46,'shade',12)
        g.disk(0,36.67,87.6,1.96,'ivory',12)
        for t in PAIR:
            g.block(1.7*t,39.09,97.98,1.56,1.12,2.61,'stone')


def government(k):
    k.site('U.S. Government','The west arch and octagonal dome',
           ['P2-054','D1-147','D1-150'],
           'The Directory places the principal façade on the west. Compare the eagles, round windows and band of lights in the dome with the view across the lagoon. The dome glazing and the etched postal screen inside are interpretive.',
           (-434,-118,57),(-141,0,62),40)
    # Plate 54 shows tall, paired round-headed lights in the drum.
    for i in range(8):
        g=Front(k,a=pi*i/4)
        g.block(0,54.22,67,45,1.4,1.6,'ivory')
        g.block(0,54.31,91.8,45,1.54,1.22,'stone')
        for x in (-15.75,-9.25,-3,3,9.25,15.75):
            g.block(x,53.94,77.6,4.74,.5,17.87,'shadow')
            g.disk(x,54.21,86.53,2.38,'shadow',12)
            g.band(x,54.36,86.53,2.22,.58,'ivory',10)
            g.block(x,54.38,77.62,.19,.25,17.65,'brass')
            g.block(x,54.45,84.3,5.72,.4,.54,'staff')
            for t in PAIR:
                g.block(x+2.43*t,54.19,77.54,.43,.7,17.78,'stone')
            k.fine(True)
            for j in range(2):
                g.block(x,54.4,74.2+4.75*j,4.65,.32,.28,'stone')
            k.fine(False)
        # Two oculi in each sector of the upper shell. The surface behind
        # slopes inward, so seat these on short projecting drum mouldings.
        for x in (-8.4,8.4):
            k.rod(g.p(x,39.5,127.5),g.p(x,48.55,127.5),4.62,'stone',4.14,18)
            g.disk(x,48.64,127.5,3.72,'ivory')
            g.disk(x,48.81,127.5,3.11,'shadow')
            k.fine(True)
            g.band(x,48.98,127.5,3.17,.88,'staff',16,tau,.03)
            k.fine(False)
        for z, d, w in [(122,49.95,42.1),(133,40.83,34.8)]:
            g.block(0,d-1,z,w,3.2,1.39,'ivory')
        for t in PAIR:
            g.block(+19*t,54.47,65.41,4.16,3.34,1.32,'stone')
            g.block(+19*t,54.5,93.48,4.52,3.16,1.55,'ivory')
        g.block(0,8.95,155.91,1.08,1.19,12.6,'ivory')
    for z,r,R,h,m in ((148,13.45,13.6,2,'slate'),(149.7,13,10.95,1.48,'stone'),
                      (161.56,10.43,10.43,1.13,'white')):
        k.rod((0,0,z),(0,0,z+h),r,m,R,24)
    # West elevation. Additional trabeation echoes the south entry for the
    # existing public walk. Do not glaze the south walk-through opening.
    for west in (True,False):
        g=Front(k,-175 if west else 0,0 if west else -210,-pi/2 if west else 0)
        for z,w,h,v,m in ((58.1,109,.67,2.82,'shade'),(59,111,1.1,2.86,'ivory'),
                          (61.81,113,1.03,3.48,'staff'),(27.76,105,1.36,2.09,'stone')):
            if z<36:
                for s in PAIR:
                    g.block(s*35,v-1,z,36,2.33,h,m)
            else:
                g.block(0,v-1,z,w,2.7,h,m)
        spring,r=(34,16) if west else (36,15)
        g.band(0,2.49,spring,r+1.37,2.66,'shade',22)
        g.band(0,2.59,spring,r+1.44,2.45,'ivory',21,pi,.008)
        for t in PAIR:
            g.block(t*(r+1.96),1.95,spring/2,2.35,1.31,spring,'stone')
            g.block(t*(r+1.93),2.28,spring,4.3,2.32,1.25,'ivory')
            x=t*35
            g.disk(x,1.54,21.46,5.94,'stone')
            g.disk(x,1.69,21.46,5.28,'ivory')
            g.disk(x,1.84,21.46,4.62,'shadow')
            g.band(x,1.98,21.46,3.96,.47,'bronze',18,tau)
            g.block(x,1.1,12.5,14,1,5.4,'staff')
            g.block(x,1.47,14.86,15,1.4,.66,'stone')
            for dx in (-3.4,3.4):
                g.block(x+dx,1.86,9.75,5,.58,9,'glass')
                g.frame(x+dx,2.27,9.75,5.1,9,.49,'ivory')
                g.block(x+dx,2.23,10.72,5.1,.3,.35,'white')
                g.block(x+dx,2.29,9.75,.25,.36,9.1,'ivory')
            for dx in (-2.21,2.21):
                g.block(x+dx,1.18,36.5,.39,.54,13,'stone')
            # Distinct spread wing, primary feathers and head in silhouette.
            X=t*36
            k.rod(g.p(X,-4,64),g.p(X,-4,68),1.94,'bronze',1.68,10)
            k.ball(*g.p(X,-2.65,69.2),1.3,1.3,1.45,'bronze',10)
            k.rod(g.p(X,-1.7,69.39),g.p(X+t*1.07,-.27,68.89),.6,'brass',.08,7)
            for s in PAIR:
                for j in range(6):
                    k.rod(g.p(X+2*s,-2.91,67.4),g.p(X+s*(9.3-.73*j),-3,69.17+1.31*j),
                          .91,'bronze',.11,6)
            for u in [22,46]:
                px=t*u
                for z,R in ((6.83,3),(7.64,2.46),(42.14,2.69),(43.15,3.03)):
                    k.rod(g.p(px,2,z),g.p(px,2,z+.65),R,'stone',R,16)
                k.fine(True)
                for j in range(9):
                    a=pi*j/8
                    k.rod(g.p(px+2*cos(a),2+2*sin(a),8.17),
                          g.p(px+1.67*cos(a),2+1.67*sin(a),41.96),.098,'white',.084,5)
                k.fine(False)
            pitch=23.2 if west else 16.2
            for i in range(4):
                dx=t*(56+pitch*(i+.5))
                g.block(dx,-14.6,21.5,pitch,2.2,2.1,'stone')
                g.block(dx,-14.55,44.75,pitch,2,1.28,'ivory')
                for j in (-1,0,1):
                    u=dx+j*pitch*.123
                    g.block(u,-14.86,12,.34,.51,13,'ivory')
                    g.block(u,-14.86,30,.34,.51,12.1,'white')
                k.fine(True)
                for j in range(1,8):
                    a=pi*j/8
                    level=44-.36*pitch
                    g.bar(dx,-14.91,level,dx+.36*pitch*cos(a),level+.36*pitch*sin(a),.119,'bronze')
                k.fine(False)
        if west:
            for x in range(-12,13,4):
                g.block(x,1.93,19.52,.48,.36,29,'bronze')
            for z in range(7,33,5):
                g.block(0,1.94,z,31.5,.52,.46,'bronze')
            for j in range(1,12):
                a=j*pi/12
                g.bar(0,1.96,34,16*cos(a),34+16*sin(a),.21,'bronze')
            for i in range(32):
                g.block((i-15.5)*3.25,2,60.5,1.13,1.38,.9,'white')


    # D1 16369–78. Recessed quartered oak, bronze grilles and tiny
    # suggestions of the etched steamship and railway mail car.
    f=Front(k,-31,-134)
    for i in range(-3,4):
        x=i*5.48
        for s in PAIR:
            f.frame(x+s*1.14,10.83,1.55,1.99,1.89,.16,'oak')
            f.frame(x+s*1.14,10.87,1.55,1.69,1.59,.08,'brass')
            f.block(x+s*2.57,9.6,7.21,.14,.18,7.6,'brass')
        f.block(x,10.41,3.34,5.44,.62,.34,'mahogany')
        f.frame(x,9.55,9.79,4.76,2.56,.13,'bronze')
        f.block(x,9.48,9.8,4.65,.08,2.46,'glass')
        k.fine(True)
        if i%2:
            for s in PAIR:
                f.bar(x+s*1.89,9.56,9.62,x+s*1.26,8.94,.06,'sky')
                f.block(x+s*.49,9.59,10.16,.22,.08,.65,'sky')
            f.block(x,9.56,8.94,2.52,.08,.14,'sky')
            f.block(x,9.56,9.62,3.84,.08,.13,'sky')
            f.block(x,9.56,9.89,2.22,.08,.17,'sky')
        else:
            f.frame(x,9.58,9.91,3.59,.96,.08,'sky')
            for j in range(-3,4):
                f.block(x+j*.47,9.6,9.94,.16,.06,.36,'sky')
            for j in (-1.33,-.87,.87,1.33):
                f.band(x+j,9.62,9.19,.16,.06,'sky',10,tau)
        k.fine(False)


def flag(f, x, v, z, height, size):
    k = f.k
    top = z + height
    k.rod(f.p(x,v,z),f.p(x,v,top),.21,'timber',.12,7)
    k.ball(*f.p(x,v,top),.27,.27,.29,'brass',6)
    for i in range(5):
        def at(j, offset):
            return f.p(x+j*size*.2,v+.12*size*sin(j*1.7),top-.52+size*(.055*sin(j*1.39)-offset))
        k.face([at(i,0),at(i+1,0),at(i+1,.52),at(i,.52)],'canvas')


def forestry(k):
    k.site('Forestry','Yellow pine and bark',
           ['RM-N45','PW-N98','D1-1107'],
           'The photograph shows open lattices and rough trunks around the portico. The Directory identifies a yellow pine vestibule at the east entrance. Joinery is interpretive and the species tablets await a verified order.',
           (196,-59,18),(92,0,22),36)
    # D1 183086–183143. Both long fronts face out from a recessed wall.
    for side in PAIR:
        f=Front(k,a=side*pi/2)
        for z,m,r in ((20,'timber',.45),(20.72,'ochre',.22),(28.55,'timber',.38),(31.51,'oak',.53)):
            f.bar(-247,98.47,z,247,z,r,m)
        for j in range(-10,11):
            x=24.3*j
            for t in PAIR:
                # A pair of splayed knees with a bark collar.
                f.bar(x+t*1.63,97.93,21.88,x+t*7,27.96,.39,'oak')
                f.block(x+t*1.74,97.08,17.18,.49,.52,2.72,'timber')
                f.block(x+t*1.74,97.47,17.18,.37,.27,2.2,'oak')
            f.frame(x,99.29,6.61,3.23,2.68,.2,'timber')
            f.block(x,99.14,5.15,3.86,.53,.27,'ochre')
            # Lower bark follows the taper of each of the three extant trunks.
            k.fine(True)
            for t in (-1,0,1):
                v=96 if t else 96+side*1.8
                for i in range(5):
                    a=.2+i*.677
                    k.rod(f.p(x+t*1.8+cos(a)*1.08,v+sin(a)*1.08,.27),
                          f.p(x+t*1.8+cos(a)*.77,v+sin(a)*.77,25.63),
                          .117,'timber' if i%2 else 'oak',.071,5)
            k.fine(False)
            if not j%3:
                flag(f,x,97,31,13,6.5)
            if j==10:
                continue
            u=x+12.15
            f.block(u,98.38,24.29,23.9,.92,.66,'mahogany')
            for i in range(9):
                p=x+2.35+2.45*i
                f.block(p,98.55,24.1,.45,.47,8.37,'oak')
                k.fine(True)
                for t in PAIR:
                    f.bar(p-1.1*t,98.9,24.47,p+1.1*t,28.12,.12,'ochre')
                k.fine(False)
        if side<0:
            continue
        # Deep half-round archivolts and tapered boards at the central gable.
        f.band(0,95.84,13.5,8.47,2,'mahogany',22)
        f.band(0,95.92,13.5,8.65,1.69,'ochre',25,pi,.014)
        for t in PAIR:
            f.block(9.53*t,95.41,6.78,1.74,1.1,13.56,'ochre')
            f.block(9.53*t,95.78,13.51,2.65,1.64,1.47,'oak')
            f.block(9.53*t,96,6.76,.67,.41,11.88,'oak')
            f.bar(0,101.2,44.1,27*t,31,.75,'ochre')
            for i in range(1,13):
                H=12-.91*i
                f.block(i*2*t,100.9,31+H/2,1.64,.54,H,'oak')
            f.bar(0,101.6,31.55,16*t,35.9,.41,'ochre')
        f.block(0,101.38,37.57,.89,1.2,12.65,'ochre')
        f.disk(0,102.11,37.57,2.32,'timber')
        f.disk(0,102.21,37.57,1.69,'oak')
        flag(f,0,100.42,42,17,10)


def stock(k):
    k.site('Live Stock Pavilion','The arena arcade',
           ['RM-N138','PW-N99','D1-1117'],
           'The photograph shows gridded fanlights over plain infill panels, with alternating doors and small windows at grade. The bay count follows the existing 440 by 300 foot oval. Gate details and flags are approximate.',
           (-70,265,19),(0,149,26),37)
    for j in range(44):
        a=tau*(j+.5)/44
        X,Y=cos(a),sin(a)
        f=Front(k,220*X,150*Y,atan2(300*X,-440*Y))
        length=pi*hypot(440*Y,300*X)/44
        f.block(0,.24,47.54,length+.15,2.4,1.23,'ivory')
        f.block(0,.38,46.33,length+.15,2.3,.38,'shade')
        f.block(0,1.17,20.05,15.68,.5,1.08,'stone')
        f.block(0,1.02,14.84,15.58,.4,10.59,'staff')
        f.disk(0,1.39,26,7.14,'shadow',26)
        f.block(0,1.44,22.05,14.38,.31,7.9,'staff')
        f.block(0,1.57,26,15.88,.6,.63,'stone')
        f.band(0,1.46,26,7.19,1.32,'ivory',17,pi,.006)
        for i in range(-3,4):
            x=i*1.79
            h=sqrt(7.14**2-x*x)
            f.block(x,1.53,26+h/2,.19,.19,h,'granite')
        for h in (2.1,4.3):
            f.block(0,1.55,26+h,2*sqrt(7.14**2-h*h),.2,.19,'granite')
        gate=j%11 in (0,10)
        if gate:
            f.block(0,1.23,7.09,13.99,.48,13.4,'timber')
            for t in PAIR:
                f.frame(3.45*t,1.54,7.12,6.76,12.88,.36,'oak')
                f.bar(6.75*t,1.61,.81,t*.34,13.48,.21,'oak')
        else:
            f.block(0,1.07,7.18,16,.49,12.69,'staff')
            for t in PAIR:
                f.block(t*4.94,1.4,8.68,3.67,.23,7.76,'shadow')
                f.block(t*4.94,1.56,4.88,4.46,.72,.53,'stone')
        if j%2:
            flag(f,0,-1.63,54,17,9)
        k.fine(True)
        for i in range(-4,5):
            x=i*length/9
            k.rod(f.p(x,-1,48),f.p(x,-1,53),.46,'ivory',.24,6)
            f.block(x,-1,53.46,1.16,1.1,1.13,'stone')
        k.fine(False)


def rabida(k):
    k.site('La Rabida','The convent belfry',
           ['P2-084','PW-N93','RM-N113'],
           'The two shoreline views suggest the tile roofs, widely spaced windows and stepped bell openings. The bells, joinery and hardware are conjectural.',
           (49,-159,20),(-11,-54,22),35)
    for s in PAIR:
        f=Front(k,a=pi if s>0 else 0)
        for i in range(-3,4):
            if s<0 and i==-1:
                continue
            for z in (8,20):
                x=17*i
                f.block(x,56.43,z,3.22,.21,6.11,'shadow')
                f.block(x,56.55,z-3.16,3.93,.87,.36,'ivory')
                f.block(x,56.39,z+3.16,4.23,.68,.45,'stone')
                for j in (-1,0,1):
                    f.block(x+j*.83,56.62,z,.11,.14,6.1,'iron')
                k.fine(True)
                for t in PAIR:
                    f.block(x,56.71,z+t*1.49,3.07,.16,.13,'iron')
                k.fine(False)
        f.bar(-55,39,33.12,55,33.12,.32,'terra')
        k.fine(True)
        for i in range(-47,48):
            k.rod(f.p(i*1.14,57.11,26.11),f.p(i*1.14,39,33.1),.196,'terra',.15,6)
        k.fine(False)
    f=Front(k)
    for x in range(-17,-10):
        f.block(x,56.55,6.49,.94,.2,12.92,'mahogany')
        for z in (1.9,7.97,11.4):
            f.block(x,56.81,z,1,.25,.37,'iron')
            k.ball(*f.p(x,56.99,z),.11,.1,.11,'brass',6)
    for t in PAIR:
        f.block(-14+t*3.71,56.7,6.48,.48,.51,12.92,'timber')
        f.disk(-14+t*.66,57.14,4.8,.25,'brass')
    for a in (0,pi):
        g=Front(k,-14,-48,a)
        for z,r,v in ((28,2.5,8.6),(39,2,5.56)):
            g.band(0,v,z+8.33-r,r,.66,'stone',11,pi,.012)
            g.block(0,v,z+5,r*1.69,.65,.58,'oak')
            k.rod(g.p(0,v,z+2.11),g.p(0,v,z+4.86),r*.64,'bronze',r*.28,12)
            k.rod(g.p(0,v,z+1.93),g.p(0,v,z+2.78),r*.78,'brass',r*.52,12)
            k.ball(*g.p(0,v,z+1.65),.35,.35,.44,'bronze')


def saving(k):
    k.site('Life saving station','The boat-room doors',
           ['P2-067','D1-158'],
           'The roof lookout, station lettering and broad boat doors follow the photograph. The shutter construction and launching ways are estimates.',
           (-92,26,11),(-15,0,15),36)
    f=Front(k,a=-pi/2)
    f.block(0,17.87,13.14,32,1,2.57,'timber')
    f.frame(0,18.44,13.14,31.84,2.5,.2,'ivory')
    k.text('U. S. LIFE SAVING STATION.',f.p(0,18.53,13.14),1.67,'white',-pi/2)
    for s in PAIR:
        x=s*8.25
        for t in PAIR:
            u=x+t*3.32
            f.block(u,18.01,3.1,6.61,.39,5.77,'oak')
            f.frame(u,18.33,5.67,6.6,10.54,.33,'timber')
            f.bar(u+3.15*t,18.45,.59,u-3.15*t,5.95,.23,'timber')
            f.block(u,18.25,8.45,.23,.35,4.81,'timber')
            f.block(u,18.26,8.45,6.49,.38,.26,'timber')
            f.block(u,25.02,.22,.57,14.75,.42,'oak')
            f.block(u,25.02,.45,.36,14.75,.09,'iron')
            k.fine(True)
            for j in range(8):
                f.block(u-2.94+j*.84,18.22,3.1,.063,.066,5.48,'mahogany')
            k.fine(False)
        f.block(x,18.2,6,13.35,.43,.39,'timber')
        for i in range(23):
            f.block(s*18.27,17.58,.64+.59*i,4.11,.23,.103,'ivory')
    for j in range(8):
        g=Front(k,-2,7,j*pi/4)
        g.block(0,4.58,29.62,3.46,.25,5.42,'glass')
        g.frame(0,4.81,29.62,3.44,5.42,.23,'ivory')
        g.block(0,4.88,29.62,.17,.21,5.4,'ivory')


def sash(f,x,v,z,w,h,lights=3,m='ivory'):
    """Divided light window centered on a façade."""
    f.block(x,v,z,w,.37,h,'glass')
    for dx in PAIR:
        f.block(x+dx*w/2,v+.28,z,.36,.36,h,m)
    f.block(x,v+.28,z+h/2,w+.36,.36,.36,m)
    f.block(x,v+.31,z+.08*h,w,.19,.24,m)
    f.block(x,v+.27,z-.5*h,w+.87,.83,.41,'stone')
    f.k.fine(True)
    for i in range(1,lights):
        f.block(x+w*(i/lights-.5),v+.32,z,.17,.24,h,m)
    f.k.fine(False)


def entry(f,x,v,r,z,door=True):
    """Fan over a timber vestibule or arched window."""
    f.disk(x,v,z,r,'shadow')
    f.band(x,v+.12,z,r,1.05,'ivory',17,pi,.006)
    low=.53 if door else 4
    f.block(x,v,z/2+low/2,2*r,.24,z-low,'timber' if door else 'glass')
    f.block(x,v+.18,z,r*2,.33,.4,'stone')
    for s in PAIR:
        f.block(x+s*(r+.51),v-.08,z/2+low/2,1.02,.81,z-low,'ivory')
        if door:
            f.frame(x+s*.5*r,v+.32,z/2+.31,.85*r,z-1,.33,'oak')
            f.block(x+s*.5*r,v+.29,z*.76,.8*r,.22,z*.34,'glass')
        else:
            f.block(x+s*.42*r,v+.32,z/2+2,.31,.32,z-4,'ivory')
    if not door:
        f.block(x,v+.27,4,2*r+2,.84,.43,'ivory')
    for i in range(-2,3):
        u=i*r*.35
        h=sqrt(r*r-u*u)
        f.block(x+u,v+.18,z+h/2,.18,.23,h,'stone')


def dairy(k):
    k.site('Dairy Building','The café balcony',
           ['RM-N111','D1-496'],
           'Round arches, divided windows, stepped entrances and the upper loggia follow the album photograph. The café looked out over the lake. The existing lot compresses the Directory’s 200 by 95 foot footprint.',
           (72,125,20),(14,36,17),30)
    f=Front(k,a=pi)
    # RM-N111. Deep spandrels, square piers and open gallery.
    f.block(0,36.84,16,165,.98,1.48,'ivory')
    f.block(0,36.97,30,167,2,1.46,'white')
    for i in range(-6,7):
        x=i*12
        door=i%4==0
        f.block(x,36.17,8.11,12.03,1.55,16.22,'staff')
        entry(f,x,37.21,4.71,10.47,door)
        if door:
            for t in range(3):
                f.block(x,37.63+t*.83,.52-.17*t,10,.91,.37,'stone')
        if abs(i)>3:
            sash(f,x,36.32,23,9.5,9.36)
        elif i!=3:
            f.block(x+6,36.14,23.27,11.67,.61,12.26,'shadow')
            for j in range(9):
                f.block(x+1+j*1.25,37.85,18.92,.16,.23,3.19,'white')
        if abs(i)<=3:
            f.block(x,37.34,23,1.38,2.12,12.8,'ivory')
            f.block(x,37.26,28.86,1.95,2.46,1.24,'stone')
            f.block(x,37.21,8.31,1.61,1.18,15.69,'staff')
    for t in PAIR:
        g=Front(k,a=t*pi/2)
        for j in range(-2,3):
            x=j*13.8
            g.block(x,81.96,15.1,13.8,2.53,30.24,'staff')
            entry(g,x,83.41,5.1,10.23,not j%2)
            g.block(x,83.31,22.63,11.66,.37,12.05,'shadow')
            g.frame(x,83.66,22.66,11.71,12.22,.44,'ivory')
            g.block(x,83.77,20.88,11.69,.48,.35,'ivory')
            k.fine(True)
            for m in range(-5,6):
                g.block(x+m,83.68,18.8,.19,.22,4.04,'stone')
            k.fine(False)
        g.block(0,83.08,30.6,73.56,2.08,.8,'ivory')
        g.block(0,83.59,16,73,1.67,.54,'ivory')
    k.text('DAIRY BUILDING',f.p(48,37.66,16.32),1.28,'mahogany',pi)


def leather(k):
    k.site('Leather and Shoe','Staff over timber',
           ['PW-N91','RM-N113','D1-200'],
           'Look to the left in the shoreline photograph for the long, light façade. The Directory counts 520 windows and skylights in the timber building. The skylight spacing and division of the sashes are estimates.',
           (184,102,29),(74,12,24),30)
    # D1 21278–90. 575 by 150, a high centre hall and two gallery levels.
    for t in PAIR:
        f=Front(k,a=t*pi/2)
        for z,w,h,m in ((2,575,1.54,'stone'),(17.62,573,1.22,'ivory'),
                        (33,574,.62,'shade'),(35.68,577,1.69,'ivory')):
            f.block(0,74.63,z,w,1.93,h,m)
        for i in range(-13,14):
            x=i*21
            if i in (-12,0,12):
                f.block(x,74.42,18,22.62,2.47,36,'staff')
                entry(f,x,75.86,7.17,17)
                for s in PAIR:
                    f.block(x+9.72*s,75.44,15.62,1.79,2.36,30.54,'ivory')
                    f.block(x+9.72*s,76.33,30.62,2.34,1.64,1.48,'stone')
                f.block(x,76.34,32.38,23.46,2.31,1.45,'ivory')
                f.frame(x,76.41,28,14.1,3.36,.42,'stone')
                flag(f,x,74,35.84,19,10)
                continue
            f.block(x,74.22,14.67,18.48,1.16,17.65,'staff')
            for j in PAIR:
                sash(f,x+j*4.2,74.97,10.76,7.21,10.64)
                sash(f,x+j*4.2,74.97,25.61,7.21,10.87)
            f.block(x+10.5,74.84,16.41,1.25,1.17,32,'ivory')
            if abs(i)<=11:
                # Bars run up the same slope as the roof of the side gallery.
                def p(u,v):
                    return f.p(u,v,36.09+(75-v)*7.84/72)
                k.face([p(x-6,65),p(x+6,65),p(x+6,44),p(x-6,44)],'sky')
                for j in (-6,0,6):
                    k.rod(p(x+j,65),p(x+j,44),.24,'iron',n=6)
                k.fine(True)
                for v in (44,51,58,65):
                    k.rod(p(x-6,v),p(x+6,v),.25,'iron',n=6)
                k.fine(False)
        f.block(0,33.5,47.24,503,1.57,1.17,'ivory')
        for j in range(-20,21):
            f.block(j*12,33.54,44.16,.62,.61,6.69,'staff')


def anthropology(k):
    k.site('Anthropology','Northern gallery windows',
           ['PW-N97','D1-1091'],
           'The published drawing shows rows of four lights and flagpoles above arched doorways. The Directory gives 415 by 255 feet and a gallery on four sides. This frontage fits the existing, smaller lot.',
           (-68,309,16),(-13,194,19),29)
    for t in PAIR:
        f=Front(k,a=pi if t>0 else 0)
        pitch=214/9
        for i in range(-4,5):
            x=i*pitch
            f.block(x,194.37,15.52,pitch,2.22,31.04,'staff')
            if i%3==0:
                entry(f,x,195.8,6.41,10.73)
                f.band(x,196.14,10.73,7.62,.82,'stone',19,pi,.017)
                for s in PAIR:
                    for h in (10.25,23.57):
                        sash(f,x+s*9.23,195.69,h,2.32,7.84,2,'granite')
                flag(f,x,195.46,29.51,17,9)
                f.disk(x,196.16,23.94,2.76,'stone')
                f.disk(x,196.44,23.94,2.11,'ivory')
            else:
                for z in (9.47,22.84):
                    for j in (-1.5,-.5,.5,1.5):
                        sash(f,x+4.97*j,195.73,z,4.06,10.19,2,'granite')
            f.block(x+pitch*.5,195.78,15.45,.91,1.38,30.96,'ivory')
        for z,h,m in ((2,1.58,'stone'),(29.32,.87,'shade'),(31.06,1.97,'ivory')):
            f.block(0,195.74,z,220,1.84,h,m)
        k.fine(True)
        for i in range(-36,37):
            f.block(i*2.97,196.38,29.7,1.26,1.06,.81,'white')
        k.fine(False)
        g=Front(k,a=t*pi/2)
        for i in range(-9,9):
            x=(i+.5)*382/18
            if i in (-1,0):
                continue
            g.block(x,110.21,13.14,18.35,1.32,16.81,'staff')
            for z in (9.63,23.68):
                for j in PAIR:
                    sash(g,x+4.11*j,110.94,z,7.26,9.21,3,'granite')


def fire(k):
    k.site('Fire station','The engine house',
           ['RM-N96','M1'],
           'The album pairs one of the fair’s fire houses with refreshment booths. Its broad equipment door, tall upper lights and projecting cornice inform this elevation. The precise station in the photograph is uncertain.',
           (91,-39,13),(24,0,17),34)
    f=Front(k,a=pi/2)
    # Adapt the engine front on the street side, retaining the existing porch.
    f.block(0,24.74,13.34,36.81,1.91,26.68,'staff')
    for z,h,w,m in ((.81,1.1,37.38,'stone'),(12.89,.74,37.39,'stone'),
                    (13.71,.69,37.52,'ivory'),(24.64,.61,38,'stone'),
                    (26.68,1.12,40.45,'ivory'),(27.53,.52,41.37,'shade'),
                    (28.3,1.03,40.72,'ivory')):
        f.block(0,25.39,z,w,2.71,h,m)
    f.block(7,25.83,6,14,.61,11.99,'shadow')
    for s in PAIR:
        f.block(7+s*7.59,26.13,6.14,1.07,1.31,12.11,'ivory')
        x=7+s*3.49
        f.frame(x,26.26,6,6.68,11.53,.22,'timber')
        for j in range(-2,3):
            f.block(x+1.22*j,26.17,4.32,1.13,.17,8.02,'mahogany')
        f.block(x,26.28,9.91,6.57,.28,.19,'oak')
        f.block(x,26.19,9.91,.18,.27,3.65,'oak')
    f.block(-7,25.99,5.26,5.11,.76,10.46,'timber')
    f.frame(-7,26.6,5.2,5.34,10.49,.62,'ivory')
    f.block(-7,26.71,10.64,7.48,1.56,.73,'stone')
    for t in PAIR:
        f.bar(-7,27.24,12.37,-7+t*3.78,10.96,.34,'ivory')
    for x in (-14,-7,2.76,7.36,11.96):
        f.block(x,25.93,18.32,2.84,.42,7.22,'shadow')
        f.disk(x,26.19,21.91,1.42,'shadow',12)
        f.band(x,26.33,21.91,1.46,.48,'ivory')
        f.block(x,26.39,19.48,2.98,.23,.2,'stone')
        f.block(x,26.31,18.26,.17,.27,7.2,'stone')
    for i in range(-14,15):
        f.block(i*1.33,26.67,25.68,.71,.98,.91,'ivory')
    flag(f,0,24.73,28.11,15,7)


def school(k):
    k.site('School exhibit','The boarding school porch',
           ['RM-N120','D1-199','D1-156'],
           'The federal government exhibited Native children’s school life to promote its assimilation policies. The South Pond view shows the building inside the rail loop. The porch and windows adapt the Directory’s two-story frame building to a shorter lot.',
           (50,-101,15),(2,-19,15),30)
    f=Front(k)
    for t in PAIR:
        g=Front(k,a=t*pi/2)
        for j in range(-1,2):
            for z in (6.61,19.94):
                sash(g,j*36.5/3,41.86,z,5.37,7.11,3,'oak')
        g.block(0,41.9,25.47,39.78,1.46,.67,'timber')
        g.block(0,42.14,26.14,40.46,1.51,.5,'staff')
        f.block(40.97*t,18.47,12.92,1.12,.86,25.92,'ivory')
    for i in range(-2,3):
        x=i*82.8/5
        for z in (6.61,19.94):
            if i or z>10:
                sash(f,x,18.76,z,5.85,7.17,3,'oak')
                f.block(x,19.29,z+3.84,6.91,.94,.52,'ivory')
    for i in (-1.5,-.5,.5,1.5):
        x=i*31/3
        f.block(x,22,2.5,2.14,2.14,1.24,'stone')
        for s in PAIR:
            f.bar(x+s*.65,22,9.68,x+s*2.48,12.68,.23,'ivory')
    f.block(0,24.86,13.68,36.04,.65,.58,'stone')
    k.fine(True)
    for j in range(38):
        f.block(0,18.38,2+j*.64,82.54,.27,.065,'shade')
    k.fine(False)


def service(k):
    k.site('Service Building','The Emergency Hospital flag',
           ['D1-175','M1'],
           'The Emergency Hospital occupied a quarter of the Service Building. The Medical Bureau marked its stations with a Geneva cross and its name (D1 lines 19074–19086 and 19115–19117). The doorway, canopy and flag location are conjectural.',
           (132,-30,17),(69,1,18),39)
    f=Front(k,a=pi/2)
    entry(f,0,70.24,7.87,20.61)
    for x in (-10.51,10.51):
        f.block(x,80.66,7.64,.52,.51,15.25,'iron')
        f.block(x,80.66,1.2,1.44,1.44,2.39,'stone')
        k.rod(f.p(x,80.66,10.68),f.p(x,75.37,16.22),.26,'iron')
        k.rod(f.p(x,80.66,15.34),f.p(x,68.43,17.58),.33,'iron')
        f.block(x,70.15,18.77,1.57,1.2,26.57,'ivory')
    for i in range(11):
        x=2.12*(i-5)
        k.face([f.p(x+t,depth,z) for t,depth,z in ((-1.06,69,17.77),(1.06,69,17.77),
                                                 (1.06,81.31,15.45),(-1.06,81.31,15.45))],
               'canvas' if i%2 else 'staff')
    f.block(0,81.28,15.01,23.37,.16,.94,'canvas')
    f.block(0,69,31.91,26.12,3.61,1.39,'ivory')
    k.rod(f.p(-9,69.27,32),f.p(-9,69.27,48),.23,'timber',.13,9)
    k.ball(*f.p(-9,69.27,48),.32,.32,.38,'brass')
    f.block(-1,69.27,42.86,15.96,.09,8.74,'white')
    for t in PAIR:
        f.block(-1,69.27+t*.14,44.05,4.91,.068,1.65,'red')
        f.block(-1,69.27+t*.18,44.05,1.65,.067,4.91,'red')
        k.text('Medical Bureau',f.p(-1,69.32+t*.25,40),1.59,'black',t*pi/2)


def cliff_dwellers(k):
    """Southwest of Anthropology. Recreate the fair attraction on M1, not the site in Colorado."""
    from random import Random
    rng = Random(1893)
    # M1 (1250,2164), relative to the crop in grounds.js. Long axis
    # approximately parallel with Anthropology. No previous proxy on this lot.
    k.anchors['Cliff Dwellers'] = dict(x=597, y=-2075, a=k.anchors['Anthropology']['a']-pi/2,
                                     w=108, d=54, h=47)
    k.site('Cliff Dwellers', 'Battle Rock at South Pond',
           ['OV-090', 'SH-319', 'DC-138', 'D1-196'],
           'South of South Pond, on the southwest side of Anthropology, visitors paid 25 cents to enter a replica of Battle Rock in Colorado. Three photographs show the cleft, rock shelters and entrance. The fair presented its own interpretation of Ancestral Pueblo dwellings. The footprint, height and unseen sides are estimates.',
           (14,-155,8.7), (0,-4,21), 32)
    k.current['standalone'] = True

    # Build irregular, terraced rings around each mass. The offsets at each
    # ledge cut the shadows under the lip and leave a dark vertical fissure.
    def bluff(cx, cy, rx, ry, profile, phase):
        n = 52
        below = None
        for z, width, offset, shift in profile:
            rim = []
            for i in range(n):
                t = tau*i/n
                rough = 1+.051*sin(3*t+phase)+.062*cos(7*t+phase)+rng.uniform(-.021,.021)
                x = cx+offset+rx*width*rough*cos(t)
                y = cy+shift+ry*width*rough*sin(t)
                h = z+min(1,z/4)*(1.03*sin(4*t+phase)+.8*cos(3*t)+rng.uniform(-.52,.52))
                rim.append((x,y,h))
            if below:
                for i in range(n):
                    j=(i+1)%n
                    # Warmer, darker lower strata and ochre cut faces.
                    m=rng.choice(['sand','sand','sand','dust','sand'] if z>10 else ['silt','silt','dust'])
                    if width>old+.08:m='silt'
                    k.face([below[i],below[j],rim[j],rim[i]],m)
                    # Short parallel joints emphasize the strata in the casts.
                    k.fine()
                    for frac in (.15,.38,.5,.8):
                        if (i+int(z)+int(frac*10))%5<2:
                            continue
                        x1,y1,z1=below[i]
                        x2,y2,z2=below[j]
                        a=(x1+(rim[i][0]-x1)*frac,y1+(rim[i][1]-y1)*frac,z1+(rim[i][2]-z1)*frac)
                        b=(x2+(rim[j][0]-x2)*frac,y2+(rim[j][1]-y2)*frac,z2+(rim[j][2]-z2)*frac)
                        k.rod(a,b,.064 if frac>.2 else .13,'dust' if frac>.43 else 'silt',.025,4)
                    k.fine(False)
            below,old=rim,width
        for i in range(n):
            k.face([rim[i-1],rim[i],(cx+offset,cy+shift,z+1)],'dust')

    bluff(-32,1,20,23,[(0,1.03,0,0),(6,.94,0,0),(10,.84,1,0),(13,.81,1,2),
        (15,.87,1,0),(17,.78,2,-1),(21,.75,2,-1),(25,.63,4,-2),(29,.67,4,-2),
        (32,.59,5,-3),(35,.48,6,-5),(42,.48,6,-4),(45,.53,6,-4),(47,.46,6,-3)],2)
    bluff(8,2,29,25,[(0,1,0,0),(8,.97,0,-1),(11,.96,0,0),(13,.9,0,2),
        (16,.98,1,-1),(18,.97,1,-2),(21,.9,-1,-2),(24,.86,-1,-2),
        (27,.79,-2,-3),(30,.75,-3,-3),(32,.61,-4,-2),(35,.62,-4,2),
        (36,.72,-4,-2),(38,.68,-4,-2),(40,.59,-6,-1),(42,.49,-7,0),
        (44,.31,-8,0),(45,.19,-8,0)],0)
    bluff(32,5,20,20,[(0,1,0,0),(6,1,0,0),(10,.91,0,0),(14,.81,0,0),
        (17,.7,-1,1),(22,.54,-5,1),(25,.5,-6,1),(27,.31,-9,0),(31,.2,-12,1)],1)
    # Narrow seam and overhangs on the photographed visitor elevation.
    k.prism([(-18,-11,0),(-13,-11,0),(-15,-11,44),(-17,-11,45)],(0,8,0),'timber')
    for x,y,z,w,h in [(-32,-19,16,6.2,3.6),(4,-18.9,33,16,3.4),(16,-22,14,17,4.6),
                       (3,-27,0,10,8.7),(22,-23,0,9,8),(-16,-19,0,5,9)]:
        ring=[(x+w*u,y,z+h*v) for u,v in [(-.48,0),(.48,0),(.5,.62),(.37,.92),
                                            (.19,.98),(-.26,1),(-.46,.82),(-.52,.54)]]
        k.prism(ring,(0,6,0),'black')
        for i in range(1,8):
            k.rod(ring[i],ring[(i+1)%8],rng.uniform(.7,1.45),'silt',n=6)
        for i in (-1,0,1):
            k.ball(x+w*i*.33,y-.45,z+h+rng.uniform(.55,1.28),w*.26,2.7,1.35,'sand',n=7)
    # Plaque above the entrance. The wording is a short reading of SH-319.
    k.box(3,-28.65,8.55,8.6,.3,1.65,'timber')
    k.text('CLIFF DWELLERS',(3,-28.82,8.55),.89,'ivory')
    k.box(2,-42,.14,114,42,.24,'stone')
    k.box(33,-33.6,4.5,14.4,.14,4.1,'canvas')
    # Canvas shelter and rail fence beside the entrance, OV-090.
    sx,sy=33,-30
    k.box(sx,sy,1.1,14,11,2.2,'timber')
    k.box(sx,sy+1,5,14.1,9,6.4,'ivory')
    for i in PAIR:
        for j in PAIR:k.rod((sx+7*i,sy+5*j,0),(sx+7*i,sy+5*j,8.3),.13,'timber')
    for j in range(14):
        a,b=tau*j/14,tau*(j+1)/14
        def cloth(t,r,z):
            return (sx+r*cos(t),sy+.86*r*sin(t),z)
        for r,R,z,Z in [(11,6,8.3,10.2),(6,.1,10.2,16.5)]:
            k.face([cloth(a,r,z),cloth(b,r,z),cloth(b,R,Z),cloth(a,R,Z)],'white')
        k.face([cloth(a,11,7.6),cloth(b,11,7.6),cloth(b,11,8.3),cloth(a,11,8.3)],'ivory')
    for x in range(39,56,5):
        k.box(x,-24,2.8,.35,.35,5.6,'timber')
    for z in (1,2.9,4.8):k.box(46.5,-24,z,15,.24,.4,'oak')
    for x,y,z,h in [(-26,-5,46,11),(25,6,26,12),(33,-30,16,3.5)]:
        k.rod((x,y,z-5),(x,y,z+h),.15,'timber',.08,6)
        k.fine()
        for j in range(13):
            for i in range(6):
                def clothpoint(u,row):
                    return (x+u*1.12,y+.45*sin(u*1.5),z+h-.28*row-.12*u)
                k.face([clothpoint(i,j+1),clothpoint(i+1,j+1),clothpoint(i+1,j),clothpoint(i,j)],
                       'blue' if j<7 and i<3 else ('white' if j%2 else 'red'))
        for row in range(5):
            for col in range(8 if row==2 else 9):
                t=.21+.398*(col+(.5 if row==2 else 0))
                i=int(t)
                y0=y+.45*((1-t+i)*sin(i*1.5)+(t-i)*sin((i+1)*1.5))
                k.ball(x+t*1.12,y0,z+h-.23-.35*row-.12*t,.064,.035,.064,'white',n=4)
        k.fine(False)
    # Saplings stand in front of the exhibit in all three views.
    for x,y in [(-42,-28),(-25,-31),(-8,-31),(12,-32),(48,-22)]:
        k.rod((x,y,0),(x,y,12),.24,'oak',.13,7)
        for i in range(6):
            a=i*2.4
            top=(x+3.9*cos(a),y+3.9*sin(a),rng.uniform(11,17))
            k.rod((x,y,7),top,.12,'oak',.06,5)
            k.ball(*top,2.6,2.3,2.2,'foliage' if i%2 else 'green',n=6)
            k.fine()
            for j in range(14):
                l=j*2.4
                k.ball(top[0]+2.45*cos(l),top[1]+2.2*sin(l),top[2]+rng.uniform(-1.8,1.8),
                       1.1,.94,.86,'green' if j%3 else 'foliage',n=5)
            k.fine(False)
    k.fine()
    for x in range(-53,52,2):
        if -2<x<9 or -18<x<-12 or 17<x<27:continue
        for j in range(rng.randrange(1,4)):
            k.ball(x,rng.uniform(-26,-23),.6,1.9,1.2,rng.uniform(.5,1.9),'dust',n=6)
    # The ticket shelter's scalloped edge.
    for i in range(84):
        a=tau*i/84
        k.ball(sx+10.84*cos(a),sy+9.3*sin(a),7.6,.45,.45,.36,'ivory',n=6)



def build(k):
    arts(k)
    government(k)
    forestry(k)
    stock(k)
    rabida(k)
    saving(k)
    dairy(k)
    leather(k)
    anthropology(k)
    cliff_dwellers(k)
    fire(k)
    school(k)
    service(k)
