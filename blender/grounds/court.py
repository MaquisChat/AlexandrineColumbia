"""Court of Honor. Cast ornament and closely observed elevations for the fair.

P2 numbers refer to Arnold and Higinbotham. Use the individual plates alongside
the source ledger for provenance and the limits of each photographic reading.
Local axes and door clearances follow wings.js, industrialHalls.js, courtHalls.js
and the Peristyle section in index.html. Coordinates here are in feet.
"""
from math import pi, cos, sin, hypot

SIDES = (-1, 1)


class Front:
    """An elevation, with u to the viewer's right and v towards the viewer."""
    def __init__(self, k, a, d):
        self.k, self.a, self.d = k, a, d
        self.c, self.s = cos(a), sin(a)

    def p(self, u, v, z):
        return self.c*u + self.s*(v+self.d), self.s*u - self.c*(v+self.d), z

    def box(self, u, v, z, width, depth, height, m='ivory'):
        self.k.box(*self.p(u, v, z), width, depth, height, m, self.a)

    def face(self, points, m):
        self.k.face([self.p(*p) for p in points], m)

    def rod(self, p, q, r, m='white', r2=None, n=6):
        self.k.rod(self.p(*p), self.p(*q), r, m, r2, n)

    def ring(self, x, v, z, r, w, m='ivory', span=2*pi, n=24):
        def pt(i,rad,offset=0):
            return x+rad*cos(span*i/n), v+offset, z+rad*sin(span*i/n)
        for i in range(n):
            self.face([pt(i,r),pt(i+1,r),pt(i+1,r-w),pt(i,r-w)],m)
            for rad in (r,r-w):
                self.face([pt(i,rad),pt(i+1,rad),pt(i+1,rad,-.69),pt(i,rad,-.69)],'stone')

    def petal(self, x, v, z, dx, dz, width, bow, m='white', back='stone'):
        length = hypot(dx,dz)
        b = width*.5 / length
        p = (x, v, z)
        tip = (x+dx,v,z+dz)
        rib = (x+.6*dx,v+bow,z+.6*dz)
        for s in SIDES:
            edge = x+dx*.58+s*b*dz, v+.22*bow, z+dz*.58-s*b*dx
            self.face([p,edge,rib],back if s < 0 else m)
            self.face([tip,rib,edge],m if s < 0 else 'staff')

    def flower(self, u, v, z, r, n=8):
        for j in range(n):
            a=2*pi*j/n
            self.petal(u,v,z,r*cos(a),r*sin(a),3.8*r/n,r*.21)

    def panel(self,x,v,z,w,h,t=.3):
        for s in SIDES:
            self.box(x+s*w/2,v,z,t,t,h+t)
            self.box(x,v,z+s*h/2,w,t,t)

    def sash(self,x,v,z,w,h,n=4,rows=4):
        for i in range(1,n):
            self.box(x+w*(i/n-.5),v,z,.23,.27,h,'ivory')
        for i in range(1,rows):
            self.box(x,v-.01,z+h*(i/rows-.5),w,.22,.16,'stone')
        self.panel(x,v,z,w,h,.35)

    def flutes(self,x,v,base,top,r,r2):
        # Tapering, folded arrises in front of a polygonal shaft.
        for i in range(11):
            a=pi*(i+.5)/11
            def pt(k,d,z):
                return (x+k*cos(a+d),v+k*sin(a+d),z)
            for s in SIDES:
                self.face([pt(r*1.035,0,base),pt(r2*1.035,0,top),
                           pt(r2*.94,s*.11,top),pt(r*.94,s*.11,base)],
                          'white' if s>0 else 'stone')

    def order(self,x,v,z,r):
        # Two crowns of pointed acanthus leaves and rolled upper volutes.
        for j in range(9):
            angle=pi*j/8
            c,s=cos(angle),sin(angle)
            def p(rad,level,side=0):
                return x+r*(c*rad-s*side),v+r*(s*rad+c*side),z+r*level
            base,tip,rib=p(.86,0),p(1.45,1.15),p(1.5,.68)
            for sign in SIDES:
                shoulder=p(1.23,.89,sign*.32)
                self.face([base,rib,shoulder],'ivory')
                self.face([rib,tip,shoulder],'white')
        self.box(x,v,z+r*1.33,r*2.92,r*2.92,r*.17)
        self.rod((x,v,z-r*.1),(x,v,z+r*.05),r*.98,'ivory',r*1.02,14)
        self.k.fine(True)
        for s in SIDES:
            self.ring(x+s*r,v+r*1.4,z+r*1.06,.38*r,.105*r,'white',n=12)
            self.flower(x+s*r,v+r*1.43,z+r*1.06,r*.27,5)
            self.petal(x,v+r*.95,z,s*r*.63,r*.93,r*.8,.64*r)
        self.k.fine(False)

    def coffers(self,x,v,z,r,depth,n,rows):
        # Dark recess and high lip on the inward-facing side of a barrel.
        def p(i,j,offset=0):
            return (x+(r-offset)*cos(i*pi/n),v-j*depth/rows,z+(r-offset)*sin(i*pi/n))
        for i in range(n):
            for j in range(rows):
                a,b,c,d=i+.08,i+.92,j+.10,j+.90
                for t in (a,b):
                    self.face([p(t,c),p(t,d),p(t,d,-.8),p(t,c,-.8)],'stone')
                self.face([p(a,c),p(b,c),p(b,d),p(a,d)],'shade')
                self.face([p(a+.08,c+.09,.08),p(b-.08,c+.09,.08),
                           p(b-.08,d-.09,.08),p(a+.08,d-.09,.08)],'stone')
                self.k.fine(True)
                self.face([p(a+.19,c+.22,.17),p(b-.19,c+.22,.17),
                           p(b-.19,d-.22,.17),p(a+.19,d-.22,.17)],'staff')
                self.k.fine(False)


def eagle(f,x):
    # D1 p.224 and P2-003. The four birds face out from the attic piers.
    # The foil-like pinions occupy the silhouette of the broad cast underneath.
    for s in SIDES:
        for i in range(6):
            f.petal(x+s*(.63+i*.24),11.18,110.2+i*.34,
                    s*(1.15+i*.71),4+i*1.06,1.28,.69)
        for i in range(4):
            f.petal(x+s*.72,11.78,110.8+i*.62,s*(1.9+.45*i),1.8,.97,.6)
        f.rod((x+s*.77,12.5,109.4),(x+s*1.41,12,107.2),.37,'stone',.2)
    f.k.ball(*f.p(x,12.65,112.22),1.91,1.91,3.51,'ivory',10)
    f.k.ball(*f.p(x-.4,13.48,116.35),1.39,1.39,1.52,'white',10)
    f.rod((x-.9,13.87,116.47),(x-2.87,13.91,115.73),.75,'stone',.1,7)
    f.k.fine(True)
    for i in range(5):
        for j in range(-1,2):
            f.petal(x+.78*j,14.02+.19*cos((i-2)*.6),114.65-i*.85,
                    j*.13,-1.04,.64,.43)
    f.k.fine(False)


def manufactures(k):
    k.site('Manufactures','Eagles over the west arch',
           ['P2-003','P2-005','D1-224','P2-002'],
           'Four eagles stood above each principal entrance. The Official Directory gives their height as 18 feet. The wing feathers and relief profiles are interpretations of the west entrance photograph.',
           (-549,-62,29),(-396,0,60),47)
    for a,reach in ((-pi/2,393.5),(0,843.5),(pi/2,393.5),(pi,843.5)):
        f=Front(k,a,reach)
        for s in SIDES:
            for u in (27*s,50*s):
                eagle(f,u)
                f.flutes(u,6,18.45,77.56,3,2.55)
                for h,w in [(2,10.7),(15.16,11.54),(17.14,9.8)]:
                    f.box(u,11.14,h,w,.96,.67)
                f.panel(u,11.49,8.48,8.58,10.65,.47)
                f.ring(u,11.8,8.28,2.23,.59,'stone')
                f.flower(u,11.86,8.28,1.65)
                k.fine(True)
                # Pendant and ring on the high, otherwise flat pedestal.
                for t in SIDES:
                    f.petal(u,11.86,11,t*3.67,1.22,1.15,.37)
                    f.flower(u+3.08*t,11.91,8.56,.72,6)
                f.box(u,11.7,13.05,7.5,.83,.65)
                for j in range(-3,4):
                    f.box(u+j*.97,11.72,12.48,.56,.6,.54,'stone')
                k.fine(False)
            u=s*38.5
            f.sash(u,1.75,19.15,16.75,35.8,6,9)
            f.ring(u,4.02,37.39,9.46,.34,'white',pi)
            f.box(u,4.17,46.69,1.62,1.24,2.48)
            f.panel(u,5.51,67.23,17.3,20.82,.46)
            for t in SIDES:
                f.box(u+t*8.76,3.82,26.16,.49,.72,22.26,'stone')
            k.fine(True)
            for j in range(9):
                f.box(u-8+2*j,5.44,52.54,.52,1.01,.6)
            for y in (-46,-6):
                # Casts inside the passage, at the springing and on the jambs.
                r=Front(k, a-s*pi/2, -20)
                r.panel(s*(reach+y),-.13,25.94,13.26,32.22,.52)
                r.flower(s*(reach+y),-.1,49.5,3.48,12)
            k.fine(False)
            # A deep, stepped impost and a stone socle at the turn of
            # the entrance. Keep the central 40-foot span open.
            f.box(s*21.99,3.98,27.84,3.93,.66,55.88,'staff')
            r=Front(k,a-s*pi/2,-20)
            r.box(s*(reach-26),-.13,57.93,60,.51,3.99,'stone')
            r.box(s*(reach-26),-.02,56.51,60,.81,.6,'ivory')
            for v in (-6,-46):
                r.box(s*(reach+v),-.14,3.95,19.98,.43,7.91,'stone')
        f.coffers(0,3.78,60,19.85,59,16,11)
        for j in range(41):
            t=j*pi/40
            f.face([(r*cos(q),5.12,60+r*sin(q)) for r,q in
                    [(20.61,t-.018),(21.04,t-.018),(21.04,t+.018),(20.61,t+.018)]],'ivory')
        for j in range(-29,30):
            f.box(j*1.8,7.21,89.04,.85,1.68,1.46,'white')
        f.panel(0,5.22,107,39.56,13.79,.52)
        # Bands under the main cornice and cast foliation flanking the
        # archivolt. The large central tablet is not legible in P2-003.
        for s in SIDES:
            f.box(22.23*s,4.26,58.67,4.93,2.08,1.08,'ivory')
            f.box(22.23*s,4.22,56.82,4.17,1.74,2.28,'stone')
            for j in range(5):
                f.petal(s*(18.97-j*1.96),4.13,72.49+j*1.77,
                        s*(4.16-j*.26),6.39-j*1.02,1.8,1.53)
            k.fine(True)
            for j in range(10):
                f.box(s*(20.62+j*.45),5.17,57.04,.27,.57,1.09)
            k.fine(False)
        k.fine(True)
        for j in range(-42,43):
            f.box(j*1.23,7.03,87.99,.71,1.81,.91)
        k.fine(False)
        # Corner pavilion tympana. Keep the painting itself unresolved.
        half = 843.5 if reach<400 else 393.5
        for s in SIDES:
            u=(half-38)*s
            for t in SIDES:
                for dx in (24,33.4):
                    f.flutes(u+t*dx,4.6,13.59,61.02,2.62,2.23)
                f.box(u+t*14.91,-11.38,40.05,2.82,1.18,1.54,'ivory')
                f.ring(u+t*9.1,-10.71,28.42,7.98,.37,'stone',pi,14)
                k.fine(True)
                f.sash(u+t*9.1,-12.53,14.32,14.94,27.93,4,6)
                f.flower(u+t*28.8,6.05,86,3.82,12)
                k.fine(False)
            f.ring(u,-11.47,43.5,17.84,.66,'ivory',pi)
            f.ring(u,-11.37,43.5,17.19,.24,'shade',pi)
            for j in range(-5,6):
                f.flower(u+j*2.69,-9.84,40.05,.99,5)
            k.fine(True)
            for j in range(18):
                q=(j+.5)*pi/18
                f.flower(u+17.49*cos(q),-11.25,43.5+17.49*sin(q),.35,5)
            k.fine(False)


def peristyle(k):
    k.site('Peristyle','The arch facing the Basin',
           ['P2-013','P2-012','P2-016'],
           'The motto above the attic comes from the photograph of the Quadriga. The capitals and vault panels are modeled in relief. The smaller dedications and state arms remain unresolved.',
           (-192,-62,56),(-24,0,49),38)
    f=Front(k,-pi/2,0)
    # Readable uppermost tablet in P2-013. No conjectural letter forms on
    # the smaller inscription panels or the long State and explorer friezes.
    f.box(0,22.68,82.5,72,.5,4.96,'staff')
    k.text('YE SHALL KNOW THE TRUTH AND THE TRUTH SHALL MAKE YOU FREE',
           f.p(0,23.03,82.49),1.72,'bronze',f.a)
    for z,depth,span in [(80.24,23,73),(84.72,23,73),(85.42,17,61),(87.66,17,61)]:
        f.box(0,depth,z,span,.76,.45)
    for z,depth,width,depth2,h,m in [(48.78,30.66,41,2,.74,'stone'),(50,30.54,41,1.59,.61,'ivory'),
                                   (55.94,30.75,49,2.6,.94,'stone'),(58.93,31.19,50,2.93,.8,'ivory'),
                                   (63.38,30.1,102,.94,.91,'stone'),(77.73,30.33,103,1.49,.41,'ivory')]:
        f.box(0,depth,z,width,depth2,h,m)
    f.box(0,30.94,59.78,106,2.14,1.03,'staff')
    for j in range(-23,24):
        f.box(j*2.26,32,59.85,1.11,1.54,1.45,'stone')
        f.box(j*2.26,32,77.75,1.13,1.13,.93)
    f.coffers(0,30.17,25,19.34,59.84,12,14)
    f.ring(0,32.23,25,21.18,.53,'white',pi,32)
    f.ring(0,31.7,25,22.37,.63,'stone',pi,32)
    f.box(0,32,46.75,3.9,2.5,3.28,'stone')
    f.flower(0,33.34,46.72,1.86,10)
    for s in SIDES:
        f.panel(s*39,30.26,70.6,10.92,9,.6)
        f.panel(s*37,33.63,31.68,9.54,14.23,.58)
        f.ring(37*s,34.17,38.5,2.22,.55,'stone')
        f.flower(37*s,34.19,38.5,1.87,7)
        for x in (29*s,46*s):
            f.flutes(x,31,14.29,47.6,3.5,2.94)
            f.order(x,31,46.76,3.53)
            f.box(x,31,51.91,11.83,11.81,.84)
            for j in (14.03,14.8,43.95,46.96):
                f.rod((x,31,j),(x,31,j+.55),3.95 if j<20 else 3.41,'ivory',n=16)
            f.box(x,37.01,56,11.21,1.14,5.09,'stone')
            f.panel(x,37.54,56.1,10.37,4.24,.31)
            f.flower(x,37.79,56.11,1.84,10)
        for j in range(6):
            f.petal(s*(11.45+j*1.58),30.64,44.19-j*.74,s*(7-j*.65),3.8-j*.44,1.91,1.11)
        # Opposite and near rows carry corresponding narrow flutes.
        for j in range(12):
            x=s*(62+j*21)
            f.order(x,23,41.33,3.13)
            f.flutes(x,23,9.72,41.39,3,2.64)
            k.fine(True)
            f.flutes(x,-23,9.72,41.39,3,2.64)
            f.flower(x,30.62,53.46,.98,7)
            for start,r in ((9.56,3.39),(10.99,3.17),(41.2,2.87)):
                f.rod((x,23,start),(x,23,start+.34),r,'ivory',n=12)
            k.fine(False)
            if j<11:
                f.box(x+s*10.5,29.95,51.26,21,.53,.32,'ivory')
                f.box(x+s*10.5,29.96,55.12,21,.49,.26,'white')


def mines(k):
    k.site('Mines','The lagoon loggia',
           ['P2-035','P2-034'],
           'The north entrance photograph shows a stack of square coffers above the loggia, pierced balcony rails and tall oval ornaments on the piers. The inner carving and the south return are conjectural.',
           (59,468,21),(0,347,37),44)
    for a in (pi,0):
        f=Front(k,a,350)
        # MINING in the central attic, upper case with considerable tracking.
        f.box(0,.21,64.02,34,.62,7.84,'staff')
        f.panel(0,.46,64.02,33.9,7.95,.43)
        k.text('M I N I N G',f.p(0,.64,64.03),6.12,'shade',a)
        f.coffers(0,-.4,43.5,12.19,14.84,14,5)
        for i in range(-10,11):
            f.box(i*2.87,.72,69.19,1.19,1.76,1.63)
        for s in SIDES:
            x=s*25.83
            # The oval boss, foliate collar and pendant are visible above
            # the flat pier. Leave its centre blank for a future reading.
            f.box(x,.11,59.89,10.17,.64,17.14,'staff')
            for i in range(22):
                def q(j,r):
                    t=pi*j/11
                    return (x+r*cos(t)*3.12,.67,59.29+r*sin(t)*5.62)
                f.face([q(i,.86),q(i,1),q(i+1,1),q(i+1,.86)],'shade')
                t=i*pi/11
                f.petal(x+cos(t)*2.97,.64,59.25+sin(t)*5.4,
                        cos(t)*1.76-sin(t),sin(t)*1.83+cos(t),1.15,.82)
            f.flower(x,1.04,66.05,1.51,9)
            for j in range(4):
                f.petal(x,.57,54.56,s*(j-1.5),-4.52+j*.28,1.01,.56)
            f.box(16.58*s,.31,27.33,7.67,.9,29.36,'stone')
            f.panel(16.58*s,.92,27.33,7.51,29.25,.38)
            for z in (18.43,27.43,36.43):
                f.flower(16.58*s,.84,z,3.25)
                for t in SIDES:
                    f.petal(16.58*s,.9,z+t*2.55,0,t*1.89,1.86,.59)
            f.box(16.61*s,.38,43.39,9.27,2.03,1.09)
            for j in range(3):
                u=s*(55+48*j)
                f.coffers(u,-1.65,36,14.68,9.59,13,3)
                f.box(u,-1.21,56.21,47.91,.63,5.64,'stone')
                for z in [53.24,59.17,61.63]:
                    f.box(u,-.86,z,47.85,1.32,.54)
                for i in range(10):
                    f.flower(u+(i-4.5)*4.8,-.69,56.25,2.18,7)
                for i in range(16):
                    f.box(u+(i-7.5)*3,-.26,60.41,1.48,1.92,1.84)
                for t in SIDES:
                    for i in range(7):
                        f.box(u+t*19.5,-1.28,5*i+3.4,8.96,.45,.29,'stone')
                    for i in range(4):
                        f.petal(u+t*(17.1-1.59*i),-1.08,45+1.37*i,
                                t*(4.56-.54*i),6.78-1.08*i,2.28,.91)
                if j==2:
                    f.sash(u,-2.01,24.41,29.5,33.42,6,4)
                    continue
                f.box(u,-.49,28.16,30.41,1.67,.62)
                f.box(u,-.54,24.74,30.33,1.22,.65)
                for i in range(9):
                    p=u+(i-4)*3.29
                    f.box(p,-.61,26.48,3.32,.49,3.04,'shadow')
                    for h in (0,pi/4,pi/2,3*pi/4):
                        l=1.49/max(abs(cos(h)),abs(sin(h)))
                        f.rod((p-l*cos(h),-.16,26.48-l*sin(h)),
                              (p+l*cos(h),-.16,26.48+l*sin(h)),.13,n=4)
                for t in SIDES:
                    f.order(u+4.7*t,-4.9,19.51,1.29)
                    f.flutes(u+4.7*t,-4.9,.64,19.52,1.28,1.16)
                k.fine(True)
                f.sash(u,-15.19,37.07,29.58,16.78,6,3)
                k.fine(False)


def swag(f,x,v,z,w,h):
    """Swags in shallow casts. Relief height is an estimate from the shadows."""
    def at(i,r):
        a=pi*i/10
        return x-r*w*.5*cos(a),v,z-h*r*sin(a)
    for i in range(10):
        f.face([at(i,1),at(i+1,1),at(i+1,.8),at(i,.8)],'shade')
        a=pi*(i+.5)/10
        f.petal(x-w*.43*cos(a),v+.08,z-h*.79*sin(a),
                w*.17*sin(a),-h*.37*cos(a),w*.19,.36)
    for s in SIDES:
        f.flower(x+w*.47*s,v+.23,z,.86,6)


def pediment(f,x,v,z,w,h):
    # P2-018 and P2-022. The pediments were crowded with cast figures.
    # Add the low outer silhouettes and the return of the raking cornice
    # around the five central casts. Neither plate resolves their anatomy.
    for s in SIDES:
        f.rod((x,v+.63,z+h),(x+s*w*.5,v+.63,z),.64,'white')
        f.rod((x,v+.43,z+h-1.09),(x+s*w*.48,v+.43,z-.63),.32,'ivory')
        for i in range(8):
            u=(i+.5)/16
            f.box(x+s*u*w,v+.7,z+h-1.34-2*h*u,1.16,1.39,.93,'stone')
        for j in range(3):
            xx=x+s*w*(.255+.06*j)
            y=v+.24
            f.petal(xx,y,z,s*1.45,3.67-j,2.48,.94)
            f.k.ball(*f.p(xx-s*.42,y+.5,z+3.91-1.1*j),.71,.71,.68,'white',7)
            f.petal(xx-.43*s,y+.15,z+2.34-.71*j,-s*3.22,-1.43+.47*j,1,.47)
    for j in range(-2,3):
        for i in (-1,0,1):
            f.petal(x+j*w*.096,v+1.27,z+.34,i*1.95,h*(.5-.13*abs(j)),1.24,.41)
    for j in range(-14,15):
        f.box(x+w*j/29,v+.65,z-1.93,1.44,1.73,.81,'stone')


def portal(k,f,ag):
    W=87 if ag else 97
    pediment(f,0,8.68,65,W,14 if ag else 16)
    label='AGRICULTURE' if ag else 'PALACE OF MECHANIC ARTS'
    width=48 if ag else 79
    f.box(0,8.13,60.4,width+1,.55,4.57,'staff')
    f.panel(0,8.41,60.4,width+1,4.52,.27)
    k.text(label,f.p(0,8.58,60.42),4.18,'bronze',f.a)
    for s in SIDES:
        for u in ((35.4,49,65) if ag else (26,41,56)):
            r=2.5 if ag else 2.42
            top=53 if ag else 51
            f.order(s*u,3,top-r*1.45,r)
            f.flutes(s*u,3,6.16 if ag else 3,top-r*1.51,r,.84*r)
            f.rod((s*u,3,top-4.48),(s*u,3,top-4.07),r,'ivory',n=12)
        for u in ((42,57) if ag else (33,49)):
            f.sash(s*u,-.52,20.15 if ag else 19.53,8.4,28.69 if ag else 36.87,3,7)
            if ag:
                f.panel(s*u,-.53,42.19,8.9,9.55,.57)
                f.flower(s*u,-.34,42.18,3.68,11)
            else:
                f.box(s*u,.13,38,10.95,2.46,1.23)
                swag(f,s*u,-.63,45.33,9.41,4.55)
        if ag:
            for u in (49,65):
                f.box(s*u,1.33,69.89,9.17,1.38,7.85,'stone')
                f.flower(s*u,2.13,69.89,3.27)
                f.box(s*u,2.01,74.23,10,2.52,1.02)
    # Deep return from the portico to the open aisle.
    for j in range(-3,4):
        for i in range(3):
            x=j*(8.62 if ag else 5.7)
            y=1-i*9.8
            z=53 if ag else 51
            w=7.84 if ag else 4.95
            f.box(x,y,z-.13,w,8.83,.32,'shade')
            f.box(x,y,z-.29,w-.73,8.14,.26,'staff')
            k.fine(True)
            for t in SIDES:
                f.box(x+t*(w/2-.58),y,z-.41,.21,7.48,.21,'ivory')
                f.box(x,y+t*3.73,z-.41,w-1.05,.21,.21,'ivory')
            k.fine(False)


def agriculture(k):
    k.site('Agriculture','Portico beneath the glass dome',
           ['P2-018','D1-492','D1-500','D1-501'],
           'Six Corinthian shafts frame the approach to the rotunda. The Directory gives the columns as 50 feet tall and identifies the main pediment as Larkin Mead’s Glorification of Ceres. The sculptural silhouettes and lettering are approximate.',
           (92,446,21),(0,242,59),42)
    portal(k,Front(k,pi,250),True)
    for a,d,half,count in [(pi,250,400,9),(pi/2,400,250,3),(-pi/2,400,250,3),(0,250,400,9)]:
        f=Front(k,a,d)
        step=(half-154)/count
        for s in SIDES:
            u=(half-41)*s
            pediment(f,u,5,64,73,14)
            for i in (-1,0,1):
                f.sash(u+16*i,.54,24.57,10.88,44.91,3,7)
            for t in SIDES:
                for dx in (7.8,24,31.65):
                    f.order(u+t*dx,3,52.3,2.45)
                    k.fine(True)
                    f.flutes(u+t*dx,3,5.26,52.29,2.45,2.08)
                    k.fine(False)
            for j in range(count):
                edge=s*(72+j*step)
                q=edge+s*step/2
                if j%3==0:
                    # Small doorways with triangle hoods in the blind piers.
                    f.box(edge,3.12,6.83,5.27,.4,13.77,'shadow')
                    f.panel(edge,3.28,6.94,5.33,13.91,.42)
                    f.box(edge,3.57,14.53,7.81,1.47,.64)
                    f.face([(edge-3.84,3.45,14.64),(edge+3.84,3.45,14.64),(edge,3.45,17.38)],'stone')
                    for t in SIDES:
                        f.rod((edge,3.81,17.54),(edge+t*3.89,3.81,14.54),.28)
                    f.panel(edge,3.15,36.8,6.41,29.53,.51)
                    f.flower(edge,3.42,27.61,2.61)
                    f.flower(edge,4.25,55.92,2.25)
                r=step*.372
                spring=54-r
                f.ring(q,.34,spring,r+.78,.35,'stone',pi,14)
                f.box(q,.66,54.47,1.96,1.41,2.07)
                f.box(q,.47,34.16,step*.72,.78,.49)
                k.fine(True)
                for t in SIDES:
                    f.box(q+t*r*.67,.22,37.44,.2,.38,10.68,'ivory')
                    f.flower(q+t*.39*step,.14,51.41,1.92,6)
                f.sash(q,-11.5,14.96,.732*step,25.81,3,4)
                k.fine(False)
    # Glass roof P2-018. Additional rings subdivide the large panes and
    # the cast band at the foot follows the existing 32-sided drum.
    for j in range(32):
        def point(t,r,z):
            return r*cos(t*pi/16),190+r*sin(t*pi/16),z
        k.rod(point(j,50.2,68),point(j,50.2,89.68),.57,'stone',n=7)
        k.rod(point(j,52.91,92.73),point(j+1,52.91,92.73),.58,'ivory',n=6)
        k.fine(True)
        for i in range(1,9,2):
            angle=pi*i/18
            r=50.09*cos(angle)
            z=96+34.09*sin(angle)
            k.rod(point(j,r,z),point(j+1,r,z),.14,'bronze',n=5)
        k.fine(False)


def belfry(k,f,x):
    # Additional recessed lights within the campanile, P2-022. Mirrored
    # across the two public approaches. Heights follow the existing towers.
    for z,r,h in ((88,14,21),(112,13,15),(130,10,11)):
        w=.64*r
        for u in (-.69*r,.69*r):
            f.box(x+u,-14+.69*r,z+.68,.37*r,.37*r,1.36,'stone')
            f.box(x+u,-14+.69*r,z+h-.68,.37*r,.37*r,1.36,'ivory')
        v=r*.5-13.76
        f.box(x,v,z+h*.4,w,.62,h*.79,'shadow')
        f.rod((x,v-.11,z+h*.77),(x,v+.26,z+h*.77),w/2,'shadow',n=16)
        f.ring(x,v+.51,z+h*.77,w/2+.77,.7,'ivory',pi,15)
        for t in SIDES:
            f.box(x+t*(w/2+.34),v+.34,z+h*.385,.72,.6,h*.77)
        f.box(x,r-14,z-.32,2*r+.8,1.34,.74)
        k.fine(True)
        for j in range(-4,5):
            f.box(x+j*r*.22,r-14,z-2.86,.94,1.08,.96,'stone')
        k.fine(False)


def machinery(k):
    k.site('Machinery','Palace of Mechanic Arts',
           ['P2-025','P2-022','D1-436','D1-445'],
           'The northeast corner displays the Palace of Mechanic Arts inscription. The photograph shows the arcaded drum, hanging garlands and rusticated stonework. Colors and divisions of the recessed windows are inferred.',
           (486,363,29),(378,231,57),58)
    for a,d,half in ((pi,250,425),(pi/2,425,250)):
        f=Front(k,a,d)
        portal(k,f,False)
        for s in SIDES:
            belfry(k,f,s*54)
            u=s*(half-41)
            # Close the stone return over the intersecting 14-foot end
            # walls. Relieve the flat quoin with coursed faces.
            f.box(u+s*34,.122,28.05,14.23,.33,56.16,'staff')
            f.box(u+s*33.95,.14,60.97,14.34,.37,9.82,'staff')
            f.box(u+s*39.44,.51,37.9,3.91,1,34.85,'ivory')
            for i in (-1,0,1):
                p=u+i*17
                f.box(p,.51,4.3,13.11,.51,8.51,'glass')
                f.rod((p,.31,8.19),(p,.69,8.19),6.55,'glass',n=18)
                f.ring(p,.84,8.19,7.21,.73,'ivory',pi,12)
                for t in SIDES:
                    f.box(p+t*6.85,.51,4.12,1.02,1.13,8.38)
                    f.box(p+t*2.27,.81,6.91,.39,.41,13.44)
                f.box(p,.83,8.19,13.98,.55,.54)
            for z,w,d1,h,m in [(18.63,82,1.94,1.31,'ivory'),(20.64,82,1.1,.65,'stone'),
                               (56.81,83,1.31,1.3,'white'),(57.96,84,1.49,.64,'stone'),
                               (63.46,85,1.01,.94,'white'),(73.36,86,1.73,.71,'ivory')]:
                f.box(u,4.51 if z>50 else 1.9,z,w,d1,h,m)
            for t in SIDES:
                for dx in (7.8,24,31.65):
                    p=u+t*dx
                    f.order(p,3,53.1,2.45)
                    f.flutes(p,3,23.02,53.24,2.45,2.07)
                    for side in SIDES:
                        f.petal(p,5.23,50.46,side*1.87,-6.1,1.89,1.15)
                    swag(f,p,5.31,48.4,4.62,3.13)
                    f.flower(p,5.66,47.1,1.32)
                for i in range(9):
                    f.box(u+t*32.01,.06,i*1.87+1.42,18.06,.72,.43,'stone')
                f.flower(u+t*32,4.74,61.25,2.11)
            f.box(u,2.53,20.11,81.9,5.98,.89,'ivory')
            # The lettering is legible on the NE corner in P2-025. On
            # the other corners retain only the base viewer lettering.
            if (a==pi and s==-1) or (a==pi/2 and s==1):
                f.box(u,4.63,61,56,.48,4.68,'staff')
                f.panel(u,4.84,61,55.91,4.63,.38)
                k.text('PALACE OF MECHANIC ARTS',f.p(u,5.01,61),3.18,'bronze',a)
            for j in (-1,0,1):
                x=u+j*16
                f.sash(x,.54,35.52,10.99,28.85,3,5)
                f.box(x,4.53,23.65,12.17,1.2,.68)
                for i in range(7):
                    f.rod((x+(i-3)*1.64,4.5,20.5),(x+(i-3)*1.64,4.5,23.48),.46,'staff',.26,7)
            for i in range(11):
                p=u+(i-5)*7.12
                f.panel(p,.19,68.29,6.39,6.48,.4)
                f.flower(p,.94,68.21,2.88,8)
            k.fine(True)
            for i in range(35):
                f.box(u+(i-17)*2.29,4.56,55.71,1.13,1.19,1.24)
                f.box(u+(i-17)*2.29,4.73,64.82,1.17,1.63,.86,'stone')
            k.fine(False)
    for x in (-384,384):
        for y in (-209,209):
            for j in range(20):
                a=(j+.5)*pi/10
                f=Front(k,a,32.69+x*sin(a)-y*cos(a))
                u=x*cos(a)+y*sin(a)
                f.box(u,0,78.45,6.41,.66,8.73,'shadow')
                f.rod((u,-.32,82.74),(u,.31,82.74),3.19,'shadow',n=12)
                f.ring(u,.46,82.74,3.94,.77,'ivory',pi,9)
                for t in SIDES:
                    f.box(u+t*3.58,.11,78.35,.79,.81,8.83)
                k.fine(True)
                def dome(r,h):
                    return x+r*cos(j*pi/10),y+r*sin(j*pi/10),h
                k.line([dome(r,h) for r,h in ((34,89),(31,98),(23,109),(8,115))],.31,'ivory',6)
                k.fine(False)


def lake_order(k,music):
    # The two lakeside halls have distinct spans and opposing portals.
    # Match the pier centers, recessed glass and open doors in courtHalls.
    for end in (False,True):
        a=-pi/2 if end else (0 if music else pi)
        f=Front(k,a,k.w/2 if end else 70)
        half=70 if end else k.w/2
        span=74 if end else k.w-68
        bays=3 if end else 7
        step=span/bays
        for j in range(bays+1):
            u=j*step-span/2
            x=u+(1.45*(1 if u>0 else -1) if not end and abs(u)<14 else 0)
            f.order(x,-4.41,44.82,2.76)
            f.flutes(x,-4.41,3.49,44.76,2.75,2.31)
            f.box(u,.11,53.59,4.9,.65,4.41,'stone')
            f.flower(u,.62,53.61,2.02,9)
            for z,r in ((3.52,3.24),(4.19,2.91),(44.21,2.63)):
                f.rod((x,-4.41,z),(x,-4.41,z+.41),r,'white',n=10)
            if not j:
                continue
            p=u-step/2
            for h in (1.04,24.58):
                if h<2 and (not end and abs(p)<1 or end and music):
                    continue
                f.sash(p,-7.56,h+8.51,step*.579,16.21,4,4)
            # Return the head moulding on either side of the second-floor
            # light, and model the radial divisions visible in P2-016.
            r=.244*step
            for i in range(1,8):
                f.rod((p,-7.61,41.21),(p+r*cos(i*pi/8),-7.61,41.21+r*sin(i*pi/8)),.126,'ivory',n=5)
            f.ring(p,-7.11,41.19,r+.51,.41,'white',pi,13)
            f.box(p,-7.19,41.19+r,1.41,1.27,1.65)
            f.box(p,-.89,58.6,step-4.18,1.32,.5)
            f.box(p,-.89,62.19,step-4.18,1.39,.51)
            k.fine(True)
            # Turned balusters across the short attic screens.
            for i in range(8):
                q=p+(step-4.61)*(i-3.5)/8
                f.rod((q,-1.07,58.76),(q,-1.07,59.46),.55,'stone',.66,6)
                f.rod((q,-1.07,59.46),(q,-1.07,61.53),.71,'ivory',.29,6)
                f.rod((q,-1.07,61.53),(q,-1.07,62.19),.29,'white',.63,6)
            k.fine(False)
        for s in SIDES:
            p=s*(half+span/2)/2
            f.panel(p,.03,23.05,21.26,41.72,.5)
            for base in (1.04,24.3):
                f.sash(p,.17,base+7.14,10.15,13.69,3,4)
                f.ring(p,.52,base+14,6.14,.65,'ivory',pi,12)
                f.box(p,.51,base+19.47,2.13,1.36,2.14,'stone')
                for j in range(1,6):
                    f.rod((p,.32,base+14),(p+5.01*cos(pi*j/6),.32,base+14+5.01*sin(pi*j/6)),.14,'ivory')
            f.flower(p,.47,45.56,1.48)
        k.fine(True)
        for i in range(int(half/1.4)):
            f.box(-half+2+2.8*i,.11,55.92,1.11,1.23,1.08,'white')
        k.fine(False)


def music(k):
    k.site('Music Hall','Music Hall and the acoustic shell',
           ['P2-012','P2-013'],
           'Music Hall stood at the north end of the Peristyle. Inside, the Directory describes a richly colored arch and a quarter-sphere over the chorus. The lyres and gilding are interpretive.',
           (-82,-203,18),(0,-65,35),36)
    lake_order(k,True)
    # D1 pp. 200–201. Art panels on the east wall, flanking the great
    # arch, and radial divisions of its quarter-spherical ceiling.
    f=Front(k,-pi/2,-63)
    for s in SIDES:
        p=46*s
        f.box(p,1.61,33.79,21.88,.26,17.59,'maroon')
        f.panel(p,1.84,33.79,22.58,18.42,.47)
        for t in SIDES:
            f.k.line([f.p(p+t*x,2.03,z) for x,z in
                      ((0,28),(3.22,28.72),(5.06,31.48),(4.45,34.32),
                       (3.62,36.48),(3.74,38.21),(6.59,39.21))],.43,'gold',7)
            f.flower(p+t*6.59,2.08,39.21,1.18,7)
        f.box(p,2.09,37.24,9.22,.47,.54,'brass')
        for i in range(-3,4):
            f.rod((p+i*.94,2.08,28.5),(p+i*.94,2.08,37.46),.085,'gold')
        for x in (-41,-20,20,41):
            g=Front(k,0 if s>0 else pi,-44)
            g.order(x,0,52.38,1.72)
        g=Front(k,0 if s>0 else pi,-41.13)
        for i in range(-3,4):
            g.panel(i*17.8,.03,18.35,16.59,3.54,.21)
            g.flower(i*17.8,.19,18.39,1.24,9)
    for j in range(11):
        a=(j+1)*pi/12
        def pt(i):
            b=i*pi/20
            return 80+32.72*sin(b),32.72*cos(b)*cos(a),21+32.72*cos(b)*sin(a)
        k.line([pt(i) for i in range(11)],.29,'brass',6)
        k.rod((63,pt(0)[1],pt(0)[2]),pt(0),.29,'brass',n=6)
    for j in range(13):
        u=(j-6)*4.34
        f.box(u,17.35,1.61,3.96,.43,2.15,'mahogany')
        f.panel(u,17.68,1.61,3.71,1.85,.19)
        f.flower(u,17.78,1.61,.72,7)


def casino(k):
    k.site('Casino','The Casino colonnade',
           ['P2-016','P2-012','P2-013'],
           'The Casino housed restaurants and a resting room. Its Corinthian colonnade continued the architectural order of the Peristyle. The dining gallery and chandeliers are conjectural.',
           (-95,209,18),(-3,67,32),36)
    lake_order(k,False)
    for s in SIDES:
        # Side gallery above the dining room. Small repeating cast rails
        # align with the balustrade applied to the base gallery.
        f=Front(k,0 if s>0 else pi,-39.56)
        for i in range(-4,5):
            x=i*23.8
            f.box(x,.13,21.68,23.72,1.18,.51,'oak')
            f.box(x,.21,26.14,23.78,1.53,.62,'mahogany')
            f.box(x,.11,23.97,1.13,1.37,4.32,'stone')
            f.order(x,-.84,53.94,1.44)
            k.fine(True)
            for t in SIDES:
                for j in range(5):
                    u=x+t*(1.73+j*2.28)
                    f.rod((u,0,21.92),(u,0,23.14),.38,'stone',.73,6)
                    f.rod((u,0,23.14),(u,0,25.98),.74,'ivory',.24,6)
            k.fine(False)
        # Fit brass baskets to the existing opal pendants.
        for t in SIDES:
            y=29*t
            for i in range(4):
                x=s*(15+22.4*i)
                for j in range(4):
                    c,d=cos(j*pi/2),sin(j*pi/2)
                    p=(x+2.27*c,y+2.27*d,27)
                    k.rod((x,y,32.42),p,.096,'brass',n=5)
                    k.rod(p,(x+2*c,y+2*d,26.41),.32,'gold',.48,7)
                    k.rod((x+2*c,y+2*d,25.81),(x,y,24.61),.094,'brass',n=6)
                k.ball(x,y,24.59,.47,.47,.81,'gold',7)


def build(k):
    manufactures(k)
    agriculture(k)
    machinery(k)
    mines(k)
    peristyle(k)
    music(k)
    casino(k)
