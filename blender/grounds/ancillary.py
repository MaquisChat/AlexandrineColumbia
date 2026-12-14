"""The Polish restaurant and the southern and western annexes.

All dimensions in site-local feet. D1-502 and D1-785 are oriented with
north at the right of each printed page. Fit frontage proportions to M1
lots and the existing roofs, which are deliberately simplified.
"""
from math import pi, cos, sin, sqrt, tau
from parks import Front, PAIR, sash


def polish(k):
    k.site('Polish café','A country restaurant near Fisheries',
           ['D1-202'],
           'The Directory (lines 21592–21596) describes a two-story, 50 by 80 foot country pavilion serving Polish and Russian meals. The timber fretwork, shutters and café tables are a proposed reading of this brief account.',
           (33,-107,16),(2,-25,16),32)
    # Front wall is 75.6 by 29.14. Keep the existing porch steps clear.
    for side in PAIR:
        f=Front(k,a=pi if side>0 else 0)
        for z,w,h,m in ((2,76,.52,'mahogany'),(14.59,76.4,.75,'timber'),
                         (15.27,76,.32,'ochre'),(27.73,78,.42,'mahogany'),
                         (28.55,79,1.09,'oak')):
            f.block(0,23.93,z,w,1.32,h,m)
        for j in range(-2,3):
            x=15.12*j
            for row in (0,1):
                if side<0 and not row and not j:
                    continue
                z=7.22+14.57*row
                sash(f,x,23.83,z,5.71,7.72,3,'timber')
                f.block(x,24.41,z+4.04,7.11,.91,.57,'oak')
                f.block(x,24.59,z-4.15,7.24,.89,.41,'oak')
                for t in PAIR:
                    u=x+t*4.68
                    f.block(u,23.58,z,2.97,.37,7.62,'green')
                    f.frame(u,23.85,z,2.78,7.49,.22,'timber')
                    k.fine(True)
                    for i in range(-5,6):
                        f.block(u,23.86,z+i*.61,2.64,.24,.17,'oak')
                    k.fine(False)
        for i in range(6):
            x=(i-2.5)*15.02
            f.block(x,23.49,14.79,.81,.73,27.92,'timber')
            for t in PAIR:
                if abs(x+t*4)<39:
                    f.bar(x,23.96,24.74,x+t*3.24,27.8,.28,'oak')
        for i in range(-16,17):
            f.block(i*2.37,25.13,28.22,.58,3.82,.91,'timber')
    f=Front(k)
    for i in range(4):
        x=(i-1.5)*31/3
        for z,h,w,m in ((2.43,1.1,2.48,'timber'),(3.18,.39,2.27,'ochre'),
                        (7.84,9.15,1.84,'oak'),(12.36,.41,2.22,'mahogany'),
                        (13.29,1.19,2.67,'timber')):
            f.block(x,29,z,w,w,h,m)
        for t in PAIR:
            f.bar(x+t*.75,29,10.17,x+t*3.69,13.96,.27,'oak')
            f.bar(x+t*.5,29.97,5.84,x,10.97,.11,'ochre')
    f.block(0,31.76,14.69,36.63,.83,1.57,'timber')
    f.block(0,32.02,15.48,37.36,1,.31,'ochre')
    for i in range(-11,12):
        u=i*1.51
        f.block(u,32.14,13.67,.24,.39,1.26,'oak')
        for t in PAIR:
            f.bar(u,32.33,13.07,u+t*.69,14.18,.12,'ochre')
    # Side seating, each chair back faces away from the table.
    for t in PAIR:
        x=26*t
        for p in (-2.8,2.8):
            f.block(x+p,31,1.6,1.64,1.75,.29,'oak')
            for s in PAIR:
                for u in PAIR:
                    f.block(x+p+u*.66,31+s*.71,.78,.17,.16,1.59,'timber')
                f.block(x+p*1.27,31+s*.71,2.48,.16,.16,1.98,'timber')
            f.block(x+p*1.27,31,3.16,.21,1.67,.57,'oak')
        for z,h,r,R,m in ((.03,.31,.96,.68,'iron'),(.34,2.23,.32,.21,'iron'),
                          (2.57,.21,2,2,'oak'),(2.78,.14,2.06,2.11,'canvas')):
            k.rod((x,-31,z),(x,-31,z+h),r,m,R,14)
        k.fine(True)
        for s in PAIR:
            X=x+s*1.15
            k.rod((X,-31,2.92),(X,-31,3.01),.49,'white',.55,12)
            k.rod((X,-31,3.01),(X,-31,3.44),.21,'ivory',.31,12)
            k.rod((X,-31,3.44),(X,-31,3.45),.26,'timber',n=12)
        k.fine(False)


def truss(f,x,v,z,width,rise):
    """Segmental iron truss over a railway door."""
    k=f.k
    n=18
    R=(rise*rise+width**2/4)/(2*rise)
    def point(i,depth,drop):
        u=(i/n-.5)*width
        return f.p(x+u,v+depth,z+rise-R+sqrt(R*R-u*u)-drop)
    for i in range(n):
        a,b=point(i,0,0),point(i+1,0,0)
        c,d=point(i+1,0,3.14),point(i,0,3.14)
        # Glazing cut into individual panes, with a laced outer chord.
        k.face([a,b,c,d],'sky')
        k.rod(a,b,.48,'iron',n=6)
        k.rod(c,d,.31,'iron',n=6)
        k.rod(a,c,.18,'bronze',n=5)
        k.fine(True)
        k.rod(d,b,.16,'iron',n=5)
        k.ball(*a,.6,.6,.6,'brass',6)
        k.fine(False)
    for t in PAIR:
        f.block(x+t*width/2,v-.36,z/2,1.8,2.23,z,'iron')
        f.block(x+t*width/2,v-.25,z-3,3.06,2.64,2.58,'granite')


def track(f,x,v,length,z=.22):
    for t in PAIR:
        u=x+t*2.36
        f.block(u,v,z+.18,.27,length,.37,'iron')
        f.block(u,v,z+.4,.33,length,.12,'granite')
    for j in range(int(length/2)):
        f.block(x,v+length/2-1-j*2,z-.13,8.42,.72,.31,'timber')


def machine_annex(k):
    k.site('Machinery annex','Railway entrances to the three naves',
           ['D1-445','D1-441','D1-442'],
           'Three naves continued 550 feet westward, with railway tracks entering the aisles from the west. This elevation adapts the 25 foot center aisle and 15 foot side aisles to a shorter lot. The exposed ironwork is conjectural.',
           (-368,-116,24),(-216,-33,21),29)
    # D1 60576–60607. Front x=-214.5. Three groups fit the existing frame.
    f=Front(k,a=-pi/2)
    for j in (-1,0,1):
        x=j*125
        w=15 if j else 25
        f.block(x,215.29,16.98,124.9,3.45,34.04,'staff')
        f.block(x,217.15,31.42,124.85,.9,3.12,'glass')
        f.block(x,217.41,28.93,124.88,1.1,1.27,'stone')
        f.block(x,217.22,33.86,124.85,1.25,.67,'ivory')
        for t in PAIR:
            for i in range(3):
                u=x+t*(22.5+15.37*i)
                sash(f,u,217.19,15.97,12.07,21.65,4,'iron')
                for z in (10,23):
                    f.block(u,217.62,z,12.21,.27,.32,'iron')
                f.block(u+t*7.57,217.31,16.94,1.68,2.12,32.78,'stone')
            u=x+t*(w/2+1.64)
            f.block(u,217.27,14.11,2.84,3.37,28.12,'ivory')
            f.block(u,217.99,4.49,3.47,3.39,8.94,'granite')
        f.block(x,217.22,13.72,w,1.29,27.55,'shadow')
        f.block(x,218.07,27.85,w+7,2.19,1.21,'stone')
        f.block(x,218.15,23.33,w,.65,1.31,'timber')
        for i in range(-3,4):
            f.block(x+i*w/7,218.05,25.14,.27,.47,3.12,'iron')
        truss(f,x,218.39,24.97,117,11.42)
        track(f,x,238,42)
        k.fine(True)
        for i in range(-12,13):
            f.block(x+i*4.86,217.8,31.54,.32,.44,3.8,'iron')
        k.fine(False)
    # Western eave, with the lower and upper roof zones joined in sections.
    for t in PAIR:
        f.block(t*204,215,17.14,34,3.32,34.28,'staff')
        for i in (-1,1):
            sash(f,t*204+7*i,216.93,16,10.3,20.37,3,'iron')
    f.block(0,216.14,34.73,444,4.96,1.32,'stone')


def transport(k):
    k.site('Transportation annex','Vanderbilt railway court',
           ['D1-782','D1-785','D1-783'],
           'The Directory places a triumphal arch at the center of the Vanderbilt System display along the south wall. Elevated railways crossed the roof. The arch, lettering and short rail section interpret these descriptions on the model’s rectangular lot.',
           (48,-580,22),(1,-455,23),34)
    # D1 120922–29 and 120970–74. The fair plan is tapered to the west.
    f=Front(k)
    f.block(0,452.17,21.48,78,5.79,42.96,'stone')
    f.block(0,455.13,12.72,31.44,.47,25.34,'shadow')
    for t in PAIR:
        f.block(t*17.24,455.03,12.49,2.99,1.34,24.98,'ivory')
        f.block(t*17.24,455.37,24.14,4.04,1.75,1.31,'stone')
    f.disk(0,455.44,24.94,15.7,'shadow',32)
    f.band(0,455.7,24.94,15.6,3.83,'granite',22)
    f.band(0,455.81,24.94,15.89,3.21,'ivory',23,pi,.009)
    # Recessed glazed lunettes over the platform.
    for j in range(1,12):
        a=pi*j/12
        f.bar(0,455.97,24.94,15.4*cos(a),24.94+15.4*sin(a),.21,'bronze')
    f.block(0,455.86,24.27,33,.74,1.2,'bronze')
    for i in range(-3,4):
        f.block(i*4.42,455.78,12,.33,.34,24,'bronze')
    for t in PAIR:
        x=t*29
        f.block(x,452.11,21,21.74,10.38,42,'staff')
        f.block(x,456.91,39.51,22,1.54,2.14,'ivory')
        sash(f,x,457.33,17.77,9.07,23.28,4,'bronze')
        f.disk(x,457.71,33.65,3.12,'granite')
        f.disk(x,457.99,33.65,2.69,'brass')
        for u in (20,37):
            p=t*u
            f.block(p,457.49,2.75,6.35,6.74,5.47,'stone')
            for z,h,r,R,m in ((5.48,1.3,3,2.38,'staff'),(6.78,29,2.1,1.83,'ivory'),
                               (35.78,1.36,1.89,2.63,'stone'),(37.14,.74,2.81,2.81,'ivory')):
                k.rod(f.p(p,457.49,z),f.p(p,457.49,z+h),r,m,R,14)
            f.block(p,457.41,38.35,6.37,6.37,1.18,'staff')
            k.fine(True)
            for j in range(10):
                a=pi*j/9
                k.rod(f.p(p+2.07*cos(a),457.49+2.07*sin(a),6.79),
                      f.p(p+1.82*cos(a),457.49+1.82*sin(a),35.87),.11,'white',n=5)
            k.fine(False)
        for j in range(5):
            u=t*(51+j*18.5)
            f.block(u,452.07,15.94,18.47,2.63,31.87,'staff')
            sash(f,u,453.64,15.68,14.66,19.47,4,'oak')
            f.block(u,453.48,28.5,18.48,1.81,1.22,'stone')
    for z,w,h,m in ((39.69,85,1.46,'ivory'),(41.06,86,.74,'granite'),
                    (44.63,84,6.39,'stone'),(48.11,89,1.49,'white')):
        f.block(0,452.78,z,w,15.22,h,m)
    f.block(0,460.49,44.51,58,.61,5.34,'bronze')
    k.text('VANDERBILT SYSTEM',f.p(0,460.93,44.55),4.45,'ivory')
    # Short, static stretch on the roof. No claim for the railway alignment.
    for j in range(-10,11):
        for x in (-104,-81):
            f.block(x,j*43,37.08,1.67,2.24,10.01,'iron')
        f.block(-92.5,j*43,41,29.51,1.31,1.52,'iron')
    for x in (-105,-80):
        f.block(x,0,42,1,886,2.7,'iron')
        f.block(x,0,46.7,.32,886,.42,'iron')
        for j in range(-44,45):
            f.block(x,j*10,45.19,.29,.32,3.12,'iron')
    f.block(-92.5,0,43.31,26,886,.61,'timber')
    for x in (-99,-86):
        track(f,x,0,886,43.85)


def agriculture(k):
    k.site('Agriculture annex','The Implement Annex',
           ['D1-502','D1-500'],
           'The Implement Annex plan shows three entrances with curved recesses on the south wall. Inside, separate courts held the French, Canadian and German exhibits. The doorway heights, glazed panels and projecting hoods are inferred from the plan.',
           (148,-193,16),(187,-95,20),34)
    # Plate p. 502 with north up. The south recesses are centered at
    # 21%, 50% and 79% of frontage, the middle one considerably narrower.
    f=Front(k)
    for z,h,m in ((2.1,1.69,'stone'),(28.17,.87,'shade'),(29.23,.66,'ivory'),
                  (34.14,1.19,'stone'),(35.73,.98,'white')):
        f.block(0,94.47,z,643,2.1,h,m)
    for j in range(-15,16):
        if min(abs(j-i) for i in (-9,0,9))<2:
            continue
        x=j*20.67
        f.block(x,93.89,16.73,20.67,1.71,29.51,'staff')
        sash(f,x,94.96,15.78,15.23,17.71,4,'iron')
        f.block(x,95.16,24.97,16.89,.82,.89,'ivory')
        f.block(x,95.17,11.67,15.21,.41,.29,'stone')
        for t in PAIR:
            f.block(x+t*9.29,94.84,15.34,1.61,1.39,27.22,'ivory')
    for i in range(-1,2):
        x=186.03*i
        r=22 if i else 14
        f.block(x,93.76,16,62.12,2.24,31.87,'staff')
        f.block(x,95.02,12.27,2*r,.56,24.36,'shadow')
        for t in PAIR:
            for offset in (1,5.31):
                u=x+t*(r+offset)
                f.block(u,95.83,14.74,2.19,2.81,29.33,'stone')
                f.block(u,96.12,4.07,2.61,3.13,7.91,'granite')
                f.block(u,96.41,27.38,3.14,3.41,1.31,'ivory')
            f.frame(x+t*r*.25,95.78,10.8,r*.48,21.59,.48,'oak')
            f.block(x+t*r*.25,95.52,13,r*.44,.31,15.51,'glass')
            f.block(x+t*r*.25,95.91,13,.31,.35,15.52,'timber')
            f.block(x+t*r*.25,95.93,13,r*.45,.42,.27,'timber')
            sash(f,x+t*r*.75,95.66,14,r*.43,18.93,3,'oak')
        f.block(x,95.86,24.1,r*2.04,1.16,.71,'brass')
        # A shallow canopy echoing the interior half-round recess.
        def point(a,z):
            return f.p(x+r*cos(a),95+10*sin(a),z)
        for j in range(16):
            a,b=j*pi/16,(j+1)*pi/16
            k.face([point(a,25),point(b,25),f.p(x,94,28.43)],'copper')
            k.rod(point(a,25),point(b,25),.26,'bronze',n=6)
            k.rod(point(a,25),f.p(x,94,28.43),.14,'bronze',n=5)
            k.fine(True)
            k.face([point(a,25),point(b,25),point(b,24.16),point(a,24.16)],'bronze')
            k.fine(False)
        for a in (pi/6,5*pi/6):
            k.rod(point(a,.15),point(a,25),.4,'iron',n=8)
            k.rod(point(a,.01),point(a,3.36),.83,'granite',.53,8)
            k.rod(point(a,22),point(a,24.98),.39,'bronze',.89,8)
    # M1 lot is shallower than the floor plan. Keep east and west openings
    # aligned with the plan's cross-aisle toward the southern end.
    for t in PAIR:
        g=Front(k,a=t*pi/2)
        u=-t*18
        g.block(u,321.21,14.22,21,2.57,28.44,'stone')
        g.block(u,322.66,11.81,16.65,.92,23.61,'oak')
        for s in PAIR:
            g.frame(u+s*4.06,323.28,11.94,7.59,22.29,.62,'timber')
            sash(g,u+s*4.06,323.39,16.37,6.37,10.54,2,'oak')
        g.block(u,323.26,24.64,23.67,4.97,1.12,'ivory')


def shops(k):
    k.site('Machine shops','The south boiler range',
           ['D1-445','D1-441','D1-202'],
           'The installation plan shows the long boiler house beside Machinery Hall with a pump house at the eastern end. The Directory describes a 600 foot bank of boilers. Ventilation, chimney details and the fit to the lot called Machine shops are interpretive.',
           (447,-191,19),(384,-57,21),34)
    # The plan identifies a separate Machine Shop inside Machinery Hall.
    # Here the south service range uses the existing "Machine shops" lot.
    f=Front(k)
    for t in PAIR:
        x=t*385
        # Existing tapered stacks in satellite.js rise from 19.84 to 71.3.
        for z,r,R,h,m in ((19.41,8.25,8.25,4.71,'brick'),(24.12,8.31,6.51,2.54,'terra'),
                          (27.1,6.01,5.93,.61,'iron'),(37,5.46,5.39,.51,'iron'),
                          (48,5.12,5.04,.51,'iron'),(60.43,4.83,4.81,1.06,'clay'),
                          (66.36,5.28,5.36,1.13,'brick'),(72.24,5.34,5.46,1.15,'clay'),
                          (73.39,5.45,5.41,.81,'brick'),(74.2,3.84,3.84,.09,'shadow')):
            k.rod((x,0,z),(x,0,z+h),r,m,R,8)
        # Buttresses to the chimney plinths.
        for j in range(8):
            a=tau*j/8
            k.box(x+7.63*cos(a),7.63*sin(a),20.84,3.93,1.42,6.87,'terra',a)
    for z,h,m in ((1.38,2.54,'granite'),(15.19,.87,'stone'),
                  (18.4,1.66,'brick'),(19.79,.87,'clay')):
        f.block(0,56.32,z,1098,1.92,h,m)
    # Pump house at the east end and repeated vented service bays.
    pitch=1092/38
    for i in range(-19,19):
        x=(i+.5)*pitch
        pump=i>=16
        f.block(x,56.07,9.24,pitch,1.41,17.86,'brick' if pump else 'stone')
        f.block(x-pitch/2,56.77,9.71,2.33,2.02,19.28,'brick')
        if i in (-15,-9,-3,3,9,15,17):
            f.block(x,57.04,6.93,17,.82,13.92,'timber')
            f.block(x,57.2,14.32,20,1.62,1.52,'granite')
            f.block(x,57.18,15.28,24,.67,.58,'iron')
            for t in PAIR:
                f.frame(x+t*4.14,57.54,6.86,8.19,13.12,.37,'oak')
                f.bar(x+t*7.98,57.83,12.99,x+t*.36,.51,.19,'oak')
            continue
        for t in PAIR:
            u=x+t*6.07
            if pump:
                sash(f,u,57,9.57,10,11.31,3,'iron')
            else:
                f.block(u,57.03,9.36,10.5,.65,10.33,'shadow')
                f.block(u,57.36,4.27,11.44,.69,.59,'brick')
                for j in range(5):
                    f.block(u,57.53,5.63+1.73*j,10.38,.37,.47,'iron')
                k.fine(True)
                for j in range(5):
                    f.block(u,57.8,5.82+1.73*j,10.41,.23,.14,'granite')
                f.block(u,57.69,9.35,.38,.42,10.33,'iron')
                k.fine(False)
    # Louvered roof monitors beyond the bases of the existing stacks.
    for i in range(-5,6):
        if abs(i)==4:
            continue
        x=i*93
        f.block(x,0,24.27,83,16,3.16,'iron')
        for t in PAIR:
            k.face([(x-43,t*10,25.68),(x+43,t*10,25.68),(x+43,0,28.14),(x-43,0,28.14)],'slate')
            for j in range(-5,6):
                f.block(x+j*7.94,t*8.09,24.37,.57,.51,2.77,'stone')


def build(k):
    polish(k)
    machine_annex(k)
    transport(k)
    agriculture(k)
    shops(k)
    art_wings(k)


def art_wings(k):
    # Each lot is 200 by 120 feet. The mapped east and west annexes share a
    # hipped roof profile in satellite.js. Glaze the lights above that surface.
    for direction in (-1,1):
        east=direction==1
        k.site('Fine Arts east annex' if east else 'Fine Arts west annex',
               'The connecting gallery' if east else 'Iron and glass roof lights',
               ['D1-876','D1-875','P2-059'],
               ('The Directory describes enclosed connections between the Palace and the annexes. The gallery here follows the gap between the mapped buildings. The angle and window bays are inferred.'
                if east else 'The Directory gives each annex as 120 by 200 feet. The glass and iron roof lights follow the description of the Palace. The number of panes and frieze pattern are estimates.'),
               (-120,-193,41) if east else (-75,-192,89),
               (-87,-53,16) if east else (2,-8,26),43)
        for j in (-1,1):
            k.box(0,59.7*j,30.8,202,2,1.24,'white')
            k.box(0,59.2*j,27.5,198,1.6,1,'stone')
            k.box(0,59.2*j,28.9,198,1.4,1.8,'ivory')
            for x in range(-95,96,5):
                k.box(x,j*60,29,.75,.62,1.32,'white')
                k.fine(True)
                k.ball(x+2.5,60*j,28.9,.56,.34,.56,'stone',7)
                k.fine(False)
            for x in [-96,-75,-53,-32,-11,11,32,53,75,96]:
                k.box(x,j*59.75,14.8,1.45,1.3,25.2,'ivory')
                k.box(x,j*59.75,26,2.65,1.98,1.6,'white')
                k.box(x,j*59.75,2.6,2.34,1.62,2.6,'stone')
            def roof(x,r):
                return x,j*r,37.93-(r-2.4)*6.72/57.6
            for x in range(-72,72,6):
                k.face([roof(x,9),roof(x+6,9),roof(x+6,27),roof(x,27)],'sky')
                k.rod(roof(x,9),roof(x,27),.22,'iron',n=5)
            for r in (9,27,18):
                k.rod(roof(-72,r),roof(72,r),.31,'iron',n=5)
            k.rod(roof(72,9),roof(72,27),.22,'iron',n=5)
        # A diagonal passage to the north corner of the Palace. Its connection
        # is documented but its exact path is provisional on the guide map.
        from math import atan2, hypot, sin, cos
        x0,y0=-96*direction,-46
        dx,dy=-88*direction,-29
        length=hypot(dx,dy)
        a=atan2(dy,dx)
        def block(u,v,h,w,d,r,m):
            k.box(x0+u*cos(a)-v*sin(a),y0+u*sin(a)+v*cos(a),h,w,d,r,m,a)
        block(length/2,0,2,length,22,4,'stone')
        block(length/2,0,20,length,23,1.8,'ivory')
        block(length/2,0,21.5,length,21,1.2,'slate')
        for side in (-1,1):
            block(length/2,side*9,11.5,length,.7,15,'glass')
            for n in range(11):
                block(length*n/10,side*9.5,11.5,1.65,2,16,'staff')
            for z in (6,16,18.7):
                block(length/2,side*9.55,z,length,.9,.53,'white')
