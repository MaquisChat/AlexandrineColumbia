"""Additional Midway identifications from M1 and the album captions.

The short names are the existing lot keys in midway.js. In the map's
lower margin, the diagonal Lapland leader ends at the word Village between
the Orpheum and Dahomey. Just before the viaduct the map locates the Persian
concession beside 'Diorama Dest. of Pompeii'. Conkey's plate PW-N208 names
both buildings and fixes the order independently of the map.
"""
from math import sin, cos, pi
from midway import BOTH, _arc, _pane, _rose


def _hip(k, x, y, z, w, d, h, a, b, material):
    def ring(w, d, z):
        return [(x+i*w/2, y+j*d/2, z) for i,j in ((-1,-1),(1,-1),(1,1),(-1,1))]
    bottom, top = ring(w,d,z), ring(a,b,z+h)
    for j in range(4):
        k.face([bottom[j-1],bottom[j],top[j],top[j-1]],material)
        k.rod(bottom[j],top[j],.14,'bronze',n=5)
    k.box(x,y,z,w,d,.49,'timber')
    k.box(x,y,z+h,a,b,.37,'bronze')


def _flag(k,x,y,z,h):
    k.rod((x,y,z),(x,y,z+h),.14,'timber',.095,n=6)
    k.ball(x,y,z+h,.24,.24,.29,'brass',8)
    for i in range(6):
        def point(j,t):
            return x+.81*j,y+.42*sin(j*1.36),z+h-.49-.19*j+t
        k.face([point(i,0),point(i+1,0),point(i+1,-2.79),point(i,-2.79)],
               'red' if int(x)%3 else 'blue')


def _deer(k,x,y,z,d):
    # Shallow, flat painted emblems on the fence, not standing animals.
    def p(u,h):
        return (x+d*u, y, z+h)
    def stroke(points, r):
        for a,b in zip(points,points[1:]):
            k.rod(p(*a),p(*b),r,'timber',n=4)
    k.face([p(-2.3,1.9),p(-1.5,1.53),p(1.6,1.77),p(2.1,3.27),
            p(-1.86,3.15),p(-2.57,2.56)], 'timber')
    k.face([p(1.02,2.42),p(1.71,1.86),p(2.88,4.08),p(2.09,4.43)],'timber')
    stroke([(2.27,4.3),(3.51,3.89)],.32)
    for s in BOTH:
        stroke([(1.4,2.04),(1.4+.41*s,1.21),(1.54+s,0)],.15)
        stroke([(-1.76,2.26),(-1.94+.54*s,1.24),(-1.82+s,0)],.15)
        stroke([(2.37,4.11),(2.12+s*.54,5.17),(2.04+s*1.32,5.94),(2.18+s*1.39,6.76)],.091)
        stroke([(2.12+s*.54,5.17),(2.17+s*.64,6.26)],.074)
        stroke([(2.04+s*1.32,5.94),(2.19+s*2,6.26)],.073)


def _lapland(k):
    k.site('Village exhibit','Lapland Village entrance',['P2-111','DC-N177','DC-N178','M1'],
           'Two views show the painted reindeer fence and the deep eaves of the entrance. '
           'The gate represents the concession’s staging of Sámi life. The painted silhouettes, '
           'flag colors and positions of the sod-covered shelters are interpretive.',
           (-26,-54,9),(1,8,13),39)
    for s in BOTH:
        # Screen the existing booth strip, with the ticket windows in its returns.
        k.box(30.52*s,5.14,7.14,36.46,1.33,14.28,'ivory')
        k.box(30.52*s,5.15,14.43,37.12,1.6,.52,'timber')
        for j in range(3):
            x = s*(18.5+12*j)
            for z in (.42,2.17,12.22):
                k.box(x,4.37,z,12.2,.41,.28,'oak')
            k.box(x+5.93*s,4.38,7.27,.33,.56,14.36,'timber')
            if j:
                _deer(k,x,4.35,3.34,-s)
            else:
                _pane(k,x,4.24,7.17,3.42,4.72,'timber',1,2)
                k.rod((x,4.34,9.47),(x,3.97,9.47),1.72,'glass',n=16)
                _arc(k,x,3.76,9.47,1.62,.36,['timber'],steps=11)
            _flag(k,x+5.83*s,4.91,14.49,9.66)
            for t in range(4):
                u = x-4.5+t*3
                k.face([(u-1.44,4.42,12.26),(u+1.44,4.42,12.26),(u,4.42,14.15)],'maroon')
        k.box(9.84*s,7,7.44,5.29,10.21,14.88,'staff')
        k.box(9.84*s,1.66,7.22,3.79,.62,6.88,'stone')
        k.text('25', (9.84*s,1.23,7.51),2.12,'timber')
        k.rod((12.52*s,4.31,14.24),(12.52*s,4.31,15.2),.61,'bronze')
        k.ball(12.52*s,4.31,15.67,.86,.86,1,'opal')
        # Keep the pair behind the painted fence, west and east of the lane.
        x,y = 24*s,57+8*s
        k.rod((x,y,0),(x,y,13.7),14.72,'foliage',1.31,n=18)
        k.rod((x,y,13.23),(x,y,16.63),.68,'timber',n=7)
        k.box(x,y-10.67,2.8,4.8,5,5.6,'timber')
        k.box(x,y-13.22,2.26,3.91,.32,4.51,'shadow')
        k.fine(True)
        for i in range(8):
            a=i*pi/4
            k.rod((x+14.8*cos(a),y+14.8*sin(a),0),(x+cos(a),y+sin(a),13.63),.15,'oak')
        k.fine(False)
    k.box(0,7.03,19.1,24.91,10.34,8.7,'staff')
    k.box(0,5.06,7.31,14.42,.57,14.62,'shadow')
    _hip(k,0,7.8,23.41,32.61,15.05,5.4,.72,.68,'slate')
    _arc(k,0,1.37,14.24,5.84,2.1,['ochre','oak'],steps=21)
    for i in range(-5,6):
        x=i*2.48
        k.prism([(x-1.13,1.66,23.54),(x,1.42,21.98),(x+1.13,1.66,23.54)], (0,1.97,0),'timber')
    k.box(0,1.47,14.79,14.88,.89,2.33,'ivory')
    k.text('LAPLAND VILLAGE',(0,.96,14.79),1.58,'timber')
    _flag(k,0,7.8,28.66,14.78)


def _persian(k):
    # The strip ahead of Cairo is 100 ft deep and is outside the avenue.
    # Leave its rear half clear, and terminate before the Diorama lot on M1.
    x=-102
    k.box(x,33,18.8,30,34,37.6,'stone')
    k.box(x,15.82,8.53,21.53,.82,17.06,'shadow')
    _hip(k,x,33,37.6,32.4,35.1,4.26,15,15,'slate')
    k.ball(x,33,46.46,9.26,9.26,7.91,'copper',20)
    k.rod((x,33,51.86),(x,33,57.45),6.87,'copper',.76,20)
    k.ball(x,33,59.11,1.42,1.42,2.01,'gold')
    _rose(k,x,15.76,29.59,5.04,'ivory','glass',14)
    k.box(x,15.49,21.35,25,.92,5.43,'canvas')
    k.text('BELLE  BAYA',(x,14.92,21.24),3.21,'maroon')
    for s in BOTH:
        u=x+s*13.19
        k.rod((u,14.93,0),(u,14.93,64),2.86,'ivory',2.33,16)
        k.rod((u,14.93,55.3),(u,14.93,58.71),2.47,'bronze',4.54,16)
        k.rod((u,14.93,58.71),(u,14.93,59.25),4.7,'timber',n=16)
        k.ball(u,14.93,65.43,2.82,2.82,3.21,'copper',14)
        k.rod((u,14.93,67.22),(u,14.93,70.05),2.39,'copper',.18,12)
        for i in range(16):
            def p(j,z):
                return (u+4.37*cos(j*pi/8),14.93+4.37*sin(j*pi/8),z)
            k.rod(p(i,59.09),p(i,62.03),.11,'bronze',n=5)
            k.rod(p(i,62.03),p(i+1,62.03),.13,'bronze',n=5)
        u=x+33*s
        k.box(u,32.6,13.74,36,31.57,27.48,'ivory')
        _hip(k,u,32.6,27.55,37,32.14,5.31,13.85,12,'slate')
        k.box(u,32.6,35.43,13.77,12,5.21,'staff')
        _hip(k,u,32.6,38,15,13,2.26,.8,.75,'slate')
        for j in BOTH:
            _rose(k,u+2.68*j,26.43,35.24,1.42,'bronze','glass')
        for j in range(-2,3):
            a=u+j*6.84
            _pane(k,a,16.63,20.25,4.43,6.78,'timber',2,4)
            k.rod((a,16.78,23.54),(a,16.23,23.54),2.26,'glass',n=16)
            _arc(k,a,16.11,23.54,2.19,.41,['ivory','stone'],steps=11)
            _pane(k,a,16.68,7.64,4.89,8.62,'oak',2,2)
        k.fine(True)
        for j in range(-17,18):
            k.box(u+j,16.53,26.87,.56,.66,.62,'stone')
        k.fine(False)
    for i in range(50):
        a=x-50+i*2
        k.face([(a,7,10.49),(a+2,7,10.49),(a+2,16.98,14.67),(a,16.98,14.67)],'canvas')
        k.face([(a,7,10.49),(a+1,7,9.52),(a+2,7,10.49)],'ivory')
    for i in range(-3,4):
        k.rod((x+i*16.52,7,0),(x+i*16.52,7,10.51),.18,'iron',n=6)


def _pompeii(k):
    k.site('Diorama','Pompeii and the Persian Theatre',['PW-N208','DC-N180','M1'],
           'The Pompeii views occupied the low, square-fronted building beside the Persian Theatre. '
           'The paired minarets, round window, projecting sign and shaded frontage follow the two photographs. '
           'Their setback and dimensions are estimates.',
           (25,-109,18),(-45,18,29),35)
    k.box(0,3.15,17.21,78,4.34,34.42,'stone')
    for z in (2.45,28.9,30.01,33.29,34.51):
        k.box(0,1.18,z,79.21,1.73,.69,'ivory')
    for x in (-34.81,34.81):
        k.box(x,.82,16.21,3.42,1.22,29.56,'staff')
        _flag(k,x,3.75,34.29,15)
    for i in range(-1,2):
        x=i*12
        k.box(x,.72,19.21,11.49,.89,13.87,'ivory')
        k.box(x,.24,19.21,10.56,.43,13.03,'shadow')
        k.box(x,.71,6.08,10.48,.86,11.94,'timber')
    for s in BOTH:
        _pane(k,s*25.21,.68,17.2,5.72,8.55,'brass',2,2)
    # The awning needs space ahead of the shallow wall and remains inside
    # the Midway street margin. No support projects into the walking path.
    for i in range(18):
        a=i*2-18
        m='ivory' if i%2 else 'maroon'
        k.face([(a,-6,10.1),(a+2,-6,10.1),(a+2,.96,13.68),(a,.96,13.68)],m)
        k.box(a+1,-6,9.74,2,.15,.73,m)
    for s in BOTH:
        k.rod((s*17.81,.91,4),(s*17.81,-5.9,10.12),.21,'iron')
    k.fine(True)
    for i in range(-33,34):
        k.box(i*1.15,.72,32.5,.62,.91,.86,'ivory')
    k.fine(False)
    _persian(k)


def _booths(k):
    k.site('Booths','Kiosks west of the panorama',['SH-529','PW-N197','RM-N137'],
           'Small roofed stalls appear in the strip between the Chinese Theatre and the Kīlauea panorama. '
           'The slim posts, canopy edges and roof profiles follow the views. The individual trades remain uncertain.',
           (26,-31,6),(2,12,8),30)
    for x in (-122/3,0,122/3):
        for i in (-1,0,1):
            u=x+i*11.99
            k.box(u,11.22,6.63,11.54,.71,7.46,'shadow')
            k.box(u,9.38,3.61,11.81,4.76,.29,'oak')
            k.box(u,7.83,1.71,11.44,.71,3.43,'timber')
            for s in BOTH:
                k.box(u+s*5.67,7,5.24,.36,.41,10.48,'timber')
                k.rod((u+s*5.67,7,8.02),(u+s*3.54,7,10.08),.17,'oak',n=5)
            for j in range(5):
                k.box(u+(j-2)*2.13,7.41,1.86,1.86,.22,2.31,'oak')
            k.fine(True)
            for j in range(18):
                a=u+(j-8.5)*.66
                k.box(a,5.21,10.26,.66,.12,.73,'canvas' if j%2 else 'maroon')
            k.fine(False)
        k.box(x,5.52,10.68,37.83,.77,.46,'oak')
        _hip(k,x,20,14.2,37.97,19.02,5.76,22.42,1.64,'slate')
        k.box(x,20,20.19,22.71,1.68,.63,'bronze')
        for i in (-1,1):
            k.box(x+18*i,7,5.35,.67,.67,10.7,'oak')


def _scenic(k):
    k.site('Scenic theatre','The Electric Scenic Theatre',['D1','M1'],
           'D1 lines 20862–20864 describe colored electric lights simulating a day passing over a landscape. '
           'This cutaway illustrates the effect at dusk. The painted landscape, stage frame and lamp placement are conjectural.',
           (6,-27,8),(0,2,13.5),46)
    # A small open section through the scenic facade. Recessed successive
    # planes show the principle. The period directory specifies no subject.
    _arc(k,0,1.02,19.5,8.72,1.03,['brass','ochre'],steps=25)
    k.box(0,2.12,13.19,18.37,1.51,13.67,'blue')
    k.rod((0,2.67,19.54),(0,1.39,19.54),9.33,'blue',n=32)
    k.rod((0,1.32,19.54),(0,1.13,19.54),8.5,'maroon',n=32)
    k.text('ELECTRIC',(0,1.02,24.56),2.12,'ivory')
    k.text('SCENIC THEATRE',(0,1.02,22.59),1.8,'ivory')
    for s in BOTH:
        k.box(s*9.27,1.77,9.82,1.33,2.51,19.64,'maroon')
        k.box(s*9.28,1.69,19.34,1.97,2.91,.76,'brass')
        for z in (1.04,5.62,18.62):
            k.box(9.3*s,1.69,z,1.56,2.87,.44,'brass')
        for i in range(6):
            k.box(s*(8.14-.48*i),.64,13.06,.45,.58,13.04,'timber')
    k.box(0,.77,13.12,15.72,.91,13,'sky')
    k.rod((2.7,.31,14.99),(2.7,.21,14.99),1.65,'lamp',n=22)
    for j,m in enumerate(('slate','teal','green')):
        def summit(i):
            return 14.55-1.7*j+1.3*sin(i*.51+j*1.71)+.64*cos(i*1.87+j)
        y=.16-.21*j
        for i in range(24):
            u=i*.63-7.56
            k.prism([(u,y,6.61),(u+.63,y,6.61),(u+.63,y,summit(i+1)),(u,y,summit(i))],
                    (0,.23,0),m)
    for z in (6.74,19.76):
        k.box(0,.32,z,18.17,2.21,.71,'timber')
        for i in range(-9,10):
            k.ball(i*.76,-.39,z+(.4 if z<10 else -.4),.18,.21,.21,
                   ('red','lamp','opal','teal')[i%4],8)
    k.box(0,1.3,3.26,18.2,3.6,6.51,'maroon')
    for z in (1.81,4.71):
        k.box(0,-.51,z,16.86,.24,.17,'brass')
    _rose(k,0,-.73,3.23,1.32,'brass','maroon',12)
    k.fine(True)
    for i in range(25):
        a=(i+.5)*pi/25
        k.ball(9.22*cos(a),.92,19.5+9.22*sin(a),.19,.21,.19,'lamp',8)


def build(k):
    _lapland(k)
    _pompeii(k)
    _booths(k)
    _scenic(k)
