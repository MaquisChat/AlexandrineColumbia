// Western exhibition fronts in local feet. u runs north along the facade,
// v faces east toward the court or lagoon. The dark recesses are scenery.
function buildWestHall({T,box,put,drum,rod,oval,facade,dome,pillar,pennant},kind,x,y,a,w,d,h){
 const c=Math.cos(a),s=Math.sin(a),pi=Math.PI,pair=[-1,1],end=d/2,front=w/2
 const xy=(u,v)=>[x+c*v-s*u,y+s*v+c*u]
 const block=(u,v,z,len,depth,height,key='staff')=>box(...xy(u,v),z,depth,len,height,key,a)
 const line=(u,v,z,U,V,Z,r,key)=>rod(...xy(u,v),z,...xy(U,V),Z,r,r,key)
 // A shallow face for the fanlights, voussoirs and pediments. The same
 // geometry can face either long side or an end wall.
 function face(vertices,indices,u,v,z,key,b=pi/2){
  const mesh=new T.BufferGeometry()
  mesh.setAttribute('position',new T.Float32BufferAttribute(vertices,3))
  mesh.setAttribute('uv',new T.Float32BufferAttribute(new Float32Array(2*vertices.length/3),2))
  mesh.setIndex(indices)
  mesh.computeVertexNormals()
  put(mesh,...xy(u,v),z,key,a+b)
 }
 function arch(u,v,z,r,band,key,b=pi/2,n=10){
  const solid=band===r,p=solid?[0,0,0]:[],f=[]
  for(let i=0;i<=n;i++){
   const t=pi*i/n
   if(!solid)p.push((r-band)*Math.cos(t),(r-band)*Math.sin(t),0)
   p.push(r*Math.cos(t),r*Math.sin(t),0)
   if(!i)continue
   const j=2*i
   if(solid)f.push(0,i,i+1)
   else f.push(j-2,j-1,j,j-1,j+1,j)
  }
  face(p,f,u,v,z,key,b)
 }
 function pediment(u,v,z,r,rise){
  face([-r,0,0,r,0,0,0,rise,0],[0,1,2],u,v,z,'ivory')
  for(const k of pair)line(u+k*r,v+.25,z,u,v+.25,z+rise,.9,'trim')
 }
 function bay(u,v,z,r,spring,trim='trim',pane='glass'){
  block(u,v,z,2*r,.46,spring-z,pane)
  arch(u,v+.23,spring,r,r,pane)
  arch(u,v+.43,spring,r+1.05,1.15,trim)
  block(u,v+.35,spring-.48,2*r+1,.62,1.1,trim)
 }
 function roof(u,v,z,len,depth,rise,key){
  const angle=Math.atan2(rise,depth/2)
  for(const k of pair){
   const slab=new T.BoxGeometry(Math.hypot(rise,depth/2)+.65,1.2,len)
   put(slab.rotateZ(-k*angle),...xy(u,v+k*depth/4),z+rise/2,key,a)
   face([-depth/2,0,0,depth/2,0,0,0,rise,0],[0,1,2],u+k*len/2,v,z,'stone',k===1?pi:0)
  }
 }
 if(kind==='transport'){
  // D1 120979–121007, P2-039 and 041. Three roof divisions,
  // arcaded clerestory, central Golden Door and a 165 ft cupola.
  block(0,0,0,d,w,54,'clay')
  block(0,0,0,d,w+.5,7,'wine')
  block(0,0,51,d+2,w+2,3.5,'gilt')
  block(0,0,54.5,d+2,w+2,2,'roof')
  block(0,0,56.5,d-10,126,28,'wine')
  block(0,0,82,d-7,130,3,'gilt')
  roof(0,0,85,d-6,130,10,'roof')
  for(const k of pair){
   const pitch=(end-70)/14
   for(let i=0;i<14;i++){
    const u=k*(70+(i+.5)*pitch),r=pitch*.425
    bay(u,front,7,r,32,'ivory')
    block(u,front+.45,26,2*r,.65,4,'gilt')
    block(u,front+1,7,1.1,1.5,19,'ivory')
    block(u+k*pitch/2,front+.5,4,2,2,43,'wine')
    block(u+k*pitch/2,front+1,45,4,1,3,'ivory')
   }
   for(let i=0;i<28;i++){
    const u=k*(i+.5)*(end-10)/28
    bay(u,63,59,6.25,69,'gilt','glaze')
    if(i%4===0)block(u,front,56.5,.5,.5,23,'bronze')
   }
   for(let j=-4;j<=4;j++){
    const v=j*27
    block(k*end,v,7,.65,21,25,'glass')
    arch(k*(end+.38),v,32,10.5,10.5,'glass',k===1?pi:0)
    arch(k*(end+.57),v,32,12,1.6,'ivory',k===1?pi:0)
    block(k*(end+.63),v,29,.65,22,3,'gilt')
   }
  }
  // Six layered archivolts over the short straight jambs.
  block(0,front+2.5,0,140,6,87,'wine')
  block(0,front+5.65,0,127,.5,79,'gilt')
  block(0,front+6,0,110,.5,18,'glass')
  arch(0,front+6.4,18,55,55,'glass',pi/2,32)
  for(let i=0;i<6;i++){
   const r=54-4.8*i
   arch(0,front+7,18,r,3.6,i%2?'gilt':'gold',pi/2,30)
   for(const k of pair)block(k*(r-1.8),front+7,0,3.6,1,18,'gold')
  }
  for(let i=-3;i<=3;i++)block(i*8,front+6.6,0,1.35,1.2,17,'gilt')
  block(0,front+6.9,17,49,1.2,2,'gold')
  block(0,front+3,79,145,12,3,'gold')
  block(0,front+3,87,138,10,2.5,'patina')
  for(const k of pair){
   block(k*63,front+5,0,17,9,21,'wine')
   drum(...xy(k*63,front+5),21,4.5,4,'gold',2,10)
  }
  for(const [z,r,height,m,t] of [[85,46,25,'wine',46],[110,48,4,'gold',48],
    [114,39,18,'patina',39],[132,45,4,'gilt',45],[136,27,13,'wine',27],[149,30,16,'gold',3]])
   drum(x,y,z,r,height,m,t,12)
  for(let i=0;i<16;i++){
   const t=i*pi/8
   for(const [r,z,h] of [[39,114,18],[27,136,13]])
    drum(...xy(r*Math.sin(t),r*Math.cos(t)),z,1.5,h,'ivory',1.5,6)
  }
 }else if(kind==='woman'){
  // D1 19414–31 gives the triple arch, upper loggia and 60 ft corner
  // pavilions before their open colonnades. P2-045 shows the high skylight.
  block(0,0,0,d,w-12,52)
  block(0,0,0,d,w-10,9,'stone')
  block(0,0,30,d,w-8,2.2,'ivory')
  block(0,0,51,d,w-7,2,'trim')
  block(0,0,53,d-130,82,11)
  roof(0,0,64,d-128,85,8,'glaze')
  for(let j=-5;j<=5;j++)for(const k of pair)line(22*j,0,72.6,22*j,k*42,64.6,.7,'trim')
  for(const k of pair){
   const center=k*(end-32)
   for(const side of pair){
    const v=side*(front-32)
    block(center,v,0,64,64,60)
    block(center,v,0,65,65,10,'stone')
    for(const z of [30,56,59])block(center,v,z,67,67,1.6,'ivory')
    block(center,v,71,66,66,2,'trim')
    for(let i=-3;i<=3;i++){
     drum(...xy(center+i*9.8,v+side*29),60,1.25,11,'trim',1,8)
     if(Math.abs(i)<3)drum(...xy(center+29*k,v+i*9.8),60,1.25,11,'trim',1,8)
    }
    for(let j=-1;j<=1;j++){
     block(center+12*j,side*front,36,5,.6,14,'glass')
     block(k*end,v+12*j,36,.6,5,14,'glass')
     block(center+12*j,side*front,10,8,.6,13,'glass')
     arch(center+12*j,side*(front+.45),23,4,4,'glass',side*pi/2)
    }
   }
   for(let i=0;i<8;i++){
    const u=k*(40+(i+.5)*(end-104)/8)
    bay(u,front-6,10,5,24)
    block(u,front-6,36,5,.5,14,'glass')
    block(u,6-front,36,5,.5,14,'glass')
    block(u,6-front,10,9,.5,16,'glass')
    bay(u*.88,41,55,3.3,59,'stone')
   }
  }
  block(0,front-2,0,80,12,55)
  for(const i of [-1,0,1])bay(21*i,front+4,10,8.7,23,'ivory')
  block(0,front+3,31,82,11,2,'ivory')
  block(0,front+4,33,62,.5,20,'glass')
  for(const i of [-30,-18,-6,6,18,30])drum(...xy(i,front+6.5),33,1.55,20,'trim',1.28,8)
  block(0,front+4,53,83,10,3,'trim')
  pediment(0,front+7,56,42,10)
  for(let i=0;i<10;i++)block(0,front+9.5-i*.56,0,75,.56,i+1,'stone')
 }else if(kind==='terminal'){
  // D1 21824–50. P2-036 shows three deep arched portals, repeated
  // transverse gables, balustrades and tall pilasters in front of the wings.
  block(0,0,0,d,w,58)
  for(const z of [4,43,54])block(0,0,z,d+3,w+3,2.6,'ivory')
  for(const k of pair){
   const step=(end-100)/9
   for(let i=0;i<9;i++){
    const u=k*(100+step*(i+.5))
    for(const v of pair){
     for(const z of [6,26,46])block(u,v*front,z,step*.61,.7,z===46?6:15,'glass')
     block(u+k*step/2,v*front,3,3,4,49,'trim')
    }
    block(u,front,57,step*.56,2,5,'stone')
   }
   for(let i=-2;i<=2;i++){
    block(k*end,i*18,6,.65,11,32,'glass')
    block(k*end,i*18,23,1,16,2,'trim')
   }
   for(const i of [125,end-8])block(k*i,front,58,.65,.65,29,'bronze')
   // Pair of illuminated clock globes, provisionally placed on the piers.
   const u=k*101
   block(u,front+1,0,10,10,70,'ivory')
   block(u,front+1,68,13,13,3,'trim')
   drum(...xy(u,front+1),71,3.5,8,'bronze',2,10)
   oval(...xy(u,front+1),83,5,5,5,'bulb')
   for(const side of pair){
    put(new T.TorusGeometry(3,.3,4,14),...xy(u,front+side*4+1),83,'iron',a+pi/2)
    line(u,front+side*6,83,u,front+side*6,85,.23,'iron')
    line(u,front+side*6,83,u+2,front+side*6,82,.23,'iron')
   }
  }
  block(0,0,57,200,w,10)
  block(0,front+1,59,207,10,5,'ivory')
  block(0,front+2,64,209,10,2,'trim')
  for(let i=-1;i<=1;i++){
   const u=i*63
   bay(u,front,1,26,28,'ivory')
   for(const r of [20,23,26,29])arch(u,front+1,28,r,1.25,'stone',pi/2,20)
   for(let j=-2;j<=2;j++)block(u+j*9,front+1,0,1.6,1.6,28,'trim')
   for(const k of pair)block(u+k*30,front+1,0,3,5,59,'trim')
   for(const k of pair){
    line(u,front+1,87,u+k*33,front+1,76,1.7,'trim')
    put(new T.BoxGeometry(w+1,1.5,35).rotateX(-k*.32),...xy(u+k*16.5,0),81.5,'roof',a)
   }
   block(u,0,67,64,w,9)
   pediment(u,front+1,76,33,11)
   block(u,front+1,67,20,.5,7,'glass')
   arch(u,front+1.4,74,10,10,'glass',pi/2,12)
  }
 }
}
