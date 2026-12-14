"""Western shore, station and aquarium. All distances in local fair feet.

For gallery and stair clearances keep the public hall geometry in westHalls.js,
gardenInteriors.js and satellite.js. This study adds ornament and fine structure.
The designs of sculptural figures and patterns are interpretations, including
the unrecorded sides of the photographed buildings.
"""
from math import pi, sin, cos, tau, sqrt

BOTH = (-1, 1)


def arch(k, x, y, z, r, width, depth, mat, n=24, south=False, angle=pi):
    """Raised archivolt, facing the lagoon (+X) or the south bridge (-Y)."""
    def edge(i, radius):
        t = angle * i / n
        u, v = radius*cos(t), radius*sin(t)
        return (x+u,y,z+v) if south else (x,y+u,z+v)
    for i in range(n):
        k.prism([edge(i,r),edge(i,r+width),edge(i+1,r+width),edge(i+1,r)],
                (0,-depth,0) if south else (depth,0,0), mat)


def leaf(k,p,a,r,w,depth,m):
    """Folded diamond in relief on a vertical east-facing surface."""
    x,y,z=p
    c,s=cos(a),sin(a)
    rim=[(x,y+c*u-s*v,z+s*u+c*v) for u,v in [(r,0),(0,w),(-r,0),(0,-w)]]
    for i in range(4):
        k.face([rim[i-1],rim[i],(x+depth,y,z)],m)


def acanthus(k,x,y,z,r):
    # Splayed collar and volutes fit the top of an existing tapered shaft.
    k.rod((x,y,z-r),(x,y,z),r*.85,'ivory',r*1.32,12)
    for a in range(8):
        c,s=cos(a*pi/4),sin(a*pi/4)
        k.rod((x+c*.77*r,y+s*.77*r,z-r),(x+c*1.25*r,y+s*1.25*r,z),
              .12*r,'staff',.27*r,5)
    for s in BOTH:
        k.ball(x+r,y+s*r,z-.06*r,.39*r,.44*r,.39*r,'white',8)


def transportation(k):
    k.site('Transportation','The Golden Door',
           ['P2-041','P2-039','P2-040','D1-783'],
           'The Directory describes the entrance as a single arch covered in gold leaf. The photograph guides the recessed rings, radiating bands and patterned surround. The raised foliage and the iron scrolls on the German exhibit inside are interpretations.',
           (271,-31,29),(129,0,41),44)
    # Sullivan's leaf bands. Use the existing six stepped reveals, carrying
    # the relief out to the edges of the arch around the printed lunette.
    for i in range(6):
        r,x=54-6.5*i,133.1-.49*i
        arch(k,x-.52,0,18,r-5.12,5.12,.56,'brass' if i%2 else 'gold',48)
        arch(k,x-.04,0,18,r-.69,.72,.66,'gold',48)
        k.fine(True)
        arch(k,x-.05,0,18,r-5,.32,.48,'gold',48)
        k.fine(False)
        count=27-i*3
        for j in range(count):
            a=(j+.5)*pi/count
            y,z=(r-2.9)*cos(a),18+(r-2.9)*sin(a)
            leaf(k,(x+.05,y,z),a,2.24,2.28,.34,'bronze')
            leaf(k,(x+.37,y,z),a,1.72,1.34,.55,'gold')
            k.fine(True)
            for t in BOTH:
                v=a+t*.66
                for b in BOTH:
                    leaf(k,(x+.11,y+b*1.32*cos(v),z+b*1.32*sin(v)),v,1.04,.45,.48,'ivory')
            k.ball(x+.97,y,z,.23,.31,.31,'brass',6)
            k.fine(False)
    # P2-041: the small lunette is split into two scrolling motifs, with
    # shallow relief panels below the imposts. Their subjects are too small
    # to read, so retain the floral treatment used on the printed surface.
    fan=[(130.69,16*cos(i*pi/28),18+16*sin(i*pi/28)) for i in range(29)]
    k.prism(fan,(.28,0,0),'maroon')
    arch(k,130.93,0,18,15.14,.94,.44,'gold',28)
    for s in BOTH:
        scroll=[]
        for j in range(41):
            t=j*pi/24
            r=6.71-.117*j
            scroll.append((131.35,s*(6.61-r*cos(t)),24.5+r*sin(t)))
        k.line(scroll,.38,'brass',6)
        for j in range(8):
            a=j*pi/4
            leaf(k,(131.48,s*(6.61+2.46*cos(a)),24.5+2.46*sin(a)),s*a,
                 1.82,.84,.54,'gold')
        k.ball(131.62,s*6.61,24.5,1.04,1.04,1.04,'ivory',9)
        k.box(131.99,s*41.03,9,.48,28.8,10.41,'ochre')
        k.box(132.31,s*41.03,9,.33,27.85,9.48,'bronze')
        for i in range(3):
            y=s*(31.84+9.12*i)
            for j in range(10):
                a=j*pi/5
                leaf(k,(132.5,y+2.4*cos(a),9+2.4*sin(a)),a,2.03,.91,.51,'gold')
            k.ball(132.7,y,9,.64,.77,.77,'ivory',8)
    leaf(k,(131.74,0,26),pi/2,6.6,1.42,.74,'gold')
    # Geometrical painted rays in the spandrels, relief over the crowning
    # cornice, two projecting end pavilions and lidded urns on circular drums.
    for s in BOTH:
        for j in range(11):
            z=36+3.24*j
            q=sqrt(55**2-(z-18)**2)
            k.prism([(130.15,s*q,z),(130.15,54*s,z+1),(130.15,54*s,z-1)],
                    (.22,0,0),'ivory')
        for j in range(9):
            y,z=60*s,29+5.65*j
            leaf(k,(130.14,y,z),0,4.68,2.76,1.1,'gold')
            leaf(k,(131.17,y,z),pi/2,1.42,1.26,.54,'maroon')
        for z,extent in [(1,18.6),(17.5,18.8),(20.5,20.4)]:
            k.box(130,63*s,z,12,extent,1.4,'gold')
        k.box(134.75,63*s,9.2,1,14,14,'bronze')
        for j in range(8):
            a=j*pi/4
            leaf(k,(135.28,63*s+3.3*cos(a),9.2+3.3*sin(a)),a,2.88,1,1.05,'gold')
        k.rod((130,s*63,21),(130,s*63,30),5.6,'maroon',5.6,16)
        for a in range(10):
            dx,dy=5.6*cos(a*pi/5),5.6*sin(a*pi/5)
            k.rod((130+dx,63*s+dy,21),(130+dx,63*s+dy,30),.43,'gold',n=6)
        k.box(130,s*63,30.4,14.8,14.8,1.1,'brass')
        k.ball(130,s*63,30.65,5.43,5.43,5.16,'gold',16)
    for j in range(-10,11):
        y=j*5
        leaf(k,(130.15,y,76),0,2.49,2.8,1.1,'gold')
        k.fine(True)
        for a in range(6):
            t=a*pi/3
            leaf(k,(130.85,y+1.33*cos(t),76+1.33*sin(t)),t,1.29,.51,.68,'brass')
        k.fine(False)
    k.box(133.4,0,78.4,1.4,143,1.25,'bronze')
    k.box(133.2,0,87.2,2.3,144,1.18,'gold')
    for j in range(-23,24):
        k.box(133.1,j*3,77.17,1.6,1.38,1.36,'brass')
    # P2-039 and P2-041. Fanlight grids, divided pairs and the winged disks.
    for s in BOTH:
        for j in range(14):
            pitch=410/14
            u=s*(70+pitch*(j+.5))
            for b in BOTH:
                for off in [3.1,9.3]:
                    k.box(125.44,u+b*off,16.5,.42,.34,18.5,'bronze')
            for h in [12,21,35,38,41]:
                w=24 if h<32 else 2*sqrt(12.4**2-(h-32)**2)
                k.box(125.39,u,h,.32,w,.35,'bronze')
            for n in range(-3,4):
                h=sqrt(12.4**2-(n*3)**2)
                k.box(125.41,u+n*3,32+h/2,.38,.33,h,'bronze')
            if j==13:
                continue
            u+=s*pitch/2
            k.fine(True)
            for b in BOTH:
                for m in range(5):
                    k.rod((126.8,u+b*1.75,44-m*.53),(126.8,u+b*(8-m*.73),49-m*1.34),
                          .66,'ivory',.14,5)
            k.rod((126.66,u,43),(127.62,u,43),1.88,'brass',n=12)
            k.fine(False)
    # P2-040. Retain the two uprights and open center of the German gate.
    for s in BOTH:
        for y0,z0,r in [(6,26,3.9),(12.7,22.3,2.7),(24,19.5,3.15),(29,18,1.85)]:
            pts=[]
            for i in range(27):
                a=i*3*pi/26
                q=r*(1-.84*i/26)
                pts.append((-90.5,s*(y0+q*cos(a)),z0+q*sin(a)))
            k.line(pts,.147,'iron',6)
        k.line([(-90.8,s*y,22+7*cos(pi*y/32)**2) for y in range(17)],.3,'iron',6)
        k.fine(True)
        for j in range(7):
            y=20+j*1.9
            for z in (3,14):
                leaf(k,(-90.79,s*y,z),pi/2,1.83,.72,.3,'bronze')
        k.fine(False)
    k.rod((-90.9,0,28),(-90.9,0,34),.25,'iron')
    k.ball(-90.8,0,29.25,1.1,1.1,1.42,'opal')


def terminal(k):
    k.site('Terminal Station','Three coffered portals',['P2-036','D1-204'],
           'Deep squared coffers line the station arches in this view by Arnold and Higinbotham. The Directory describes two illuminated clock globes, each ten feet in diameter. Their location, dial design and time are conjectural.',
           (260,-44,23),(57,0,41),41)
    for u in (-63,0,63):
        # Rows of recessed rectangular soffit panels under all three spans.
        def point(x,r,t):
            return x,u+r*cos(t),28+r*sin(t)
        for i in range(18):
            a,b=pi*(i+.61)/18,pi*(i+1.39)/18
            if i==17:
                continue
            for j in range(3):
                x=49.67+5*j
                p=[point(x+v,27.65,t) for v,t in
                   [(-2,a),(2,a),(2,b),(-2,b)]]
                k.prism(p,(0,-.19*cos((a+b)/2),-.19*sin((a+b)/2)),'shade')
                k.fine(True)
                q=[point(x+v,27.39,t) for v,t in
                   [(-1.41,a+.021),(1.41,a+.021),(1.41,b-.021),(-1.41,b-.021)]]
                k.prism(q,(0,-.11*cos((a+b)/2),-.11*sin((a+b)/2)),'stone')
                k.fine(False)
        arch(k,60,u,28,28.05,1.38,1.83,'ivory')
        arch(k,60,u,28,29.44,.72,2.11,'white')
        k.box(62,u,55.58,2.5,4.05,4.7,'stone')
        for s in BOTH:
            y=u+s*22.5
            k.rod((60,y,50),(61.3,y,50),3.48,'ivory',n=20)
            k.rod((61.2,y,50),(61.55,y,50),2.7,'stone',n=20)
            for i in range(8):
                a=i*pi/4
                leaf(k,(61.61,y+1.52*cos(a),50+1.52*sin(a)),a,1.31,.61,.48,'white')
            acanthus(k,61,u+s*30,54,1.57)
            k.box(61,u+s*30,55.4,5.7,5.7,1.67,'white')
            k.rod((61,u+s*31,78),(61,u+s*31,87),.73,'bronze',.14)
            k.ball(61,u+s*31,85,.83,.83,.96,'gold',8)
            k.fine(True)
            for i in range(-4,5):
                t=i*pi/10
                k.rod((61+1.37*cos(t),u+s*30+1.37*sin(t),2),
                      (61+1.12*cos(t),u+s*30+1.12*sin(t),52.6),.079,'ivory',n=5)
            k.fine(False)
        for y in (-8,-4,0,4,8):
            h=7+sqrt(100-y*y)
            k.box(61.8,u+y,67+h/2,.47,.54,h,'staff')
        k.box(61.8,u,74,.72,21,.61,'ivory')
    for x,z,depth,h,m in [(64.5,58,4,1,'ivory'),(64.5,63,2,1,'white'),(63,66,7.8,.61,'staff')]:
        k.box(x,0,z,depth,211,h,m)
    for i in range(-51,52):
        k.box(64,i*2,57,4,1.12,1.74,'ivory')
    for s in BOTH:
        # Aligned over the original globe armature. Leave the two clocks
        # on opposite sides, adding the equatorial band and cardinal dials.
        y=s*101
        for j in range(4):
            a=j*pi/2
            def at(d,u,z):
                return (61+d*cos(a)-u*sin(a),y+d*sin(a)+u*cos(a),83+z)
            k.rod(at(3.92,0,0),at(5.32,0,0),3.04,'iron',n=24)
            k.rod(at(5.28,0,0),at(5.44,0,0),2.78,'opal',n=24)
            k.fine(True)
            for t in range(12):
                b=t*pi/6
                k.rod(at(5.46,2.26*cos(b),2.26*sin(b)),at(5.46,2.61*cos(b),2.61*sin(b)),.1,'iron',n=5)
            k.fine(False)
            for p in [(0,2.03),(1.42,-.82)]:
                k.rod(at(5.53,0,0),at(5.53,*p),.16,'iron',n=6)
        k.rod((61,y,87.6),(61,y,88.35),2.27,'bronze',1.4)
        k.rod((61,y,88.3),(61,y,91),.66,'gold',.11)
        # Glazing grids and engaged order of the office wings.
        for i in range(9):
            u=s*(100+200*(i+.5)/9)
            for z in (6,26):
                for j in range(-2,3):
                    k.box(60.5,u+j*2.3,z+7.5,.36,.25,15,'bronze')
                for j in range(1,5):
                    k.box(60.5,u,z+3*j,.3,13.5,.27,'bronze')
            k.box(61,u,25.5,2.6,15,1.5,'ivory')
            k.box(61,u,28,2,15,.76,'staff')
            k.fine(True)
            for j in range(-4,5):
                k.rod((61.5,u+1.5*j,26),(61.5,u+1.5*j,28),.41,'white',.22,6)
            acanthus(k,61,u+s*100/9,51.5,1.62)
            k.fine(False)


def woman(k):
    k.site('Woman’s Building','Hayden’s upper loggia',['P2-045','P2-046','D1-178'],
           'Sophia Hayden’s central loggia overlooked the lagoon. A low pediment held a sculpted relief. The figures and carving here are interpretive, and the entrance remains level for the walking route.',
           (211,29,32),(102,0,34),40)
    for u in [-23.5,0,23.5]:
        arch(k,104,u,20,10.91,.9,.97,'white')
        arch(k,104,u,20,11.85,.47,.64,'stone')
        k.box(105,u,31,1.32,2.16,2.15,'ivory')
    for u in [-34.3,-12.3,12.3,34.3]:
        acanthus(k,102,u,18.99,1.55)
    for u in [-30,-18,-6,6,18,30]:
        acanthus(k,106,u,51.76,1.62)
        k.rod((106,u,33),(106,u,34.67),1.99,'ivory',1.63,12)
        k.fine(True)
        for j in range(14):
            t=j*tau/14
            k.rod((106+1.58*cos(t),u+1.58*sin(t),34.67),(106+1.29*cos(t),u+1.29*sin(t),50.17),
                  .102,'white',.089,5)
        k.fine(False)
    for j in range(-2,3):
        u=12*j
        k.box(95.16,u,42,.68,7.1,17,'glass')
        for z in [33.58,50.42]:
            k.box(95.31,u,z,2.42,8.7,.81,'ivory')
        for z in [37,41,45,49]:
            k.box(95.56,u,z,.3,7,.25,'staff')
        for s in (-1,0,1):
            k.box(95.56,u+2.36*s,42,.3,.32,17,'ivory')
    # Low relief. Simplified draped bodies become progressively smaller
    # towards the springing of the pediment and read in oblique daylight.
    k.prism([(107.32,-39,56.2),(107.32,39,56.2),(107.32,0,65.62)],(.2,0,0),'stone')
    for j in range(-6,7):
        y=j*5
        h=8.11-abs(j)*1.04
        x,z=107.6,56.28
        k.rod((x,y,z),(x,y+.35,z+.46*h),.21*h,'staff',.09*h,7)
        k.ball(x,y,z+.61*h,.11*h,.16*h,.23*h,'ivory',10)
        k.ball(x,y,z+.9*h,.088*h,.088*h,.11*h,'white',10)
        k.fine(True)
        for fold in range(-2,3):
            k.rod((x+.11*h,y+fold*.076*h,z+.04*h),
                  (x+.076*h,y+.35+fold*.025*h,z+.46*h),.021*h,'ivory',.012*h,5)
        k.fine(False)
        for s in BOTH:
            k.rod((x,y+s*.11*h,z+.72*h),(x,y+s*.36*h,z+(.56+.1*s)*h),
                  .058*h,'white',.045*h,6)
    for z,d,w,h in [(31.5,2.9,84,1),(32.8,2,86,.61),(53,2,83,.71),(55.63,2.36,86,1.02)]:
        k.box(108.63,0,z,d,w,h,'ivory')
    for i in range(-20,21):
        k.box(109.37,2*i,54.79,1.07,1.14,1.14,'staff')
    # Winged figures above the corners can be made out in P2-045.
    for s in BOTH:
        for t in BOTH:
            x,y=97,s*168+t*29
            k.box(x,y,73.71,5.1,4.6,1.62,'stone')
            k.rod((x,y,74.3),(x,y,78.8),1.59,'ivory',.69)
            k.ball(x,y,79.3,.92,1.24,1.46,'white')
            k.ball(x,y,81.23,.64,.67,.83,'white')
            for a in BOTH:
                k.rod((x,y+a,79.92),(x+.63,y+a*3.18,81.7),.42,'ivory',.28,7)
                for j in range(5):
                    k.rod((x-.67,y+a*.81,79),(x-1.8-j*.66,y+a*(2.3+.36*j),83.3-j*.73),.61,'staff',.12,7)
        for i in range(8):
            u=s*(46+12*i)
            k.box(95.7,u,52,1.8,10,1.63,'ivory')
            k.box(95.7,u,35.32,1.2,8,.56,'stone')
            for r in (-2.47,0,2.47):
                k.box(95.42,u+r,43,.29,.29,14.4,'ivory')
            for h in (39.5,43,46.5):
                k.box(95.42,u,h,.29,5.1,.28,'ivory')
            arch(k,94,u,22,5.29,.7,.81,'ivory',12)
            k.fine(True)
            acanthus(k,93,u+s*6,20.86,1.03)
            k.fine(False)
    # Narrow horizontal cornice bands unify wings at the floor level.
    for s in BOTH:
        k.box(96.34,s*88,32.15,1.23,96,.44,'stone')
        k.box(96.44,s*88,53,3.42,96,1.4,'ivory')
        for u in [-12,0,12]:
            for j in [-1,0,1]:
                k.box(100.47,s*168+u+j*2.49,43,.44,.34,14,'ivory')
                k.box(100.47,s*168+u+j*2.42,15.5,.4,.28,15,'bronze')
            for h in (12,16,20):
                k.box(100.47,s*168+u,h,.37,8,.24,'bronze')
            arch(k,100.47,s*168+u,23,4.05,1,.91,'white',12)


def horticulture(k):
    k.site('Horticulture','Garlands and the great dome',
           ['P2-043','D1-829','D1-833','D1-834'],
           'The Directory describes an Ionic façade with garlands, a glass dome 187 feet across and vases of trailing plants along the lagoon. The spacing of the glazing bars, relief and planting is approximate.',
           (302,-84,37),(114,0,51),41)
    # Long thin raised bars and the horizontal glazing grid. Between
    # latitudes the existing glass mesh is faceted, so interpolate chords.
    def profile(i):
        return 93.5*cos(i*pi/16),34+82*sin(i*pi/16)
    for j in range(72):
        a=j*pi/36
        k.fine(j%3!=0)
        k.line([((r+.32)*cos(a),(r+.32)*sin(a),z+.25)
                for r,z in (profile(i) for i in range(8))],
               .51 if j%3==0 else .15,'iron',5)
    k.fine(True)
    for i in range(7):
        (r,z),(R,Z)=profile(i),profile(i+1)
        for t in (1/3,2/3):
            q=r+t*(R-r)+.15
            h=z+t*(Z-z)+.17
            k.line([(q*cos(j*pi/36),q*sin(j*pi/36),h) for j in range(73)],.11,'slate',4)
    k.fine(False)
    for i in range(12):
        a=i*pi/6
        k.rod((23*cos(a),23*sin(a),118.2),(cos(a),sin(a),124.3),.43,'bronze',.26,6)
    for s in BOTH:
        # Lobed festoons interspersed with floral bosses and tabled posts.
        for j in range(5):
            u=s*(41+j*15)
            k.line([(145,u+i*1.1,29.3-3.44*cos(pi*i/12)) for i in range(-6,7)],.45,'stone',6)
            for i in range(-5,6):
                leaf(k,(145.24,u+i*1.1,29.16-3.44*cos(pi*i/12)),i*.174-1.26,
                     1.31,.51,.74,'white')
            k.rod((144.5,u,28.44),(145.81,u,28.44),1.48,'staff',n=12)
            k.rod((145.79,u,28.44),(146.09,u,28.44),.83,'ivory',n=10)
            for i in BOTH:
                k.ball(145,u+i*6.79,29.31,.72,.77,.83,'ivory',7)
        for i in range(6):
            u=s*(36+14*i)
            for j in [-1,0,1]:
                k.box(143.84,u+j*2.8,9.67,.5,.3,13.48,'copper')
            for h in (7.2,11.6):
                k.box(143.84,u,h,.52,11,.31,'copper')
            arch(k,144.34,u,16.47,5.49,.66,.56,'white',12)
            k.fine(True)
            for j in range(1,8):
                a=j*pi/8
                k.rod((143.82,u,16.47),(143.82,u+5.47*cos(a),16.47+5.47*sin(a)),.12,'bronze',n=5)
            k.fine(False)
        for i in range(7):
            u=s*(29+14*i)
            k.rod((144.6,u,2.4),(144.6,u,15.3),.81,'ivory',.6,9)
            k.rod((144.6,u,15.15),(144.6,u,16.44),.68,'staff',1.31,10)
            for t in BOTH:
                k.rod((145,u+t*.83,15.71),(145.92,u+t*.83,15.71),.51,'white',n=9)
            # Roofline cresting seen in P2-043.
            k.box(143.7,u,35,3.6,3.3,2,'ivory')
            k.rod((143.7,u,35.7),(143.7,u,39.41),1.4,'stone',.47,6)
            k.ball(143.7,u,39.8,.61,.61,.8,'ivory',8)
            if i%2==0:
                k.rod((143.7,u,39.3),(143.7,u,52),.21,'bronze',.14,6)
        # Vases and trailing leaves, outside the eastern walking aisle.
        for u in (28,53,91,110):
            y=u*s
            k.box(149,y,2.7,5.2,5.2,5.74,'stone')
            k.box(149,y,5.71,6,6,.68,'ivory')
            for z,Z,r,R in [(6,7,2.15,1.01),(7,8,1,2.9),(8,10.2,2.9,3.31),(10.2,10.56,3.58,3.45)]:
                k.rod((149,y,z),(149,y,Z),r,'staff',R,12)
            k.ball(149,y,10.55,3.39,3.39,1.87,'foliage')
            k.fine(True)
            for i in range(15):
                a=i*tau/15
                x1,y1=149+cos(a)*3.51,y+sin(a)*3.51
                k.line([(149,y,11.51),(x1,y1,11),(x1,y1,9-i%3)],.24,'green',5)
                k.ball(x1,y1,10.92,.33,.33,.33,['red','white','ochre'][i%3],6)
            k.fine(False)
    arch(k,146.13,0,23.5,15.5,1.62,1.25,'ivory')
    for i in range(19):
        a=(i+.5)*pi/19
        leaf(k,(147.44,16.22*cos(a),23.5+16.22*sin(a)),a,.94,1.31,.66,'stone')
    for i in range(-8,9):
        u=i*3.25
        leaf(k,(145.09,u,43.76),0,1.66,1.92,.76,'stone')
        leaf(k,(145.61,u,43.76),pi/2,1.51,.81,.74,'white')


def fisheries(k):
    k.site('Fisheries','Shells of the south entrance',
           ['P2-053','D1-1013','D1-1016','D1-1017','D1-1018'],
           'The Directory describes fish and other sea forms on the capitals, cornices and brackets beneath a roof of Spanish tile. These scallops, relief fish and finials interpret the account. The paired towers follow the photograph.',
           (55,-229,24),(0,-93,41),41)

    def scallop(x,y,z,r):
        # Shell ridges fan from a common hinge.
        for j in range(-4,5):
            a=j*.25
            k.rod((x,y,z),(x+r*sin(a),y-.29*r,z+r*cos(a)),r*.059,'ivory',r*.135,5)
        k.ball(x,y-.39*r,z+.16*r,.26*r,.11*r,.15*r,'stone',7)
    for side in BOTH:
        x=side*32
        # Eaves and hips of the octagonal turrets.
        for i in range(8):
            a=(i+.5)*pi/4
            k.rod((x+14.89*cos(a),-80+14.89*sin(a),67),(x,-80,81),.42,'ochre',.21,6)
            t=i*pi/4
            X,Y=x+9.95*cos(t),-80+9.95*sin(t)
            k.box(X,Y,57.5,.89,.41,11,'stone',t)
            for u in BOTH:
                k.rod((X-3.21*u*sin(t),Y+3.21*u*cos(t),52),
                      (X-3.21*u*sin(t),Y+3.21*u*cos(t),64.3),.57,'ivory',.4,7)
        k.rod((x,-80,80.7),(x,-80,86.8),.63,'bronze',.13,7)
        k.ball(x,-80,82.9,.92,.92,1.16,'gold',8)
        for u in (16.43,18.86):
            scallop(side*u,-100.25,19.58,3.22)
        for i in range(11):
            u=side*(114+152*(i-5)/11)
            # Carved fish frieze. Glazed fins on a light ground.
            k.ball(u,-78.89,35.47,3.13,.53,1.38,'stone',8)
            k.prism([(u-side*2.44,-79,35.47),(u-side*4.75,-79,37.01),(u-side*4.75,-79,33.93)],
                    (0,-.51,0),'stone')
            k.ball(u+side*1.75,-79.4,35.74,.23,.17,.23,'bronze',6)
            k.box(u,-77.77,16.25,.36,.68,18.54,'bronze')
            k.box(u,-77.77,16.25,10.76,.68,.31,'bronze')
            k.fine(True)
            scallop(u,-78.71,29.53,2.75)
            k.fine(False)
        # Long barrel tiles stepped down the roof, independent of the glazing.
        for i in range(2):
            s=i*2-1
            k.fine(True)
            for j in range(74):
                u=side*(64+1.74*j)
                k.rod((u,81*s,41),(u,0,73),.31,'terra' if j%3 else 'clay',n=6)
            for j in range(1,20):
                h=j/20
                k.rod((side*63,s*81*h,73.22-32*h),(side*193,s*81*h,73.22-32*h),.19,'clay',n=5)
            k.fine(False)
    arch(k,0,-98.43,23,14.4,1.42,1.18,'ivory',24,True)
    arch(k,0,-98.39,23,15.94,.87,.73,'stone',24,True)
    for j in range(-6,7):
        t=j*pi/15
        x,z=15.05*sin(t),23+15.05*cos(t)
        k.ball(x,-99.7,z,.62,.45,.62,'stone',8)
    for i in [-1,0,1]:
        h=50 if i else 54
        x=i*11
        arch(k,x,-97.67,h,3.51,.84,.91,'ivory',12,True)
        k.box(x,-97.87,22+h/2,.54,.77,h-44,'stone')
        k.box(x,-97.87,h-1.23,7.35,.77,.48,'stone')
    for j in range(-3,4):
        scallop(8.7*j,-97.32,39.77,3.11)
    scallop(0,-97.23,58.84,9.48)
    for s in BOTH:
        k.rod((0,-99.85,72.94),(s*35.21,-99.85,48),.4,'brick',n=6)
        for i in range(1,9):
            u=4*i*s
            k.box(u,-99.06,71.29-2.84*i,2.15,2,2.48,'stone')


def festival(k):
    k.site('Choral Building','The Festival Hall portico',['D1-198','M1'],
           'The Official Directory, p. 198, describes four porticoes, fluted Doric columns six and a half feet across, and statues of Handel and Bach. The sculpture and the arrangement of the ten composer portraits are conjectural.',
           (213,-29,15),(103,0,25),38)
    # Directory lines 21106–21122. The principal side facing the lagoon
    # has the full sculptural scheme. Keep the south assembly area clear.
    for i in range(4):
        v=(k.d if i%2==0 else k.w)/2
        a=i*pi/2
        c,s=cos(a),sin(a)
        def point(u,d,h):
            return (c*u+s*d,s*u-c*d,h)
        for j in range(6):
            u=(j-2.5)*12
            for z,Z,r,R in [(31.42,31.87,2.75,2.79),(31.9,32.35,2.79,2.9),
                             (32.35,33.27,2.9,3.58)]:
                k.rod(point(u,v-12,z),point(u,v-12,Z),r,'ivory',R,16)
            k.fine(i!=1)
            # Each vertical arris is tangent to one of the ten shaft facets.
            for j in range(20):
                t=tau*j/20
                r=3.22 if j%2 else 3.1
                k.rod(point(u+r*cos(t),v-12+r*sin(t),4.55),
                      point(u+r*.82*cos(t),v-12+r*.82*sin(t),31.73),
                      .135,'white',.109,5)
            k.fine(False)
        k.box(*point(0,v-7.74,39.13),74,4.42,1.12,'ivory',a)
        for j in range(-5,6):
            u=j*6
            k.box(*point(u,v-6.96,37.2),2.3,1.1,3.18,'stone',a)
            for b in BOTH:
                k.box(*point(u+b*.47,v-6.37,37.2),.41,.35,3.03,'ivory',a)
            k.fine(True)
            for l in range(5):
                k.box(*point(u+(l-2)*.52,v-6.97,35.43),.28,.93,.45,'white',a)
            k.fine(False)
    # Paired composer effigies. No likeness is claimed.
    for sign in BOTH:
        x,y=115,34*sign
        for h,w,d in [(1,7.8,2.1),(4.1,6,4.2),(6.7,6.9,1.1),(7.6,5.8,.77)]:
            k.box(x,y,h,w,w,d,'stone' if h==4.1 else 'ivory')
        for t in BOTH:
            k.rod((x+.2,y+.73*t,8),(x,y+.53*t,12.19),.41,'staff',.61,7)
            k.ball(x+.32,y+t*.73,8.46,.85,.54,.37,'white')
        k.rod((x-.43,y,10),(x,y,14.3),1.77,'staff',1.17,10)
        k.ball(x,y,14.2,1.17,1.5,1.65,'ivory')
        k.ball(x+.19,y,16.57,.84,.87,1.08,'white')
        for t in BOTH:
            k.rod((x,y+t*1.05,15),(x+.71,y+t*1.7,13.7),.55,'ivory',.44)
            k.rod((x+.71,y+t*1.7,13.7),(x+1.53,y+t*.96,13.6+t*sign),.44,'staff',.34)
            k.ball(x+1.53,y+t*.96,13.6+t*sign,.41,.39,.43,'white')
            for j in range(4):
                k.ball(x-.32,y+t*.78,17-j*.4,.57,.38,.41,'ivory',7)
    for j in range(10):
        y=(j-4.5)*5.91
        k.rod((93.46,y,31.23),(94.92,y,31.23),2.44,'stone',n=16)
        k.rod((94.91,y,31.23),(95.06,y,31.23),2.1,'shade',n=16)
        k.ball(95.19,y,31.86,.39,.82,1.03,'ivory')
        k.ball(95.23,y,30.38,.39,1.46,.63,'white')
        k.ball(95.23,y+.67,31.65,.29,.44,.23,'ivory',6)


def children(k):
    k.site('Children’s Building','A play garden in the air',['D1-N304','D1-196','M1'],
           'The photograph opposite p. 196 shows the high roof fence and two stair heads. The Directory describes two aviaries, awnings and eight medallions on a blue frieze. The footprint is compressed here, and the birds and planting are illustrative.',
           (65,109,54),(0,14,24),41)
    # D1, lines 20937–20947. The roofs of the stair enclosures are higher
    # than the wire screen. Retain both north doorways and their clear apron.
    for s in BOTH:
        for i in range(12):
            x=(i-5.5)*9.94
            k.box(x,s*28.68,33.32,.26,.26,10.5,'iron')
        for i in range(7):
            k.box(54.7*s,9.56*(i-3),33.32,.24,.24,10.5,'iron')
        for z in [34.4,38.44]:
            k.box(0,s*28.68,z,109.54,.21,.21,'iron')
            k.box(s*54.7,0,z,.21,57.51,.21,'iron')
        x=s*32.14
        k.box(x,22,33.55,12,10.5,10.8,'staff')
        k.box(x,22,39.22,13.28,11.76,.84,'ivory')
        for j in BOTH:
            k.box(x+2.61*j,27.36,34.7,2.71,.23,5.5,'glass')
            k.box(x+2.61*j,27.5,35.12,2.73,.15,.17,'ivory')
            k.box(x+2.61*j,27.5,34.7,.16,.15,5.52,'ivory')
        corners=[(x+a*7,22+b*6.15,39.62) for a,b in [(-1,-1),(1,-1),(1,1),(-1,1)]]
        for i in range(4):
            k.face([corners[i-1],corners[i],(x,22,42.46)],'slate')
        k.box(x,30.14,5.8,6.52,.41,10.57,'oak')
        arch_north=[(x+3.33*cos(a*pi/12),30.21,10.17+3.33*sin(a*pi/12)) for a in range(13)]
        k.prism(arch_north,(0,.19,0),'glass')
        for j in range(1,8):
            a=j*pi/8
            k.rod((x,30.48,10.17),(x+3.32*cos(a),30.48,10.17+3.32*sin(a)),.063,'ivory',n=4)
        for j in BOTH:
            k.box(x+j*1.49,30.47,6.7,2.31,.2,5.19,'glass')
            k.box(x+j*.41,30.56,4.6,.18,.21,1.12,'brass')
        # Bluer ground, tracery, and eight cameo profiles in all.
        k.box(0,s*29.55,25.48,112.56,.19,2.64,'blue')
        for z in [24.03,26.94]:
            k.box(0,s*29.56,z,112.67,.52,.33,'ivory')
        for j in range(4):
            u=(j-1.5)*25
            k.rod((u,s*29.62,25.48),(u,s*29.91,25.48),1.27,'ivory',n=12)
            k.rod((u,s*29.9,25.48),(u,s*29.98,25.48),1.05,'blue',n=12)
            k.ball(u,s*30,25.76,.5,.18,.53,'white',8)
            k.ball(u,s*30,25.01,.7,.2,.3,'staff',8)
        # Protected bird houses in the gap between the existing awnings.
        u=s*7.28
        k.box(u,0,28.95,11.87,24,1.45,'stone')
        for a in BOTH:
            for b in BOTH:
                k.box(u+a*5.6,b*11.6,33.31,.33,.33,8,'green')
            k.box(u+a*5.6,0,37.44,.45,23.57,.42,'green')
            k.box(u,a*11.6,37.44,11.6,.45,.42,'green')
            for j in range(-5,6):
                k.rod((u+j,a*11.6,29.5),(u+j,a*11.6,37.29),.059,'iron',n=4)
            for j in range(-11,12):
                k.rod((u+a*5.6,j,29.5),(u+a*5.6,j,37.44),.059,'iron',n=4)
            k.prism([(u+a*5.9,-11.93,37.44),(u+a*5.9,11.93,37.44),
                     (u,11.93,40.57),(u,-11.93,40.57)],(0,0,.27),'copper')
            k.rod((u-5.61,6*a,33.1),(u+5.61,6*a,33.1),.12,'oak',n=6)
            k.fine(True)
            for j in range(-2,3):
                x,y=u+2*j,a*6
                m=['ochre','white','blue'][j%3]
                k.ball(x,y,33.47,.27,.4,.4,m,7)
                k.ball(x,y+.29*a,33.81,.23,.23,.23,m,7)
                k.rod((x,y-.24*a,33.34),(x,y-a,33.05),.15,m,.03,5)
            k.fine(False)


def perron(k):
    k.site('Perron','Shelter over the platforms',['D1-204','M1'],
           'The Official Directory, p. 204, describes a landing 80 by 672 feet with thirteen umbrella sheds extending 500 feet west. The model follows the abbreviated rail yard. The truss profiles, bay spacing and precise alignment are estimated.',
           (-232,-291,75),(-106,-130,16),40)
    # The first 500 feet west of the landing. Interpolate between each
    # Bezier branch in site.js, whose twelve paired rails compress the
    # Directory’s 35 tracks. The two outer canopies flank the set.
    for j in range(13):
        y=261-j*38
        def platform(u):
            if u<=58:
                return y
            def x(t):
                return 58+3*t*(1-t)**2*820+3*t*t*(1-t)*(540+31*(j-.5))+t**3*(785+24*(j-.5))
            lo,hi=0,1
            for _ in range(17):
                t=(lo+hi)*.5
                if x(t)>u:
                    hi=t
                else:
                    lo=t
            return y+(772-y)*3*t*t*(1-t)+(1367-y)*t**3
        for i in range(21):
            a=40+25*i
            u=platform(a)
            k.box(-a,u,7.15,.83,.83,14.62,'iron')
            k.box(-a,u,1.04,1.54,1.54,2.17,'granite')
            for s in BOTH:
                k.rod((-a,u,10.7),(-a,u+9.82*s,16.92),.26,'iron',n=5)
                k.rod((-a,u,14.4),(-a,u+12*s,17.16),.36,'iron',n=5)
                k.fine(True)
                k.rod((-a,u+5*s,14.02),(-a,u+5*s,15.66),.17,'iron',n=4)
                k.fine(False)
                if i==20:
                    continue
                v=platform(a+25)
                k.prism([(-a,u,14.66),(-a,u+s*12,17.42),
                         (-a-25,v+s*12,17.42),(-a-25,v,14.66)],(0,0,.32),
                        'slate' if j%2==0 else 'iron')
                k.rod((-a,u+s*12,17.4),(-a-25,v+s*12,17.4),.25,'copper',n=5)
                k.fine(True)
                for b in [4,8]:
                    z=14.99+b*.23
                    k.rod((-a,u+s*b,z),(-a-25,v+s*b,z),.142,'iron',n=4)
                k.fine(False)
            if i<20:
                k.prism([(-a,u-8,.13),(-a,u+8,.13),(-a-25,v+8,.13),(-a-25,v-8,.13)],
                        (0,0,1.39),'stone')
    # Continuous projecting edge over the connection to the trains.
    k.box(-46,0,20.58,16.52,671,.83,'slate')
    k.box(-54,0,20.31,.52,672,.86,'copper')
    for i in range(25):
        y=332*(i/12-1)
        k.rod((-39,y,13.42),(-53,y,20.24),.47,'iron',n=6)


def build(k):
    transportation(k)
    terminal(k)
    woman(k)
    horticulture(k)
    fisheries(k)
    festival(k)
    children(k)
    perron(k)
