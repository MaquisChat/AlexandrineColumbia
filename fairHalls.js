// Local coordinates in feet. Plate silhouettes guide these exterior studies.
// Only the dimensions identified in the evidence ledger are historical controls.
function buildFairHall({T,box,put,drum,rod,oval,facade,dome,pillar,pennant},kind,x,y,a,w,d,h){
 const pi=Math.PI, signs=[-1,1], c=Math.cos(a),s=Math.sin(a)
 const at=(u,v)=>[x+u*c-v*s,y+u*s+v*c]
 const wall=(u,v,r)=>facade(...at(u,v),a+r)
 const slab=(u,v,z,b,l,H,k)=>box(...at(u,v),z,b,l,H,k,a)
 function tower(u,v,z,r,H,k,t=r,n=24,turn=0){
  put(new T.CylinderGeometry(t,r,H,n),...at(u,v),z+H/2,k,a+turn)
 }
 // Indexed, closed planar pediments and hipped roofs.
 function prism(vertices,triangles,u,v,z,key,angle){
  const pos=[]
  for(const i of triangles)pos.push(...vertices[i])
  const g=new T.BufferGeometry()
  g.setAttribute('position',new T.Float32BufferAttribute(pos,3))
  g.setAttribute('uv',new T.Float32BufferAttribute(new Float32Array(pos.length/3*2),2))
  g.setIndex(Array.from({length:pos.length/3},(_,i)=>i))
  g.computeVertexNormals()
  put(g,...at(u,v),z,key,a+angle)
 }
 function hip(u,v,z,width,depth,rise,key='roof',dir=0,inset=Math.min(width,depth)*.45){
  const b=width/2,l=depth/2,t=b-inset
  prism([[-b,0,l],[b,0,l],[b,0,-l],[-b,0,-l],[-t,rise,0],[t,rise,0]],
    [0,1,5,0,5,4,1,2,5,2,3,4,2,4,5,3,0,4,0,3,2,0,2,1],u,v,z,key,dir)
 }
 // Simple fanlights and impost courses. Local v points outward from a facade.
 function arch(f,u,z,b,H,v=0,k='glass'){
  const r=b*.5,level=z+H-r
  f.block(u,v,z,b,.9,H-r,k)
  const arc=new T.CircleGeometry(r,10,0,pi)
  put(arc,...f.place(u,v+.4),level,k,f.rotation+pi)
  put(new T.TorusGeometry(r+.35,.66,3,8,pi),...f.place(u,v+.53),level,'trim',f.rotation)
  f.block(u,v+.6,level,b+1,.7,.68,'ivory')
  f.block(u,v+.65,z,.6,.64,H,'stone')
 }
 function face(u,v,r=0){
  return {...wall(u,v,r),rotation:a+r}
 }
 function steps(f,span){
  for(let j=0;j<5;j++)f.block(0,4.5-j*.8,j,span-2*j,10-1.6*j,1,'stone')
 }
 function lantern(u,v,z,r,H,k){
  tower(u,v,z,r,H,'glass',r,12)
  for(let i=0;i<8;i++){
   const q=pi*i/4
   slab(u+r*Math.cos(q),v+r*Math.sin(q),z,.23*r,.23*r,H,'trim')
  }
  tower(u,v,z+H,r+1,1.5,'trim',r+1,12)
  tower(u,v,z+H+1.5,r+1,r,k,.5,12)
 }
 function cap(u,v,z,r,H,key,segments=24){
  put(new T.SphereGeometry(1,segments,9,0,2*pi,0,pi/2).scale(r,H,r),...at(u,v),z,key,a)
 }
 function ribs(z,r,H,count,k,width=.014){
  for(let i=0;i<count;i++){
   const ring=new T.TorusGeometry(1,width,4,10,pi/2).scale(r+.12,H+.12,r+.12)
   put(ring,x,y,z,k,a+2*pi*i/count)
  }
 }
 if(kind==='fineArts'){
  // D1 lines 135943 ff., P2-059. Central nave and transept, Ionic fronts.
  slab(0,0,-1,w,d-42,8,'stone')
  slab(0,0,7,w-6,d-62,41)
  slab(0,0,47,w,d-54,4,'trim')
  hip(0,0,51,w-1,d-55,17)
  for(const side of signs){
   const r=side>0?0:pi
   const f=face(0,side*(d/2-31),r)
   for(const j of signs){
    f.block(j*150,1,8,180,3,34,'ivory')
    f.block(j*150,4,39,185,12,4,'trim')
    for(let i=0;i<11;i++)pillar(...f.place(j*(63+i*15),7),7,32,1.8)
    f.block(j*226,4,7,43,13,35)
    f.block(j*226,4,41,47,15,3,'trim')
    hip(j*226,side*(d/2-35),44,13,48,7,'stone',pi/2,0)
    for(let i=0;i<11;i++)f.block(j*(63+i*15),2,45,5,1.7,4,'shade')
   }
  }
  slab(0,0,47,w,100,19)
  slab(0,0,46,100,d-12,21)
  for(const [b,l] of [[w,102],[102,d-12]])slab(0,0,66,b,l,4,'trim')
  hip(0,0,70,w,103,10,'roof',0,0)
  hip(0,0,70,d-12,104,10,'roof',pi/2,0)
  for(let j=0;j<4;j++){
   const angle=j*pi/2,u=-Math.sin(angle)*w/2,v=Math.cos(angle)*d/2
   const f=face(u,v,angle)
   f.block(0,-19,0,104,27,65)
   steps(f,110)
   f.block(0,-5,6,70,2,45,'shade')
   for(let i=-1;i<=1;i++)f.block(19*i,-3.9,6,11,2,27,'glass')
   for(let i=-2.5;i<=2.5;i++)pillar(...f.place(16*i,1.7),5,47,3.4)
   f.block(0,-2,52,105,21,9,'stone')
   f.block(0,-2,61,109,23,3,'trim')
   hip(u,v,64,19,109,17,'staff',angle+pi/2,0)
   hip(u-5*Math.sin(angle),v+5*Math.cos(angle),65,10,88,12,'stone',angle+pi/2,0)
  }
  tower(0,0,74,45,5,'stone',42)
  tower(0,0,79,36,17,'ivory')
  for(let i=0;i<16;i++){
   const t=pi*i/8
   box(...at(36*Math.cos(t),36*Math.sin(t)),79,3,3,17,'trim',a+t)
  }
  tower(0,0,96,39,5,'trim',39)
  cap(0,0,101,30,24,'patina')
  ribs(101,30,24,16,'stone')
  // Small gilded silhouette of the Victory on the crown.
  tower(0,0,124,4,3,'gilt')
  tower(0,0,127,2.7,10,'gold',1.7,10)
  oval(x,y,138,1.4,1.4,1.5,'gold')
  for(const j of signs)rod(...at(j,0),132,...at(j*7,1),143,2.3,.2,'gold')
 }else if(kind==='illinois'){
  // D1 10853–10870 and P2-047. The wings are compressed inside the site.
  slab(0,0,0,w,d-48,46)
  slab(0,0,44,w+2,d-46,3,'trim')
  slab(0,0,47,w-40,68,10,'glaze')
  hip(0,0,57,w-34,78,12,'patina')
  for(let j=-8;j<=8;j++)slab(j*23,0,67,12,12,2,'dayGlass')
  for(const b of signs){
   const f=face(0,b*(d/2-24),b>0?0:pi)
   for(const j of signs){
    for(let i=0;i<7;i++){
     const u=j*(76+19*i)
     arch(f,u,14,15,23)
     f.block(u+j*9,1,11,2.65,3,28,'trim')
    }
    f.block(150*j,.6,10,145,2.6,3,'stone')
    f.block(146*j,.6,38,153,3,3,'trim')
   }
   const end=face(b*w/2,0,-b*pi/2)
   end.block(0,-10,0,118,23,51)
   end.block(0,-10,51,122,26,3,'trim')
   for(let i=-2;i<=2;i++)arch(end,21*i,10,16,30,1.7)
   hip(b*(w/2-10),0,54,118,26,7,'patina',pi/2)
  }
  slab(0,d/2-15,0,75,30,47)
  slab(0,d/2-15,47,78,34,3,'trim')
  const memorial=face(0,d/2)
  for(const i of [-1,0,1])arch(memorial,i*20,5,15,31)
  const f=face(0,-d/2,pi)
  f.block(0,-15,0,123,30,68)
  f.block(0,-15,68,127,34,4,'trim')
  steps(f,106)
  for(let i=-1;i<=1;i++){
   arch(f,i*27,38,21,23)
   arch(f,i*27,5,21,28)
  }
  for(const j of signs){
   const u=j*54,v=12-d/2
   tower(u,v,0,15,68,'staff',15,8,pi/8)
   for(const t of [-1,0,1]){
    const q=pi*t/4,front=face(u+13.85*Math.sin(q),v-13.85*Math.cos(q),q+pi)
    arch(front,0,41,6,19)
    front.block(0,.2,14,4,1,12,'glass')
   }
   tower(u,v,32,16,3,'stone',16,8,pi/8)
   tower(u,v,67,16,3,'trim',16,8,pi/8)
   cap(u,v,70,13,12,'roof',12)
   tower(u,v,82,2,6,'gilt',.4,8)
  }
  tower(0,0,65,50,19,'stone',43,16)
  tower(0,0,84,44,4,'trim',44)
  tower(0,0,88,36,39,'glass')
  for(let i=0;i<24;i++){
   const t=pi*i/12
   tower(38*Math.cos(t),38*Math.sin(t),88,1.8,39,'trim',1.4,8)
  }
  tower(0,0,127,42,5,'trim',42)
  tower(0,0,132,36,11,'stone')
  cap(0,0,143,36,63,'patina')
  ribs(143,36,63,16,'trim',.021)
  for(const y0 of [143,157,184]){
   const r=36*Math.sqrt(1-((y0-143)/63)**2)
   tower(0,0,y0,r+1,2,'trim',r+1)
  }
  lantern(0,0,205,7,15,'patina')
  tower(0,0,228.5,1.7,6.5,'gilt',.22,8)
 }else if(kind==='government'){
  // D1 16092–16100 and P2-054. Octagonal crown and western arch.
  slab(0,0,0,w-34,d-36,46)
  slab(0,0,46,w-30,d-32,3,'trim')
  hip(0,0,49,d-30,w-30,18,'roof',pi/2)
  for(const b of signs)for(const axis of signs){
   const vertical=axis>0, angle=vertical?-b*pi/2:b>0?0:pi
   const f=face(vertical?b*w/2:0,vertical?0:b*d/2,angle)
   const pitch=((vertical?d:w)/2-94)/5
   for(const j of signs)for(let i=0;i<5;i++){
    const u=j*(56+pitch*(i+.5))
    arch(f,u,24,pitch*.72,20,-16)
    f.block(u,-16,6,pitch*.67,2,13,'glass')
    f.block(u+j*pitch*.5,-15,4,2.8,6,40,'trim')
   }
   f.block(0,-12,0,106,24,59)
   f.block(0,-12,58,110,26,4,'trim')
   f.block(0,0,49,110,5,2,'stone')
   arch(f,0,3,32,47,.7)
   for(const j of signs){
    for(const z of [8,30])arch(f,j*35,z,13,18)
    for(const u of [22,46])pillar(...f.place(j*u,2),3,48,2)
   }
   steps(f,67)
   if(vertical&&b===-1){
    for(let i=-2;i<=2;i++)pennant(...f.place(i*21,-5),62)
   }
  }
  for(const u of signs)for(const v of signs){
   const X=u*(w/2-34),Y=v*(d/2-34)
   slab(X,Y,0,52,52,49)
   slab(X,Y,49,55,55,2,'trim')
   for(const front of [face(X+u*26,Y,-u*pi/2),face(X,Y+v*26,v>0?0:pi)]){
    for(let i=-1;i<=1;i++){
     arch(front,i*15,24,10,19)
     front.block(i*15,0,7,10,2,12,'glass')
    }
    front.block(0,0,21,54,3,2,'trim')
    front.block(0,0,3,54,3,2,'stone')
   }
   cap(X,Y,51,26,16,'patina',12)
   tower(X,Y,66,2,6,'gilt',.4,8)
  }
  tower(0,0,57,64,8,'stone',64,8,pi/8)
  tower(0,0,65,58,29,'glass',58,8,pi/8)
  for(let i=0;i<8;i++){
   const angle=i*pi/4
   for(const n of [-19,-6,6,19]){
    const u=54*Math.cos(angle)-n*Math.sin(angle),v=54*Math.sin(angle)+n*Math.cos(angle)
    box(...at(u,v),65,3,3,29,'trim',a+angle)
   }
  }
  tower(0,0,94,62,3,'trim',62,8,pi/8)
  const roof=new T.SphereGeometry(1,8,12,pi/8,2*pi,0,pi/2).scale(60,53,60)
  put(roof,x,y,97,'patina',a)
  for(let i=0;i<8;i++){
   const rib=new T.TorusGeometry(1,.015,4,10,pi/2).scale(60.1,53.1,60.1)
   put(rib,x,y,97,'trim',a+pi/8+i*pi/4)
  }
  lantern(0,0,149,9,14,'patina')
  pennant(x,y,173.5)
 }else if(kind==='fisheries'){
  // P2-053 and D1 169583–169598. Tile roofs, polygonal aquaria and links.
  slab(0,0,0,380,d-45,38,'ivory')
  slab(0,0,38,384,d-43,3,'trim')
  hip(0,0,41,390,164,33,'clay')
  for(const j of signs){
   const f=face(0,j*(d/2-22.5),j>0?0:pi)
   for(const b of signs)for(let i=0;i<8;i++){
    const u=b*(48+18*i)
    arch(f,u,9,12,22)
    f.block(u+8*b,.6,6,2.2,3.2,28,'trim')
   }
   f.block(0,-1,0,70,38,48,'ivory')
   arch(f,0,2,22,34,18)
   hip(0,j*78,48,45,70,26,'clay',pi/2,0)
   for(const u of [-32,32]){
    tower(u,j*80,0,12,51,'ivory',12,8)
    tower(u,j*80,51,13,15,'glass',13,8)
    tower(u,j*80,66,15,15,'clay',.2,8)
   }
   const u=j*(w/2-99)
   tower(u,0,0,99,31,'ivory',99,12,pi/12)
   tower(u,0,31,100,3,'trim',100,12,pi/12)
   tower(u,0,34,100,16,'clay',64,12,pi/12)
   tower(u,0,50,65,20,'glass',65,12,pi/12)
   tower(u,0,70,69,29,'clay',5,12,pi/12)
   for(let i=0;i<12;i++){
    const q=pi*i/6
    for(const k of [-12,12]){
     const A=Math.cos(q),B=Math.sin(q)
     const bay=face(u-95.62*B+k*A,95.62*A+k*B,q)
     arch(bay,0,6,13,21,.25)
     box(...at(u-63*B+k*A,63*A+k*B),49,3,3,21,'trim',a+q)
    }
   }
   // A roofed arcade on two rows of piers spans the gap.
   const span=Math.abs(u)-190-91
   slab(j*(190+span/2),0,24,span,47,4,'ivory')
   hip(j*(190+span/2),0,28,span,52,12,'clay')
   for(const b of signs)for(let i=0;i<8;i++){
    const e=j*(190+i*span/7)
    tower(e,b*19,0,2.1,24,'stone',1.8,8)
   }
  }
  tower(0,0,55,69,24,'ivory',69,8,pi/8)
  tower(0,0,79,68,31,'glass',68,8,pi/8)
  tower(0,0,110,74,36,'clay',15,8,pi/8)
  for(let i=0;i<8;i++){
   const q=i*pi/4
   for(const k of [-24,-12,0,12,24])
    box(...at(63*Math.cos(q)-k*Math.sin(q),63*Math.sin(q)+k*Math.cos(q)),78,3,3,33,'trim',a+q)
  }
  tower(0,0,146,5,6,'bronze',1,8)
 }else if(kind==='horticulture'){
  // D1 126479–126549, P2-043. Four long curtains flank two open courts.
  slab(0,0,0,w,226,31,'ivory')
  slab(0,0,31,w+3,228,3,'trim')
  for(const j of signs){
   const v=j*(d/2-58.5)
   slab(0,v,0,250,117,41,'ivory')
   slab(0,v,41,253,119,3,'trim')
   hip(0,v,44,258,122,20,'roof')
   const end=face(0,j*d/2,j>0?0:pi)
   for(let i=-6;i<=6;i++)arch(end,i*18,7,13,27)
   for(const b of signs){
    const u=b*85
    slab(u,j*248,0,80,270,20,'ivory')
    slab(u,j*248,20,82,270,2,'trim')
    hip(u,j*248,22,273,84,15,'glaze',pi/2)
    const f=face(b*125,j*248,-b*pi/2)
    for(let i=-7;i<=7;i++)arch(f,i*17.7,4,14,15)
    const wing=face(b*125,v,-b*pi/2)
    for(let i=-2;i<=2;i++)arch(wing,i*20,7,16,27)
   }
   const f=face(j*w/2,0,-j*pi/2)
   f.block(0,0,0,52,14,46)
   arch(f,0,4,24,36,7)
   f.block(0,0,44,58,17,4,'trim')
   for(const k of signs){
    for(let i=0;i<5;i++)arch(f,k*(34+i*17),5,13,20)
    cap(j*110,64*k,34,27,19,'patina',12)
   }
   steps(f,66)
  }
  cap(0,0,34,93.5,82,'glaze')
  ribs(34,93.5,82,20,'iron',.009)
  for(let i=1;i<7;i++){
   const z=82*i/7,r=93.5*Math.sqrt(1-(z/82)**2)
   tower(0,0,z+34,r+.25,.58,'iron',r+.25,32)
  }
  tower(0,0,114,20,5,'glass',20)
  tower(0,0,119,22,5,'patina',2)
  pennant(x,y,124)
 }else throw new Error('Unknown exhibition hall '+kind)
}
