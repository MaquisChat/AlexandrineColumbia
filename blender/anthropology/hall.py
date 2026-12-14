"""Structural interpretation of the folded plans and AP-152, AP-154."""
from math import pi, hypot, sin

FLOOR='03 • Floor and galleries'
POST='04 • Timber frame'
ROOF='05 • Roof and clerestory'
PLAN='D1-Floor D1-Floor-S D1-Gallery D1-Gallery-S'
FRAME='AP-152 AP-154 DC-238'


def timber(g,a,b,w,h,mat='pine'):
    # Squared sticks with a rectangular cut, including knees and ties.
    dx,dy,dz=(j-i for i,j in zip(a,b))
    d=hypot(dx,dy)
    if d==0:
        g.box(mat,a[0],a[1],min(a[2],b[2]),w,h,abs(dz))
        return
    length=hypot(d,dz)
    u=(-dy/d,dx/d,0)
    v=(-dx*dz/(d*length),-dy*dz/(d*length),d/length)
    points=[tuple(x+w*j*m/2+h*k*n/2 for x,m,n in zip(p,u,v))
            for p in (a,b) for j,k in ((-1,-1),(1,-1),(1,1),(-1,1))]
    g.mesh(mat,points,[(3,2,1,0),(4,5,6,7)]+[(j,(j+1)%4,(j+1)%4+4,j+4) for j in range(4)])


def post(g,short=False):
    if not short:
        g.box('pine',0,0,0,1.08,1.08,16.8)
        g.box('bronze',0,0,.03,1.24,1.24,.6)
        for a in (0,pi/2,pi,3*pi/2):
            timber(g.at(angle=a),(0,0,12.1),(4.36,0,16.63),.49,.63)
    g.box('pine',0,0,18,.97,.97,18.9)
    for a in (0,pi/2,pi,3*pi/2):
        timber(g.at(angle=a),(0,0,31.4),(4.8,0,36.2),.49,.65)
    for z in (18,35.25):
        g.box('sash',0,0,z,1.11,1.11,.36)


def hallpost(g):
    g.box('pine',0,0,0,1.12,1.12,46)
    g.box('bronze',0,0,.02,1.32,1.32,.64)
    for a in (0,pi/2,pi,3*pi/2):
        timber(g.at(angle=a),(0,0,37),(7,0,44.3),.5,.66)
    for z in (1,15,33,43):
        g.box('lead',0,0,z,1.19,1.19,.16)


def stair(g,north):
    # Positive x and y quadrant, reflected at assembly. The open return
    # is cut from the deck below, so both flights can be walked.
    g.box('deck',84,164,8.26,8,8,.74)
    for x in (80.3,87.7):
        for y in (160.3,167.7):
            g.box('oak',x,y,0,.46,.46,8.4)
    for j in range(2):
        # Flight A runs east toward the landing. Flight B runs north
        # toward it. Reverse the rise for the mirrored southern stairs.
        start = (j==0)==north
        steps = g.at(64,164) if j==0 else g.at(84,144,angle=pi/2)
        for i in range(16):
            z=(i+1)*9/16 if start else 18-i*9/16
            steps.box('deck',i+.5,0,z-.23,1.12,8,.23)
            steps.box('pine',i+.04 if start else i+.96,0,z-.57,.14,8,.38)
        z0,z1=(0,9) if start else (18,9)
        for t in (-1,1):
            y=3.83*t
            timber(steps,(0,y,z0-.24),(16,y,z1-.24),.26,.78,'oak')
            for i in range(17):
                z=z0+(z1-z0)*i/16
                if i<16 or t==(-1 if j else 1):
                    steps.box('walnut',i,y,z-.03,.28 if i%8==0 else .11,.2,3.24)
            timber(steps,(0,y,z0+3.2),(16,y,z1+3.2),.33,.23,'walnut')
    for i in range(9):
        g.box('walnut',80+i,167.83,9,.15,.15,3.2)
        g.box('walnut',87.83,160+i,9,.15,.15,3.2)
    g.box('oak',84,167.83,12.14,8.22,.26,.26)
    g.box('oak',87.83,164,12.14,.26,8.22,.26)


def railing(g,x,y,l,a=0):
    s = g.at(x,y,18,angle=a)
    for z,w,h,m in [(0,.45,.32,'walnut'),(1.37,.15,.14,'oak'),(3.1,.29,.31,'walnut'),
                    (3.4,.39,.09,'brass')]:s.box(m,l/2,0,z,l,w,h)
    n=round(l/5)
    for j in range(n+1):
        s.box('oak',j*l/n,0,0,.24,.24,3.15)
        if j<n and not g.fast:
            for k in range(1,4):s.box('bronze',(j+k/4)*l/n,0,.27,.052,.09,2.88)


def deck(g):
    g.box('deck',0,0,-1.2,254,414,1.2)
    # Leave L-shaped openings and mirror each stair independently.
    for t in (-1,1):
        g.box('deck',0,t*187.5,17.33,254,39,.67)
        g.box('deck',0,t*163.75,17.33,128,8.5,.67)
        g.box('deck',t*107.5,0,17.33,39,336,.67)
        g.box('deck',t*83.75,0,17.33,8.5,288,.67)
        railing(g,t*79.6,-144,288,pi/2)
        railing(g,-64,t*159.6,128)
        g.box('pine',t*79.74,0,16.1,.8,288,1.24)
        g.box('pine',0,t*159.74,16.1,128,.8,1.24)
        for i in range(-9,10):
            g.box('pine',t*103,i*16,16.25,46,1.1,1.1)
        for i in range(-4,5):
            g.box('pine',i*16,t*183,16.25,1.1,46,1.1)
        for i in range(-7,8):
            g.box('pine',16*i,t*187.52,16.4,.71,39,.92)
        for i in range(5,8):
            length=288 if i==5 else 336
            g.box('pine',t*16*i,0,16.34,.91,length,.99)
    for a in (0,pi):
        # Local positive Y is north here, then south after rotation.
        st=g.at(angle=a)
        for flip in (False,True):
            q=st.at(mirror=flip)
            stair(q,a==0)
            railing(q,64,168,24)
            railing(q,88,144,24,pi/2)
            if a==0:railing(q,64,159.56,8.44,pi/2)
            else:railing(q,79.56,144,8.44)


def grid(s):
    s.part(FLOOR,'Deck with four dogleg stairs',deck,PLAN+' AP-152',
           note='18 ft gallery level and 32 risers per stair are reconstructions.')
    for y in range(-192,193,16):
        for x in range(-112,113,16):
            if abs(y)<160 and abs(x)<80:
                continue
            if abs(y)==160 and abs(x)==80:continue
            if (abs(x)==80 and abs(y)==144) or (abs(x)==64 and abs(y)==160):continue
            if x==0 and y>0:continue
            if x==0 and y==-160:continue
            if abs(x)==112 and abs(y) in (80,176,192):continue
            if abs(x)==96 and abs(y)==80:continue
            if abs(y)==192 and abs(x)==80:continue
            # Main transverse circulation and axial under-gallery approach.
            free=(y in (80,-80) or (x==0 and y<0))
            s.part(POST,'Gallery standard' if not free else 'Upper standard',
                   lambda g:post(g,free),PLAN+' '+FRAME,x,y)
            if not s.fast and (abs(x)==80 or abs(y)==160 or (y<=-176 and abs(x)<48)):
                a=pi/2 if x<0 else -pi/2
                if x==0:a=-pi/2
                for z,value in [(25.25,chr(77-y//16)),(23.94,str(8-x//16))]:
                    s.sign(POST,value,x+(.5 if a>0 else -.5),y,z,1.29,a,'ink','AP-154 D1-Gallery-S')
    for x in (-32,32):
        for y in range(-144,113,32):s.part(POST,'Nave upright',hallpost,'D1-Floor D1-Floor-S AP-152',x,y)


def truss(g):
    g.box('pine',0,0,44.2,160,.84,.96)
    for i in range(-5,6):
        x=16*i
        top=55.7-.1125*abs(x)
        g.box('pine',x,0,45,.48,.55,top-45)
        if i!=5:
            h=55.7-.1125*abs(x+16)
            timber(g,(x,0,top),(x+16,0,h),.78,.68)
            timber(g,(x,0,45),(x+16,0,h),.37,.51)
            if not g.fast:timber(g,(x,.41,top),(x+16,.41,45),.2,.3,'sash')
            g.box('steel',x,-.45,44.28,.65,.09,.88)


def side_roofs(g):
    for t in (-1,1):
        g.box('lead',103.5*t,0,37.2,48,414,.56)
        g.box('staff',126.8*t,0,36.48,.95,414,.75)
        g.box('staff',0,206.84*t,36.48,254,.91,.75)
        if not g.fast:
            for i in range(-200,202,4):g.box('lead',103.5*t,i,37.76,48,.09,.11)
            for i in range(-76,78,4):g.box('lead',i,183.5*t,37.76,.09,48,.11)
        g.box('lead',0,t*183.5,37.2,159,48,.56)
        g.box('pine',80*t,0,36.25,1,321,.95)
        g.box('pine',0,t*160,36.25,160,1,.95)
        for i in range(-12,13):
            g.box('pine',103.4*t,16*i,36.03,46.9,.78,1.15)
        for i in range(-7,8):
            g.box('pine',16*i,t*183.5,35.94,.82,47,1.19)
        step=8 if g.fast else 2
        for i in range(-206,207,step):g.box('pine',t*104,i,36.7,47,.22,.5)
        for i in range(-79,80,step):g.box('pine',i,t*183.7,36.7,.22,47,.5)
        # Clerestories above the gallery roof, as in AP-152.
        for u,l,a in [(80,320,pi/2),(160,160,0)]:
            p=g.at(t*u if a else 0,0 if a else t*u,angle=a)
            p.box('staff',0,0,37.71,l,.61,1.23)
            p.box('skylight',0,0,38.94,l,.17,5.55)
            p.box('staff',0,0,44.49,l,.75,2.26)
            for i in range(-l//2,l//2+1,8 if g.fast else 4):
                p.box('pine',i,0,37.71,.89 if i%16==0 else .21,.72,8.94)
            p.box('sash',0,0,43.2,l,.35,.24)


def lantern(g):
    def z(x):return 56.15-abs(x)*.1125
    for t in (-1,1):
        for a,b,m in [(0,7,'lead'),(7,21,'skylight'),(21,45,'lead'),(45,61,'skylight'),(61,81,'lead')]:
            q,r=sorted((t*a,t*b))
            g.extrude(m,[(q,z(q)),(r,z(r)),(r,z(r)+.44),(q,z(q)+.44)],0,322)
            if m=='skylight':
                for i in range(-160,161,8 if g.fast else 4):
                    timber(g,(q,i,z(q)+.42),(r,i,z(r)+.42),.24,.37,'sash')
        for i in range(0,81,8 if g.fast else 4):
            g.box('pine',t*i,0,z(i)-.5,.4,322,.56)
        g.extrude('staff',[(-80,46.71),(80,46.71),(0,56.4)],t*160,.66)
    g.box('lead',0,0,56.49,1.7,323,.42)


def build(s):
    grid(s)
    s.part(ROOF,'Perimeter roofs and clerestories',side_roofs,FRAME)
    s.part(ROOF,'Glazed ridge and central pitch',lantern,'AP-152',
           note='Photographic interpretation. Pitch, run, spacing and height are estimated.')
    for y in range(-144,145,32):
        s.part(ROOF,'Cross truss',truss,'AP-152',0,y)


def service(g):
    # D1 northern sheet, corner A1: separate free and pay compartments,
    # attendant counters and sinks. A reduced partition count for this study.
    def partition(x,y,w,d,h=9.5):
        g.box('pine',x,y,.02,w,d,h)
        g.box('walnut',x,y,h,w+.09,d+.09,.23)
        g.box('oak',x,y,0,w+.08,d+.08,.52)
    for y in (145,154,171,196):
        partition(104,y,29,.31)
    partition(89.5,174,.35,44)
    partition(101,199.6,.33,7.4)
    partition(114,201.5,26,.28)
    partition(119,167,.35,34)
    partition(96,178,.3,16)
    for x,y in [(115,159),(115,190)]:
        g.box('oak',x,y,0,4,4,3.18)
        g.box('marble',x,y,3.18,4.25,4.25,.19)
    for y,count in [(145,9),(154,7),(171,9),(191.5,6)]:
        for i in range(count):
            u=90+i*3.01
            partition(u,y+2.15,.13,4.31,6.85)
            if i==count-1:continue
            g.box('oak',u+1.37,y+4.32,.76,2.37,.11,5.68)
            g.oval('marble',u+1.5,y+1.05,1.2,.82,.98,.51,10)
    for y in (168.6,200):
        for i in range(6):
            x=101+3*i
            g.box('marble',x,y,2.38,3,1.91,.21)
            g.oval('marble',x,y,2.36,1,.79,.46,10)
            g.cyl('brass',x,y+.62,2.44,.08,.71,8)
    # D1 southern sheet: offices and paired service closets at eastern edge.
    for y in (-88,-104,-120,-137):
        partition(119.5,y,14.9,.32)
    for y in (-96,-112,-128.5):
        partition(112,y-2.55,.32,10.97)
        partition(112,y+7.44,.32,1.18)
        g.box('oak',122,y,0,3.31,6.2,2.7)
        g.box('walnut',122,y,2.7,3.6,6.36,.21)
        g.box('marble',122,y,2.93,1.14,1.9,.08)
        g.box('oak',119,y,.02,1.71,1.74,1.51)
        g.box('oak',118.16,y,1.5,.24,1.73,1.86)
    for y in (-123,-117):
        partition(124.5,y,5,.24,7.2)


def drape(g):
    # Angled flags at the gallery railing in AP-152. Partial drape by gravity.
    g.rod('oak',(0,0,18),(0,-4,26),.083)
    g.oval('brass',0,-4,26,.18,.18,.18,8)
    def p(a,b):
        return (.72*a+.32*sin(13*a+3*b),-3.8+1.65*b-.95*a,
                25.6-3.3*b-5.9*a+.27*sin(6*a+b))
    for i in range(10):
        for j in range(13):
            g.mesh('blue' if i<4 and j<7 else ('red' if j%2==0 else 'marble'),
                   [p((i+a)*.1,(j+b)/13) for a,b in ((0,0),(1,0),(1,1),(0,1))],[(0,1,2,3)])


def extras(s):
    s.part(FLOOR,'Northeast conveniences and southeast offices',service,'D1-Floor D1-Floor-S',
           note='Simplified room returns, stalls and counters. Door swings are omitted.')
    for t in (-1,1):
        for y in (-104,-40,24,88,120):
            s.part(POST,'Small gallery flag',drape,'AP-152',79.6*t,y,tilt=-t*pi/2)
