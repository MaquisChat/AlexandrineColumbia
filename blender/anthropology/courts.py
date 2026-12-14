"""Anthropological Building, 1893. Selected ground-floor installations.

The Directory's guide sets the sequence. Objects dating to antiquity are
represented as 1893 exhibit forms, not replicas of the artifacts themselves.
Dimensions of displays and local spacing are estimates. Units are feet.
"""
from math import cos, pi, sin, tau

SIDES = (-1, 1)
NORTH = pi
WEST = -pi / 2
MAIN = '06   •   Archaeology and the Greek court'
VISIT = '07   •   Collections of the Americas'
CASES = '08   •   Exhibitor aisles'
SOUTH = '09   •   Games and Liberal Arts'


def stepped(g, w, d, h, mat='oak'):
    g.box('walnut', 0, 0, .01, w+.24, d+.24, .21)
    g.box(mat, 0, 0, .22, w, d, h-.45)
    g.box('walnut', 0, 0, h-.23, w+.29, d+.29, .23)
    if not g.fast:
        g.box('brass', 0, 0, h-.31, w+.06, d+.06, .055)
        for y in SIDES:
            for x in SIDES:
                g.box('walnut', x*(w/2-.18), y*d/2, .25, .27,.12,h-.55)


def pottery(g, m, x, y, z, h, amphora=False):
    p = g.at(x, y, z)
    outline = [(.15,0),(.17,.07),(.31,.46),(.29,.66),(.11,.84),(.14,1)]
    if not g.fast:
        outline = [(.18,0),(.18,.04),(.13,.09),(.22,.22),(.31,.45),(.32,.59),
                   (.28,.69),(.115,.82),(.104,.94),(.15,.965),(.15,1),(.081,1),(.077,.81)]
    p.lathe(m,0,0,[(r*h,b*h) for r,b in outline],n=6 if g.fast else 12)
    if not g.fast:
        p.cyl('ink',0,0,.66*h,.304*h,.038*h,12)
        if amphora:
            for side in SIDES:
                p.chain('ink', [(side*xx*h,0,b*h) for xx,b in
                                 [(.11,.94),(.24,.95),(.28,.86),(.24,.72)]],.028*h)


def cabinet(g, variety):
    """Raised two-sided cases and boards. Joinery and proportions are interpretive."""
    stepped(g, 11.8, 3.4, 2.35)
    for x in (-5.8,5.8):
        for y in SIDES:
            g.box('oak', x,1.57*y,2.35,.24,.22,4.87)
            if not g.fast:
                g.cyl('brass',x,1.57*y,7.54,.077,.23,8)
                g.oval('brass',x,1.57*y,7.82,.14,.14,.17,8)
        if not g.fast:
            g.box('caseglass',x,0,2.36,.024,3.07,4.85)
    for side in SIDES:
        g.box('oak',0,1.57*side,2.35,.15,.19,4.87)
        if not g.fast:
            g.box('caseglass',0,1.53*side,2.36,11.58,.024,4.84)
            g.box('brass',0,1.59*side,4.42,11.54,.12,.085)
        g.box('ink',0,side*1.74,1.2,3.15,.1,.66)
        g.box('sash',0,side*1.804,1.29,2.91,.055,.47)
    g.box('walnut',0,0,7.22,12.16,3.61,.32)
    if not g.fast:
        g.box('brass',0,0,7.29,12.25,3.67,.052)
        g.box('oak',0,0,7.54,12.41,3.74,.13)
    if variety == 'boards':
        g.box('slate',0,0,2.35,11.6,.18,4.87)
        for y in SIDES:
            for x in (-4.31,-1.49,1.49,4.31):
                g.box('square',x,y*.13,2.89,2.45,.13,3.74)
                g.box('shadowstone',x,y*.22,3.59,2.12,.07,2.77)
                if not g.fast:
                    for i in range(8):
                        g.box('staff',x-.91+i*.26,y*.27,3.76,.19,.04,.34+((i+int(x))%6)*.34)
                    for z in (3.07,3.29):
                        g.box('bronze',x,y*.21,z,1.88,.02,.065)
    elif variety == 'filters':
        # Water filters named at E-Y-2 and E-T-4 in D1, p.375.
        for i,x in enumerate((-4.5,-2.26,0,2.26,4.5)):
            h = 2.54+.46*(i%3)
            g.cyl('sash',x,0,2.35,.78,h,12)
            for dz in (0,h-.19):
                g.cyl('brass',x,0,2.35+dz,.8,.19,12)
            if not g.fast:
                g.lathe('marble',x,0,[(.78,h+2.35),(.43,h+2.62),(.06,h+2.69)],12)
                g.rod('brass',(x,-.76,2.8),(x,-1.17,2.8),.053)
                g.cyl('brass',x,-1.17,2.65,.061,.31,8)
    else:
        g.box('oak',0,0,4.35,11.67,3.03,.12)
        for n,base in enumerate((2.35,4.47)):
            for i,x in enumerate((-4.43,-2.22,0,2.22,4.43)):
                if g.fast and i%2:
                    continue
                if variety == 'vessels':
                    pottery(g,('rose','sash','bronze','limestone')[(i+2*n)%4],
                            x,0,base,1.54+.33*n+.16*((i+2*n)%3))
                else:
                    for t in range(1 if g.fast else 3):
                        g.box(('rose','vault','sash')[(i+t+n)%3], x,.03*t,base+.245*t,1.54,1.7,.24)
                    g.box('steel',x,0,base+(.24 if g.fast else .74),1.62,1.83,.055)
                if not g.fast:
                    g.box('staff',x,-1.31,base+.01,.7,.35,.035)


def sign(s, layer, title, x, y, refs, a=NORTH):
    """Labels are modern navigational readings of the catalog headings."""
    dx,dy=.166*sin(a),-.166*cos(a)
    def board(g):
        for side in SIDES:
            g.box('oak',4.6*side,0,7.4,.14,.14,1.66)
        g.box('brass',0,0,8.58,12.69,.21,1.96)
        for side in SIDES:
            g.box('blue',0,side*.115,8.69,12.32,.06,1.72)
    s.part(layer,'Collection • label frame',board,refs,x,y,tilt=a)
    s.sign(layer,title,x+dx,y+dy,9.53,min(1.3,17/len(title)),a,'marble',refs)


def case(s,x,y,kind,refs,title=None,a=NORTH,layer=CASES):
    s.part(layer, 'Exhibit cases • '+kind, lambda g:cabinet(g,kind), refs,x,y,tilt=a,
           note='Representative wood case and contents. Individual labels and access doors are estimates.')
    if title:
        sign(s,layer,title,x,y,refs,a)


def guardian(g, lion):
    """A silhouette study of the Assyrian guardian casts. W-432."""
    stepped(g,4.2,10.3,1.05,'shadowstone')
    g.oval('limestone',0,.43,4.58,1.8,4.33,1.69,20)
    for side in SIDES:
        for foot in (-2.55,3.35):
            g.oval('limestone',side*1.03,foot,3.68,.77,.83,1.27)
            g.lathe('limestone',side*1.03,foot,[(.41,1.07),(.32,1.65),(.49,2.3),(.62,3.55)],14)
            g.oval('shadowstone',side*1.03,foot-.17,1.32,.56,.71,.32)
        a=g.at(1.03*side,-2.78,4.89,pi/2)
        a.extrude('limestone',[(0,0),(2,.4),(7,3.04),(6.46,4.33),(.81,2.05)],0,.71)
        if not g.fast:
            for i in range(11):
                t=i/11
                a.rod('sash',(.82,-side*.38,2*t),(6.99-.57*t,-side*.38,3.09+1.23*t),.064,6)
    g.oval('limestone',0,-3.00,5.67,1.72,1.55,2.07)
    g.oval('marble',0,-3.48,7.33,1.31,1.23,1.47)
    g.oval('marble',0,-4.6,7.23,.25,.32,.45)
    g.lathe('sash',0,-3.48,[(1.45,8.12),(1.38,8.46),(1.02,9.5),(.3,9.69)],18)
    for side in SIDES:
        g.oval('shadowstone',side*.51,-4.53,7.56,.22,.123,.105)
        g.oval('limestone',side*1.28,-3.45,7.29,.26,.33,.47)
        if not lion:
            g.chain('marble', [(side*1.12,-3.49,8.26),(side*1.68,-3.86,8.64),(side*1.72,-4.16,9)],.162)
    if not g.fast:
        for i in range(-3,4):
            g.rod('sash',(i*.225,-4.54,6.65),(i*.225,-4.28,5.29),.13)
        if lion:
            for i in range(14):
                t=tau*i/14
                g.oval('limestone',1.45*cos(t),-3.52,7.3+1.41*sin(t),.38,.35,.48)


def greek_cast(g):
    stepped(g,3.68,3.68,3.75,'rose')
    g.lathe('marble',0,0,[(.96,3.75),(.92,3.83),(.55,4.23),(.68,4.62)],22)
    g.oval('marble',0,0,4.94,1.6,.72,.67,20)
    g.cyl('marble',0,0,5.15,.55,.94)
    g.oval('marble',0,-.06,6.53,.79,.83,1.08,22)
    g.oval('marble',0,-.864,6.42,.127,.194,.243)
    g.oval('limestone',0,.15,7.07,.91,.88,.72,18)
    for i in SIDES:
        g.oval('marble',i*.735,-.03,6.4,.12,.15,.22)
        g.oval('limestone',i*.271,-.835,6.64,.137,.044,.068)
    if not g.fast:
        for i in range(18):
            t=tau*i/18
            g.oval('staff',.79*cos(t),.067+.764*sin(t),6.76-.33*sin(t),.181,.153,.276,8)
        for i in range(7):
            g.rod('staff',(-1.29+.17*i,-.34,5.21+.043*i),
                  (.31+.11*i,-.69,4.4+.11*i),.059)
        g.box('gilding',0,-1.85,2.58,1.95,.09,.63)


def greek_vase(g):
    stepped(g,3.9,3.9,3.17,'rose')
    pottery(g,'rose',0,0,3.17,4.22,True)
    for z,r in ((.06,.17),(.48,.32),(.53,.325),(.962,.15)):
        g.cyl('ink',0,0,3.17+4.22*z,4.24*r,.126,18)


def greek_order(g):
    # Display fragment, not a claim that a temple stood here.
    stepped(g,4.45,4.45,1.54,'shadowstone')
    g.lathe('marble',0,0,[(1.94,1.54),(1.87,1.83),(1.67,2.06),(1.52,2.39),
                          (1.38,2.53),(1.21,10.7),(1.31,10.85),(1.36,11.25),(1.88,11.59)],24)
    if not g.fast:
        for i in range(22):
            a=tau*i/22
            g.rod('staff',(1.36*cos(a),1.36*sin(a),2.51),(1.2*cos(a),1.2*sin(a),10.74),.089,7)
    g.box('marble',0,0,11.59,3.93,3.93,.44)


def skidegate(g):
    """A shore, house fronts and uprights. No speculative crest designs."""
    stepped(g,50,9.6,2.69)
    g.box('skyglass',0,-2.37,2.69,49.94,4.74,.21)
    g.box('square',0,2.28,2.69,49.94,4.55,.31)
    g.box('skyglass',0,4.82,2.69,50,.17,6.82)
    for i,m in enumerate(('vault','slate')):
        for j in range(14):
            x=j*3.58-23.27
            h=5.52-i*1.05+sin(j*1.09+i)*.59
            g.extrude(m,[(x-1.81,3.00),(x+1.81,3.00),(x+1.81,h+.25),
                         (x-.4,h+.81),(x-1.81,h+.37)],4.61-i*.15,.13)
    for j in range(20):
        x=(j-9.5)*2.4
        w=1.84+.27*(j%3)/2
        h=1.12+.08*(j%4)
        a=g.at(x,2.28+.39*sin(j*.69),3.00,.035*sin(j))
        a.extrude('oak' if j%3 else 'walnut',[(-w/2,0),(w/2,0),(w/2,h),(0,h+.57),(-w/2,h)],0,2.36)
        a.extrude('shadowstone',[(-.61*w,h-.11),(0,h+.52),(.61*w,h-.11),(.61*w,h+.04),
                                 (0,h+.66),(-.61*w,h+.04)],0,2.72)
        a.box('ink',0,-1.19,0,.32,.062,.54)
        a.cyl('walnut',-.31,-1.4,0,.092,2.29+1.25*abs(sin(j)),8)
        if not g.fast:
            for i in range(7):
                a.box('bronze',(i-3)*w/7,-1.19,.1,.021,.025,h-.1)
            for i in range(3):
                a.box('sash',0,-1.3-.11*i,.14-.09*i,.85,.15,.09)
    if not g.fast:
        for i in range(23):
            g.box('clear',((i*17)%36)-18,-3.92+(i%7)*.49,2.9,.6+.12*(i%4),.063,.016)
    for i in SIDES:
        g.box('walnut',i*24.8,4.58,2.69,.41,.41,7.86)
    g.box('walnut',0,4.52,9.41,50,.67,.42)
    g.box('blue',0,4.25,8.02,18,.3,1.44)



def tablet(g, tall=True):
    """AP-152: reproduce dimensions and rows of relief bosses, not invented glyphs."""
    w,h,d,rows,cols = (3.72,12.2,2.47,11,3) if tall else (7.6,3.16,2.4,3,7)
    g.box('limestone',0,0,.01,w,d,h)
    for turn in (0, pi/2, -pi/2):
        face=g.at(angle=turn)
        n=cols if not turn else 2
        span,front=(w,d) if not turn else (d,w)
        for j in range(rows):
            for i in range(n):
                u=span/n
                x,z=(i+.5-n/2)*u,j*h/rows+.05
                a=face.at(x,-front/2,z)
                v=sin(19*i+113*j+turn)
                a.box('limestone',0,-.034,0,u-.062,.19+.045*v,h/rows-.062)
                if not g.fast:
                    # Broken, uninscribed surfaces suggest texture only.
                    a.oval('limestone',v*.021,-.109,.49,.445*u,.13+.035*v,.465,8)
                    for r in range(3):
                        a.oval('limestone',.2*sin(i+j+r),-.209,.242+.24*r,.19+.021*v,.09,.139,6)
    g.box('staff',.29,-d/2-.374,min(5.3,h-.65),.73,.085,.44)


def games(g):
    # Culin's horizontal cases. W-425 inventories dice, dominoes, and cards.
    stepped(g,12.8,3.74,3.03)
    g.box('slate',0,0,3.03,12.79,3.71,.05)
    for x in (-6.33,0,6.33):
        g.box('walnut',x,0,3.08,.12,3.74,.55)
    for i in SIDES:
        g.box('oak',0,1.82*i,3.08,12.8,.1,.55)
        g.box('brass',0,1.82*i,3.63,12.8,.11,.052)
    if not g.fast:
        g.box('caseglass',0,0,3.597,12.62,3.56,.027)
    for j in range(3):
        for i in range(6):
            x=-5.68+.93*i
            y=.97*(j-1)
            g.box('marble',x,y,3.08,.71,.44,.119)
            g.box('square',-x,y,3.08,.55,.83,.034)
            if not g.fast:
                g.box('red' if i%2 else 'ink',-x,y,3.114,.27,.33,.014)
                g.box('walnut',x,y,3.199,.022,.45,.015)
                for side in SIDES:
                    for k in range(1+(i+j+side)%3):
                        g.cyl('ink',x+.17*side,y-.11+.11*k,3.2,.034,.026,6)
        for i in SIDES:
            g.box('staff',i*5.88,.39*j+.17,3.08,.21,.21,.21)


def model(g):
    """Architectural model on a baize-covered stand, D1 Charities F-Y-12."""
    stepped(g,11.7,5.7,3.04)
    g.box('slate',0,0,3.04,11.69,5.63,.12)
    for i in (-2,-1,0,1,2):
        d=2.08 if i%2 else 3.83
        h=1.71 if i else 2.38
        x=i*2.15
        g.box('limestone',x,0,3.16,2.14,d,h)
        g.extrude('lead',[(x-1.16,3.16+h),(x+1.16,3.16+h),(x,3.71+h)],0,d+.06)
        if not g.fast:
            for j in range(4):
                for z in (3.36,4.16):
                    for side in SIDES:
                        g.box('steel',x+(j-1.5)*.51,side*d*.5,z,.25,.07,.52)


def ohio(g,serpent):
    # The 6 by 8 ft relief tables are recorded by Truman. Relief is schematic.
    stepped(g,8,6,3.16)
    g.box('slate',0,0,3.16,8,6,.11)
    if serpent:
        points=[(-3.45+i*.21,1.29*sin(i*.42),3.27) for i in range(29)]
        points.extend([(2.78+.45*cos(a*.48),-.4+.52*sin(a*.48),3.27) for a in range(12)])
        g.chain('sash',points,.162,7)
    else:
        g.at(1.62,0,3.26).band('sash',1.02,0,.23,.12,24)
        for side in SIDES:
            g.box('sash',-1.65,side*1.37,3.27,2.88,.21,.13)
            g.box('sash',-1.65+1.37*side,0,3.27,.21,2.9,.13)
        for i in range(5):
            g.oval('limestone',-1.65+.71*cos(tau*i/5),.72*sin(tau*i/5),3.27,.22,.22,.24,8)


def build(s):
    for side in SIDES:
        s.part(MAIN,'Winged '+('lion' if side>0 else 'bull'),
               lambda g:guardian(g,side>0),'W-432 D1-1091',side*11.4,186,tilt=NORTH,
               note='W-432 records both sculptures at the entrance. Scale, side, faces and placement indoors estimated.')
        for y in (161,145,125,97):
            case(s,side*12,y,'vessels' if y%3 else 'boards','D1-1091',
                 ('EGYPT' if side>0 else 'ASSYRIA') if y==145 else None,side*WEST)
        case(s,side*26,115,'boards','D1-1091','ROME' if side>0 else None)
        case(s,side*26,135,'vessels','D1-1091')

        # Greece: about 5,000 sq ft. A cast court on either side of the main aisle.
        refs='D1-1091 F-137 NUT'
        for y in (10,72):
            s.part(MAIN,'Greek court • order fragment',greek_order,refs,side*12,y,
                   note='Greek sculpture is attested. The column and podium are exhibition staging.')
        for i,y in enumerate((22,36,49,62)):
            s.part(MAIN,'Greek court • '+('ceramic form' if i%2 else 'cast'),
                   greek_vase if i%2 else greek_cast,refs,side*12,y,tilt=WEST*side,
                   note='Representative forms only. No individual original has been identified.')
        for i,y in enumerate((17,33,49,65)):
            case(s,side*24,y,'vessels' if i%2 else 'boards',refs,'GREECE' if i==3 else None,
                 layer=MAIN)

    refs='T-256 W-427 D1-1092'
    s.part(VISIT,'Skidegate • Haida village model',skidegate,refs,-40,184,tilt=0,
           note='Reported 50 ft stand, 3 ft high. Approximate house fronts and poles. No speculative crest carvings.')
    s.sign(VISIT,'SKIDEGATE',-40,188.06,8.78,1.35,0,'staff',refs)
    # North-west to south-west, per Directory walking sequence.
    for x,y,title,kind in [
        (-54,132,'PACIFIC ISLANDS','vessels'),(-54,102,'NEW SOUTH WALES','boards'),
        (-54,68,'JAPAN','vessels'),(-54,39,'FRANCE','boards'),(-54,15,None,'vessels'),
        (-54,-14,'SPAIN','boards'),(-54,-38,None,'vessels'),
        (-100,53,'ASIA','boards'),(-100,22,'AFRICA','vessels'),
        (-100,-19,'VIENNA','boards'),(-100,-46,'BERLIN','vessels')]:
        for n in (0,1):
            case(s,x-16*n,y,kind,'D1-1091 T-256 W-432',title if not n else None,-WEST)
    for y in (133,101):
        for x in (-100,-116):
            case(s,x,y,'boards','T-256 D1-1091',a=-WEST)

    # North-east, the states, then Central and South America.
    for x,y,title in [(27,184,'NORTH AMERICA'),(54,184,None),(54,128,'CANADA'),
                      (54,102,'NEW YORK'),(100,125,None),(100,101,None),
                      (100,58,'INDIANA'),(100,37,'WISCONSIN'),(100,15,'MISSOURI'),
                      (100,-18,'COSTA RICA'),(100,-43,None)]:
        for j in range(1 if y==184 else 2):
            case(s,x+16*j,y,'vessels' if j or y<0 else 'boards',
                 'D1-1092 T-258' if y<0 else 'D1-1092',None if j else title, WEST if y<184 else 0)
    for i,(x,y) in enumerate(((54,58),(67,58),(54,39),(67,39))):
        s.part(VISIT,'Ohio • '+('Serpent Mound' if not i else 'earthworks'),
               lambda g:ohio(g,not i),'T-257 D1-1092',x,y,
               note='Four 6 by 8 ft topographic models. Indicative terrain only.')
    case(s,59,69,'boards','T-257 D1-1092','OHIO')
    for x in (55,68):
        case(s,x,14,'boards','T-258 D1-1092','MEXICO' if x==55 else None)
    refs='AP-152 W-429 D1-1092'
    for i,(x,y,a) in enumerate(((53,-16,-1.06),(63,-26,-.62),(73,-14,-1.28),
                                (69,-36,-.71),(53,-36,-1.3),(72,-25,-1.32))):
        s.part(VISIT,'Central America • '+('stele' if i<4 else 'relief panel'),
               lambda g:tablet(g,i<4),refs,x,y,tilt=-pi-a,scale=(1,1,1-i*.073) if i<4 else (1,1,1),
               note='The rows indicate relief density. Glyphs have not been reconstructed.')
    s.part(VISIT,'Central America • relief panel',lambda g:tablet(g,False),refs,52,-27,tilt=-1.85)
    s.part(VISIT,'Central America • stele',lambda g:tablet(g,True),refs,62,-13,tilt=-1.37,
           scale=(.74,.75,.71))
    for x in (15,26):
        for y in (-16,-38):
            case(s,x,y,'vessels','W-431 D1-1092',('PERU' if x==15 else 'BOLIVIA') if y==-38 else None,WEST)
            case(s,-x,y,'boards','D1-1091',a=-WEST)
    for i in (14,28,53,67,88,104,120):
        for side in SIDES:
            s.part(SOUTH,'Culin • horizontal games case',games,'T-256 W-425 D1-1092',i*side,-64,
                   note='Interrupted at aisles. Cards, dominoes and dice are generic examples.')
    for x in (-101,-25,25,101):
        y=-90
        case(s,x,y,'boards','D1-1092 T-256 W-425','GAMES' if abs(x)==25 else None,layer=SOUTH)

    # Selected Liberal Arts installations in the E and F plots of the floor plan.
    # D1 pp.375–376, 387–388. Keep conspicuous open cross alleys and the stairs.
    refs='D1-Floor-S D1 F-59 T-259'
    for side in SIDES:
        case(s,side*53,-98,'boards',refs,'SANITATION' if side>0 else 'CHARITIES',layer=SOUTH)
        for x in (16,30,53,70,100,116):
            for y in (-104,-137,-183):
                if (x==53 and y==-104) or (x in (70,100) and y==-137) or (side>0 and x==116 and y>-180):
                    continue
                if side<0 and x in (70,100) and y==-183:
                    s.part(SOUTH,'Charities • institution model',model,refs,-x,y,
                           note='Representative massing for the hospital and infirmary models, D1 pp.387–388.')
                    continue
                kind='filters' if side>0 and (x>=99 or x==70 and y==-104) else 'boards'
                title='WATER FILTERS' if x==100 and y==-104 and side>0 else None
                case(s,side*x,y,kind,refs,title,layer=SOUTH)
