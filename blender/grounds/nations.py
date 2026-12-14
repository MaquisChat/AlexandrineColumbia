"""Foreign pavilions and the Hō-ō-den. Additions to the Study 12 lot models.

The Directory's dimensions describe the exhibits. Our local measurements fit
the navigation envelopes of satellite.js instead. P2 plates locate particular
elements, not their colors. M1 supplies the site registration for all 17.
Siam, the banquet hall and the Polish café have no usable elevations here.
The Siam cabinet in the Woman's Building does not document a pavilion.
"""
from math import cos, sin, pi, tau, sqrt

SIGNS = (-1, 1)


def arc(k, x, y, z, r, width, m, height=None, n=14, start=0, end=pi):
    """Relief on the south elevation, with separate voussoirs at high detail."""
    h = r if height is None else height
    def at(i, q):
        a = start+(end-start)*i/n
        return x+(r+q)*cos(a), y, z+(h+q)*sin(a)
    for i in range(n):
        k.prism([at(i, 0), at(i, width), at(i+1, width), at(i+1, 0)],
                (0, -.16, 0), m)


def rosette(k, x, y, z, r, m, center, n=8):
    for i in range(n):
        a = tau*i/n
        points = [(x+t*r*cos(a+b), y, z+t*r*sin(a+b))
                  for t,b in ((.1,0),(.62,-2.3/n),(1,0),(.62,2.3/n))]
        k.prism(points,(0,-.12,0),m)
    k.rod((x,y,z),(x,y-.22,z),r*.21,center,n=8)


def course(k, x, y, z, w, n, m, height=.6, depth=.66):
    """Projecting dentils."""
    for i in range(n):
        k.box(x+w*((i+.5)/n-.5),y,z,.51*w/n,depth,height,m)


def jib(k, x, y, z, r, m):
    k.rod((x,y,z),(x,y,z+1.2*r),r,m,.5*r,n=12)
    k.ball(x,y,z+1.5*r,r*.83,r*.83,r*.82,m,8)
    k.rod((x,y,z+2*r),(x,y,z+3.6*r),r*.47,m,.065*r,n=8)


def ribs(k, x, y, z, r, h, count, m, size=.16):
    # Continuous copper seams tracing the curvature of the round roof.
    for i in range(count):
        a = tau*i/count
        k.line([(x+r*cos(a)*cos(b*pi/8), y+r*sin(a)*cos(b*pi/8),
                 z+h*sin(b*pi/8)) for b in range(5)],size,m,6)


def window(k,x,y,z,w,h,frame='ivory',pane='glass',columns=3,rows=2):
    k.box(x,y,z,w,.32,h,frame)
    k.box(x,y-.2,z,w-.5,.14,h-.5,pane)
    for i in range(1,columns):
        k.box(x+w*(i/columns-.5),y-.3,z,.18,.17,h,frame)
    for i in range(1,rows):
        k.box(x,y-.3,z+h*(i/rows-.5),w,.17,.17,frame)


def pilaster(k,x,y,bottom,top,w,m='ivory'):
    k.box(x,y,(bottom+top)/2,w,1.1,top-bottom,m)
    for z,b,h in ((bottom+.46,1.36,.92),(bottom+1.17,1.15,.54),
                  (top-1.67,1.12,.42),(top-.99,1.26,.76),(top-.28,1.5,.56)):
        k.box(x,y,z,b*w,b*1.18,h,m)


def doric(k,x,y,low,high,r):
    k.rod((x,y,low),(x,y,high),r,'staff',.83*r,16)
    for z,width,height in ((low,1.28,.37),(low+.37,1.14,.35),
                          (high-1,1.04,.21),(high-.7,1.15,.33)):
        k.rod((x,y,z),(x,y,z+height),width*r,'ivory',n=16)
    k.box(x,y,high-.23,2.57*r,2.57*r,.5,'ivory')
    k.fine(True)
    for i in range(12):
        a = tau*i/12
        k.rod((x+r*cos(a),y+r*sin(a),low+.71),
              (x+.836*r*cos(a),y+.836*r*sin(a),high-1),.069*r,'ivory',n=5)
    k.fine(False)


def timbered(k, german):
    if german:
        k.site('Germany','The bell tower', ['P2-072', 'D1-N186', 'D1-120', 'M1'],
               'The German pavilion combined a 105-foot bell tower with steep glazed tiles and heraldic reliefs. The outer gables are compressed here and the shields stand in for the individual arms.',
               (-50,-120,30),(-8,-12,45),54)
    else:
        k.site('Great Britain','Victoria House', ['P2-071', 'D1-124', 'M1'],
               'Follow the projecting oak gables down to the bands of brick and terra cotta. The photograph guides the cross-bracing and three arches. Their spacing fits a smaller footprint here.',
               (-48,-93,18),(-3,-18,24),45)
    for x in (-25,-8.3,8.3,25):
        h = 12 if abs(x)>15 else 8
        wall = 'ivory' if german else 'canvas'
        y = -27.94
        k.box(x,y+.08,25,15.1,.35,15.8,wall)
        k.box(x,y-.18,17.45,15.8,.7,.74,'timber')
        k.box(x,y-.18,32.75,15.65,.7,.86,'timber')
        for s in SIGNS:
            k.box(x+s*7.12,y-.2,25,.72,.62,15.5,'timber')
            # The outer pair have deeper eaves than the portico dormers.
            k.rod((x,y-.19,33+h+.37),(x+8.6*s,y-.19,32.3),.47,'timber',n=6)
            k.rod((x,y-.23,32+h),(x+6.71*s,y-.23,33),.25,'oak',n=6)
            k.rod((x+7*s,y-.25,32.3),(x+5*s,y-.25,29.15),.25,'oak',n=6)
        k.box(x,y-.18,33+h*.46,.58,.54,h*.95,'timber')
        for j in (-1,0,1):
            u = x+4.25*j
            k.box(u-2.12,y-.15,20.4,.34,.48,5.3,'oak')
            if german:
                k.prism([(u-1.34,y-.37,22),(u-1.34,y-.37,20.2),
                         (u,y-.37,18.7),(u+1.34,y-.37,20.2),(u+1.34,y-.37,22)],
                        (0,-.13,0),'maroon' if j else 'blue')
                k.fine(True)
                rosette(k,u,y-.53,20.62,.9,'gold','brass',6)
                k.fine(False)
            else:
                for s in SIGNS:
                    k.rod((u+1.85*s,y-.29,18),(u-1.85*s,y-.29,22.6),.24,'timber',n=6)
        window(k,x,y-.18,26.9,10.4,6.95,'timber','shadow',4,2)
        k.box(x,y-.51,23.3,12,.77,.49,'oak')
        k.fine(True)
        course(k,x,y-.4,32,13,12,'oak',.66)
        for j in range(4):
            u=x+(j-1.5)*2.6
            for s in SIGNS:
                k.line([(u,y-.55,23.8),(u+1.16*s,y-.55,26.86),(u,y-.55,30.06)],
                       .075,'brass' if german else 'stone',5)
        for j in range(-2,3):
            k.rod((x+2.82*j,-23.38,13.38),(x+2.82*j,-27.8,16.7),.34,'oak',n=6)
        k.fine(False)
    if german:
        # Slit belfry, corbel course, small crown on the existing spire.
        for a in range(4):
            b=a*pi/2
            x,y=-24+6.94*sin(b),4-6.94*cos(b)
            k.box(x,y,65.4,5,.64,15,'shadow',b)
            for t in (-1,1):
                k.box(x+t*3*cos(b),y+t*3*sin(b),65.4,.67,.91,16,'white',b)
                k.box(x+t*5.9*cos(b),y+t*5.9*sin(b),66,.67,.84,22,'stone',b)
            k.fine(True)
            for i in range(12):
                k.box(x+.45*sin(b),y-.45*cos(b),59.1+i*1.1,4.95,.63,.42,'timber',b)
            k.fine(False)
        for z in (56,74,76):
            k.box(-24,4,z,14.93,14.93,.74,'stone')
        k.rod((-24,4,87),(-24,4,91),5.5,'copper',4.6,16)
        k.ball(-24,4,90,4.77,4.77,5.43,'copper',16)
        jib(k,-24,4,94.6,1.08,'gold')
        k.fine(True)
        ribs(k,-24,4,90,4.84,5.47,8,'brass')
        # Tile courses stay above the long roof plane behind the gables.
        for i in range(1,17):
            z=32+21*i/17
            k.box(0,26.56*(1-.96*i/17),z,83.1-36.2*i/17,.33,.28,'slate')
        k.fine(False)
    else:
        for u in (-10,0,10):
            arc(k,u,-27.9,10.4,3.82,.64,'terra')
            for s in SIGNS:
                pilaster(k,u+4.41*s,-27.96,1.4,10.44,.85,'terra')
        for s in SIGNS:
            window(k,24.5*s,-23.86,9.7,12,8.42,'terra','glass',4,2)
            for j in range(5):
                k.box(26.5*s,-23.74,2.6+3.12*j,22.46,.48,.65,'stone')
        for i in range(3):
            k.box(0,-28.7+i,.32+i*.61,32-2*i,5-i,.66,'stone')
        k.fine(True)
        for x in (-25,-21,21,25):
            for h in (49.2,51.2,53.6):
                k.box(x,8,h,4.25,4.25,.6,'terra')
            k.box(x,8,54.15,2.9,2.9,.4,'shadow')


def spain(k):
    k.site('Spain','Valencian tracery',['D1-N210', 'P2-072', 'D1-139', 'M1'],
           'The Spanish commission reproduced part of Valencia’s Lonja at three-quarter scale. The battlements and paired lancets follow the photograph, with the tracery simplified.',
           (-22,-90,19),(-5,-16,23),46)
    z=34.72
    # Thin recessed lancet pairs and pierced heads in the three broad openings.
    for u in (-11,0,11):
        for s in SIGNS:
            pilaster(k,u+s*4.97,-24.06,.3,15.4,.72)
            x=u+s*2.02
            k.box(x,-24.12,6.55,3.48,.22,12.63,'shadow')
            k.box(x,-24.25,8.67,2.89,.17,5.76,'glass')
            arc(k,x,-24.23,12.5,1.67,.24,'ivory',2.2,9)
            k.box(x+s*1.79,-24.25,6.4,.35,.35,12.39,'ivory')
        arc(k,u,-24.2,14.1,4.18,.51,'stone',6.81)
        arc(k,u,-24.39,16.8,1.43,.27,'ivory',n=15,end=tau)
        k.fine(True)
        rosette(k,u,-24.5,16.82,1.49,'stone','ivory',4)
        for s in SIGNS:
            k.rod((u+4.9*s,-24.55,14.9),(u,-24.55,23.35),.21,'stone',n=7)
            jib(k,u+4.95*s,-24.21,15.2,.7,'ivory')
        k.fine(False)
    for x in (-36.8,-19.7,19.7,36.8):
        pilaster(k,x,-23.9,.6,z,1.76,'stone')
        jib(k,x,-23.9,z,1.52,'ivory')
    for u in (-28.5,28.5):
        window(k,u,-23.86,16.4,9,17,'stone','glass',3,3)
        for x in (-3,0,3):
            arc(k,u+x,-24.2,24.5,1.3,.27,'ivory',2,8)
    for i in range(17):
        k.box((i-8)*4.35,-23.3,z+2,2.3,1.65,4,'stone')
    k.box(0,-23.7,z-.47,77.2,1.92,1.32,'stone')
    k.box(-20,-11,z+12.72,20.8,20.8,.81,'stone')
    window(k,-20,-21.3,41.2,5.4,6.6,'stone','shadow',2,1)
    k.fine(True)
    course(k,0,-24.4,z-1.66,76,39,'ivory',1.1,.94)
    for x in (-29,-11):
        pilaster(k,x,-21.21,z,z+12.4,1.18,'stone')


def observation(k):
    k.site('Canada','Veranda and lookout',['D1-N166', 'D1-109', 'M1'],
           'Directory lines 13436–13445 describe 28 Tuscan columns and a twelve-panel lookout. The wraparound veranda follows this account, with shorter returns to fit the lot.',
           (48,-89,24),(0,-17,24),48)
    # Eight columns per side including both shared corner columns. Front is
    # already modeled. Turn the existing posts and add the other three sides.
    z=35.96
    for i in range(8):
        x=62*(i/7-.5)
        doric(k,x,-29,1.91,z*.49-.15,1.03)
        doric(k,x,29,.7,z*.49-.15,1.03)
        if 0<i<7:
            for s in SIGNS:
                doric(k,40.35*s,58*(i/7-.5),.7,z*.49-.15,1.03)
        k.box(x,29,z*.747,.85,.85,z*.51,'staff')
    for s in SIGNS:
        for h in (1,18.33,36):
            k.box(39.4*s,0,h,6,63.1,1.48,'stone' if h==1 else 'staff')
        for i in range(22):
            k.box(s*42,58*(i/21-.5),20.6,.46,.46,3.06,'staff')
        k.box(s*42,0,22.2,.73,60,.45,'ivory')
    for h in (1,18.33,36):
        k.box(0,27,h,84,9.3,1.48,'staff')
    for i in range(12):
        a=tau*i/12
        k.box(7.94*sin(a),-17-7.94*cos(a),46.42,4.18,.51,5.2,'ivory',a)
        k.box(8.23*sin(a),-17-8.23*cos(a),46.42,3.44,.21,4.56,'shadow',a)
        k.box(8.39*sin(a),-17-8.39*cos(a),46.42,2.89,.17,4.1,'sky',a)
    for h,r,H in ((43.6,8.6,1.19),(49.26,8.8,.7),(49.99,9.2,.78),(52.53,8.91,.34)):
        if h>51:
            for i in range(24):
                a=tau*i/24
                x,y=8.73*sin(a),-17-8.73*cos(a)
                k.box(x,y,51.4,.28,.28,2.37,'white')
                k.box(x,y,h,2.4,.39,.35,'white',a)
        else:
            k.rod((0,-17,h-H*.5),(0,-17,h+H*.5),r,'ivory',n=24)
    k.fine(True)
    course(k,0,-32.13,35.47,63,40,'ivory',.83,1)
    course(k,0,-31.96,18,66,36,'ivory',.67,1.1)


def tropical(k):
    k.site('Brazil','The observation towers',['P2-074', 'D1-N166', 'D1-107', 'M1'],
           'Each of the four campaniles offered a viewpoint above the roof promenade. The photograph guides the arcades and domes. The rooftop plants evoke those described in the Directory.',
           (46,-103,38),(0,-9,35),48)
    # The outer pilasters and paired columns are pressed against the fronts
    # of the existing transverse and longitudinal wings. The rows stop on
    # either side of the glazing of satellite.js.
    for s in SIGNS:
        for t in SIGNS:
            x,y=s*20,t*16
            k.rod((x,y,46.7),(x,y,47.7),5.43,'ivory',n=12)
            k.rod((x,y,53.12),(x,y,54.17),5.51,'white',n=12)
            for j in range(8):
                a=tau*j/8
                u,v=x+4.59*cos(a),y+4.59*sin(a)
                k.rod((u,v,47.41),(u,v,53.41),.36,'ivory',.26,8)
                k.box(u,v,52.93,.86,.86,.51,'staff',a)
            k.fine(True)
            ribs(k,x,y,54,5.89,5.1,8,'stone',.143)
            k.fine(False)
            jib(k,x,y,58.6,.79,'gold')
        for x in (15.75*s,18.17*s):
            doric(k,x,-25.3,19,37,1.19)
        doric(k,5.6*s,-25.03,19,34.48,.73)
        for x in (16.83*s,5.6*s):
            pilaster(k,x,-24.97,.42,17.75,1.9)
        for j in range(3):
            x,y=31*s,(j-1)*9
            k.rod((x,y,39),(x,y,40.5),1.14,'terra',1.53,10)
            k.ball(x,y,41.94,1.62,1.62,2.37,'foliage',8)
        k.rod((s*19,-25.35,39),(0,-25.35,46),.45,'ivory',n=8)
    for x in (-10.73,0,10.73):
        for z in (12.18,30.18):
            arc(k,x,-24.98,z,4.09,.68,'stone')
            k.box(x,-25.34,z+4.67,1.07,.77,1.32,'ivory')
            k.fine(True)
            for i in range(1,6):
                a=pi*i/6
                k.rod((x,-24.96,z),(x+4*cos(a),-24.96,z+4*sin(a)),.086,'ivory',n=5)
            k.fine(False)
    for j in range(16):
        a=tau*j/16
        k.box(16.08*sin(a),-16.08*cos(a),45.1,3.7,.52,6.25,'ivory',a)
        k.box(16.36*sin(a),-16.36*cos(a),45.16,2.62,.32,5.22,'glass',a)
    for h,w in ((39.4,16.77),(49.2,17.01),(69.3,3.68)):
        k.rod((0,0,h-.4),(0,0,h+.41),w,'white',n=24)
    ribs(k,0,0,50,17.12,20.13,12,'stone',.24)
    k.box(0,-25.34,37.87,40.11,1.68,1.08,'white')
    k.box(0,-25.4,18.46,39.67,2.26,.58,'white')
    k.fine(True)
    rosette(k,0,-25.18,41.44,2.5,'ivory','gold')
    course(k,0,-25.52,36.84,39,25,'ivory',.76,1)
    for s in SIGNS:
        k.rod((16.85*s,-25,38.3),(16.85*s,-25,40.19),1.59,'ivory',1.33,8)
        jib(k,16.85*s,-25,40,1.4,'stone')
        k.line([(1.96*s,-25.15,41.65),(6.3*s,-25.15,40.04),
                (9.25*s,-25.15,40.95)],.31,'ivory',7)
        for i in range(6):
            pilaster(k,37.5*s,-12.54+5*i,.6,38.1,.71,'white')


def guatemala(k):
    k.site('Guatemala','Scalloped domes',['P2-078', 'D1-N192', 'D1-127', 'M1'],
           'Loops of ornament hang across the domes in the view over the lagoon. The towers and floral panels fit the narrower model lot. The Directory describes a square court.',
           (26,-115,20),(0,-13,28),43)
    for s in SIGNS:
        for t in SIGNS:
            x,y=28*s,16*t
            for z,w,h in ((23,17.69,.84),(43,17.72,.53),(46,18.51,1.2)):
                k.box(x,y,z,w,w,h,'ivory')
            for u in SIGNS:
                pilaster(k,x+u*7.73,y-8.62,1,46,1.17)
            # Relieve the existing dome surface along the visible low-poly
            # meridians. P2-078 shows the paired drooping swags at the seams.
            ribs(k,x,y,48,9.59,13.18,8,'stone')
            jib(k,x,y,60.75,1.34,'gold')
            k.fine(True)
            for j in range(8):
                loop=[]
                for i in range(7):
                    a=tau*(j+i/6)/8
                    b=.91-.38*sin(pi*i/6)
                    r=9.5*cos(b)
                    loop.append((x+r*cos(a),y+r*sin(a),48+13*sin(b)))
                k.line(loop,.21,'ivory',6)
            k.fine(False)
        # Upper window and floral dado in each tower.
        x=28*s
        arc(k,x,-25.02,33.83,3.65,.59,'stone')
        k.box(x,-25.14,27.91,9,1.13,.65,'ivory')
        for z in (21.32,40.33):
            k.box(x,-24.73,z,12.79,.38,2.35,'stone')
            k.fine(True)
            for j in range(-2,3):
                rosette(k,x+j*2.43,-24.95,z,1,'ivory','ochre',5)
            k.fine(False)
        k.rod((x,-16,64),(x,-16,75),.18,'bronze',.11,6)
    for x in (-16,-5.35,5.35,16):
        doric(k,x,-24.61,1,18,1)
        pilaster(k,x,-24,19.1,34,.92)
    k.box(0,-25,18.65,40.1,2.56,1.29,'staff')
    k.box(0,-24.18,34.67,39.61,1.82,1.11,'ivory')
    for i in range(-13,14):
        k.box(i*1.41,-24.1,35.94,.61,.74,1.64,'white')
    k.box(0,-24.14,36.94,38.7,.86,.53,'ivory')
    k.fine(True)
    course(k,0,-25.86,17.22,38,24,'ivory')
    for x in (-10.73,0,10.73):
        arc(k,x,-24,30.18,4.1,.57,'ivory',n=12)


def bronze_silhouette(k,x,z,facing):
    # A nine-foot proxy for each of the roof figures. Do not infer likeness.
    p=lambda u,h:(x+u*facing,0,z+h)
    k.rod(p(0,.06),p(0,.45),1.92,'bronze',1.74,10)
    for s in SIGNS:
        k.rod(p(s*.81,.41),p(s*.46,4.48),.44,'bronze',.56,8)
    k.rod(p(0,3.71),p(0,6.85),.92,'bronze',1.24,10)
    k.ball(*p(0,7.03),.51,.49,.53,'bronze')
    k.ball(*p(0,7.96),.77,.73,1.01,'bronze')
    k.line([p(-1,6.53),p(-1.56,5.24),p(-1,4.68)],.37,'bronze',7)
    k.line([p(1,6.6),p(2.45,5.6),p(3.12,6.59)],.34,'bronze',7)


def venezuela(k):
    k.site('Venezuela','Three portals beneath glass',['P2-076', 'D1-N220', 'D1-144', 'D1-145', 'M1'],
           'Three entrances sit below the iron and glass dome. The Directory places Columbus at left and Bolívar at right. Their nine-foot silhouettes indicate scale, without claiming portrait likenesses.',
           (10,-84,11),(0,-13,21),43)
    ribs(k,0,0,33,15.18,12.15,16,'bronze',.15)
    jib(k,0,0,44.36,1.26,'bronze')
    for s in SIGNS:
        bronze_silhouette(k,28.5*s,36.95,-s)
        for x in (19.68*s,28.5*s,37.32*s):
            pilaster(k,x,-15.41,.1,27.29,1.21,'stone')
        k.box(28.5*s,-15.46,27.06,21.45,1.41,1.44,'ivory')
        for x in (23.5*s,33.5*s):
            k.line([(x+4.21*cos(i*pi/8),-15.76,23.7-2.29*sin(i*pi/8)) for i in range(9)],
                   .27,'foliage',5)
        for x in (5.5*s,16.38*s):
            pilaster(k,x,-18.75,.31,27.61,1.53,'stone')
            k.box(x,-19.58,26.42,3.05,.65,2.78,'stone')
            k.fine(True)
            rosette(k,x,-19.97,26.41,1.27,'ivory','ochre',7)
            k.fine(False)
    for x in (-11,0,11):
        arc(k,x,-18.42,20.9,4.11,.64,'ivory',4.58)
        k.box(x,-18.52,8.85,7.41,.32,15.67,'shadow')
        k.box(x,-18.72,16.65,7.88,.46,.74,'ivory')
        k.box(x,-18.48,18.93,7.64,.28,4.07,'staff')
        k.rod((x,-18.4,20.9),(x,-18.84,20.9),3.92,'staff',n=16)
        k.fine(True)
        if not x:
            arc(k,x,-18.89,20.95,2.16,.23,'foliage',n=22,end=tau)
            k.text('1893',(x,-19.16,20.91),1.24,'bronze')
        else:
            rosette(k,x,-18.94,20,2.11,'bronze','ochre',8)
            k.text('VENEZUELA',(x,-19.21,22.96),1.04,'bronze')
        k.fine(False)
    k.box(0,-18.62,28.39,38.86,1.28,1.06,'ivory')
    k.fine(True)
    course(k,0,-19.04,30.98,37,27,'ivory')
    for x in (-10,0,10):
        k.line([(x+4.55*cos(i*pi/8),-18.42,30.24-.87*sin(i*pi/8)) for i in range(9)],
               .24,'bronze',5)


def colombia(k):
    k.site('Colombia','Condor and celestial globes',['D1-N170', 'D1-113', 'M1'],
           'Directory lines 13694–13708 describe a glass dome, a condor and globes bearing flagstaffs. This study fits the crest and glass ribs to the existing rounded crown. The supports are abstracted.',
           (51,-89,42),(0,-8,32),48)
    # Fit a glass cone above the rounded roof inherited from the lot model.
    # A short drum hides the existing lower cap.
    k.rod((0,0,43.95),(0,0,48.52),15.17,'sky',15.12,16)
    k.rod((0,0,48.45),(0,0,59),15.15,'sky',2.02,16)
    for i in range(16):
        a=tau*i/16
        k.line([(r*sin(a),r*cos(a),h) for r,h in ((15.2,43.73),(15.2,48.5),(2.06,59))],
               .2,'bronze',6)
    for z,r in ((43.91,15.61),(48.5,15.47),(59,2.54)):
        k.rod((0,0,z-.23),(0,0,z+.23),r,'brass',n=16)
    k.ball(0,0,60.4,.91,.79,1.58,'bronze',9)
    k.ball(.17,-.33,61.83,.62,.72,.69,'gold',8)
    for s in SIGNS:
        # Wing outline and individual primary feathers.
        k.prism([(s*.36,0,60.48),(s*2,0,60.28),(s*6.46,0,62.96),
                 (s*4.6,0,63.42),(s*.36,0,61.37)],(0,-.38,0),'bronze')
        k.fine(True)
        for i in range(5):
            k.rod((s*(2.3+i*.64),-.19,61+i*.44),
                  (s*(4.76+i*.59),-.19,61.16+i*.61),.32,'brass',.085,6)
        k.fine(False)
        x=s*31
        k.box(x,-18,37.53,8,7.98,4.73,'stone')
        k.box(x,-18,40.16,8.6,8.6,.71,'ivory')
        for t in SIGNS:
            k.rod((x+2.33*t,-18,40.34),(x+1.46*t,-18,44.3),.73,'staff',.48,8)
        k.ball(x,-18,46.15,2.93,2.93,2.93,'gold',12)
        k.rod((x,-18,46.5),(x,-18,61.92),.18,'bronze',.12,8)
        k.fine(True)
        k.rod((x,-18,45.91),(x,-18,46.31),3.04,'bronze',n=16)
        k.fine(False)


def costa_rica(k):
    k.site('Costa Rica','Skylights and Doric porches',['D1-N178', 'D1-113', 'M1'],
           'Directory lines 13719–13740 specify four supports per portico, a ventilated clerestory and ten skylights. The lot compresses the west-facing elevation and the shield is schematic.',
           (-74,-77,38),(-17,-11,20),42)
    h=26.66
    for j in range(4):
        a=j*pi/2
        def pos(x,v,z):
            return (x*cos(a)+v*sin(a), x*sin(a)-v*cos(a), z)
        d=41.25 if j%2 else 29
        width=22 if j else 65
        if j:
            for i in range(3):
                k.box(*pos(0,d-1.5-.48*i,.32+i*.63),width+2.1-i,7.42-1.3*i,.63,'stone',a)
            for t in (-1.5,-.5,.5,1.5):
                k.box(*pos(6.1*t,d,13.34),1.49,1.49,23.08,'ivory',a)
                k.box(*pos(6.1*t,d,24.94),2.15,2.15,1.17,'stone',a)
            k.box(*pos(0,d-1.04,26.29),24,6.69,2.12,'staff',a)
        elif j==0:
            for x in range(4):
                doric(k,(x/3-.5)*62,-29,1.9,h-.67,1.13)
            k.box(0,-32,26.67,67.51,1.28,.79,'ivory')
            k.fine(True)
            course(k,0,-32.16,25.84,66,41,'slate')
            k.fine(False)
        if j<3:
            v=33.04 if j==0 else d+2.57
            k.rod(pos(0,v-1,28.77),pos(0,v,28.77),2.04,'gold',n=12)
            k.rod(pos(0,v-.23,28.77),pos(0,v+.13,28.77),1.72,'blue',n=12)
    # A rectangular ventilated clerestory with a shallow glazed double pitch.
    k.box(0,0,34.22,46.4,17,7.41,'ivory')
    for s in SIGNS:
        for i in range(10):
            k.box((i-4.5)*4.42,s*8.62,35.31,3.93,.36,4.18,'glass')
        for i in range(5):
            x=8.96*(i-2)
            k.prism([(x-4.41,0,40.1),(x+4.41,0,40.1),(x+4.41,s*9.64,38),(x-4.41,s*9.64,38)],
                    (0,0,-.21),'sky')
            for t in SIGNS:
                k.rod((x+t*4.44,0,40.11),(x+t*4.44,s*9.64,38),.19,'slate',n=6)
        k.face([(23.12*s,-9.64,37.91),(23.12*s,9.64,37.91),(23.12*s,0,40.11)],'ivory')


def ceylon(k):
    k.site('Ceylon','Kandyan eaves',['P2-079', 'D1-N170', 'D1-111', 'D1-112', 'M1'],
           'Look for the pierced valance beneath the eaves and the brass finial above the octagonal hall. The bands on the moonstone and the lotus carving are simplified. The wings fit the shorter lot.',
           (38,-94,20),(0,-10,25),44)
    for s in SIGNS:
        # Serrated valances as visible on the photograph. Turn onto the ends.
        k.box(0,s*25.41,16.91,82,.62,.73,'oak')
        k.box(40.8*s,0,16.91,.58,51,.71,'oak')
        for i in range(-32,33):
            x=1.24*i
            k.prism([(x-.48,s*25.6,16.89),(x-.29,s*25.6,15.82),
                     (x,s*25.6,15.37),(x+.29,s*25.6,15.82),
                     (x+.48,s*25.6,16.89)],(0,s*.23,0),'ochre')
        for i in range(-20,21):
            y=1.22*i
            k.prism([(s*41,y-.5,16.92),(s*41,y,15.36),(s*41,y+.5,16.92)],
                    (s*.24,0,0),'ochre')
        # Window panels, leafed arches and scrollwork.
        for i in range(1,6):
            x=s*i*6.42
            k.box(x,-20.41,2.42,5.62,.44,2.61,'oak')
            k.box(x,-20.65,2.42,4.88,.14,2,'timber')
            arc(k,x,-20.62,13.86,2.31,.45,'oak',1.81,9)
            for t in SIGNS:
                k.box(x+t*2.68,-20.54,9.25,.41,.48,10.73,'oak')
            k.fine(True)
            rosette(k,x,-20.78,2.42,.96,'ochre','brass',6)
            for t in SIGNS:
                k.line([(x+t,-20.85,2.29),(x+1.73*t,-20.85,2.42),
                        (x+2.17*t,-20.85,2.96),(x+1.65*t,-20.85,3.09)],
                       .11,'ochre',5)
            k.fine(False)
    # Stair and semicircular threshold. The animal procession has no
    # sufficiently legible reference. Show just the concentric registers.
    for i in range(6):
        k.box(0,-24.42+.46*i,.35+i*.65,9,8.76-.92*i,.66,'oak')
    k.box(0,-20.47,9.15,6.26,.64,10.4,'timber')
    for i in range(13):
        k.box((i-6)*.43,-20.84,9.18,.36,.23,10.26,'oak')
    for i in range(24):
        a,b=pi*i/24,pi*(i+1)/24
        k.prism([(0,-28.83,.05),(4.27*cos(a),-28.83-4.27*sin(a),.05),
                 (4.27*cos(b),-28.83-4.27*sin(b),.05)],(0,0,.23),'stone')
    k.fine(True)
    for radius in (1.32,2.1,3.16,4.01):
        k.line([(radius*cos(i*pi/24),-28.83-radius*sin(i*pi/24),.298)
                for i in range(25)],.083,'ochre',5)
    k.fine(False)
    # The base cones on this site are laid out on true north by the drum()
    # helper. Keep the fascia in that same frame.
    for i in range(8):
        a=i*pi/4+22*pi/180
        for z,r in ((25,24),(36,23),(43,14)):
            k.rod((r*sin(a),r*cos(a),z),(r*sin(a+pi/4),r*cos(a+pi/4),z),
                  .23,'ochre',n=6)
    jib(k,0,0,56.58,1.52,'brass')
    k.fine(True)
    for i in range(8):
        a=i*pi/4+22*pi/180
        b=a+pi/4
        for n in range(12):
            f=(n+.5)/12
            x,y=23*((1-f)*sin(a)+f*sin(b)),23*((1-f)*cos(a)+f*cos(b))
            k.rod((x,y,35.97),(x,y,34.38),.37,'oak',.11,6)


def norway(k):
    k.site('Norway','Dragon-head ridges',['D1-N206', 'D1-136', 'M1'],
           'The Directory describes the 24 by 40 foot stave-church pavilion and its dragon heads at lines 15378–15387. The silhouettes and shingle courses here are interpretations.',
           (34,-60,16),(0,0,23),49)
    for i in range(3):
        z=15+7*i
        l=15-3*i
        w=23-5*i
        tip=w-.68*l
        k.box(0,0,z+9.12,2*tip+1.27,1.04,1.03,'timber')
        for s in SIGNS:
            # Prow on each end of the ridges. Lower ones partially disappear
            # beneath the next roof, just like the original stepped hips.
            k.box(0,s*l,z,2*w+1,.81,.78,'timber')
            k.box(s*w,0,z,.81,2*l,.78,'mahogany')
            a=tip*s
            k.line([(a,0,z+9),(a+s*1.57,0,z+9.86),(a+s*2.04,0,z+11.6),
                    (a+s*3.47,0,z+12.43),(a+s*4.72,0,z+12.17)],
                   .45,'oak',7)
            k.rod((a+s*3,0,z+11.95),(a+s*4.47,0,z+11.44),.34,'timber',.12,7)
            k.rod((a+s*2.71,0,z+12.36),(a+s*1.91,0,z+13.84),.29,'oak',.055,7)
            k.ball(a+s*3,-.415,z+12.28,.16,.13,.16,'brass',7)
            for t in SIGNS:
                k.rod((a,0,z+9.2),(s*w,t*l,z+.05),.29,'oak',n=7)
            k.fine(True)
            for j in range(1,9):
                f=j/9
                k.box(0,s*l*(1-.96*f),z+j,w*2-1.36*l*f,.43,.32,'timber')
                k.box(s*(w-.68*l*f),0,z+j,.47,2*l*(1-.96*f),.29,'timber')
            k.fine(False)
    for s in SIGNS:
        k.box(4.36*s,-12.63,5,.84,.94,10,'oak')
        k.fine(True)
        for i in range(7):
            k.line([(4.36*s-.33,-13.16,i*1.23+1),(4.36*s,-13.16,i*1.23+1.6),
                    (4.36*s+.33,-13.16,i*1.23+1)],.104,'ochre',5)
        k.fine(False)
    arc(k,0,-12.8,8,3.99,.87,'oak')
    arc(k,0,-13,8,4.17,.26,'ochre')
    k.fine(True)
    for i in range(9):
        x=4.68*cos(pi*(i+.5)/9)
        z=8+4.68*sin(pi*(i+.5)/9)
        rosette(k,x,-13.09,z,.42,'timber','brass',5)


    # The engraved view opposite page 136 shows a gabled belfry and a
    # second, lower gable over the projecting arched porch.
    for z,y,width,depth,rise in ((14.75,-11.8,12.44,9.5,4.67),
                                (24.7,-6.3,13.4,12.3,7.6),
                                (41.83,0,7.79,7.1,6.01)):
        near=y-depth/2
        k.prism([(-width/2,near,z),(width/2,near,z),(0,near,z+rise)],
                (0,depth,0),'timber')
        for s in SIGNS:
            k.prism([(s*(width/2+.61),near-.71,z),(0,near-.71,z+rise+.29),
                     (0,near+depth,z+rise+.29),(s*(width/2+.61),near+depth,z)],
                    (0,0,-.43),'oak')
            k.rod((s*(width/2+.72),near-.82,z-.1),(0,near-.82,z+rise+.37),.26,'ochre',n=7)
        k.fine(True)
        for j in range(-3,4):
            v=rise*(.75-abs(j)*.21)
            k.box(j*width*.108,near-.12,z+v/2,.22,.41,v,'oak')
        k.fine(False)
    k.box(0,-9,21.14,10.66,6.84,7.35,'oak')
    window(k,0,-12.57,21.4,8.4,4.81,'oak','shadow',5,1)
    for s in SIGNS:
        k.box(s*5.37,-15.76,7.56,.82,.81,14.89,'timber')
        arc(k,12*s,-12.55,8.9,2.35,.51,'oak',n=8)
        k.box(12*s,-12.61,7.33,.29,.39,7.18,'oak')
    k.box(0,-13.72,13.79,12.36,5.64,1.99,'oak')
    k.box(0,0,39.47,6.24,6,5.64,'timber')
    for j in range(4):
        a=j*pi/2
        k.box(3.15*sin(a),-3.15*cos(a),39.52,5.36,.27,2.98,'shadow',a)
        for t in SIGNS:
            k.box(3.16*sin(a)+t*2.51*cos(a),-3.16*cos(a)+t*2.51*sin(a),39.61,.39,.38,5.86,'oak',a)
    k.rod((0,0,47.61),(0,0,54),.14,'bronze',n=7)


def east_india(k):
    k.site('East Indies','Tea pavilion gateway',['D1-N198', 'D1-128', 'M1'],
           'The Indian Tea Association of Calcutta erected this pavilion. Directory lines 14808–14824 describe the four minarets above the gateway and the relief arcades. Rosettes and colors are interpretive.',
           (24,-88,19),(0,-20,27),53)
    # The central arch painted on the shell has its springing at 34 feet.
    for x in (-9.71,9.71):
        pilaster(k,x,-24.65,.56,46.51,2.97,'ivory')
        k.box(x,-25.37,22.48,2.27,.46,40.61,'teal')
        for j in range(10):
            u=4.54+3.93*j
            k.prism([(x-1,-25.68,u),(x,-25.68,u+1.62),(x+1,-25.68,u),(x,-25.68,u-1.62)],
                    (0,-.12,0),'ochre')
            k.fine(True)
            rosette(k,x,-25.89,u,.83,'ivory','maroon',6)
            k.fine(False)
    arc(k,0,-24.59,34,8.06,.92,'ivory')
    arc(k,0,-24.82,34,7.59,.43,'ochre')
    for i in range(9):
        a=pi*(i+.5)/9
        u,v=7.52*cos(a),34+7.52*sin(a)
        arc(k,u,-24.87,v,1.22,.28,'staff',n=7,start=pi/2+a,end=3*pi/2+a)
    for s in SIGNS:
        k.box(s*7.76,-24.6,17,.61,.79,34,'ochre')
        k.box(s*24.66,-23.91,31,26.03,1.73,1.28,'teal')
        # The eaves and arabesques flank the gateway.
        x=s*24.66
        k.prism([(x-13.04,-23.45,35.84),(x+13.04,-23.45,35.84),
                 (x+13.04,-26.22,33.31),(x-13.04,-26.22,33.31)],(0,0,-.37),'copper')
        for i in range(3):
            p=s*(16.07+i*8.68)
            arc(k,p,-24.28,22.86,3.53,.73,'ivory',6.86)
            for t in SIGNS:
                k.box(p+t*3.96,-24.1,11.78,.84,1.13,22.29,'ivory')
                k.box(p+t*3.96,-24.18,22.81,1.59,1.32,1.15,'ochre')
            k.fine(True)
            for j in range(3):
                rosette(k,p+(j-1)*2.91,-23.8,37.39,1.25,'teal','gold',7)
            k.fine(False)
    k.box(0,-24.42,45.3,23.15,2.18,1.66,'teal')
    course(k,0,-25.45,45.33,22,15,'ivory',.94)
    for x in (-10,10):
        for y in (-22,-10):
            for z in (47.31,50.35,52):
                k.rod((x,y,z),(x,y,z+.54),2.67,'ochre',n=12)
            jib(k,x,y,58.52,.87,'gold')
    k.fine(True)
    for j in range(-3,4):
        rosette(k,j*2.3,-23.58,43.67,.98,'teal','gold',8)


def sweden(k):
    k.site('Sweden','Galleries under the cupola',['D1-N216', 'P2-075', 'D1-142', 'D1-143', 'M1'],
           'The hexagonal hall was fabricated in Sweden, taken apart, then assembled in Chicago. The curved skylight surrounds follow the distant view, with the pattern of shingles and railings estimated.',
           (-39,-121,32),(0,-2,46),51)
    # Direction of the true-north roof cones and lantern carried by post().
    rotation=22*pi/180
    for j in range(6):
        a=tau*j/6+rotation
        b=a+tau/6
        for r,z in ((31,31),(25,36),(30,42),(24,50),(10,70)):
            k.rod((r*sin(a),r*cos(a),z),(r*sin(b),r*cos(b),z),.31,'oak',n=6)
        k.rod((24*sin(a),24*cos(a),50),(10*sin(a),10*cos(a),70),.29,'copper',n=6)
        k.fine(True)
        for n in range(1,11):
            r=24-1.4*n
            z=50+2*n
            k.rod((r*sin(a),r*cos(a),z),(r*sin(b),r*cos(b),z),.15,'timber',n=5)
        k.fine(False)
    for j in range(8):
        a=tau*j/8+rotation
        u,v=9*sin(a),9*cos(a)
        k.rod((u,v,70),(u,v,83.4),.38,'oak',n=7)
    for s in SIGNS:
        # The two tall convex dormers visible in the light over the dark eaves.
        # Place polygonal glazing on inclined planes tracing the six-sided hip.
        a=rotation+s*pi/6
        def uv(u,z):
            r=(24-.7*(z-50))*cos(pi/6)+1.35
            return u*cos(a)+r*sin(a),u*sin(a)-r*cos(a),z
        for i in range(10):
            x=-6+1.2*i
            p=x+1.2
            h=51+9*sqrt(max(0,1-(x/6)**2))
            g=51+9*sqrt(max(0,1-(p/6)**2))
            k.face([uv(x,49.6),uv(p,49.6),uv(p,g),uv(x,h)],'sky')
            k.rod(uv(x,h),uv(p,g),.37,'copper',n=7)
            k.rod(uv(x,49.62),uv(x,h),.14,'oak',n=6)
        k.rod(uv(6,49.62),uv(6,51),.18,'oak',n=6)
        k.rod(uv(-6.56,49.66),uv(6.56,49.66),.42,'timber',n=6)
    for s in SIGNS:
        for z,r in ((1.51,10.71),(15.68,10.31),(17,11.71)):
            k.rod((s*23,-13,z),(s*23,-13,z+1.1),r,'brick' if z<2 else 'oak',n=8)
    for j in range(6):
        a=(2*j+1)*pi/6
        r=26*cos(pi/6)+.62
        def at(u,h):
            return u*cos(a)-r*sin(a),u*sin(a)+r*cos(a),h
        k.box(*at(0,1.85),26.51,1.28,3.7,'brick',a)
        k.box(*at(0,3.62),26.91,1.41,.52,'terra',a)
        k.box(*at(0,16.22),27.04,1.89,.98,'oak',a)
        k.box(*at(0,19.96),27.04,1.61,.48,'oak',a)
        for i in range(-6,7):
            k.box(*at(2*i,18.14),.4,.86,3.56,'oak',a)
        k.fine(True)
        for i in range(12):
            k.rod(at((i-6)*2,16.57),at((i-5)*2,19.79),.18,'timber',n=5)
        k.fine(False)


def classic(k,haiti):
    if haiti:
        k.site('Haiti','Gilded dome and independence date',['D1-N192', 'P2-075', 'D1-128', 'M1'],
               'The gilded dome recalled the Massachusetts State House. The Directory records 1804, the year of Haitian independence, among three dates on the façade. The medallion is schematic.',
               (25,-104,27),(0,-12,26),43)
        h,r=35.34,13.8
    else:
        k.site('New South Wales','Six Doric columns',['D1-N206', 'P2-075', 'D1-135', 'D1-136', 'M1'],
               'The Directory specifies six Doric columns, each 20 feet high and 2½ feet across. The polygonal dome and the smaller window brackets follow its account. The spacing is approximate.',
               (-36,-83,12),(0,-19,18),42)
        h,r=23,15
    for i in range(6):
        x=62*(i/5-.5)
        doric(k,x,-29,1.91,h-.66,1.14 if haiti else 1.25)
    for x in (-36.78,36.78):
        pilaster(k,x,-23.68,1.87,h-1,2.13)
    if haiti:
        for x in (-37.74,37.74):
            # Suggest the three-sided piazza within the retained lot.
            s=1 if x>0 else -1
            k.box(x,0,h-.88,8.33,48.65,1.82,'staff')
            k.box(x,0,1,8.21,48.53,1.84,'stone')
            for j in (-18,-6,6,18):
                doric(k,s*40.22,j,1.9,h-1,.97)
        k.rod((0,-32.2,h+4.36),(0,-33.34,h+4.36),2.72,'gold',n=24)
        k.rod((0,-33.3,h+4.36),(0,-33.51,h+4.36),2.32,'blue',n=24)
        k.rod((0,-33.63,h+2.57),(0,-33.63,h+5.36),.17,'gold',n=7)
        for s in SIGNS:
            for j in range(3):
                k.line([(0,-33.62,h+5),(s*1.05,-33.62,h+5.4-.42*j),
                        (s*(1.49+.21*j),-33.62,h+5.21-.54*j)],.12,'gold',5)
        k.box(0,-32.31,h+.16,50,1.11,2.66,'ivory')
        k.text('RÉPUBLIQUE HAÏTIENNE',(0,-32.96,h+.15),2.23,'bronze')
        k.text('1492     1804     1893',(0,-33.03,h-1.68),1.58,'bronze')
        k.box(0,-32.41,h-1.66,30,1.07,1.71,'stone')
        for s in SIGNS:
            k.rod((32.6*s,-32.55,h+1.2),(0,-32.55,h+9.44),.52,'stone',n=8)
    else:
        k.box(0,-31.71,h+.61,68,1.02,3.24,'ivory')
        for j in range(-10,11):
            k.box(3.1*j,-32.37,h+.29,1.04,.63,1.49,'stone')
        for x in (-30.24,-15.12,15.12,30.24):
            for t in SIGNS:
                k.box(x+2.07*t,-24.23,2.26,.69,1.49,1.46,'ivory')
                k.box(x+2.07*t,-24.24,13.9,.69,1.49,1.46,'ivory')
        for s in SIGNS:
            for j in range(18):
                k.box(37.49*s,2.62*(j-8.5),24.57,.51,.51,2.74,'ivory')
            k.box(37.49*s,0,26,1.1,46,.59,'ivory')
        # Three continuous approach steps, including the ends.
        for i in range(3):
            k.box(0,-30.48+.48*i,.31+i*.62,74-1.9*i,5.66-.96*i,.63,'stone')
    k.box(0,-32,h-1.27,68.1,1.07,.64,'white')
    k.box(0,-32,h+1.3,68.84,1.17,.65,'white')
    ribs(k,0,0,h+8,r+1.13,12.14,12,'brass' if haiti else 'slate')
    for i in range(12):
        a=tau*i/12
        k.box(r*sin(a),-r*cos(a),h+5,4.23,.72,3.96,'stone',a)
        k.box((r+.37)*sin(a),-(r+.37)*cos(a),h+5,3.57,.46,3.3,'glass',a)
    k.fine(True)
    course(k,0,-32.53,h+1.52,68,41,'white',.44,.62)


def phoenix(k):
    k.site('Hō-ō-den','The Phoenix Hall',['P2-055', 'D1-N198', 'P2-054', 'D1-131', 'M1'],
           'Three linked buildings on Wooded Island represented different eras in Japanese architecture. The photograph guides the swept copper rooflines and unpainted timber. The bracket patterns are interpretations.',
           (12,-66,14),(0,-1,19),53)
    for wing in (-1,0,1):
        x,y=(wing*65,-8) if wing else (0,8)
        b,l,h,rise=(37,45,18,13) if wing else (55,54,22,19)
        w,d=(b+11)/2,(l+13)/2
        # Folded copper ridges run north-south. Follow the piecewise roof
        # profile of satellite.js rather than leaving straight seams in air.
        def surface(i,j,t):
            return (x+i*w*(1-.96*t),y+j*(d-.68*w*t),h+rise*t**1.6)
        for s in SIGNS:
            k.box(x,y+s*d,h+.11,2*w+.3,.93,.51,'timber')
            k.box(x+s*w,y,h+.11,.93,2*d+.26,.51,'timber')
            for t in SIGNS:
                k.line([surface(s,t,u) for u in (0,.45,1)],.4,'copper')
                # Slightly raised corner tips, with the inner portions set
                # into the eave. Two visible steps on each bracket arm.
                k.line([(x+s*(w-5),y+t*d,h),(x+s*(w-.72),y+t*d,h+.46),
                        (x+s*(w+.39),y+t*(d+.5),h+1.03)],.23,'bronze')
            for n in range(-2,3):
                u=x+n*b/4
                v=y+s*(l*.5-1)
                for j in range(3):
                    z=h-3.75+1.05*j
                    k.box(u,v+s*j*.88,z,2.36+j*.91,1.86+j*.84,.59,'oak')
                    k.box(u,v+s*(j*.88+.67),z+.5,1.42,1.62+j*.81,.47,'timber')
                k.box(u,v+s*2.93,h-1.73,1.11,5.65,.83,'mahogany')
                k.box(u,v+s*5.81,h-1.73,.89,.14,.66,'oak')
            for t in SIGNS:
                for n in range(5):
                    u=x+t*(7+n*(b*.5-6)/4)
                    v=y+s*(l*.5+2.7)
                    k.box(u,v,4.87,.47,.47,3.09,'oak')
                    k.box(u,v,6.49,.62,.62,.26,'bronze')
            k.fine(True)
            for j in range(-8,9):
                k.line([surface(s,j/9,u) for u in (0,.45,1)],.104,'copper',5)
                k.line([surface(j/9,s,u) for u in (0,.45,1)],.104,'copper',5)
            k.fine(False)
        k.box(x,y,h+rise+.72,1.76,2*(d-.68*w)+3,.44,'copper')
        # Gable boards follow the porch opening planes on the two ends.
        for s in SIGNS:
            v=y+s*(d-.68*w+3.49)
            z=h+rise*.29
            for t in SIGNS:
                k.rod((x,v,h+rise+.38),(x+t*min(b,l)*.32,v,z+.36),.34,'oak',n=7)
            for j in range(-3,4):
                top=h+rise-abs(j)*rise*.183
                k.box(x+j*min(b,l)*.083,v,(z+top)/2,.42,.53,top-z,'timber')
        k.fine(True)
        for i in range(5):
            k.box(x,y-l/2-5.32+i*.85,.67*i+.72,9.82,.21,.14,'oak')
        k.fine(False)


def tailors(k):
    # D1 p. 200. The small Greek revival building was financed by American
    # merchant tailors. It belongs by the north pond bridge on the map.
    k.site('Merchant Tailors','The tailors’ temple',['D1-N216','D1-200','M1'],
           'The merchant tailors’ private portico overlooked the lagoon. The photograph shows six columns between the side rooms. This lot compresses the 94-foot frontage given on page 200 of the Directory.',
           (23,-91,14),(0,-20,16),41)
    # The shallow porch already present has four columns supporting a
    # half-height rail. Bind these into a recessed loggia behind the new one.
    for i in range(5):
        k.box(0,-33.07+.54*i,.36+i*.69,38.92-1.35*i,7.72-1.07*i,.7,'stone')
    for i in range(6):
        x=(i-2.5)*5.94
        doric(k,x,-33.03,3.37,25.13,1.02)
        k.box(x,-33.03,24.32,3.16,2.54,.86,'ivory')
        for s in SIGNS:
            k.rod((x+1.21*s,-33.71,24.33),(x+1.21*s,-34.48,24.33),.54,'staff',n=12)
            k.rod((x+1.21*s,-34.43,24.33),(x+1.21*s,-34.51,24.33),.25,'stone',n=12)
    k.box(0,-30.14,26.6,34.97,11.59,3.22,'staff')
    for z,w,h in ((25.47,35.17,.62),(27.28,35.6,.68),(28.26,36.6,.74)):
        k.box(0,-30.18,z,w,11.88,h,'ivory')
    k.prism([(-18,-35.89,28.5),(18,-35.89,28.5),(0,-35.89,33.19)],
            (0,13,0),'stone')
    for s in SIGNS:
        k.rod((18.57*s,-36.27,28.38),(0,-36.27,33.49),.48,'ivory',n=8)
        k.prism([(s*18.53,-36.27,28.64),(0,-36.27,33.65),
                 (0,-16,33.65),(s*18.53,-16,28.64)],(0,0,-.48),'stone')
        # Side rooms correspond to the two semicircular rooms at the sides
        # of the octagon. Keep each bay inside the smaller original lot.
        x=s*23.41
        k.rod((x,-20.42,.32),(x,-20.42,19.03),9.37,'staff',n=16)
        for z in (1.2,4.24,17.81,19.02):
            k.rod((x,-20.42,z),(x,-20.42,z+.71),9.86,'ivory',n=16)
        for t in (-1,0,1):
            a=t*pi/4
            u,v=x+9.36*sin(a),-20.42-9.36*cos(a)
            k.box(u,v,11.28,3.63,.42,10.96,'stone',a)
            k.box(u+.26*sin(a),v-.26*cos(a),11.19,2.77,.32,9.68,'glass',a)
            k.box(u,v,16.58,4.14,1.64,.83,'ivory',a)
    k.fine(True)
    course(k,0,-36.11,27.96,35.5,39,'white',.46,.74)
    for i in range(-8,9):
        k.box(i*1.93,-36.01,26.24,.35,.32,.97,'stone')


def build(k):
    # Order retained in the international section of the camera picker.
    phoenix(k)
    tailors(k)
    ceylon(k)
    norway(k)
    costa_rica(k)
    guatemala(k)
    colombia(k)
    east_india(k)
    tropical(k)
    venezuela(k)
    sweden(k)
    timbered(k,True)
    spain(k)
    observation(k)
    timbered(k,False)
    classic(k,False)
    classic(k,True)
