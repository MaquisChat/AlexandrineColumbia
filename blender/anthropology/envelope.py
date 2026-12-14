"""Two-storey elevations. Local negative Y faces the street. Dimensions in feet."""
from math import pi, sin, cos, sqrt

SKIN = '01 • Staff and window walls'
GATES = '02 • Arched entries and flags'
REF = 'W-416 T-261 PW-N97'
NORTH = 'D1-Floor W-415 F-52 W-416'


def glazing(g, x, z, w, h, top):
    # The transom of the upper sash is clear in both photographs.
    g.box('window',x,0,z,w,.085,h)
    for t in (-1,1):
        g.box('sash',x+t*w*.5,-.1,z-.1,.22,.46,h+.2)
    for f in ([0,.72,1] if top else [0,.29,.75,1]):
        g.box('sash',x,-.13,z+f*h-.1,w,.5,.2 if f!=.72 else .35)
    if not g.fast:
        g.box('sash',x,-.15,z,.087,.25,h)
        for t in (-1,1):
            g.box('limestone',x+t*(w/2+.19),-.54,z,.16,.23,h)
        g.box('marble',x,-.58,z-.23,w+.6,.53,.24)
    g.box('limestone',x,0,z-.15,w,1.12,.15)


def tier(g,x,width,number,base,high):
    pitch=(width-.55)/number
    lower=base+(4.45 if not high else 3.45)
    upper=base+(12.55 if not high else 14.8)
    # Pierced walls so the same openings admit daylight inside.
    g.box('staff',x,0,base,width,1,lower-base)
    g.box('staff',x,0,upper,width,1,base+18-upper)
    half=(width-.55)/2
    w=pitch*(.63 if number>1 else .4)
    for i in range(number):
        cx=x-half+pitch*(i+.5)
        glazing(g,cx,lower,w,upper-lower,high)
        if i: g.box('staff',cx-pitch/2,0,lower,pitch-w,1,upper-lower)
    wing=(pitch-w+.55)/2
    for t in (-1,1):g.box('staff',x+t*(width-wing)*.5,0,lower,wing,1,upper-lower)


def panel(g,w,n):
    for h in (0,18):tier(g,0,w,n,h,h==18)
    g.box('limestone',0,0,-4.1,w,1.15,4.1)
    g.box('staff',-w/2+.35,-.54,0,.7,.21,35)
    if n==1:
        g.box('marble',0,0,36,w,1.45,1.45)
        g.box('limestone',0,0,37.45,w+.3,1.5,.25)


def door(g,main):
    # Original light over an open double doorway, side lights and fanlight.
    r=6.35
    for t in (-1,1):
        g.box('staff',t*(8+r/2),0,0,16-r,1,18)
        g.box('staff',t*14.7,0,18,2.6,1,18)
        g.box('staff',t*10.2,0,18,6.4,1,18)
        g.box('limestone',t*11.2,0,-4.1,9.6,1.15,4.1)
        g.box('limestone',t*6.39,-.48,0,.38,.74,10.55)
        g.box('marble',t*6.39,-.71,9.4,.91,.89,.58)
        g.box('marble',t*6.39,-.62,0,.73,.75,1.15)
        glazing(g,t*5.18,1.45,1.84,6.05,False)
        g.box('staff',t*5.28,0,0,2.03,.83,1.45)
        g.box('oak',t*4.11,-.05,0,.34,.59,8.25)
        # Opened leaves stand inside, clear of central passage.
        for y in (.28,3.83):
            g.box('oak',t*4.08,y,0,.23,.35,8.08)
        for z,h in [(0,2.23),(7.4,.65)]:
            g.box('oak',t*4.08,2,z,.18,3.58,h)
        g.box('caseglass',t*4.08,2,2.12,.11,3.5,5.33)
        for j in range(7):
            g.box('limestone',t*6.74,-1-j*1.22,-4,.75,1.22,4.38-j*.54)
    g.box('staff',0,0,7.74,12.7,.85,2.72)
    g.box('walnut',0,-.58,7.86,12.44,.34,2.25)
    for z in (7.75,10.14):g.box('marble',0,-.56,z,13.19,.65,.21)
    # Build the spandrel around an actual arch, leaving the fanlight open.
    m=12 if g.fast else 28
    arc=[(r*cos(pi*i/m),10.46+r*sin(pi*i/m)) for i in range(m+1)]
    g.extrude('window',arc,0,.12)
    for (x,z),(u,v) in zip(arc,arc[1:]):
        g.extrude('staff',[(u,v),(x,z),(x,18),(u,18)],0,1)
    for x in (-3.65,0,3.65):
        g.box('sash',x,-.24,10.44,.25,.56,sqrt(r*r-x*x))
    g.arc('marble',0,-.58,10.46,r,.74,.51)
    g.arc('limestone',0,-.79,10.46,r+.73,.22,.39)
    if not g.fast:
        for i in range(18):
            g.arc('staff',0,-.93,10.46,r+.04,.62,.19,i*pi/18+.008,(i+1)*pi/18-.008,4)
        g.extrude('marble',[(-.38,16.42),(.38,16.42),(.56,17.84),(-.56,17.84)],-.84,.55)
    tier(g,0,14,2,18,True)
    for i in range(8):
        g.box('limestone',0,-1.1-i*1.19,-4.08,12.8,1.2,4.08-.5*i)
        g.box('marble',0,-1.18-i*1.19,-.12-.5*i,12.74,1.34,.12)
    if main:
        g.box('blue',0,-.84,7.55,17,.42,3.13)
        for z in (7.55,10.6):g.box('warmgold',0,-1.08,z,17.12,.14,.1)


def flag(g):
    g.cyl('staff',0,0,31,.134,25,12)
    g.oval('brass',0,0,56.1,.26,.26,.37,8)
    g.rod('steel',(0,.42,31),(0,0,29.6),.09)
    def f(u,v):
        return (.19+u*11, .64*sin(11*u+v)*u-.18*u,55.3-6.1*v-.86*u+.39*sin(7*u+v*2)*u)
    # During the Exposition there were 44 states.
    steps=10 if g.fast else 25
    for j in range(13):
        for i in range(steps):
            g.mesh('blue' if j<7 and i<.4*steps else ('red' if j%2==0 else 'staff'),
                   [f((i+a)/steps,(j+b)/13) for a,b in [(0,1),(1,1),(1,0),(0,0)]],[(0,1,2,3)])
    if not g.fast:
        for j in range(5):
            for i in range(8 if j==2 else 9):
                g.oval('marble',*f(.026+.043*(i+(.5 if j==2 else 0)),.061+j*.105),.089,.053,.095,6)


def build(s):
    # Orientations are rotations from the south front. Side doors follow
    # the crossing aisles on the two halves of the ground plan.
    for side,a,r,half,entries in [
        ('North',pi,207,127.5,[-80,0,80]),
        ('South',0,207,127.5,[]),
        ('East',pi/2,127,206.5,[-184,-80,80,184]),
        ('West',-pi/2,127,206.5,[-184,-80,80,184])]:
        points=[-half]
        for c in entries:
            points.extend([c-16,c+16])
        points.append(half)
        poles=[]
        for left,right in zip(points[::2],points[1::2]):
            length=right-left
            if length<.1:continue
            n=max(1,round(length/26))
            w=length/n
            for j in range(n):
                x=left+(j+.5)*w
                lights=4 if w>19 else (2 if w>10 else 1)
                s.part(SKIN,'Bank of %d · %.3f'%(lights,w),lambda g:panel(g,w,lights),
                       REF,x,-r,a=a)
        for x in entries:
            main=(side=='North' and x==0)
            s.part(GATES,'North portal' if main else 'Arched opening',lambda g:door(g,main),
                   NORTH if main else 'T-261 D1-Floor D1-Floor-S W-416',x,-r,a=a)
            for t in (-1,1):
                u=x+13*t
                if abs(u)<half-3:
                    # Slender recessed lights in the shoulders of each gate.
                    def recess(g):
                        for z in (5,22):
                            g.box('window',0,-.525,z,1.98,.08,7.4)
                            for j in (0,2.8,5.55,7.4):g.box('sash',0,-.615,z+j,2.04,.16,.16)
                        for t in (-1,1):g.box('marble',t*2.68,-.52,0,.58,.48,36)
                        g.box('staff',0,0,36,6.3,1.46,1.45)
                    s.part(SKIN,'Parapet shoulder',recess,REF,u,-r,a=a)
                    poles.append(u)
            if main:
                s.sign(GATES,'ANTHROPOLOGICAL BUILDING',0,r+1.13,9.72,1.10,a,'marble',NORTH)
                s.sign(GATES,'MAN AND HIS WORKS',0,r+1.13,8.43,.92,a,'gilding',NORTH)
        def cornice(g):
            for z,d,h,m in [(34.62,1.35,.29,'limestone'),(35.14,1.73,.28,'staff'),
                             (35.46,2.18,.4,'marble'),(35.96,1.51,.43,'limestone'),
                             (36.38,1.69,.16,'lead')]:
                g.box(m,0,0,z,2*half,d,h)
            if not g.fast:
                for i in range(int(half)):
                    g.box('staff',2*i-half+1,-.77,34.89,.41,.43,.32)
        s.part(SKIN,side+' · cornice',cornice,REF,0,-r,a=a)
        for u in poles:
            x,y=cos(a)*u+sin(a)*(r+1.16),sin(a)*u-cos(a)*(r+1.16)
            s.part(GATES,'Flagstaff',flag,'W-416 PW-N97',x,y,tilt=.32,
                   note='The American flag pattern and wind direction are staging choices.')
