"""Local-foot architectural drafting operations shared by the district studies."""
import math
import re
import unicodedata
from math import cos, sin, pi

COLORS = dict(staff='eadfc8', ivory='f5e9ce', white='fff9ed', shade='b8ad9b',
              stone='d7c6a9', granite='978d83', brick='994c37', clay='b96749',
              ochre='d49849', terra='b55232', mahogany='683528', oak='94613d',
              timber='492f26', bronze='756041', brass='c3974c', gold='edb844',
              copper='599487', iron='384745', slate='4d6070', shadow='363237',
              glass='4c7183', sky='a4c8d5', blue='305888', teal='19767a',
              red='b3382b', maroon='782735', green='396047', foliage='53733b',
              canvas='f3dca6', lamp='ffcc72', opal='fff2cd', black='211e20',
              sand='c19065', dust='d2ab7a', silt='926141')


def slug(name):
    s = unicodedata.normalize('NFD', name).encode('ascii', 'ignore').decode()
    return re.sub('[^a-z0-9]+', '-', s.lower()).strip('-')


def circle(c, u, v, r, n):
    return [tuple(x + r*(a*cos(i*2*pi/n) + b*sin(i*2*pi/n))
                  for x, a, b in zip(c, u, v)) for i in range(n)]


def cross(a, b):
    x, y, z = a
    i, j, k = b
    return (y*k-z*j, z*i-x*k, x*j-y*i)


def unit(v):
    length = math.hypot(*v)
    return tuple(x/length for x in v)


class Kit:
    def __init__(self, data, district, emit):
        self.anchors = data['anchors']
        self.district = district
        self.emit = emit
        self.current = None
        self.keys = list(COLORS)

    def finish(self):
        if self.current:
            self.emit(self.current, self.layers)
            self.current = None

    def site(self, name, label, records, caption, eye, target, fov=46):
        self.finish()
        a = self.anchors[name]
        self.w, self.d, self.h = a['w'], a['d'], a['h']
        def at(p):
            x, y, z = p
            c, s = cos(a['a']), sin(a['a'])
            return [round(a['x']+c*x-s*y, 4), round(a['y']+s*x+c*y, 4), round(z, 4)]
        self.current = dict(id='B-'+slug(name), district=self.district, name=name, label=label,
                            records=records, description=caption, eye=at(eye), target=at(target),
                            vfov=fov, origin=at((0,0,0)), angle=a['a'])
        self.layers = [([],[],[],[]), ([],[],[],[])]
        self.fine(False)

    def fine(self, enabled=True):
        self.verts, self.faces, self.materials, self.letters = self.layers[int(enabled)]

    def mesh(self, points, faces, m):
        first = len(self.verts)
        self.verts.extend(points)
        slot = self.keys.index(m)
        for face in faces:
            for j in range(1, len(face)-1):
                self.faces.append((first+face[0], first+face[j], first+face[j+1]))
                self.materials.append(slot)

    def face(self, points, m):
        self.mesh(points, [range(len(points))], m)

    def rings(self, lo, hi, m):
        n = len(lo)
        faces = [range(n-1,-1,-1), range(n,n*2)]
        for i in range(n):
            j = (i+1)%n
            faces.append((i, j, n+j, n+i))
        self.mesh(lo+hi, faces, m)

    def prism(self, points, vector, m):
        points = list(points)
        if len(points) < 3:
            return
        u,v = (tuple(a-b for a,b in zip(p,points[0])) for p in points[1:3])
        if sum(a*b for a,b in zip(cross(u,v),vector)) < 0:
            points.reverse()
        self.rings(points, [tuple(a+b for a,b in zip(p,vector)) for p in points], m)

    def box(self, x, y, z, w, d, h, m, a=0):
        c,s = cos(a),sin(a)
        p = [(x+c*i-s*j, y+s*i+c*j, z-h/2) for i,j in
             ((-w/2,-d/2),(w/2,-d/2),(w/2,d/2),(-w/2,d/2))]
        self.rings(p, [(i,j,z+h/2) for i,j,_ in p], m)

    def rod(self, p, q, r, m, r2=None, n=10):
        if math.dist(p,q)<1e-6:
            return
        axis = unit(tuple(b-a for a,b in zip(p,q)))
        u = unit(cross(axis,(0,0,1) if abs(axis[2]) < .9 else (1,0,0)))
        v = cross(axis,u)
        self.rings(circle(p,u,v,r,n),circle(q,u,v,r if r2 is None else r2,n),m)

    def line(self, points, r, m, n=8):
        for p,q in zip(points,points[1:]):
            self.rod(p,q,r,m,n=n)

    def ball(self, x, y, z, rx, ry, rz, m, n=10):
        count = max(3,n//2)
        p = [(x,y,z-rz)]
        faces = []
        for j in range(1,count):
            a = pi*j/count
            for i in range(n):
                b = 2*pi*i/n
                p.append((x+rx*sin(a)*cos(b), y+ry*sin(a)*sin(b), z-rz*cos(a)))
                l,k = 1+(j-1)*n+i, 1+(j-1)*n+(i+1)%n
                faces.append((0,k,l) if j==1 else (l-n,k-n,k,l))
        for i in range(n):
            faces.append((len(p)-n+i,len(p)-n+(i+1)%n,len(p)))
        p.append((x,y,z+rz))
        self.mesh(p,faces,m)

    def text(self, string, center, size, m, a=0):
        self.letters.append((string,center,size,m,a))
