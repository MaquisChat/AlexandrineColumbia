"""North Pond and state avenue architectural details for the site in grounds.js.

The pavilions are compressed to the existing walkable map, not re-surveyed.
D1 citations are line numbers in the checksum-pinned references/directory.txt.
Many entries in D1 describe a feature without showing it. Model its type and
material, but leave the inner design of a seal, for example, uninscribed.
The two main baselines here are fairHalls.js (Illinois) and satellite.js.
"""

from math import pi, cos, sin, sqrt

SIDES = (-1, 1)
WALL = 23.36       # .73 * 64 / 2 in the state house massing
BAYS = (-28.44, -14.22, 14.22, 28.44)


def arch(k, x, y, z, r, band, depth=.35, materials=('ivory',), count=15, east=False, rise=None):
    """Individual wedge stones around an opening. z is the spring line."""
    def p(t, dr):
        u = x + cos(t) * (r + dr)
        h = z + sin(t) * ((r if rise is None else rise) + dr)
        return (y,u,h) if east else (u,-y,h)
    for j in range(count):
        a, b = (j+.012)*pi/count, (j+.988)*pi/count
        c = j == count//2
        t = band * (1.3 if c else 1)
        d = depth * (1.28 if c else 1)
        k.prism([p(a,0),p(a,t),p(b,t),p(b,0)], (d,0,0) if east else (0,-d,0),
                materials[j % len(materials)])


def crest(k, x, y, z, r, m='ivory'):
    """An uninscribed round boss with a bead molding."""
    for shift, scale, mat in ((0,1.1,m),(-.20,.91,'shade'),(-.33,.79,m)):
        k.rod((x,y+.18,z),(x,y+shift-.15,z),r*scale,mat,n=18)


def trim(k, x, y, z, h, r=1, m='ivory', ornate=False):
    """Base and capital for an existing shaft or veranda upright."""
    for height, width, thickness in ((0,1.32,.35),(.37,1.15,.23),
                                      (h-.9,1,.24),(h-.6,1.2,.4)):
        k.rod((x,y,z+height),(x,y,z+height+thickness),r*width,m,n=10)
    k.box(x,y,z+h-.18,2.6*r,2.6*r,.38,m)
    if ornate:
        k.fine(True)
        for i in range(8):
            a = i*pi/4
            k.rod((x+r*.87*cos(a),y+r*.87*sin(a),z+h-1.7),
                  (x+r*1.19*cos(a),y+r*1.19*sin(a),z+h-.61),
                  .13*r,m,.22*r,n=5)
        k.fine(False)


def rail(k, start, end, z, m='ivory', h=3, turned=False):
    x, y = start
    u, v = end
    length = ((u-x)**2+(v-y)**2)**.5
    for b,r in ((.34,.15),(h,.25)):
        k.rod((x,y,z+b),(u,v,z+b),r,m,n=6)
    count = max(1,round(length/1.45))
    for i in range(count+1):
        a = x+(u-x)*i/count
        b = y+(v-y)*i/count
        if not i or i==count:
            k.box(a,b,z+h*.5,.76,.76,h,m)
            k.box(a,b,z+h+.04,.92,.92,.45,m)
        elif turned:
            k.rod((a,b,z+.26),(a,b,z+h),.27,m,.15,6)
        else:
            k.box(a,b,z+h/2,.25,.25,h,m)
    if turned:
        k.fine(True)
        for i in range(1,count):
            a = x+(u-x)*i/count
            b = y+(v-y)*i/count
            k.rod((a,b,z+h*.39),(a,b,z+h*.64),.36,m,.18,6)
        k.fine(False)


def gable(k, x, y, z, span, rise, m='ivory'):
    a,b,c = (x-span/2,y,z),(x,y,z+rise),(x+span/2,y,z)
    k.prism([a,c,b],(0,1.05,0),'stone')
    k.line([a,b,c,a],.32,m)
    k.fine(True)
    k.line([(x-span*.31,y-.15,z+.63),(x,y-.15,z+.77*rise),
            (x+span*.31,y-.15,z+.63)],.13,'shade')
    k.fine(False)


def swag(k, x, y, z, width, drop, m='ivory'):
    pts=[(x+width*(i/8-.5),y,z-drop*sin(i*pi/8)) for i in range(9)]
    k.line(pts,.18,m,6)
    k.fine(True)
    for i,p in enumerate(pts):
        k.ball(*p,.25,.28,.32 if i!=4 else .48,m,n=6)
    k.fine(False)


def raised_panel(k,x,y,z,w,h,m,edge):
    k.box(x,y,z,w,.23,h,m)
    for side in SIDES:
        k.box(x+side*w*.46,y-.14,z,.18,.19,h,edge)
        k.box(x,y-.14,z+side*h*.45,w,.18,.18,edge)


def cupola(k, z, w, h, m='slate'):
    k.rod((0,0,z),(0,0,z+h),w,'ivory',w*.9,8)
    for i in range(8):
        a=i*pi/4
        k.box(w*.93*sin(a),-w*.93*cos(a),z+.57*h,.47*w,.6,.65*h,'glass',a)
    k.rod((0,0,z+h),(0,0,z+h+.65),1.13*w,'staff',n=8)
    k.rod((0,0,z+h+.6),(0,0,z+h+w),1.24*w,m,.32,8)
    k.ball(0,0,z+h+w,.5,.5,.7,'brass')


def pilasters(k, z, m='ivory'):
    for x in (-34,-21,-7,7,21,34):
        k.box(x,-23.68,z/2,1.15,1.12,z-1,m)
        for a,b in ((1.8,1.1),(z-2.3,.6),(z-1.55,.4)):
            k.box(x,-23.8,a,1.8,1.32,b,m)
        k.fine(True)
        for t in (-.3,0,.3):
            k.box(x+t,-24.24,z/2,.085,.06,z-5,'shade')
        k.fine(False)


def planting(k,x,y,z):
    k.rod((x,y,z),(x,y,z+1.6),.76,'terra',1.3,8)
    k.rod((x,y,z+1.5),(x,y,z+1.82),1.46,'clay',n=8)
    k.ball(x,y,z+2.15,1.8,1.42,1.2,'foliage',n=8)
    k.fine(True)
    for i in range(6):
        k.ball(x+1.18*cos(i*pi/3),y+sin(i*pi/3),z+2.7,.36,.32,.34,
               'ochre' if i%2 else 'red',n=6)
    k.fine(False)


def figure(k,x,y,z,h):
    """Small draped silhouette for statuary, without attributing a likeness."""
    k.rod((x,y,z),(x,y,z+.51*h),.18*h,'staff',.097*h,8)
    k.rod((x,y,z+h*.5),(x,y,z+.79*h),.11*h,'ivory',.16*h,8)
    k.ball(x,y,z+h*.89,h*.085,h*.095,h*.124,'ivory')
    for side in SIDES:
        k.line([(x+side*h*.12,y,z+.76*h),(x+side*h*.19,y-.07*h,z+.59*h),
                (x+side*h*.055,y-.116*h,z+.56*h)],h*.044,'ivory',6)


def illinois(k):
    k.site('Illinois','The North Pond dome',['P2-047','D1-79','D1','M1'],
           'The official view records the gridded dome, paired turrets and continuous rows of arches. D1 lines 10853–10872 describe the high windows. Carved swags and the pattern of the glazing are interpretations.',
           (97,-355,107),(0,-28,107),41)
    # South window crowns, continuous terrace railing and lower stone coursing.
    for side in SIDES:
        for i in range(7):
            x=side*(76+19*i)
            arch(k,x,56.8,29.5,7.6,1.17,.42,('ivory','staff'),11)
            for j in (-1,1):
                k.box(x+j*7.96,-56.63,21.7,1.04,1.12,15.2,'ivory')
                k.box(x+j*8.15,-57.04,29.35,2,1.46,1.23,'white')
            k.fine(True)
            for t in (-.71,-.35,.35,.71):
                k.box(x+t*7.1,-56.65,21.5,.23,.21,15.1,'bronze')
                k.rod((x,-56.89,29.5),(x+7.15*cos(t*pi/2+pi/2),-56.89,29.5+7.15*cos(t*pi/2)),
                      .15,'brass',n=5)
            k.fine(False)
        k.box(143*side,-57.65,42,155,2,1.45,'ivory')
        rail(k,(70*side,-57.2),(211*side,-57.2),47,'stone',3.5)
        for i in range(14):
            x=(72+10*i)*side
            k.box(x,-35,51.3,4.9,1,7.6,'glass')
            k.fine(True)
            arch(k,x,35.3,53.25,2.48,.6,.36,('staff',),7)
            k.box(x,-35.58,50.5,.31,.21,6.3,'ivory')
            k.fine(False)
        for z in (2,4.2,6.4,8.6):
            k.box(144*side,-56.27,z,151,.23,.22,'shade')
        # Octagonal corner turrets, attached festoons and finials.
        x=54*side
        for t in (-1,0,1):
            a=t*pi/4
            def pt(u,v,h):
                return (x+u*cos(a)+v*sin(a),-68+u*sin(a)-v*cos(a),h)
            for sign in SIDES:
                k.rod(pt(4.86*sign,14.02,35),pt(4.86*sign,14.02,65),.63,'ivory')
                k.box(*pt(4.86*sign,14.02,65),2,1.73,1.52,'stone',a)
            k.line([pt(i*2,14.35,64-2.3*cos(i*pi/4)) for i in range(-2,3)],.37,'staff')
            k.fine(True)
            for z in range(3,32,3):
                k.box(*pt(0,13.95,z),11.53,.35,.21,'shade',a)
            k.fine(False)
        k.rod((x,-68,82),(x,-68,85),1.81,'stone',1.18)
        k.rod((x,-68,85),(x,-68,88),1.4,'ivory',2.22)
        k.rod((x,-68,87.66),(x,-68,88.5),2.4,'white')
    # Above the clear central walk. Screen does not close off the approach.
    for x in (-27,0,27):
        arch(k,x,80.8,50.5,10.7,1.78,.66,('ivory','staff'))
        for j in SIDES:
            k.box(x+10.94*j,-80.82,44.15,1.38,1.24,12.3,'ivory')
            k.box(x+j*5.12,-80.69,44.2,.37,.3,11.9,'bronze')
            k.rod((x,-80.8,50.48),(x+j*7.18,-80.8,57.77),.17,'brass')
    for j in (-1,1):
        arch(k,27*j,80.68,22.5,10.6,1.7,.68)
        for i in range(3):
            k.box((i+1)*5.2*j,-80.72,34.7,3.15,1,6.1,'glass')
    k.box(0,-81.6,37.73,83,2.94,1.5,'white')
    rail(k,(-40,-81.55),(40,-81.55),37.96,'ivory',2.4)
    rail(k,(-42,-81.35),(42,-81.35),72,'ivory',3.06)
    k.box(0,-81.38,66.39,85,1.41,3.56,'staff')
    for i in range(8):
        swag(k,i*10.5-36.75,-82.2,67.8,10.25,2.43)
    # South, east and west views show the same ribs dividing the shell.
    for i in range(16):
        a=i*pi/8
        x,y=cos(a),sin(a)
        k.ball(36.72*x,36.72*y,137.44,1.48,1.48,1.92,'bronze',n=8)
        k.rod((36.45*x,36.45*y,139),(36.45*x,36.45*y,145.6),1.02,'ivory',.75,8)
        k.fine(True)
        for offset in (-.043,.043):
            k.line([(36.45*cos(a+offset)*cos(t*pi/32),36.45*sin(a+offset)*cos(t*pi/32),
                     143+63.6*sin(t*pi/32)) for t in range(15)],.24,'ivory',5)
        k.fine(False)
    for i in range(24):
        a=i*pi/12
        trim(k,38*cos(a),38*sin(a),88,39,1.75)
        k.fine(True)
        # Square panes cut into the dark drum.
        for z in (98,108,118):
            k.box(36.06*sin(a+pi/24),-36.06*cos(a+pi/24),z,6.2,.5,.68,'ivory',a+pi/24)
        k.fine(False)
    for z,r in ((90,37.25),(125,38.1),(133,37.8),(150,36.7),(180,30)):
        k.rod((0,0,z),(0,0,z+.9),r,'ivory',n=48)
    # A cloth silhouette based on P2-047. The 44-star arrangement is inferred.
    k.rod((0,0,234),(0,0,261),.36,'bronze',.24)
    k.ball(0,0,261,.55,.55,.61,'gold')
    def flag(u,v):
        return (-u,2.2*sin(.23*u),258-v-.26*u+1.31*sin(.26*u))
    for i in range(13):
        for j in range(12):
            u,v=j*2.12,i
            m='blue' if i<7 and j<5 else ('white' if i%2 else 'maroon')
            p,q,r,s=flag(u,v),flag(u,v+1),flag(u+2.12,v+1),flag(u+2.12,v)
            k.face([p,q,r],m)
            k.face([p,r,s],m)
    k.fine(True)
    for i,n in enumerate((8,7,7,7,7,8)):
        for j in range(n):
            u,v=(j+.5)*10.6/n,(i+.5)*7/6
            k.ball(*flag(u,v),.18,.21,.18,'white',n=5)
    k.fine(False)


def new_york(k):
    k.site('New York','Striped awnings and garlands',['P2-064','D1-93','D1-94','D1','M1'],
           'The photograph shows garlands running under the roof garden and striped awnings over the tower balconies. This façade fits the 160-foot frontage described in D1 lines 12059–12078 into a much smaller lot.',
           (21,-104,26),(0,-13,29),41)
    k.box(0,-23.53,37.37,70,.47,2.57,'staff')
    for i in range(16):
        swag(k,i*4-30,-23.81,37.83,3.79,1.52)
    arch(k,0,24,23.3,6.28,.89,.52)
    for side in SIDES:
        k.box(6.61*side,-24,12.11,1.06,1.08,22.4,'ivory')
        k.box(6.61*side,-24.12,23.22,2.3,1.78,.78,'white')
        crest(k,side*9.23,-23.82,27.46,2.13)
        for x in (side*8.2,side*10.8):
            trim(k,x,-24.5,1.44,14.16,.87,ornate=True)
        x=17*side
        k.box(x,-5.87,51.17,7.16,2.31,.45,'staff')
        rail(k,(x-3.44,-6.74),(x+3.44,-6.74),51.3,'ivory',1.86,True)
        for i in range(6):
            u=x-2.34+.78*i
            k.face([(u,-6.78,55.11),(u+.78,-6.78,55.11),(u+.78,-5.4,59.7),(u,-5.4,59.7)],
                   'maroon' if i%2 else 'white')
        for y in (21,-21):
            for j in range(1,5):
                k.rod((8*j*side,y,44.43),(8*j*side,y,46),1.27,'stone',1.81)
                k.ball(8*j*side,y,48.85,1.47,1.47,2.2,'foliage',n=8)
    for x in BAYS:
        gable(k,x,-24.27,29.9,7.96,2.36)
        for i in range(6):
            k.box(x+(i-2.5)*1.2,-26.52,18.56,1.22,.23,1.03,'maroon' if i%2 else 'white')
        k.fine(True)
        for z in (6.9,20.44,33.93):
            k.box(x,-23.8,z,5.8,.26,.16,'ivory')
        k.fine(False)
    rail(k,(-25,-14.24),(25,-14.24),48.44,'ivory',2.59,True)
    k.box(0,-14.46,48.49,53,1,.7,'white')
    for i in range(26):
        a=i*2-26
        k.face([(a,-20,44),(a+2,-20,44),(a+2,-14.15,48.46),(a,-14.15,48.46)],
               'maroon' if i%2 else 'canvas')
    k.rod((-26,-20,44),(26,-20,44),.19,'brass')
    for x in (-25,-12,0,12,25):
        k.rod((x,-20,41),(x,-20,44),.19,'bronze')


def pennsylvania(k):
    k.site('Pennsylvania','Independence Hall clock',['P2-065','D1-96','D1','M1'],
           'Philadelphia pressed brick, the clock stage and the two figures above the entrance recall the Pennsylvania façade. D1 lines 12257–12279 identify Penn and Franklin. The figures are silhouettes and the dial is fixed.',
           (32,-111,36),(0,-19,32),46)
    # Recessed clock with applied markers, minute ring and two hands.
    for i in range(4):
        a=i*pi/2
        def pt(u,d,z):
            return (u*cos(a)+d*sin(a),-17+u*sin(a)-d*cos(a),z)
        for r,b,m in ((4.62,7.76,'ivory'),(4.26,7.93,'bronze'),(3.96,8,'stone')):
            k.rod(pt(0,7.38,51.48),pt(0,b,51.48),r,m,n=32)
        for j in range(12):
            t=j*pi/6
            k.rod(pt(3.04*sin(t),8.1,51.48+3.04*cos(t)),pt(3.7*sin(t),8.1,51.48+3.7*cos(t)),
                  .13,'bronze',n=6)
        for angle,rad in ((.77,3.05),(-pi/2,2.21)):
            k.rod(pt(0,8.23,51.48),pt(rad*sin(angle),8.23,51.48+rad*cos(angle)),.17,'iron',.07)
        k.ball(*pt(0,8.22,51.48),.33,.33,.33,'brass',n=7)
    k.box(0,-17,56.95,17.92,17.92,.73,'ivory')
    for side in SIDES:
        rail(k,(-8,-17+8*side),(8,-17+8*side),57.19,h=2)
        rail(k,(8*side,-25),(8*side,-9),57.19,h=2)
        gable(k,side*27,-24.5,31,17,4.91)
        crest(k,side*27,-24.59,32.84,1.12)
        k.box(side*12,-29,16.27,4.87,4.87,1.92,'stone')
        figure(k,side*12,-29,17.18,6.11)
    # Projecting pediment between the two sculptural silhouettes.
    k.box(0,-29.84,16.56,19.9,5.2,2.8,'stone')
    k.text('PENNSYLVANIA',(0,-32.49,16.58),1.69,'bronze')
    gable(k,0,-32.28,18.01,20.64,5.86)
    crest(k,0,-32.4,20.04,1.39)
    for i in range(10):
        trim(k,62*(i/9-.5),-29,1.85,11.87,.96)
    for x in BAYS:
        k.box(x,-23.85,27.02,6.73,.88,.58,'ivory')
        k.fine(True)
        for u in (-1.46,1.46):
            k.box(x+u,-23.77,23.24,.13,.19,8.18,'ivory')
        for h in (20.6,22,25.61):
            k.box(x,-23.76,h,5.86,.13,.13,'ivory')
        k.fine(False)
    for z in (15.67,30.62,45.4):
        k.box(0,-27.41,z,20,.8,.55,'ivory')
    k.fine(True)
    for x in range(-31,32):
        k.box(x,-32,13.96,.48,.57,.54,'white')
    k.fine(False)


# The printed page links complement the OCR line ranges. Many pages describe
# two or more buildings. Reuse the same stable scan key for each.
PAGES = {
    'Arkansas': (74,),
    'California': (74, 75),
    'Colorado': (75,),
    'Connecticut': (76,),
    'Delaware': (76,),
    'Florida': (77,),
    'Idaho': (78,),
    'Indiana': (84,),
    'Iowa': (84,),
    'Kansas': (85,),
    'Kentucky': (85,),
    'Louisiana': (86,),
    'Maine': (86,),
    'Maryland': (87,),
    'Massachusetts': (87,),
    'Michigan': (88,),
    'Minnesota': (88,),
    'Missouri': (89,),
    'Montana': (90,),
    'Nebraska': (90,),
    'New Jersey': (92,),
    'North Dakota': (95,),
    'Ohio': (95,),
    'South Dakota': (98,),
    'Territories': (103,),
    'Texas': (99,),
    'Utah': (104,),
    'Vermont': (99,),
    'Virginia': (100,),
    'Washington': (101,),
    'West Virginia': (101,),
    'Wisconsin': (102,),
}


def state(k, name, view, lines, caption, eye=(16,-84,19), target=(0,-20,17), fov=43,
          extra=()):
    records = [f'D1-{p}' for p in PAGES[name]]
    k.site(name, view, [*records, 'D1', *extra, 'M1'], f'{caption} D1 lines {lines}.', eye, target, fov)
    return max(25,min(36,k.h*.62))


def ribs(k, x,y,z, rx,ry,h,m='ivory', count=12):
    for i in range(count):
        t=2*pi*i/count
        k.line([(x+rx*cos(t)*cos(j*pi/16),y+ry*sin(t)*cos(j*pi/16),z+h*sin(j*pi/16))
                for j in range(9)],.21,m,5)
    k.fine(True)
    for b in (.43,.81):
        k.line([(x+rx*cos(2*pi*i/32)*cos(b),y+ry*sin(2*pi*i/32)*cos(b),z+h*sin(b))
                for i in range(33)],.16,m,5)
    k.fine(False)


def gallery(k, z, width, finish='ivory', count=8, turned=False):
    """Additional flanking bays beyond the shorter porch on a compressed lot."""
    k.box(0,-27.47,z-.5,width,9,1,finish)
    k.box(0,-31.89,z-.58,width+.75,.74,.43,'stone')
    for i in range(count):
        x=width*(i/(count-1)-.5)*.96
        k.box(x,-30.15,z/2,.89,.89,z,finish)
        k.box(x,-30.15,1.06,1.56,1.56,1.91,'stone')
        k.box(x,-30.15,z-1.27,1.46,1.46,.58,'ivory')
        k.fine(True)
        if i:
            k.rod((x,-30.15,z-3.2),(x-2.4,-30.15,z-.86),.2,finish,n=5)
        if i<count-1:
            k.rod((x,-30.15,z-3.2),(x+2.4,-30.15,z-.86),.2,finish,n=5)
        k.fine(False)
    rail(k,(-width/2+.4,-31.55),(width/2-.4,-31.55),z,finish,3.16,turned)
    for side in SIDES:
        x=side*(width/2-.4)
        rail(k,(x,-31.55),(x,-23.3),z,finish)


def shutters(k,z,m, floors=2):
    # Folded shutters at the window jambs. The sash pattern is conjectural.
    b=z/floors
    for floor in range(floors):
        for x in BAYS:
            h=(floor+.495)*b
            for side in SIDES:
                u=x+4.39*side
                k.box(u,-23.55,h,1.97,.32,.58*b,m)
                k.fine(True)
                for i in range(-4,5):
                    k.box(u,-23.78,h+i*.057*b,1.61,.22,.13,m)
                k.fine(False)
            for i in (-1,1):
                k.box(x+i*1.58,-23.71,h,.13,.11,.53*b,'ivory')
            k.box(x,-23.71,h-.084*b,5.7,.13,.13,'ivory')


def sign_panel(k,x,y,z,w,h,lines):
    k.box(x,y,z,w,.34,h,'bronze')
    k.box(x,y-.19,z,w-.34,.19,h-.34,'gold')
    for i,string in enumerate(lines):
        size=min(1.35*h/len(lines),w/max(1,len(string)*.8))
        k.text(string,(x,y-.31,z+(.5*(len(lines)-1)-i)*h/(len(lines)+.35)),size,'mahogany')


def california(k):
    state(k,'California','The mission garden','10335–10361',
          'The Directory describes plain whitewashed walls and red California tile around a roof garden. The dome, rows of planters and tile courses are approximations.',
          (213,-85,98),(0,0,34),34)
    # A raised glazed crown in the opening between the two garden walks.
    k.rod((0,0,33),(0,0,45),19.62,'ivory',n=24)
    k.rod((0,0,44),(0,0,46),20.45,'stone',n=24)
    k.ball(0,0,45.8,19.9,19.9,16.7,'clay',n=28)
    ribs(k,0,0,45.8,20.07,20.07,16.82,'terra',16)
    k.ball(0,0,62.67,.8,.8,1.5,'brass')
    for i in range(16):
        a=i*pi/8
        k.box(19.53*sin(a),-19.53*cos(a),39.32,4,.77,7.42,'glass',a)
    for side in SIDES:
        for i in range(-3,4):
            k.rod((side*30,i*18,33),(side*30,i*18,35),4.13,'terra',4.68)
            k.rod((side*30,i*18,34.78),(side*30,i*18,35.34),4.83,'clay')
            k.fine(True)
            for t in SIDES:
                k.ball(30*side+1.45*t,i*18,39.55,2.21,2.06,2.96,'foliage',n=8)
            k.fine(False)
        for i in range(7):
            u=(35+16*i)*side
            arch(k,u,70.34,16.55,6.16,1.05,.43,('ivory',),11,True)
            for t in SIDES:
                k.box(70.37,u+6.72*t,9,.91,1.09,14.72,'ivory')
            k.box(70.56,u,8.9,.5,.38,14.8,'bronze')
        # A tiled half-cylinder gives relief between the long eave and ridge.
        k.rod((56*side,-165,42.2),(56*side,165,42.2),.68,'terra')
        k.fine(True)
        for i in range(-100,101):
            k.rod((56*side,i*1.6,42.11),(70.8*side,i*1.6,33.21),.28,'terra',n=5)
        k.fine(False)
    for east,v in ((True,72),(False,175.5)):
        arch(k,0,v-.77,19,11.31,1.45,1.08,('white',),17,east)
        for side in SIDES:
            x=side*11.98
            p=(v-.55,x) if east else (x,-v+.55)
            k.rod((*p,1),(*p,19),1.02,'ivory')
            trim(k,*p,.8,18.4)
    for i in range(11):
        k.box(71.6,(i-5)*1.81,10,.42,.12,17.95,'timber')
    for z in (4,15):
        k.box(71.89,0,z,.21,19.2,.47,'bronze')


def glass_domes(k):
    z=state(k,'Kansas','The elliptical skylight','11387–11396',
            'Kansas lit the exhibition hall under an elliptical glass dome with a surrounding balcony. The glazing divisions and the short south balcony are reconstructed.',
            (41,-87,56),(0,-7,31),42)
    gallery(k,z*.49+1.78,33,'ivory',4)
    k.rod((0,0,z+1),(0,0,z+12.3),21.43,'staff',n=24)
    k.rod((0,0,z+11.76),(0,0,z+12.88),24.5,'stone',n=24)
    k.ball(0,0,z+12.58,20,15.1,11.12,'sky',n=28)
    ribs(k,0,0,z+12.58,20.15,15.25,11.21,'brass',16)
    for i in range(24):
        t=i*pi/12
        p=(23.47*cos(t),23.47*sin(t))
        k.rod((*p,z+12.69),(*p,z+16.32),.22,'iron')
        k.rod((*p,z+16.32),(23.47*cos(t+pi/12),23.47*sin(t+pi/12),z+16.32),.19,'bronze')
        k.fine(True)
        if i%2==0:
            k.box(21.16*sin(t),-21.16*cos(t),z+8.4,5.4,.32,4.66,'glass',t)
        k.fine(False)

    state(k,'Montana','Oro y Plata','11759–11775',
          'Two panels of sheet gold flanked the 12-foot entrance arch. One carried the state motto and one the year in Roman numerals. Letter forms and the elk are interpretive.',
          (7,-78,11),(0,-22,16),38)
    k.box(0,-31.67,12.84,18,1.75,3.45,'ivory')
    arch(k,0,32.52,7.43,5.97,1.19,.52)
    for side in SIDES:
        x=side*6.46
        k.rod((x,-31.67,1.3),(x,-31.67,7.71),.87,'stone')
        trim(k,x,-31.67,1.4,6.32,.9)
        sign_panel(k,side*11.94,-31.61,9.92,5,4,
                   ['ORO','Y PLATA'] if side==-1 else ['MDCCCXCIII'])
        k.box(11.94*side,-30.12,9.93,5.34,2.7,4.34,'staff')
        gable(k,side*23.85,-23.89,17.95,21.1,3.98)
        for t in SIDES:
            k.line([(23.85*side+t*(3+i*.156)*cos(i*.37),-24.11,19.8+.081*i*sin(i*.37))
                    for i in range(19)],.24,'white',6)
    ribs(k,0,0,27,12.11,12.11,12.18,'bronze')
    # Small staff elk, head lifted above the cornice.
    k.box(0,-21.31,19.82,9.2,3.93,1.27,'staff')
    k.ball(0,-21.34,24.05,3.37,1.26,1.43,'ivory')
    for s in SIDES:
        for t in SIDES:
            k.rod((1.96*s,-21.34+t*.64,23.99),(2.3*s,-21.34+t*.66,20.44),.47,'ivory',.19)
        k.line([(3.1,-21.45+.4*s,26.72),(3,-21.45+s,28.3),(1.2,-21.45+1.4*s,29.61)],.14,'ivory')
        for i in range(3):
            k.rod((3-i*.72,-21.45+(1+i*.16)*s,28.3+i*.53),
                  (3-i*.72+.08,-21.45+(1.29+i*.16)*s,29.64+i*.58),.12,'ivory',.05)
    k.rod((2,-21.35,24),(3.27,-21.35,26.54),1.21,'ivory',.61)
    k.ball(3.72,-21.35,26.61,1.25,.59,.66,'ivory')

    z=state(k,'Missouri','Three domes','11708–11718',
            'An elliptical dome 70 feet high rose between two smaller octagonal domes. Here the arrangement follows the compact site model, which straightens the curved corner.',
            (60,-103,47),(0,0,34),40)
    ribs(k,0,0,z+8,14.91,14.91,70-z-8+.14,'ivory',16)
    for s in SIDES:
        ribs(k,s*24,0,z+6,7.75,7.75,48-z-6+.1,'stone',8)
        for i in range(8):
            a=i*pi/4
            k.box(24*s+7*sin(a),-7*cos(a),z+3.1,3.06,.62,4.19,'glass',a)
    pilasters(k,z,'stone')
    arch(k,0,24,10.76,3.77,1.07,.68,('terra','clay'))
    for t in SIDES:
        k.box(t*4.27,-23.93,5.3,1.12,.65,10.7,'clay')

    z=state(k,'Arkansas','The circular veranda','10297–10304',
            'The Directory describes a circular veranda and an elliptical entrance in tinted plaster. The arc is flattened to preserve the approach within this lot.')
    ribs(k,0,0,z+8,14.89,14.89,12.17,'ivory')
    for i in range(-5,5):
        x1,x2=i*6.83,(i+1)*6.83
        y1,y2=-32+.287*i*i,-32+.287*(i+1)**2
        k.prism([(x1,-23.12,1),(x1,y1,1),(x2,y2,1),(x2,-23.12,1)],(0,0,.84),'staff')
        if i not in (-1,0):
            rail(k,(x1,y1),(x2,y2),1.8,'white',2.93,True)
        for z0 in (z*.49+1.13,z*.49+1.77):
            k.rod((x1,y1,z0),(x2,y2,z0),.45,'ivory')
        for u,v in ((x1,y1),(x2,y2)) if i==4 else ((x1,y1),):
            if abs(u)>1:
                k.rod((u,v,1.62),(u,v,z*.49+1.03),.43,'ivory')
                trim(k,u,v,1.86,z*.49-.92,.54)
    arch(k,0,23.98,10.62,5.1,.7,.63,rise=3.12)
    for t in SIDES:
        k.box(t*5.41,-24,6.2,.79,.89,8.94,'ivory')
    for x in BAYS:
        swag(k,x,-23.76,z-2.1,6.23,1.23)


def twin_towers(k):
    state(k,'Indiana','French Gothic towers','11301–11309',
          'Indiana used local limestone in twin spires about 150 feet high. The tracery is an interpretation of the cathedral windows described in the Directory.',
          (52,-154,71),(0,-13,72),58)
    z=max(25,min(36,k.h*.62))
    gallery(k,z*.49+1.8,69,'stone',8,True)
    for s in SIDES:
        x=s*27
        for side in SIDES:
            u=x+side*5.57
            k.box(u,-22.55,35,1.14,1.59,61,'stone')
            k.rod((u,-22.55,64),(u,-22.55,75),.81,'slate',.08,6)
            k.rod((u,-22.55,57),(u,-22.55,64),.84,'ivory',n=6)
            for y in (-10.2,-21.8):
                k.rod((u,y,62),(u,y,69.5),.78,'ivory',n=6)
        for h in (34,50):
            for side in SIDES:
                u=x+side*1.37
                k.line([(u-1.31,-22.67,h+1.4),(u-1.31,-22.67,h+8),
                        (u,-22.67,h+10.42),(u+1.31,-22.67,h+8),
                        (u+1.31,-22.67,h+1.4)],.18,'ivory',6)
            crest(k,x,-22.41,h+11.93,1.17)
        for i in range(8):
            a=pi*i/4
            k.rod((x+6.99*sin(a),-16-6.99*cos(a),105.31),
                  (x+.39*sin(a),-16-.39*cos(a),149.78),.17,'stone',.09,6)
        for z0 in (69,78,103):
            k.rod((x,-16,z0),(x,-16,z0+.96),6.81,'stone',n=8)
    gable(k,0,-28.71,z+.76,10,9.1)
    crest(k,0,-28.94,z+4.2,1.63)

    state(k,'Colorado','Between the Spanish towers','10377–10400',
          'D1 describes twin towers flanking a balcony and an overhanging red-tile roof. The existing compact east façade shortens the balcony and sets the towers closer together.',
          (127,-32,42),(22,0,43),50)
    k.box(37.21,0,14.85,6.48,22,1.37,'ivory')
    rail(k,(40.17,-10.56),(40.17,10.56),15.54,'stone',3.45,True)
    for t in SIDES:
        rail(k,(40.17,t*10.56),(34.23,t*10.56),15.54,'stone')
        y=t*13
        for z in (38,56,61,76.62):
            k.box(34.44,y,z,1.24,13.24,.9,'ivory')
        for u in SIDES:
            k.box(34.35,y+5.34*u,42.1,.93,1.22,29.88,'ivory')
        arch(k,y,34.79,49.81,2.8,.79,.39,('staff',),11,True)
        for i in range(8):
            a=i*pi/4
            k.rod((28+6.96*sin(a),y-6.96*cos(a),78.1),(28+.52*sin(a),y-.52*cos(a),97.57),
                  .21,'terra',.14,6)
        for i in range(3):
            k.box(35.91,y+(i-1)*3.46,21.65,1.08,.39,6.2,'ivory')
    k.fine(True)
    for i in range(-10,11):
        k.rod((39.1,i*1.23,26.15),(21.33,i*1.23,37.08),.17,'terra',n=6)
    k.fine(False)


def veranda_houses(k):
    z=state(k,'Louisiana','A cypress piazza','11475–11482',
            'Both floors of the Creole house had piazzas. Cypress and white pine were the principal woods. The railing pattern is an interpretation.',
            (27,-84,16),(0,-22,16),39,('P2-063',))
    for side in SIDES:
        rail(k,(side*31,-31),(side*5,-31),1.86,'oak',2.96,True)
        rail(k,(side*31,-31),(side*31,-23.5),16.31,'oak',3.22,True)
    rail(k,(-31,-31.71),(31,-31.71),16.37,'oak',3.23,True)
    for i in range(-3,4):
        x=i*9
        for t in SIDES:
            k.rod((x,-29,26.31),(x+t*2.76,-29,30),.24,'oak')
        trim(k,x,-29,16.4,13.58,.64,'ivory')
    shutters(k,30,'green')

    z=state(k,'Idaho','Weathered cedar','10712–10723',
            'Stripped cedar logs and deep Swiss balconies stood on a basalt foundation. The modeled balcony depths are reduced.',
            (32,-83,17),(0,-22,18),41)
    z1=z*.49+1.57
    for t in SIDES:
        k.box(34.92*t,0,1.42,3.1,47.5,3.39,'granite')
        k.box(22*t,-23.68,1.42,29,2.15,3.13,'granite')
        for j in range(29):
            k.rod((35.48*t,-24.92,3.46+j*1.09),(35.48*t,24.92,3.46+j*1.09),.61,
                  'oak' if j%2 else 'timber',n=7)
        for x in (7.05,21.3,34.28):
            for j in range(29):
                k.rod(((x-3.97)*t,-23.39,3.41+j*1.09),((x+3.97)*t,-23.39,3.41+j*1.09),
                      .59,'timber' if j%2 else 'oak',n=7)
    arch(k,0,24.26,10.79,3.96,1.18,.83,('stone','granite'))
    for s in SIDES:
        k.box(4.56*s,-23.98,6.3,1.45,1.58,9.53,'granite')
    rail(k,(-31,-31.6),(31,-31.6),z1,'timber',3.26)
    rail(k,(-31,-31.6),(31,-31.6),z+1,'oak',3.26)
    for x in range(-30,30,4):
        for s in (-1,1):
            k.rod((x,-31.6,z1+(3 if s>0 else .3)),(x+4,-31.6,z1+(.3 if s>0 else 3)),.17,'oak')
    for x in range(-30,31,5):
        k.box(x,-28.6,35.72,.84,8.46,.97,'timber')

    z=state(k,'New Jersey','Clubhouse balconies','11914–11934',
            'The New Jersey clubhouse had shingled roofs, clapboards and two long piazzas. The piazzas here are narrower than the recorded 16 feet.')
    gallery(k,z*.49+1.83,68,'ivory',10,True)
    for side in SIDES:
        k.box(0,side*27,z*.49+1.14,68,8,.91,'stone')
        for x in (-34,-23,-12,0,12,23,34):
            if side==1:
                k.box(x,30.25,z*.245,.73,.73,z*.49,'ivory')
    rail(k,(-34,30.44),(34,30.44),z*.49+1.62)
    for i in range(30):
        for side in SIDES:
            k.box(side*35.58,0,i*.9+1.5,.21,46.78,.13,'ivory')
    shutters(k,z,'slate')

    z=state(k,'Maryland','Flat viewing decks','11560–11567',
            'Visitors could look across the grounds from the flat roofs and porches. The railing and planter locations are interpretive.',
            (19,-83,34),(0,-15,18),43)
    gallery(k,z*.49+1.68,61,'stone',8,True)
    for side in SIDES:
        rail(k,(side*35.34,-23.22),(side*35.34,23.22),z+.2,'staff',3.48,True)
        for x in (22,29):
            planting(k,side*x,-27.83,z*.49+1.68)
    for x in range(-32,33,8):
        k.box(x,-23.17,z+1.77,1.37,1.37,3.5,'white')
        k.ball(x,-23.17,z+3.91,.71,.71,.84,'ivory')

    z=state(k,'Michigan','A rooftop observatory','11628–11635',
            'A square observatory stood over a long front gallery. This reconstruction estimates its height and railing design.',
            (22,-101,35),(0,-11,26),39)
    gallery(k,z*.49+1.71,69,'stone',8)
    k.box(0,-14,z+19.51,20.26,18.8,1.03,'ivory')
    for y in (-22.94,-5.07):
        rail(k,(-9.7,y),(9.7,y),z+20,'iron',2.79)
    for side in SIDES:
        rail(k,(9.7*side,-22.94),(9.7*side,-5.07),z+20,'iron',2.79)
        for x in (-7,7):
            k.box(x,-14+side*7.81,z+10.6,1.54,1.49,17,'stone')
    arch(k,0,22.27,z+12.24,3.33,.99,.64)
    for i in range(5):
        k.box(i*1.24-2.48,-22.43,z+11.05,.17,.29,7.12,'ivory')

    z=state(k,'Wisconsin','The side verandas','12666–12676',
            'Wisconsin combined brownstone, pressed brick and native woods. Rounded verandas on the north and south are modeled within the compact footprint.',
            (55,-80,23),(9,-20,14),40)
    for side in SIDES:
        for i in range(12):
            t,u=pi*i/12,pi*(i+1)/12
            a,b=(24*cos(t),side*(23.27+8.32*sin(t))),(24*cos(u),side*(23.27+8.32*sin(u)))
            k.prism([(0,side*23.27,1.04),(*a,1.04),(*b,1.04)],(0,0,.73),'mahogany')
            if i not in (5,6):
                rail(k,a,b,1.78,'timber',2.81)
            if i%2==0:
                k.rod((*a,1.67),(*a,z*.49),.38,'oak')
            k.prism([(0,side*23.27,z*.49),(*a,z*.49),(*b,z*.49)],(0,0,.81),'timber')
        for h in (z*.49+1.55,z):
            k.box(36.86*side,0,h,4.83,40,.79,'mahogany')
            rail(k,(side*38.88,-19.5),(side*38.88,19.5),h+.4,'oak',2.72)
        for y in (-19,-9,9,19):
            k.box(38.41*side,y,z/2,.76,.76,z,'oak')

    z=state(k,'South Dakota','Pressed zinc brackets','12377–12387',
            'Yankton cement imitated stonework, and pressed zinc formed the cornice and brackets. The east balcony is shortened to fit.',
            (90,-13,17),(32,0,17),42)
    k.box(37.18,0,14.5,4.36,42,1.2,'stone')
    for i in range(-2,3):
        y=i*9.6
        if i:
            k.rod((37.94,y,.42),(37.94,y,14),.91,'ivory',.79)
            trim(k,37.94,y,.39,13.44,.99)
    rail(k,(39,-20.73),(39,20.73),15.09,'slate')
    for i in range(-7,8):
        y=i*3.06
        k.box(36.04,y,z-1,1.61,.78,1.36,'slate')
        k.line([(35.55,y,z-3.48),(36.43,y,z-2.86),(36.77,y,z-1.39)],.24,'slate')
    k.box(36.46,0,z,.93,47.96,.53,'granite')


def colonial(k):
    z=state(k,'Virginia','Mount Vernon portico','12517–12539',
            'The Directory records a long portico furnished with settees and an ornamental rooftop railing. This reduced elevation keeps the cupola and portico of the existing replica.')
    for j in range(8):
        x=62*(j/7-.5)
        k.box(x,-29,11.95,1.83,1.83,20.3,'white')
        k.box(x,-29,2.42,2.41,2.41,1.21,'ivory')
        k.box(x,-29,20.81,2.67,2.67,.63,'ivory')
    for s in SIDES:
        for u in range(10,31,10):
            x=s*u
            k.box(x,-25.22,3.26,8.28,1.52,.39,'oak')
            k.box(x,-24.47,4.09,8.28,.44,2.24,'oak')
            for t in SIDES:
                k.box(x+3*t,-25.22,2.56,.32,1.28,1.36,'timber')
    rail(k,(-32,-31.27),(32,-31.27),23.94,'ivory',3.43,True)
    shutters(k,23,'green')

    z=state(k,'Connecticut','The balustraded deck','10432–10438',
            'The Directory describes five dormers, a flagstaff and circular windows. The dormers and white trim here are fitted to a reduced house.',
            (18,-78,32),(0,-10,25),47)
    k.box(0,0,z+7.22,43,12,1,'ivory')
    for side in SIDES:
        rail(k,(-21,5.69*side),(21,5.69*side),z+7.72,'white',2.4)
        rail(k,(21*side,-5.69),(21*side,5.69),z+7.72,'white',2.4)
        for x in ((-19,0,19) if side==-1 else (-14,14)):
            k.box(x,15*side,z+5.23,7,11,5.49,'white')
            k.box(x,20.61*side,z+5.85,4.16,.3,3.22,'glass')
            k.box(x,20.84*side,z+5.85,.22,.31,3.22,'ivory')
            k.box(x,20.84*side,z+5.85,4.16,.31,.22,'ivory')
            gable(k,x,20.58*side,z+8.03,8.76,2.46)
    k.rod((0,0,z+7.32),(0,0,z+25),.26,'oak',.13)
    k.ball(0,0,z+25,.43,.43,.44,'brass')
    for x in SIDES:
        crest(k,x*20.71,-23.57,z*.74,2.14)
        k.rod((x*20.71,-23.9,z*.74),(x*20.71,-24.13,z*.74),1.66,'glass',n=15)

    z=state(k,'Massachusetts','The Hancock house','11582–11593',
            'This house recalled John Hancock’s Boston residence with a central cupola, cut-granite effect and flower garden. Planting and window colors are inferred.',
            (14,-97,21),(0,-11,22),41)
    cupola(k,z+9,4.26,6.14,'copper')
    shutters(k,z,'green',3)
    for s in SIDES:
        for j in range(11):
            k.box(34.4*s,-23.67,2+j*(z-2)/11,3.2 if j%2 else 2.26,1.17,(z-2)/11-.14,'granite')
        k.box(26*s,-27.61,.91,18,7.72,1.7,'stone')
        for x in (20,24,28,32):
            planting(k,x*s,-28.72,1.72)

    z=state(k,'Kentucky','The covered porch','11414–11422',
            'Kentucky’s pavilion evoked a Southern Colonial homestead. Its central porch entrance, fanlight and shutter pattern here are conjectural in detail.',
            (-17,-74,11),(0,-23,14),40)
    shutters(k,z,'green')
    for i in range(6):
        trim(k,62*(i/5-.5),-29,1.93,z-3.61,.99,'white',True)
    arch(k,0,24.03,10.79,3.64,.8,.43)
    for i in range(6):
        a=i*pi/5
        k.rod((0,-24.36,10.77),(3.36*cos(a),-24.36,10.77+3.36*sin(a)),.1,'brass')
    for s in SIDES:
        k.box(4.04*s,-24.11,6.06,.93,.6,9.47,'white')

    z=state(k,'Ohio','Eight columns','12189–12195',
            'The Directory locates an eight-column semicircular portico on the east. This shortened curve fits the east side of the existing model, which retains a secondary south porch.',
            (94,25,17),(31,0,19),47)
    for i in range(8):
        t=pi*i/7
        x,y=35.68+3.23*sin(t),18.6*cos(t)
        k.rod((x,y,1),(x,y,32.61),.94,'ivory',.8)
        trim(k,x,y,1.03,31.29,1.1,'ivory',True)
        if i:
            u=pi*(i-1)/7
            a,b=35.68+3.23*sin(u),18.6*cos(u)
            for h in (.39,32.38):
                k.prism([(34,0,h),(a,b,h),(x,y,h)],(0,0,1.24),'stone')
            k.rod((x,y,33.77),(a,b,33.77),.42,'white')

    z=state(k,'Nebraska','Corinthian porch','11802–11810',
            'The Nebraska porticos had six Corinthian columns and a seal in the pediment. The medallion marks its position without reproducing the seal. The façade follows the model’s rotated layout.')
    for i in range(6):
        x=62*(i/5-.5)
        trim(k,x,-29,1.9,z-3.66,1.09,'ivory',True)
        for j in range(4):
            a=j*pi/2
            k.ball(x+.99*cos(a),-29+.99*sin(a),z-3.08,.5,.5,.41,'stone',n=7)
    crest(k,0,-32.61,z+4.45,2.5)
    k.box(0,-32.25,z+.99,66,.94,.94,'white')
    for x in (-14.22,0,14.22):
        for s in SIDES:
            raised_panel(k,x+s*1.81,-24.23,7.31,3.58,11.28,'oak','timber')
            k.ball(x+s*.56,-24.61,6.37,.23,.23,.23,'brass')


def timber(k):
    z=state(k,'Washington','Five courses of fir','12586–12610',
            'The foundation displayed Washington fir logs stacked five deep. The east arch alternated gray, blue and white stone. Diameters and arch span are compressed.',
            (89,-34,14),(33,-3,12),39)
    for s in SIDES:
        for i in range(5):
            k.rod((-37.85,s*23.45,.62+1.07*i),(37.85,s*23.45,.62+1.07*i),
                  .61,'timber' if i%2 else 'oak',n=8)
            k.rod((35.61,s*24.83,.63+1.07*i),(35.61,s*7,.63+1.07*i),.59,'oak')
            k.fine(True)
            k.rod((37.84,s*23.45,.62+1.07*i),(37.92,s*23.45,.62+1.07*i),.49,'ochre')
            k.fine(False)
        for i in range(7):
            k.box(37.33,s*6.28,1.07+i*1.44,3.16,1.99,1.41,('granite','slate','white')[i%3])
    arch(k,0,35.61,10.46,5.23,2.14,3.36,('granite','slate','white'),17,True)
    # Corners expose the four stair towers above the shingles.
    for s in SIDES:
        for t in SIDES:
            k.box(30*t,18*s,z+8.51,11.4,11.4,.65,'oak')
            for b in SIDES:
                k.rod((30*t+5.7*b,18*s+5.7,z+10.25),(30*t+.46*b,18*s+1.5,z+23),.32,'bronze')

    z=state(k,'North Dakota','Stone and timber','12155–12168',
            'A stone arch entered the assembly hall. Timber framed the plaster wall panels. The heraldic panel is left blank because D1 supplies no drawing.',
            (-11,-81,13),(0,-23,15),38)
    arch(k,0,24.11,10.31,4.33,1.12,.72,('granite','stone'))
    raised_panel(k,0,-24.09,19.35,8.84,4.7,'stone','ivory')
    crest(k,0,-24.44,19.35,1.92)
    for s in SIDES:
        k.box(4.91*s,-23.99,5.9,1.23,1.48,9.14,'granite')
        for x in (8.6,19.7,23.4,34.45):
            k.box(x*s,-23.8,z*.5,.74,1.06,z-.4,'timber')
        for level in (1.7,z*.5,z-1.37):
            k.box(s*21.68,-23.91,level,27.03,.83,.76,'oak')
        for x in (14.22,28.44):
            for t in SIDES:
                k.rod((x*s,-24,z*.5),((x+t*5.32)*s,-24,z*.62),.32,'timber')

    z=state(k,'Delaware','Local joinery','10461–10466',
            'D1 stresses the use of Delaware woods. Joinery, eave brackets and the two shutter colors are interpretive additions to the existing house.',
            (14,-73,15),(0,-20,17),44)
    shutters(k,z,'mahogany')
    for x in range(-35,36,5):
        k.box(x,-24.82,z-.43,.52,4.04,.53,'oak')
        k.rod((x,-23.76,z-3.83),(x,-26.26,z-.64),.24,'mahogany')
    for x in (-17.38,0,17.38):
        for s in SIDES:
            k.rod((x,-28.62,z+9.34),(x+s*4.36,-28.62,z+5.93),.21,'oak')
        k.box(x,-28.52,z+7.28,.3,.69,3.17,'oak')

    z=state(k,'West Virginia','The platform porch','12633–12646',
            'A painted weatherboard residence carried a relief over the west entrance. The raised panel marks its place. Its heraldry and the original paint colors remain unresolved.',
            (-87,-20,16),(-33,0,15),41)
    k.box(-37.1,0,1.22,5.4,21,2.3,'stone')
    k.box(-37.1,0,15.72,5.4,21,1.29,'ivory')
    for s in SIDES:
        k.box(-38.67,9.52*s,8.54,.91,.91,13.78,'oak')
        k.box(-35.99,2.33*s,7.84,.8,4.56,11.04,'oak')
        rail(k,(-39.31,5.1*s),(-39.31,9.61*s),2.4,'oak')
    k.box(-36.06,0,19,1,9,4.34,'stone')
    k.rod((-36.55,0,19),(-37.22,0,19),1.81,'ivory',n=16)
    for i in range(2,33):
        k.box(-35.61,0,i*.91,.24,46.67,.11,'white')
    rail(k,(-31,-31.4),(31,-31.4),z*.49+1.61,'white',2.75)


def special_houses(k):
    z=state(k,'Texas','A star in the skylight','12450–12462',
            'D1 records colonnades, planted grounds and art glass with a central Texas star over the assembly room. Its position and colors on this reduced roof are interpretive.',
            (44,-65,78),(0,-6,32),43)
    k.box(0,0,z+6.31,27,19,3.36,'bronze')
    k.box(0,0,z+7.96,26,18,.38,'sky')
    for i in range(-3,4):
        k.box(i*4,0,z+8.17,.16,18,.13,'brass')
    for i in range(-2,3):
        k.box(0,i*4,z+8.17,26,.16,.13,'brass')
    star=[]
    for i in range(10):
        a=pi*.2*i
        r=7 if i%2==0 else 3.08
        star.append((r*sin(a),r*cos(a),z+8.33))
    for i in range(10):
        k.face([(0,0,z+8.33),star[i],star[i-1]],'blue' if i%2 else 'teal')
    k.line(star+[star[0]],.15,'brass')
    for i in range(6):
        trim(k,62*(i/5-.5),-29,1.9,z-3.65,1.03,'stone',True)
    for s in SIDES:
        for x in (10,21,28):
            planting(k,x*s,-30.59,1.91)

    z=state(k,'Utah','Adobe lines on plaster','12829–12837',
            'The pavilion imitated several Utah stones on its pilasters and cornice. Lines on the walls suggested adobe blocks. The color arrangement is interpretive.',(-12,-69,14),(0,-21,14),45)
    pilasters(k,z,'terra')
    for i in range(2,21):
        h=i*1.22
        for x in (-28.44,-14.22,14.22,28.44):
            for t in SIDES:
                k.box(x+4.99*t,-23.38,h,3.49,.11,.078,'ochre')
                k.fine(True)
                k.box(x+(4.6+(i%2)*.78)*t,-23.38,h-.61,.071,.11,1.22,'ochre')
                k.fine(False)
    for i in range(4):
        trim(k,31*(i/3-.5),-29,1.92,z*.49-2.2,1.07,'terra')
    k.box(0,-24.18,z-.92,72,1.08,.84,'clay')
    for x in range(-34,35,2):
        k.box(x,-24.33,z-1.61,.71,.91,.74,'stone')

    z=state(k,'Iowa','The château roof','11353–11363',
            'The French château towers and roof were intended to complement the adjoining Jackson Park Shelter. Roof cresting and lantern details are inferred.',
            (-28,-79,37),(0,-8,26),38)
    k.box(0,0,z+11,43.25,1.4,.86,'slate')
    for i in range(-10,11):
        x=2.02*i
        k.rod((x,0,z+11),(x,0,z+12.84),.13,'iron')
        k.ball(x,0,z+12.98,.21,.21,.38,'brass',n=6)
    for s in SIDES:
        for i in range(8):
            a=i*pi/4
            k.rod((27*s+6.68*sin(a),-10-6.68*cos(a),z+7.55),
                  (27*s+.43*sin(a),-10-.43*cos(a),z+20.7),.18,'bronze')
        k.rod((27*s,-10,z+6.72),(27*s,-10,z+7.13),7.02,'white',n=8)
        for x in (14.22,28.44):
            gable(k,x*s,-24.13,z*.87,8.22,2.36,'stone')

    state(k,'Florida','The planted court','10639–10648',
          'Shell-covered plaster evoked Fort Marion. The Directory describes citrus trees inside and a hanging garden on the ramparts. The courtyard planting and gate are scaled to the model.',
          (41,-66,47),(0,-3,12),39)
    arch(k,0,23.23,7.53,5.73,1.56,.81,('stone','ivory','shade'))
    for s in SIDES:
        k.box(6.52*s,-23.51,3.86,1.53,.79,7.88,'stone')
        for t in SIDES:
            k.box(27*s,16*t,23.26,13.5,13.5,1.03,'staff',pi/4)
            for i in range(4):
                a=pi*i/2
                k.box(27*s+5.81*cos(a),16*t+5.81*sin(a),23.96,4.78,4.78,.63,'terra',pi/4)
                k.ball(27*s+5.81*cos(a),16*t+5.81*sin(a),24.53,1.98,1.98,1.14,'foliage',n=8)
            for x in (6,15):
                k.rod((s*x,t*5,0),(s*x,t*5,17),.55,'oak',.31)
                k.ball(s*x,t*5,17,4.23,4.23,5.3,'green',n=9)
                k.fine(True)
                for i in range(9):
                    k.ball(s*x+3.97*cos(i*.7),t*5+3.97*sin(i*.7),16.5+i%3,.36,.36,.43,'ochre',n=5)
                k.fine(False)
        for i in range(-3,4):
            planting(k,i*5.68,20*s,19.22)

    z=state(k,'Minnesota','A glazed stair bay','11662–11671',
            'An alcove with large windows lit the landing of the rear staircase. Here the half-round bay projects from the back of the model at an estimated height.',
            (-31,79,18),(0,22,15),40)
    for i in range(12):
        a=i*pi/12
        b=(i+1)*pi/12
        x,y=12*cos(a),23.22+8*sin(a)
        u,v=12*cos(b),23.22+8*sin(b)
        k.prism([(0,23,0),(x,y,0),(u,v,0)],(0,0,8.2),'stone')
        k.face([(x,y,8.2),(x,y,23.24),(u,v,23.24),(u,v,8.2)],'glass')
        k.rod((x,y,8.2),(x,y,23.24),.25,'white')
        for h in (8.2,16.7,21.1,23.3):
            k.rod((x,y,h),(u,v,h),.37 if h<9 or h>23 else .16,'ivory')
        k.face([(x,y,23.3),(0,23,28.5),(u,v,23.3)],'clay')
    for s in SIDES:
        for x in (14.22,28.44):
            for level in (0,1):
                k.box(x*s,23.73,(level+.24)*z/2,7.18,.91,.48,'ivory')
                k.box(x*s,23.7,(level+.79)*z/2,7.8,.84,.49,'stone')

    z=state(k,'Territories','The shared Doric porch','12789–12799',
            'Arizona, New Mexico and Oklahoma shared this building. D1 describes Doric columns on the lower story. Their arrangement follows the compressed model.')
    k.box(0,-27.29,z*.49+.68,70,8.77,1.62,'staff')
    for s in SIDES:
        for x in (5.15,15.53,24.12,33.57):
            k.rod((x*s,-29,.37),(x*s,-29,z*.49),1.14,'ivory',.86)
            trim(k,x*s,-29,1.03,z*.49-1.12,1.1)
            k.fine(True)
            for i in range(12):
                a=i*pi/6
                k.rod((x*s+1.11*sin(a),-29-1.11*cos(a),1.65),
                      (x*s+.89*sin(a),-29-.89*cos(a),z*.49-1.13),.089,'staff',n=5)
            k.fine(False)
        k.box(24.2*s,-27.17,.4,20.73,8.73,.92,'stone')
    for i in range(-8,9):
        k.box(i*4,-31.78,z*.49+.64,1.07,.47,1.52,'ivory')
        k.fine(True)
        for t in SIDES:
            k.box(i*4+.26*t,-32.04,z*.49+.69,.13,.087,1.23,'shade')
        k.fine(False)

    z=state(k,'Vermont','Agriculture and quarrying','12478–12492',
            'Allegories of two Vermont industries stood on shafts beside the steps. The silhouettes are conjectural and the palette suggests the Pompeian scheme in the Directory.',
            (15,-86,19),(0,-21,18),43)
    for s in SIDES:
        x=17.61*s
        k.box(x,-30.25,1.42,5.03,5.03,2.84,'stone')
        k.rod((x,-30.25,2.72),(x,-30.25,18),1.49,'terra',1.16,12)
        trim(k,x,-30.25,2.72,15.31,1.42)
        k.box(x,-30.25,18.31,4.13,4.13,.75,'white')
        figure(k,x,-30.25,18.66,6.13)
        k.box(s*25,-23.66,z-3.61,19.6,.8,4.41,'maroon')
        for i in range(6):
            crest(k,s*(17.24+3.02*i),-24.11,z-3.61,.84,'stone')
    arch(k,0,24.14,21.54,7.67,1.12,.45,('ivory','terra'),17)
    for i in range(9):
        a=pi*i/8
        k.rod((0,-24.44,21.53),(7.45*cos(a),-24.44,21.53+7.45*sin(a)),.13,'brass',n=6)
    k.box(0,-23.95,21.44,16.72,1.05,.91,'ivory')

    state(k,'Maine','A ship’s bow in plaster','11501–11512',
          'Maine projected a ship’s bow over its southeast doorway. The hull here suggests that ornament. The upper loggia retains the octagonal outline of the model below.',
          (56,-67,17),(10,-13,19),43)
    # Face the corner by spanning the two sides of the octagon.
    a=pi/4
    def pt(u,d,z):
        return (u*cos(a)+d*sin(a),u*sin(a)-d*cos(a),z)
    k.box(*pt(0,25.31,6.9),10.01,2,13.75,'granite',a)
    k.box(*pt(0,26.54,5.47),7,.69,11,'oak',a)
    for side in SIDES:
        k.box(*pt(side*4.61,26.71,5.55),1.23,1.73,11.1,'stone',a)
        k.face([pt(0,32,12),pt(side*5,23,12),pt(side*6.22,22,17)],'white')
        k.face([pt(0,32,12),pt(side*6.22,22,17),pt(0,36.5,18.87)],'ivory')
        k.line([pt(0,32,12),pt(0,36.5,18.87),pt(side*6.22,22,17)],.28,'brass')
    k.face([pt(0,36.5,18.87),pt(6.22,22,17),pt(-6.22,22,17)],'stone')
    for i in range(8):
        t=(2*i+1)*pi/8
        for z in (1.4,14.26,28.73):
            k.box(23.03*sin(t),-23.03*cos(t),z,19.66,1.64,1.51,'granite' if z<15 else 'ivory',t)
        k.box(25.21*sin(i*pi/4),-25.21*cos(i*pi/4),21.63,1.4,1.56,14.49,'ivory',i*pi/4)


def build(k):
    illinois(k)
    new_york(k)
    pennsylvania(k)
    california(k)
    glass_domes(k)
    twin_towers(k)
    veranda_houses(k)
    colonial(k)
    timber(k)
    special_houses(k)
