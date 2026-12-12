// Local coordinates in feet. Plate silhouettes guide these exterior studies.
// Only the dimensions identified in the evidence ledger are historical controls.
function buildFairHall({T,box,put,drum,rod,oval,facade,dome,pillar,pennant,mats},kind,x,y,a,w,d,h,room){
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
  // The central cross continues through the lower side roofs to clerestory level.
  for(const k of signs){
   slab(k*(w/2-4),0,-.16,3,d-59,48,'stone')
   for(const m of signs){
    slab(k*130,m*(d/2-32),-.16,230,4,48)
    slab(k*130,m*(d/2-30),-.16,230,10,7,'stone')
    slab(k*150,m*91,47,200,83,4,'trim')
    hip(k*150,m*91,51,200,83,8)
   }
   slab(k*49,0,46,3,d-15,20)
   slab(0,k*49,46,w-4,3,20)
  }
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
  for(const [b,l] of [[w,102],[102,d-12]])slab(0,0,66,b,l,4,'trim')
  hip(0,0,70,w,103,10,'roof',0,0)
  hip(0,0,70,d-12,104,10,'roof',pi/2,0)
  for(let j=0;j<4;j++){
   const angle=j*pi/2,u=-Math.sin(angle)*w/2,v=Math.cos(angle)*d/2
   const f=face(u,v,angle)
   // P2-060. Retain stepped cheeks and a level central opening.
   if(j===2){
    f.block(0,-19,39,104,27,26)
    for(const t of signs){
     f.block(33.5*t,-19,-.16,37,27,39.16)
     for(let i=0;i<5;i++)f.block(35*t,5-i,i,35,12-2*i,1,'stone')
    }
   }else{
    f.block(0,-19,0,104,27,65)
    steps(f,110)
    f.block(0,-5,6,70,2,45,'shade')
    for(let i=-1;i<=1;i++)f.block(19*i,-3.9,6,11,2,27,'glass')
   }
   for(const t of signs)for(const u of [17,32,47]){
    pillar(...f.place(t*u,1.7),j===2?-.16:5,j===2?52.16:47,3.1)
    f.block(t*u,1.7,49,9,9,2.7,'stone')
    for(const q of signs){
     put(new T.TorusGeometry(1.36,.51,4,9),...f.place(t*u+2.84*q,6.24),50,'trim',a+angle)
    }
   }
   for(let i=-3;i<=3;i++){
    f.block(i*14,8.61,53.4,12,1,6.7,'ivory')
    put(new T.TorusGeometry(2.27,.56,4,12),...f.place(i*14,9.24),56.7,'trim',a+angle)
    put(new T.SphereGeometry(1.65,7,5),...f.place(i*14,9.19),56.7,'stone')
   }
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
  room.enter()
  buildCivicInterior({T,box,put,drum,rod,mats},room)
 }else if(kind==='illinois'){
  // D1 10853–10870 and P2-047. The wings are compressed inside the site.
  for(const k of signs){
   slab(k*119,-d/2+25,-.16,212,2.5,46)
   slab(k*(w/2-1),0,-.16,2,d-48,46)
   slab(0,46*k,44,w+2,23,3,'trim')
   slab(0,33*k,47,w-40,2,10,'glaze')
   for(let i=-18;i<=18;i++)slab(i*11,34.2*k,47,2,1.32,10,'trim')
  }
  slab(0,d/2-25,-.16,w,2.5,46)
  slab(0,0,44,w,68,2,'trim')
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
  f.block(0,-15,31,123,30,37)
  for(const j of signs){
   f.block(j*37,-15,-.16,49,30,31.16)
   arch(f,j*27,5,21,28)
   for(let i=0;i<5;i++)f.block(j*34,5-i,i,36,11-2*i,1,'stone')
   for(const z of [0,25,29])f.block(j*13.56,1.75,z,3.73,4.8,1.95,'stone')
   f.block(j*13.56,.78,1.95,2.45,3.06,23.05,'trim')
  }
  f.block(0,-15,68,127,34,4,'trim')
  f.block(0,1,61,89,3,2.46,'ivory')
  for(let i=-1;i<=1;i++)arch(f,i*27,38,21,23)
  for(let i=-7;i<=7;i++)f.block(5.1*i,1,64.2,2.7,2.65,2.7,'stone')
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
  room.enter()
  buildCivicInterior({T,box,put,drum,rod,mats},room)
 }else if(kind==='government'){
  // D1 16092–16100 and P2-054. Octagonal crown and western arch.
  for(const j of signs){
   slab(j*(w/2-18),0,-.16,3,d-36,46.16)
   slab(j*86.5,19-d/2,-.16,143,3,46.16)
  }
  slab(0,d/2-19,-.16,w-34,3,46.16)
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
   const south=!vertical&&b===-1
   if(south){
    f.block(0,-12,36,106,24,23)
    for(const k of signs)f.block(k*34,-12,-.16,38,24,36.16)
    put(new T.CircleGeometry(15,24,0,pi),...f.place(0,.7),36,'glaze',a)
    put(new T.TorusGeometry(15,1.1,4,20,pi),...f.place(0,1.29),36,'stone',a)
    for(let i=1;i<8;i++){
     const q=i*pi/8
     rod(...f.place(0,1.25),36,...f.place(Math.cos(q)*15,1.25),36+15*Math.sin(q),.24,.24,'bronze')
    }
   }else{
    f.block(0,-12,0,106,24,59)
    arch(f,0,3,32,47,.7)
    steps(f,67)
   }
   f.block(0,-12,58,110,26,4,'trim')
   f.block(0,0,51,110,5,2,'stone')
   // Winged ornaments crown the projecting bays in P2-054.
   for(const t of signs){
    f.block(36*t,-4,62,13,11,2.45,'stone')
    put(new T.SphereGeometry(1,8,5).scale(2.39,3.35,2),...f.place(36*t,-4),67,'bronze',a+angle)
    for(const k of signs)for(let i=0;i<4;i++)
     rod(...f.place(36*t,-4),66,...f.place(36*t+(8-i)*k,-4),69+1.7*i,1.65,.16,'bronze')
   }
   for(const j of signs){
    for(const z of [8,30])arch(f,j*35,z,13,18)
    for(const u of [22,46])pillar(...f.place(j*u,2),3,48,2)
   }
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
  room.enter()
  buildCivicInterior({T,box,put,drum,rod,mats},room)
 }else if(kind==='fisheries'||kind==='horticulture'){
  buildGardenHall({T,box,put,mats,pennant},room)
 }else throw new Error('Unknown exhibition hall '+kind)
}
