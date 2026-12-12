// P2-007. Timber entrance with a trefoil arch and two curved inscriptions.
// Dimensions, finishes, roof profiles and layout of counters are inferred.
function buildRussianFront({T,box,drum,rod,put},x,y,a){
 const pi=Math.PI,pair=[-1,1],c=Math.cos(a),s=Math.sin(a)
 const at=(u,v)=>[x+c*u-s*v,y+s*u+c*v]
 const wall=(u,v,z,w,d,h,m='oak')=>box(...at(u,v),z,w,d,h,m,a)
 const post=(u,v,z,r,h,m,t=r)=>drum(...at(u,v),z,r,h,m,t,8)
 const path=(u,z,w,h,p,q,n=16)=>Array.from({length:n+1},(_,i)=>{
  const t=p+i*(q-p)/n
  return [u+w*Math.cos(t),z+h*Math.sin(t)]
 })
 const batches={}
 function part(vertices,indices,m){
  const b=batches[m]??={pos:[],ind:[]},i=b.pos.length/3
  for(const [u,v,z] of vertices)b.pos.push(u,z,-v)
  for(const j of indices)b.ind.push(i+j)
 }
 function panel(p,v,m,d=0){
  const triangles=T.ShapeUtils.triangulateShape(p.map(([u,z])=>new T.Vector2(u,z)),[]).flat()
  part(p.map(([u,z])=>[u,v,z]),triangles,m)
  if(!d)return
  part(p.map(([u,z])=>[u,v+d,z]),triangles.reverse(),m)
  const ccw=p.reduce((sum,[u,z],i)=>sum+u*p[(i+1)%p.length][1]-z*p[(i+1)%p.length][0],0)>0
  p.forEach(([u,z],i)=>{
   const [U,Z]=p[(i+1)%p.length]
   part([[u,v,z],[U,v,Z],[U,v+d,Z],[u,v+d,z]],ccw?[2,1,0,3,2,0]:[0,1,2,0,2,3],m)
  })
 }
 function strip(p,v,w,m){
  for(let i=1;i<p.length;i++){
   const [u,z]=p[i-1],[U,Z]=p[i],f=w*.5/Math.hypot(U-u,Z-z),b=(Z-z)*f,h=(u-U)*f
   part([[u+b,v,z+h],[U+b,v,Z+h],[U-b,v,Z-h],[u-b,v,z-h]],[0,1,2,0,2,3],m)
  }
 }
 function gem(u,v,z,w,h,m){
  part([[u-w,v,z],[u,v,z-h],[u+w,v,z],[u,v,z+h]],[0,1,2,0,2,3],m)
 }
 function rose(u,v,z,r){
  panel(path(u,z,r,r,0,1.875*pi,15),v,'wine')
  for(let j=0;j<8;j++)gem(u+.72*r*Math.cos(j*pi/4),v-.03,z+.72*r*Math.sin(j*pi/4),.2*r,.2*r,'gilt')
  gem(u,v-.06,z,.42*r,.42*r,'ivory')
 }
 function fin(u,v,z,r){
  post(u,v,z,.38*r,r,'gilt',.85*r)
  post(u,v,z+r,.85*r,2.5*r,'gold',.04)
 }
 function spire(u,v,z,w,h){
  wall(u,v,z,1.12*w,1.12*w,1.1,'bronze')
  wall(u,v,z+1.1,w,w,.9,'gilt')
  const g=new T.CylinderGeometry(.26*w,.7*w,h,4).rotateY(pi/4)
  put(g,...at(u,v),z+2+h/2,'roof',a)
  for(let i=1;i<=6;i++){
    const t=i/7,r=w*(.49-.30*t)
    wall(u,v,z+2+h*t,2*r+.045,2*r+.045,.11,'bronze')
  }
  for(const k of pair){
   fin(u+k*.49*w,v-.43*w,z+1.9,w*.046)
  }
  for(const j of pair)for(const k of pair)
   rod(...at(u+j*w*.49,v+k*w*.49),z+2,...at(u+j*w*.19,v+k*w*.19),z+h+2,.19,.18,'gilt')
  wall(u,v,z+h+2,w*.43,w*.43,1.3)
  fin(u,v,z+h+3.3,1.24)
 }
 const inner=[...path(-8,16,4.5,4.5,pi,pi/2,10),...path(0,20.5,8,8,pi,0,26).slice(1),...path(8,16,4.5,4.5,pi/2,0,10).slice(1)]
 const outer=[[-17.5,16],...path(-10,25,7.5,8.6,pi,pi/2,12),...path(0,33.6,10,10,pi,0,26).slice(1),
  ...path(10,25,7.5,8.6,pi/2,0,12).slice(1),[17.5,16]]
 panel([...inner,...outer.slice().reverse()],1,'oak',5.8)
 strip(outer,.92,.95,'gilt')
 strip(outer,.84,.48,'wine')
 strip(inner,.77,.88,'bronze')
 strip(inner,.71,.22,'gold')
 for(const [u,z] of inner)wall(u,3.9,z-.04,.075,5.72,.085,'gilt')
 for(const [u,z] of inner){
  const stud=new T.SphereGeometry(.134,6,4)
  put(stud,...at(u,.573),z,'gold')
 }
 // Period sign translated to narrow stroke letters on a 4 by 9 grid.
 const letters={P:'00093949453404',O:'010819384841300001',C:'483909003040',
  I:'0949 2920 0040',Я:'0024 44240509394940',R:'00093949453404 2440',
  U:'090110304149',S:'4939090504444000',A:'002940 1333'}
 for(const [text,left] of [['POCCIЯ',true],['RUSSIA',false]]){
  for(let i=0;i<6;i++){
   const t=(left?161-i*8.1:59.5-i*8.1)*pi/180
   for(const stroke of letters[text[i]].split(' ')){
    const p=[]
    for(let j=0;j<stroke.length;j+=2){
     const b=t-(+stroke[j]-2)*.023,r=8.94+(+stroke[j+1])*.39
     p.push([r*Math.cos(b),20.5+r*Math.sin(b)])
    }
    strip(p,.39,.4,'trim')
   }
  }
 }
 for(const [r,m,v] of [[5.95,'wine',.48],[5.6,'gilt',.33],[5.32,'bronze',.25]])
  panel(path(0,36.1,r,r,0,pi*31/16,31),v,m)
 panel([[-2.9,38.7],[2.9,38.7],[2.6,34.1],[0,32.4],[-2.6,34.1]],.12,'ivory')
 gem(0,.03,35.8,.95,2.2,'iron')
 for(const k of pair){
  for(let j=0;j<5;j++){
   gem(k*(.62+j*.36),-.03,36.3+j*.19,.4,.6+j*.19,'iron')
   gem(k*(3.3+j*.31),.08,35.8+j*.27,.31,1+j*.23,'gold')
  }
  strip([[0,36],[.83*k,37.82],[1.43*k,37.76]],-.09,.35,'iron')
  gem(k*1.3,-.05,39.75,.8,1.15,'gold')
 }
 gem(0,-.12,40.1,.88,1.6,'gold')
 wall(0,.19,38.89,4.4,.78,.49,'gilt')
 fin(0,3.8,43.5,1.64)
 // Lower enamel rosettes fill the spandrels flanking the inscription.
 for(const k of pair){
  rose(k*13.9,.7,22.35,1.93)
  rose(k*13.25,.7,28.9,1.06)
  const q=path(10*k,25,6.8,7.7,k===1?.05:pi-.05,pi/2,14)
  for(const [X,Z] of q)gem(X,.72,Z,.18,.24,'gold')
  strip(q,.67,.13,'gilt')
  if(k===1)for(const [X,Z] of path(0,33.6,8.95,8.95,.08,pi-.08,23))
   gem(X,.62,Z,.26,.33,'gold')
  for(let i=0;i<5;i++)gem(k*16.47,.62,16.8+i*.98,.43,.41,'gold')
 }
 strip(path(0,20.5,12.84,12.84,.22,1.09,18),.7,.16,'gilt')
 strip(path(0,20.5,12.84,12.84,pi-.22,pi-1.09,18),.7,.16,'gilt')
 // Flanking scalloped arches, turned piers and openwork cresting.
 for(const k of pair){
  const u=30*k
  wall(k*17.62,3.9,16,.5,4.4,12.7,'bronze')
  const arch=path(u,15.7,12.25,8.5,pi,0,24)
  panel([...arch,[u+12.25,28.5],[u-12.25,28.5]],1.5,'oak',4.4)
  strip(arch,1.34,.66,'bronze')
  strip(arch,1.25,.25,'gilt')
  for(let j=0;j<4;j++){
   const m=u+(j-1.5)*5.7
   const scallop=path(m,15.5,2.85,4.5,pi,0,10)
   const top=Array.from({length:5},(_,q)=>{
    const t=m+2.85-1.425*q
    return [t,15.8+8.5*Math.sqrt(1-((t-u)/12.25)**2)]
   })
   panel([...scallop,...top],2.3,'umber',2.2)
   strip(scallop,2.18,.23,'gilt')
   if(j>0)post(m-2.85,3.2,14.6,.35,1.6,'gold',.82)
  }
  for(let j=0;j<7;j++)rose(u+3.46*(j-3),1.2,26,1.02)
  for(const [z,t,m] of [[28.4,1,'bronze'],[29.4,.6,'gilt'],[30,.84,'oak']])
   wall(u,3.9,z,26,5.8,t,m)
  for(let j=-10;j<=10;j++){
   const U=u+j*1.19
   wall(U,1,28.61,.45,.3,.64,'gilt')
  }
  for(const [X,Z] of path(u,15.7,12.28,8.8,pi,0,20))gem(X,.94,Z,.2,.25,'gilt')
  for(const S of pair)rose(u+10.07*S,1.23,22.6,1.38)
  for(let j=-4;j<=4;j++){
   const U=u+2.8*j
   panel([[U-1.38,30.8],[U+1.38,30.8],[U,33.2]],2.35,'wine',.7)
   gem(U,2.14,31.56,.38,.53,'gold')
   if(j%2===0)fin(U,2.74,32.2,.59)
  }
  for(const X of [k*15,k*45]){
   const r=Math.abs(X)===15?2.4:3
   wall(X,4.3,0,2*r,6,16)
   for(const [z,t,H,m] of [[0,1.18,1,'bronze'],[1,1.06,2,'umber'],[3,1.17,.54,'gilt'],
    [3.54,1.04,1.7,'wine'],[5.2,1.12,.66,'bronze'],[9.7,1.05,.57,'gilt'],
    [11,1.16,1,'umber'],[12,1.25,.9,'gilt'],[13,1.12,1.4,'wine'],[14.4,1.26,1.6,'oak']])
    wall(X,4.3,z,r*t*2,6*t,H,m)
   rose(X,1,7.84,r*.78)
  }
  wall(k*31,3.7,0,26,5,3.54)
  for(const z of [.7,3.34])wall(k*31,3.7,z,26,5.4,.3,'gilt')
  for(let j=-8;j<=8;j++)gem(k*31+1.44*j,1.08,2.06,.51,.75,'patina')
  wall(45*k,4.7,15,6.7,6,16)
  rose(45*k,1.5,22.1,2.47)
  for(const z of [17,26,28,30])wall(k*45,4.7,z,7.34,6.81,.53,'gilt')
  spire(k*45,5,31,8.7,k===1?19:13)
  wall(k*54,8,0,12,6,28)
  for(let j=0;j<12;j++)wall(k*54,4.8,j*2.25+1.6,12,.7,.5,j%3?'umber':'gilt')
  wall(k*54,15,27,12,20,1.45,'bronze')
  for(const X of [49,59]){
   for(const z of [0,20]){
    post(k*X,4,z,.74,5,'umber',.56)
    post(k*X,4,z+5,.78,.7,'gold')
   }
   post(k*X,4,5.7,.56,14.3,'wine')
  }
  wall(k*54,4.1,6,7,.5,13.5,'patina')
  for(const z of [8.2,12.7,17.2])rose(k*54,3.73,z,1.9)
  for(const S of pair){
    post(k*15+1.65*S,1.03,5.8,.27,4.2,'bronze')
    post(k*45+2.27*S,1.03,5.8,.4,4.2,'bronze')
  }
 }
 // Larger rear tower with upper galleries and stacked eaves.
 wall(-40,30,0,26,26,47)
 for(const z of [5,22,39,46])wall(-40,30,z,27,27,.77,'gold')
 for(const v of [17,43])for(const u of [-51,-45,-40,-35,-29]){
  wall(u,v,28,3.1,.6,10,'glass')
  wall(u,v,41,2,.7,4.7,'patina')
 }
 // Timber exhibit frame in front of the tower base.
 for(const k of pair){
  wall(-40+k*11,16,0,1.5,2,25,'umber')
  wall(-40+k*11,16,21,1.85,2.5,1.7,'gilt')
 }
 wall(-40,16,0,20,1,24,'wine')
 for(let i=-2;i<=2;i++){
  wall(-40+i*3.8,15.32,1.5,3.6,.5,20,i%2?'patina':'wine')
  for(const z of [5,11,17])rose(-40+i*3.8,14.97,z,1.44)
 }
 for(const z of [1.6,21.5,23])wall(-40,15,z,20.3,.75,.5,'gilt')
 for(const u of [-51,-45,-40,-35,-29])rose(u,16.5,25,1.44)
 spire(-40,30,47,26,7)
 wall(-40,30,52,20,20,11,'wine')
 for(const z of [53,55,56])wall(-40,30,z,21,21,.56,'gilt')
 for(const k of pair)for(let j=-2;j<=2;j++){
  wall(-40+j*4,30+k*10,56.8,2.7,.7,5,'iron')
  wall(-40+k*10,30+j*4,56.8,.7,2.7,5,'iron')
 }
 spire(-40,30,63,21,13)
 // Representative silverware and textile cases from D1 15523–49.
 wall(0,32,0,120,64,.18,'umber')
 for(const k of pair){
  wall(k*58.7,36,.18,2,51,16)
  for(const v of [22,39,56]){
   wall(k*57.4,v,2,.65,14,13,'wine')
   for(const z of [3,4,13,14])wall(k*57,v,z,.34,14,.3,'gilt')
  }
  for(const u of [k*17,k*39]){
   const v=Math.abs(u)===17?28:51
   wall(u,v,.18,15,6,3.3)
   wall(u,v,3.36,16,7,.31,'gold')
   wall(u,v+2.9,3.67,15,.32,7,'glaze')
   for(const j of pair)for(const t of pair)post(u+7*j,v+3*t,3.67,.17,7,'gilt')
   wall(u,v,10.67,16,7,.43,'gilt')
   wall(u,v,11.1,14,5,.81,'oak')
   wall(u,v+3.36,6.62,15,.36,.2,'gold')
   for(let j=-2;j<=2;j++){
    const X=u+2.55*j
    wall(X,v+3.42,4,1,.29,5.9,'patina')
    post(X,v-3.33,3.67,.055,7,'gilt')
   }
   for(const j of [-1,0,1])rose(u+4*j,v-3.28,1.75,1.24)
   panel([[u-7,11.91],[u+7,11.91],[u,15.93]],v-2.5,'wine',4)
   strip([[u-7,11.91],[u,15.93],[u+7,11.91]],v-2.7,.38,'gilt')
   rose(u,v-2.72,13.47,1.21)
   for(let j=-2;j<=2;j++){
    const z=6+1.16*(2-Math.abs(j)),X=u+j*2.6
    post(X,v,3.67,1,.67,'ivory',.5)
    post(X,v,4.34,.5,1.1,'glaze',1.1)
    post(X,v,5.44,1.1,z-5.44,'trim',.4)
    post(X,v,z,.4,.66,'gold',.68)
    for(const j of pair){
     const handle=new T.TorusGeometry(.39,.063,4,8).scale(.85,1.35,1)
     put(handle,...at(X+j*.94,v),5.46,'gilt',a)
    }
   }
  }
  for(let j=0;j<4;j++){
   const X=k*(10+j*6.3)
   wall(X,61,.18,6.1,1.5,16)
   wall(X,60.12,2.25,5.7,.42,13,j%2?'wine':'patina')
   for(let r=0;r<4;r++)gem(X,59.85,4+3.16*r,1.62,1.25,j%2?'ivory':'gilt')
   for(const side of pair){
    wall(X+side*2.49,59.8,2.25,.24,.28,13,'gold')
    for(let n=0;n<8;n++)gem(X+side*2,59.74,3.34+n*1.52,.28,.45,'ivory')
   }
   for(const z of [2.5,15])wall(X,59.8,z,5.6,.28,.22,'gold')
  }
 }
 for(const [m,{pos,ind}] of Object.entries(batches)){
  const g=new T.BufferGeometry()
  g.setAttribute('position',new T.Float32BufferAttribute(pos,3))
  g.setAttribute('uv',new T.Float32BufferAttribute(new Float32Array(pos.length/3*2),2))
  g.setIndex(ind)
  g.computeVertexNormals()
  put(g,x,y,0,m,a)
 }
}
