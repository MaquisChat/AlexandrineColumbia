"""Human-readable mesh exchange. One indexed triangle list per level of detail."""
import json
import struct

def as_json(buf):
    assert buf[:4]==b'AC18'
    i=4
    levels=[]
    while i<len(buf):
        n,f,x,y,z,dx,dy,dz=struct.unpack_from('<2I6f',buf,i)
        i+=32
        points=[]
        for _ in range(n):
            a,b,c=struct.unpack_from('<3H',buf,i)
            points.append([round(x+a*dx,5),round(y+b*dy,5),round(z+c*dz,5)])
            i+=6
        layout='<3H' if n<=65535 else '<3I'
        size=struct.calcsize(layout)
        faces=[]
        for j in range(f):
            tri=struct.unpack_from(layout,buf,i+j*size)
            faces.append([*tri,buf[i+f*size+j]])
        i+=f*(size+1)
        levels.append(dict(vertices=points,faces=faces))
    assert i==len(buf)
    result=dict(units='meters',axes='east north up',face_format='vertex1 vertex2 vertex3 material',levels=levels)
    return (json.dumps(result,separators=(',',':')).replace('],[','],\n[')+'\n').encode('utf8')
