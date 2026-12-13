// Horticulture and Fish & Fisheries. See D1 pp. 829–34 and 1012–18.
// In building-local feet. The route network and finish floors are supplied
// by the site builder. Both ground-floor entrances are open to the avenue.
function buildGardenHall({T,box,put,mats,pennant},room){
 const {kind,angle,at,w,d}=room,hort=kind==='horticulture'
 const pi=Math.PI,pair=[-1,1],cos=Math.cos,sin=Math.sin
 const colorMesh='gardenDetails',pane='gardenGlazing',tank='tankPane'
 function material(name,options){
  mats[name]??=new T.MeshStandardMaterial({name,side:T.DoubleSide,...options})
 }
 material(colorMesh,{vertexColors:true,roughness:.82})
 material(pane,{color:0xacd4df,transparent:true,opacity:.5,depthWrite:false,roughness:.33,emissive:0x355264})
 material(tank,{color:0x52bfcc,transparent:true,opacity:.23,depthWrite:false,roughness:.17,emissive:0x10657a})
 material('tankBlue',{color:0x206572,emissive:0x0a444f,roughness:.57})
 let state=1893,batches={}
 const random=()=>((state=(1664525*state+1013904223)>>>0)/4294967296)
 const colors=new Map()
 const block=(x,y,z,b,l,h,k='staff',a=0)=>box(...at(x,y),z,b,l,h,k,angle+a)
 const place=(g,x,y,z,m,a=0)=>put(g,...at(x,y),z,m,angle+a)
 // Indexed patches share the hall's standard merge/export path. Repeated
 // sculpture and foliage use vertex tints to avoid per-specimen materials.
 function patch(key,P,indices){
  const tinted=typeof key==='number'
  const b=batches[tinted?colorMesh:key]??={p:[],i:[],c:[]},j=b.p.length/3
  if(tinted&&!colors.has(key))colors.set(key,new T.Color(key))
  const col=tinted?colors.get(key):null
  for(const [x,y,z] of P){
   b.p.push(x,z,-y)
   if(col)b.c.push(col.r,col.g,col.b)
  }
  for(const i of indices)b.i.push(i+j)
 }
 function finish(){
  for(const [k,b] of Object.entries(batches)){
   const g=new T.BufferGeometry()
   g.setAttribute('position',new T.Float32BufferAttribute(b.p,3))
   g.setAttribute('uv',new T.Float32BufferAttribute(new Float32Array(b.p.length/3*2),2))
   if(b.c.length)g.setAttribute('color',new T.Float32BufferAttribute(b.c,3))
   g.setIndex(b.i)
   g.computeVertexNormals()
   place(g,0,0,0,k)
  }
  batches={}
 }
 function quad(m,...p){patch(m,p,[0,1,2,0,2,3])}
 function strip(m,p,q){
  const i=[],n=p.length
  for(let j=1;j<n;j++)i.push(j-1,j,n+j,n+j,n+j-1,j-1)
  patch(m,[...p,...q],i)
 }
 function turn(x,y,profile,m,n=10,a=0){
  const p=[],idx=[]
  for(let j=0;j<profile.length;j++){
   const [r,h,t=r]=profile[j]
   for(let i=0;i<n;i++){
    const b=a+2*pi*i/n
    p.push([x+r*cos(b),y+t*sin(b),h])
    if(j){
     const q=j*n+i,k=j*n+(i+1)%n
     idx.push(q-n,k-n,q,k-n,k,q)
    }
   }
  }
  patch(m,p,idx)
 }
 function disk(x,y,z,r,m,n=24,s=r){
  const p=[[x,y,z]],idx=[]
  for(let i=0;i<n;i++){
   p.push([x+r*cos(2*pi*i/n),y+s*sin(2*pi*i/n),z])
   idx.push(0,1+i,1+(i+1)%n)
  }
  patch(m,p,idx)
 }
 function post(x,y,z,r,h,m,t=r,n=8){
  turn(x,y,[[r,z],[t,z+h]],m,n)
 }
 function ring(x,y,z,r,b,h,m,n=48){
  turn(x,y,[[r-b,z],[r,z],[r,z+h],[r-b,z+h],[r-b,z]],m,n)
 }
 function bar(p,q,r,m,t=r,n=4){
  const v=new T.Vector3(...q).sub(new T.Vector3(...p)).normalize()
  const a=new T.Vector3(0,0,1).cross(v)
  if(a.lengthSq()<.01)a.set(1,0,0)
  a.normalize()
  const b=v.clone().cross(a)
  const pts=[],idx=[]
  for(let j=0;j<n;j++){
   const z=2*pi*j/n,u=a.clone().multiplyScalar(cos(z)).addScaledVector(b,sin(z))
   for(const [P,R] of [[p,r],[q,t]])pts.push([P[0]+R*u.x,P[1]+R*u.y,P[2]+R*u.z])
   const i=2*j,k=(i+2)%(n*2)
   idx.push(i,k,i+1,k,k+1,i+1)
  }
  patch(m,pts,idx)
 }
 function local(x,y,a=0){
  const c=cos(a),s=sin(a)
  const point=(u,v,z)=>[x+c*u-s*v,y+s*u+c*v,z]
  const beam=(u,v,z,B,L,H,k)=>block(...point(u,v,z),B,L,H,k,a)
  return {point,beam}
 }
 // Along-wall coordinate u, positive perpendicular toward the outside.
 function arc(f,u,v,z,r,h,t,m,n=10){
  const shape=k=>Array.from({length:n+1},(_,i)=>f.point(u+(r+k)*cos(i*pi/n),v,z+(h+k)*sin(i*pi/n)))
  strip(m,shape(0),shape(t))
 }
 function bays(f,length,count,z,H,open=false,thick=1){
  const {point:p,beam:B}=f,step=length/count,r=step*.395,h=Math.min(r,H*.37),base=z+H-h
  for(let i=0;i<count;i++){
   const u=(i+.5)*step-length*.5
   const top=Array.from({length:9},(_,j)=>p(u+r*cos(j*pi/8),0,base+h*sin(j*pi/8)))
   strip('staff',top,top.map(([x,y])=>[x,y,z+H+.21]))
   if(!open){
    quad(pane,p(u-r,0,z),p(u+r,0,z),p(u+r,0,base),p(u-r,0,base))
    patch(pane,[p(u,0,base),...top],Array.from({length:8},(_,j)=>[0,j+1,j+2]).flat())
    B(u,0,base,2*r,.45,.45,'patina')
   }
   for(const k of pair)arc(f,u,k*(thick*.52),base,r,h,.63,'trim',8)
   const t=u-step*.5
   B(t,0,z,step-2*r,thick,H,'staff')
   B(t,0,base-.38,step-2*r+.84,thick+.83,.78,'trim')
  }
  B(length/2,0,z,step-2*r,thick,H,'staff')
 }
 function gateway(f,b,h,span){
  const {beam:B,point:p}=f,r=b/2,spring=h-r
  for(const s of pair){
   B((span+b)*s/4,0,-.16,(span-b)/2,3.8,h+2.16,'staff')
   for(const j of [1,2]){
    const [x,y]=p((r+j*2.43)*s,3.26,0)
    turn(x,y,[[1.67,0],[1.67,2.1],[1.12,2.71],[.91,spring-2.11],[1.62,spring-.81],[1.62,spring]],'trim',9)
   }
   B((r+3.1)*s,2.4,spring-1,6.65,4.39,1.18,'stone')
  }
  const arcpts=Array.from({length:21},(_,i)=>[r*cos(i*pi/20),spring+r*sin(i*pi/20)])
  for(const k of pair){
   const edge=arcpts.map(([x,z])=>p(x,1.9*k,z))
   strip('staff',edge,edge.map(([x,y])=>[x,y,h+2]))
   for(let i=0;i<3;i++)arc(f,0,k*(2.1+i*.28),spring,r+.69*i,r+.69*i,.7,i===1?'stone':'trim',20)
  }
  strip('stone',arcpts.map(([u,z])=>p(u,-1.9,z)),arcpts.map(([u,z])=>p(u,1.9,z)))
  B(0,0,h+2,span+2,6,1.25,'trim')
  B(0,3.2,h-.63,2.98,1.87,3.68,'trim')
 }
 function lantern(x,y,z,r,m){
  turn(x,y,[[r,z],[r,z+4],[1.13*r,z+4.54]],'glass',12)
  for(let j=0;j<12;j++)post(x+r*cos(j*pi/6),y+r*sin(j*pi/6),z,.49,4.42,'trim',.43,5)
  turn(x,y,[[r*1.21,z+4.21],[.8,z+10]],m,12)
 }
 function circleRoof(x,y,z,r,X,Y,k='roof'){
  // Fill the corners between the circular drum and the rectangular walls.
  const edge=[],inner=[]
  for(let i=0;i<=64;i++){
   const a=i*pi/32,c=cos(a),s=sin(a),t=Math.min(X/Math.abs(c),Y/Math.abs(s))
   edge.push([x+t*c,y+t*s,z])
   inner.push([x+r*c,y+r*s,z])
  }
  strip(k,edge,inner)
 }
 function hip(x,y,z,W,D,H,m){
  const dx=Math.max(W-D,0)*.5,dy=Math.max(D-W,0)*.5
  const p=[[-W/2,-D/2],[W/2,-D/2],[W/2,D/2],[-W/2,D/2]]
  for(let i=0;i<4;i++){
   const [u,v]=p[i],[U,V]=p[(i+1)%4]
   quad(m,[x+u,y+v,z],[x+U,y+V,z],[x+Math.sign(U)*dx,y+Math.sign(V)*dy,z+H],
    [x+Math.sign(u)*dx,y+Math.sign(v)*dy,z+H])
  }
 }
 function cap(x,y,z,r,H,m,n=20){
  const p=Array.from({length:9},(_,i)=>[r*cos(pi*i/16),z+H*sin(pi*i/16)])
  turn(x,y,p,m,n)
 }
 function gardens(){
  // Four curtains flank the open courts. The east curtains are broader
  // than the west fruit galleries, as shown on D1-833.
  for(const j of pair){
   const main=local(j*w/2,0,-j*pi/2)
   gateway(main,29,38,58)
   if(j<0){
    main.beam(0,-1.64,0,29,.21,37.65,pane)
    for(let k=-3;k<=3;k++)main.beam(k*4,-1.51,0,.41,.21,38,'patina')
    for(const z of [3,13,23.5,32])main.beam(0,-1.45,z,29,.36,.49,'trim')
   }
   main.beam(0,-5,41.23,59,13,5.25,'ivory')
   main.beam(0,-4,46.48,62,16,1.52,'trim')
   for(const s of pair){
    const f=local(j*w/2,s*71,-j*pi/2)
    f.beam(0,0,-.16,84,1.5,3.17,'stone')
    bays(f,84,6,3,19,false,1.5)
    f.beam(0,0,22,84,2,12,'ivory')
    for(const h of [22.1,23.64,30.45,33.4])f.beam(0,0,h,85,4,1,'trim')
    for(let i=-2;i<=2;i++){
     const u=i*15
     strip('trim',...[-.52,.52].map(t=>Array.from({length:9},(_,l)=>f.point(u+l*1.66-6.64,1.31,28.71+t-3*sin(l*pi/8)))))
    }
    const x=j*109,y=66*s
    cap(x,y,34,26.8,19,'patina',16)
    for(let i=0;i<10;i++){
     const a=pi*i/5
     const q=k=>Array.from({length:8},(_,n)=>[x+(26.97+k)*cos(a)*cos(n*pi/14),y+(26.97+k)*sin(a)*cos(n*pi/14),34+(19.15+k)*sin(n*pi/14)])
     strip('trim',q(0),q(.81))
    }
    post(x,y,53,.61,3.7,'gilt',.09)
   }
   // Low walls around the head of the two open courts, with central gateways.
   const front=local(0,j*113,j>0?0:pi)
   for(const s of pair){
    // Leave a passage to the fruit stands in the southwest curtain.
    const spans=j<0&&s<0?[[-129,28,2],[-65,73,4]]:[[86*s,114,6]]
    for(const [u,width,count] of spans){
     block(u,113*j,0,width,1.6,2.76,'stone')
     bays(local(u,113*j,j>0?0:pi),width,count,2.76,17,false,1.6)
    }
   }
   gateway(front,34,24,57)
   front.beam(0,0,19.77,287,2,14.23,'ivory')
   front.beam(0,0,32.73,290,4,1.47,'trim')
   for(const [x,width] of [[-102,46],[39,74]]){
    const y=248*j
    for(const b of pair){
     const f=local(x+b*width/2,y,-b*pi/2)
     f.beam(0,0,-.16,270,1.37,4.16,'stone')
     bays(f,270,15,4,14.12,false,1.3)
     f.beam(0,0,18.1,270,2,3.9,'staff')
     f.beam(0,0,21.26,271,3,1.1,'trim')
    }
    hip(x,y,22,width+2,270,15,pane)
    for(let i=-5;i<=5;i++){
     const v=y+i*18.4
     for(const s of pair)bar([x+s*width/2,v,22],[x,v,37],.34,'iron')
    }
   }
   const end=j*(d/2-58.5)
   block(0,end,18.9,250,117,1.3,'stone')
   for(const s of pair){
    const face=local(125*s,end,-s*pi/2)
    face.beam(0,0,-.16,117,1.4,5.16,'ivory')
    bays(face,117,6,5,28,false,1.4)
    face.beam(0,0,33,118,2,10,'ivory')
   }
   const g=local(0,j*d/2,j>0?0:pi)
   g.beam(0,0,-.16,250,1.35,5.16,'ivory')
   bays(g,250,13,5,28,false,1.35)
   g.beam(0,0,33,250,2,10,'ivory')
   block(0,j*383,20,250,2,23,'ivory')
   block(0,end,43,253,119,1,'trim')
   hip(0,end,44,258,122,20,'roof')
  }
  circleRoof(0,0,34,93.5,144.5,114,'stone')
  // Glasshouse frame with rising radial ribs and continuous horizontal bars.
  cap(0,0,34,93.5,82,pane,72)
  for(let i=0;i<72;i++){
   const a=pi*i/36,dx=cos(a),dy=sin(a),b=i%3===0?1.03:.28
   strip(0x354849,...pair.map(sign=>Array.from({length:9},(_,q)=>{
    const r=93.5*cos(q*pi/16)
    return [r*dx-sign*b*dy*.5,r*dy+sign*b*dx*.5,34+82*sin(q*pi/16)]
   })))
  }
  for(let i=0;i<8;i++){
   const r=93.5*cos(i*pi/16),z=34+82*sin(i*pi/16)
   turn(0,0,[[r+.39,z-.34],[r+.31,z+.47]],0x354849,72)
  }
  ring(0,0,32.8,94.5,3,2,'trim',72)
  lantern(0,0,114,19,'patina')
  pennant(...at(0,0),124)
 }
 function fisheries(){
  // D1-1016 and P2-053. Paired entrance turrets, arcades, two annexes
  // and a separately lit high drum over the main exhibition.
  const brick=0xb15d3c,plaster=0xe2cdb1
  function bayRoof(x,z,r,H,n,m){
   turn(x,0,[[r,z],[r*.24,z+H],[.1,z+H]],m,n,pi/n)
   for(let i=0;i<n;i++){
    const b=(i+.5)*2*pi/n
    bar([x+r*cos(b),r*sin(b),z],[x+r*.24*cos(b),r*.24*sin(b),z+H],.58,'clay',.31)
   }
  }
  function clerestory(x,r,z,H,n,N){
   const R=r*cos(pi/n)
   for(let i=0;i<n;i++){
    const a=i*2*pi/n
    bays(local(x-R*sin(a),R*cos(a),a),2*r*sin(pi/n),N,z,H,false,1.1)
   }
   turn(x,0,[[r,z-.2],[r+2,z-.12],[r+2,z+1.38],[r,z+1.42]],'trim',n,pi/n)
   turn(x,0,[[r,z+H],[r+2,z+H],[r+2,z+H+1.79]],'trim',n,pi/n)
  }
  for(const s of pair){
   const az=s>0?0:pi,Y=s*77.5
   for(const e of pair){
    const f=local(e*114,Y,az)
    f.beam(0,0,-.16,152,2,7.16,'ivory')
    bays(f,152,11,7,24,false,1.7)
    f.beam(0,0,31,152,2,10,'ivory')
    for(const z of [6.13,31.31,38.46])f.beam(0,0,z,152,3.7,1.13,'trim')
    const g=local(s*190,e*49.75,-s*pi/2)
    g.beam(0,0,-.16,55.5,2,7.16,'ivory')
    bays(g,55.5,4,7,24,false,1.7)
    g.beam(0,0,31,55.5,2,10,'ivory')
   }
   const door=local(0,96*s,az)
   gateway(door,28,37,68)
   door.beam(0,0,40,68,2,8,'staff')
   const p=door.point
   patch('ivory',[p(-35,1.05,48),p(35,1.05,48),p(0,1.05,74)],[0,1,2])
   for(const j of pair){
    quad(brick,p(j*37,3,48),p(0,3,74),p(0,-34,74),p(j*37,-34,48))
    bar(p(j*37,3,48),p(0,3,74),1.33,'trim')
    const x=32*j,y=80*s
    turn(x,y,[[12,0],[12,50],[13,51]],plaster,8,pi/8)
    turn(x,y,[[13,50],[13,51],[10,52],[10,66],[14,66.3],[14,67]],'trim',8,pi/8)
    for(let i=0;i<8;i++){
     const t=i*pi/4
     const f=local(x-9.51*sin(t),y+9.51*cos(t),t)
     f.beam(0,0,52,5.1,1,10.8,'glass')
     arc(f,0,.68,62.84,2.57,2.19,.77,'trim',6)
     f.beam(0,0,5,1.04,1,43,'trim')
    }
    turn(x,y,[[14.9,67],[.3,81]],brick,8,pi/8)
    block(j*37,82*s,0,3,28,48,'ivory')
   }
   for(let i=-1;i<=1;i++){
    const h=i?50:54
    door.beam(i*11,1.28,44,7,.64,h-44,'glass')
    arc(door,i*11,1.88,h,3.51,3.51,.82,'trim')
    for(const b of pair)door.beam(i*11+b*4,1.79,44,1.03,1.04,h-44,'trim')
   }
   door.beam(0,1.45,42.97,42,1.69,1.19,'trim')
   // Long main wings remain open underneath the pitched roof.
   const x=126.5*s
   for(const j of pair){
    quad(brick,[s*63,j*81,41],[s*193,j*81,41],[s*193,0,73],[s*63,0,73])
    patch(plaster,[[s*190,0,73],[s*190,j*81,41],[s*190,0,41]],[0,1,2])
   }
   gateway(local(s*190,0,-s*pi/2),31,34,44)
   block(s*190,0,37.2,3,44,3.8,'staff')
   block(x,0,71.8,132,4,2.1,'clay')
   const annex=s*(w/2-99),R=99*cos(pi/12)
   for(let i=0;i<12;i++){
    const t=pi*i/6
    const f=local(annex-R*sin(t),R*cos(t),t)
    if(i===(s>0?3:9))gateway(f,29,27,51.25)
    else{
     f.beam(0,0,-.16,51.31,1.65,6.16,'stone')
     bays(f,51.27,3,6,21,false,1.69)
     f.beam(0,0,27,51.31,2,4.3,'ivory')
    }
    f.beam(0,0,31,52,4.5,3,'trim')
   }
   turn(annex,0,[[101,34],[64.5,50]],brick,12,pi/12)
   clerestory(annex,65,50,18.4,12,2)
   bayRoof(annex,70,69,29,12,brick)
   const L=Math.abs(annex)-R-190,u=s*(190+L/2)
   block(u,0,24,L+1,47,4,'ivory')
   hip(u,0,28,L+1,52,12,'clay')
   for(const b of pair){
    const f=local(u,b*19,b>0?0:pi)
    bays(f,L,8,0,24,true,3.52)
    for(let i=1;i<8;i++){
     const v=(.5-i/8)*L
     f.beam(v,0,0,5.12,4.87,2.11,'stone')
     f.beam(v,0,15.2,5.36,5.19,1.49,'trim')
     // Shell-shaped capitals echo the marine ornament described on p.1013.
     for(let j=-2;j<=2;j++)bar(f.point(v,2.64,13.33),f.point(v+j*.81,2.77,15.24),.15,'gilt',.37,4)
    }
   }
  }
  circleRoof(0,0,41,63,64,78,'stone')
  turn(0,0,[[69,41],[69,79]],plaster,8,pi/8)
  clerestory(0,68,79,29.35,8,5)
  bayRoof(0,110,74,36,8,brick)
  for(let j=0;j<8;j++){
   const a=pi*(j+.5)/4,x=68*cos(a),y=68*sin(a)
   post(x,y,75,6.64,34,'staff',5.71,8)
   post(x,y,109,6.4,9.46,'glass',6.4,8)
   for(let k=0;k<6;k++)post(x+6.43*cos(k*pi/3),y+6.43*sin(k*pi/3),109,.72,9.6,'trim',.61,5)
   turn(x,y,[[7.43,118],[.12,125]],brick,8)
  }
  turn(0,0,[[6,146],[1,152]],'bronze',8)
 }
 // Garden and aquarial planting. Deterministic, tapered leaf blades and
 // folded palm fronds have a readable silhouette from either side.
 function stone(x,y,z,rx,ry,h,k,n=7){
  const p=[],indices=[],spin=random()*pi
  for(let j=0;j<3;j++)for(let i=0;i<n;i++){
   const a=spin+2*pi*i/n,r=(.84+.27*random())*[.63,1,.49][j]
   p.push([x+r*rx*cos(a),y+r*ry*sin(a),z+h*(j-1)*(.8+.2*random())])
   const t=j*n+i,b=j*n+(i+1)%n
   if(j)indices.push(t-n,b-n,t,t,b-n,b)
   if(i>0&&i<n-1){
    if(j===0)indices.push(0,b,t)
    if(j===2)indices.push(2*n,t,b)
   }
  }
  patch(k,p,indices)
 }
 const greens=[0x315c42,0x447143,0x729743,0x6b984e,0x3d7443,0x628440]
 const blossoms=[0xd85843,0xffc565,0xfce9bf,0xe494ac,0xbd4748]
 const choose=L=>L[Math.floor(random()*L.length)]
 function fan(x,y,z,L,n=12){
  for(let i=0;i<n;i++){
   const a=i*2.39,nx=cos(a),ny=sin(a),r=L*(.48+.49*random()),h=L*(1.19-.8*i/n)
   const w=L*(.068+.08*random())
   patch(choose(greens),[[x,y,z],[x+r*.3*nx+ny*w,y+r*.3*ny-nx*w,z+h*.76],
    [x+r*nx,y+r*ny,z+h],[x+r*.3*nx-ny*w,y+r*.3*ny+nx*w,z+h*.7],
    [x+r*.32*nx,y+r*.32*ny,z+h*.87]],[0,1,4,4,1,2,0,4,3,4,2,3])
  }
 }
 function palm(x,y,z,H,W,n=13){
  const dx=sin(x+y)*H*.062,dy=cos(y-x)*H*.065
  const r=H*.024
  bar([x,y,z],[x+dx*.24,y+dy*.24,z+H*.55],r*1.32,'umber',r*.86,7)
  bar([x+dx*.24,y+dy*.24,z+H*.54],[x+dx,y+dy,z+H],r*.89,'soffit',r*.72,7)
  x+=dx;y+=dy;z+=H
  for(let j=0;j<n;j++){
   const a=j*2.399+x,dx=cos(a),dy=sin(a),color=choose(greens)
   const r=W*(.53+.49*j/n),rise=W*(.93-1.33*j/n)
   const p=(t,b=0,dip=0)=>[x+dx*r*t+dy*b,y+dy*r*t-dx*b,z+t*rise+W*.27*sin(pi*t)-dip]
   const axis=Array.from({length:6},(_,k)=>p(k/5))
   strip(color,axis,axis.map(([x,y,z])=>[x+dy*.23,y-dx*.23,z-.19]))
   for(let i=0;i<5;i++)for(const s of pair){
    const b=W*(.08+.117*sin(i*pi/4))
    patch(color,[axis[i],axis[i+1],p(i/5+.22,s*b*.92,b*.37),p(i/5+.33,s*b,b*.48)],[0,1,2,1,3,2])
   }
  }
 }
 function urn(x,y,h){
  turn(x,y,[[1.9,0],[1.9,.48],[1.1,.84],[.87,1.88],[1.94,2.75],[2.31,3.89],[2.14,4.32],[2.5,4.67]],'trim',10)
  disk(x,y,4.58,2.42,'umber',12)
  fan(x,y,4.53,h)
  for(let i=0;i<9;i++){
   const a=2.4*i,r=2.3*random()
   stone(x+r*cos(a),y+r*sin(a),5+random()*1.31,.68,.69,.84,choose(blossoms),4)
  }
 }
 function falls(x,y,z,X,Y,Z,w){
  const dx=X-x,dy=Y-y,L=Math.hypot(dx,dy)
  for(let i=0;i<9;i++){
   const e=w*(i/8-.5),a=e*dy/L,b=e*dx/L
   const P=(t,k)=>[x+dx*t+a*k,y+dy*t-b*k,z+(Z-z)*t*t+.1*cos(18*t+i)]
   const left=Array.from({length:7},(_,j)=>P(j/6,1+.35*j/6))
   strip(i%3===0?'glaze':i%2?'dayGlass':'trim',left,left.map(([x,y,z])=>[x+dy/L*w*.138,y-dx/L*w*.138,z+.06]))
   stone(X+1.25*a,Y-1.25*b,Z,.12*w,.21*w,.31+.36*random(),i%2?0xcee6dc:0xfdfae9,5)
  }
 }
 // PH-DOME. Garland swags on the drum and broad leaves above the cascade.
 function domePlanting(){
  for(let i=0;i<20;i++){
   const a=i*pi/10,x=89*cos(a),y=89*sin(a)
   const P=t=>[89*cos(a+.156*t),89*sin(a+.156*t),30+3*t*t]
   const Q=t=>[x-2*sin(a)*sin(t),y+2*cos(a)*sin(t),28+2*cos(t)]
   for(let j=0;j<12;j++){
    bar(P(j/6-1),P((j+1)/6-1),.31,0x355d39)
    bar(Q(j*pi/6),Q((j+1)*pi/6),.46,0x3f713f)
   }
  }
  for(const s of pair)for(let i=0;i<28;i++){
   const a=2.4*i,z=9+i*.59,x=-42+(27-7*i/28)*cos(a),y=s*(34+17*sin(a))
   if(x>-33&&Math.abs(34-s*y)<10)continue // leave the cascade visible
   stone(x,y,z,4.87,3.7,3.42,choose(greens),6)
   fan(x,y,z+1.14,5.13)
  }
  for(const s of pair)for(let i=0;i<36;i++){
   const a=i*2.4,r=12+i%5,z=17+i*.43
   fan(-42+r*cos(a),s*(34+r*sin(a)),z,5+4*random(),11)
  }
 }
 // PH-NYPOOL. The long reflecting pool and planted borders.
 function waterGarden(){
  // Repeat the visible ribs over the long axis. The span is estimated.
  for(let j=0;j<9;j++){
   const v=20+j*7.5
   const P=i=>[116+18*cos(i*pi/16),v,19+14.8*sin(i*pi/16)]
   for(let i=0;i<16;i++)bar(P(i),P(i+1),.16,'patina')
   for(const s of pair)post(116+18*s,v,0,.18,19.1,'patina')
  }
  for(const s of pair){
   bar([116+18*s,20,19],[116+18*s,80,19],.19,'patina')
   for(let i=0;i<10;i++){
    const y=27+i*5.7
    stone(116+18*s,y,4,4.53,5.43,4.88,choose(greens))
    fan(116+18*s,y,7,8+3*random())
   }
  }
  turn(116,46,[[10,0,29],[10,.75,29],[8.9,.75,28],[8.9,.1,28]],'trim',40)
  disk(116,46,.56,9,'water',40,28)
  for(let i=0;i<31;i++){
   const a=i*2.4,r=.16+.65*random(),x=116+7.6*r*cos(a),y=46+27*r*sin(a)
   disk(x,y,.58+.004*i,.42+.61*random(),choose(greens),10)
   if(i%4===0)for(let j=0;j<7;j++){
    const c=cos(j*.9),s=sin(j*.9)
    quad(0xffeccd,[x,y,.71],[x+.2*c+.12*s,y+.2*s-.12*c,.85],
     [x+.32*c,y+.32*s,1.12],[x+.2*c-.12*s,y+.2*s+.12*c,.85])
   }
  }
  for(const s of pair){
   for(let i=0;i<15;i++){
    const x=116+s*15,y=22+4.2*i
    fan(x,y,0,4+3*random())
    if(i%4===1){
     palm(x,y,0,12+7*random(),6)
     const u=x-5*s
     post(u,y,15,.055,19,'iron')
     turn(u,y,[[.28,14],[1.64,15.6],[.1,15.6]],0x8d6041)
     fan(u,y,15,3.1)
    }
   }
   for(let i=0;i<4;i++){
    const x=116+s*(2+4*i)
    stone(x,79,5.5,6,5,6.5,choose(greens))
    fan(x,78,9,11)
    fan(x,75,0,8)
   }
  }
 }
 // Raised single-stroke lettering. A common grid keeps signs in geometry
 // exports without a separate font, canvas or texture.
 function placard(f,name,z,h){
  // 3 by 5 grid numbered left to right from the top.
  const glyph={A:'c14e 68',D:'c015bdc',H:'0c 2e 68',I:'02 1d ce',L:'0ce',N:'c0e2',O:'139db51',
   S:'2137bdc',W:'0c7e2',E:'20ce 68',U:'09db2',T:'02 1d'}
  const w=(name.length*.85+.6)*h
  f.beam(0,0,z-.27*h,w,.18,1.54*h,'umber')
  for(let j=0;j<name.length;j++){
   const p=k=>f.point((j-(name.length-1)/2)*.85*h+(k%3-1)*h*.25,-.12,z+h*(1-Math.floor(k/3)/4))
   for(const line of (glyph[name[j]]||'').split(' '))for(let t=1;t<line.length;t++){
    bar(p(parseInt(line[t-1],16)),p(parseInt(line[t],16)),h*.045,0xffe9ae)
   }
  }
 }
 function fruitGallery(){
  const fruit=[0xd5b54a,0xb04132,0x8d9d4b,0xe89539]
  function jar(x,y,z,h){
   turn(x,y,[[.44,z],[.45,z+h*.82],[.33,z+h]],pane,7)
   post(x,y,z+h,.36,.12,'gilt')
   disk(x,y,z+h+.12,.36,'gilt',7)
   for(let i=0;i<3;i++)stone(x,y,z+h*(.2+i*.26),.37,.37,.14*h,choose(fruit),4)
  }
  // PH-ILFRUIT. Sloping trays above the paneled lower cabinet.
  block(-119,-182,0,6,37,2.2,'ivory')
  block(-120,-182,7.55,4,37,.41,'trim')
  for(let i=0;i<12;i++){
   const y=-198.5+i*3
   block(-115.97,y,.24,.14,2.77,1.74,'trim')
   block(-115.87,y,1.41,.2,.33,.15,'gilt')
   const tray=(u,v)=>[-116-u,y+v,2.2+u*.46]
   quad(0x604231,tray(0,-1.5),tray(0,1.5),tray(5,1.5),tray(5,-1.5))
   bar(tray(0,-1.5),tray(5,-1.5),.17,'ivory')
   if(i%3===0)post(-119,y-1.48,3.52,.19,4.03,'trim')
   const tint=choose(fruit)
   for(let j=0;j<5;j++)for(const s of pair)stone(-116.6-j,y+s*.62,2.77+.46*j,.42,.49,.39,tint,4)
   jar(-120,y,7.96,1.56+random())
  }
  placard(local(-117.74,-182,pi/2),'ILLINOIS',8.12,1.44)
  // PH-IDFRUIT. The jar shelves face a long table of specimens.
  for(const s of pair){
   const x=-108+s*9
   block(x,-261,0,5.3,42,2.84,s>0?'ivory':'umber')
   for(let i=0;i<21;i++){
    const y=-241-2*i
    if(s>0){
     for(let j=0;j<3;j++){
      if(!i)block(x+.9*j,-261,2.84+j*2.73,5.5-1.8*j,42,.25,'trim')
      jar(x-1.85+j*1.78,y,3.09+j*2.73,2.3)
     }
    }else{
     disk(x,y,2.89,.9,'ivory',10)
     for(let j=0;j<4;j++)stone(x+.42*cos(j*2),y+.42*sin(j*2),3.19,.32,.33,.31,choose(fruit),4)
    }
    if(i%5===0){
     post(x+s*2,y,2.84,.15,10.3,'ivory')
     bar([x+s*2,y,13],[-108,y,16],.12,'patina')
     for(let j=0;j<10;j++)fan(x+s*2-s*j,y,12.61+j*.28,1.16,6)
    }
   }
  }
  for(const s of pair){
   post(-108+s*3,-251,14,.06,1.2,'iron')
   quad(0x783c36,[-108+4.8*s,-250.8,11.1],[-108+7.5*s,-250.8,10.16],
    [-108+6.9*s,-250.8,12],[-108+4.8*s,-250.8,12.9])
  }
  placard(local(-108,-251,pi),'IDAHO',11.5,2)
 }
 // PH-NSW. The photographed tower consists of tiers of tins, with a
 // lantern and gallery above. Keep each row legible at visitor eye level.
 function newSouthWales(){
  const x=-120,y=-23
  block(x,y,0,6.43,6.43,.4,'umber')
  block(x,y,.4,5.6,5.6,3.39,'ivory')
  block(x,y,3.79,7.12,7.12,.34,'umber')
  for(let j=0;j<4;j++)for(let i=0;i<3;i++){
   const f=local(x,y,j*pi/2)
   for(let k=-3;k<=3;k++)post(...f.point(.81*k,2.76,.43+1.13*i),.4,1.07,0xe7dbbb,.4,6)
  }
  for(let j=0;j<7;j++){
   const r=2.44-.077*j,z=4.13+1.08*j
   for(let i=0;i<20;i++){
    const a=i*pi/10
    post(x+r*cos(a),y+r*sin(a),z,.32,1.02,0xf8efda,.32,6)
   }
   disk(x,y,z+1.025,r+.27,'trim')
  }
  turn(x,y,[[2.26,11.59],[3.29,11.96],[3.29,12.2],[0,12.2]],'ivory',20)
  post(x,y,12.2,1.52,2.97,pane,1.52,12)
  post(x,y,12.5,.58,1.91,'bulb')
  ring(x,y,13.76,3.14,.15,.13,'trim',20)
  for(let i=0;i<20;i++){
   const a=i*pi/10
   post(x+3*cos(a),y+3*sin(a),12.2,.075,1.58,'trim')
   if(i%2===0)post(x+1.55*cos(a),y+1.55*sin(a),12.2,.086,3,'ivory')
  }
  turn(x,y,[[2.1,15.1],[2.1,15.35],[.22,16.63],[.1,17.4]],0x574d40,12)
  // Glass-fronted specimen cases and a pair of mounted seals on rocks.
  for(const s of pair){
   const u=-128+s*22
   for(const b of pair)for(const c of pair)post(u+3.83*b,-26+1.89*c,0,.13,8.73,'trim')
   for(const z of [2.31,8.43])block(u,-26,z,8.37,4.2,.29,'ivory')
   block(u,-24.1,2.6,7.62,.07,5.82,pane)
   for(let j=-1;j<=1;j++)fish(local(u,-26,pi),1.17*j,0,5.5+j*1.61,3.82,0xc7a261,s)
   const a=-134+2.1*s,b=-34.2,k=s<0?0x655245:0x897669,z=s<0?4.7:6
   stone(a,b,z*.39,4.26,3.55,z*.63,0x857664)
   bar([a+s*3,b,z],[a,b,z+.45],.5,k,1.27,8)
   bar([a,b,z+.45],[a-.53*s,b+.42,z+2.41],1.27,k,.63,8)
   stone(a-.59*s,b+.51,z+2.61,.73,.91,.74,k)
   for(const c of pair){
    bar([a+.77*c,b+.41,z+1],[a+1.65*c,b+1.56,z-.47],.33,k,.13)
    stone(a-.59*s+.39*c,b+1.19,z+2.83,.11,.11,.11,0x211815,4)
   }
  }
  const f=local(-129,-40,pi)
  placard(f,'NEW SOUTH WALES',11.46,1.35)
  f.beam(0,0,20,58,.21,.16,'bronze')
  for(const s of pair){
   post(-129+s*28,-40,0,.16,20,'bronze')
   post(-129+s*7,-40,13,.05,7,'iron')
  }
  for(let j=-4;j<=4;j++){
   const u=j*6.1,k=j%2?0x334768:0x893c3b
   const flag=(x,z)=>f.point(u+x,.24*sin(x+z*.39),z)
   for(let i=-2;i<2;i++)quad(k,flag(i,13.8),flag(i+1,13.8),flag(i+1,20),flag(i,20))
   const p=(x,z,d=.32)=>f.point(u+x,-d,z)
   for(const s of pair)bar(p(-1.76*s,18.56),p(1.76*s,19.88),.1,0xeee6d1)
   for(const t of [.17,.09]){
    const c=t>.1?0xfef1dc:0xbd3a33,d=t>.1?.33:.45
    bar(p(-1.79,19.23,d),p(1.79,19.23,d),t,c)
    bar(p(0,18.36,d),p(0,19.95,d),t,c)
   }
   stone(...f.point(0,-.25,16),.79,.23,.8,0xe6d5aa,7)
  }
 }
 function conservatory(){
  domePlanting()
  waterGarden()
  fruitGallery()
  // Open centre and annular gallery carried on a ring of columns.
  ring(0,0,18.67,105,26,1.68,'stone',72)
  for(const z of [18.33,20.36,23.51])ring(0,0,z,80,2.11,.42,'trim',72)
  for(let i=0;i<20;i++){
   const a=(i+.5)*pi/10,c=cos(a),s=sin(a)
   turn(84*c,84*s,[[2.1,0],[2.1,1.31],[1.43,2.03],[1.09,16.73],[2.44,17.94],[2.44,18.74]],'trim',9)
   post(91*c,91*s,20.3,1.03,13.84,'patina',.78,7)
   for(const j of [-1,0,1]){
    const t=a+j*pi/30
    post(79*cos(t),79*sin(t),20.54,.37,3.07,'trim',.29,5)
   }
   if(i%5!==2){
    const f=local(95*c,95*s,a-pi/2)
    f.beam(0,0,20.31,18,3,4.53,'oak')
    f.beam(0,-1.54,21.77,17,.21,2.69,'glaze')
    f.beam(0,0,24.84,19,3.32,.41,'gilt')
   }
  }
  // Under the dome. A traversable cave between two planted flanks lets
  // the visitor look through the quartz grotto from the lagoon entrance.
  for(const s of pair){
   const x=-41,y=34*s
   // Quartz walls and an irregular rock lip along the entrance to the cave.
   for(let i=0;i<7;i++){
    const u=-58+i*5.13
    stone(u,18.36*s,5.17,5.12,4.64,7.67,0x5e5543)
    stone(u,18.04*s,13.54,6.25,5.72,7.23,0x736c54)
   }
   stone(x,y,8.31,24,20,13.24,0x716957)
   stone(x-3,y,17,17,17,14.6,0x695c49)
   stone(x-3,y,26,11,12,9.74,0x7b755e)
   for(let i=0;i<33;i++){
    const a=i*2.79,z=i*.88,r=19-z*.37
    stone(x+r*cos(a),y+s*(r*.79*sin(a)),z+2,5.3+random()*3.1,4.53+random()*2.38,
     3.3+random()*4,choose([0x81745a,0x7b795e,0x5e5949,0x5e6838,0x3a5234]))
    if(i%3===0)fan(x+(r+4)*cos(a),y+s*(r*.86*sin(a)),z+3.1,4.83)
   }
   for(let j=0;j<7;j++){
    const u=-48+j*2.48,v=s*(14.71+random()*3)
    post(u,v-.98*s,0,1.38,10.1+random()*8,'dayGlass',.02,5)
    post(u+1.22,v-1.08*s,0,1.13,5.8+random()*4,'trim',.06,6)
   }
   disk(-24,y,1.31,12,'water',24,16)
   turn(-24,y,[[12.8,-.18,16.9],[12.8,1.54,16.9],[12,1.58,16]],'stone',24)
   stone(-30,y,13,6.31,7.8,5,0x5c584c)
   stone(-26,y,6.83,4.58,8.19,5.47,0x6a6453)
   stone(-24,y,12.54,5.81,7.92,4.66,0x595c46)
   falls(-33,y,26,-19.62,y,15.38,5.4)
   falls(-19.81,y,15.46,-13.91,y,1.56,7.3)
   for(const b of pair)for(let i=0;i<6;i++){
    const q=y+b*(6.85+1.72*random()),u=-15.47-i*2.98,z=1.71+i*3.95
    stone(u-2.02,q,z,4.71,3.11,2.28,choose([0x5c603a,0x527233,0x435934]))
    fan(u,q,z+1.01,3.42,11)
   }
   palm(-44,y,30,28,13)
   palm(-61,26*s,5,32,12)
   palm(-41,54*s,7,23,12)
   palm(-18,53*s,3,30,11)
   for(const [u,v,H,W] of [[23,34,44,17],[43,25,31,13],[37,48,25,10],[56,30,21,8],[19,60,17,7]]){
    turn(u,s*v,[[7.56,-.18],[7.56,1.48],[7.91,1.86],[7.91,2.18]],'stone',12)
    disk(u,s*v,2.15,7.88,0x466034,12)
    palm(u,s*v,2.12,H,W)
    for(let i=0;i<5;i++)fan(u+4*cos(1.26*i),s*(v+4*sin(1.26*i)),2.13,4.5,9)
    for(let i=0;i<11;i++){
     const a=i*2.4
     stone(u+6.38*cos(a),s*(v+6.38*sin(a)),3.05+.68*random(),.78,.84,.82,choose(blossoms),4)
    }
   }
   for(const u of s<0?[104,132]:[132])urn(u,19.4*s,4.1)
   for(const u of [22,33,44,55]){
    block(u,15.9*s,0,10.71,5.6,1.67,'trim')
    block(u,15.9*s,1.67,10.91,5.89,.46,'stone')
    for(let i=-2;i<=2;i++){
     fan(u+i*2,16.21*s,2.09,2.69,9)
     const h=3.32+random()*.84,k=choose(blossoms)
     stone(u+i*2,14.25*s,h,.71,.63,.51,k,5)
     for(let j=0;j<5;j++){
      const dx=cos(1.26*j),dy=sin(1.26*j),X=u+i*2,Y=14.25*s
      quad(k,[X,Y,h],[X+.5*dx+.43*dy,Y+.5*dy-.43*dx,h+.32],
       [X+dx,Y+dy,h+.59],[X+.5*dx-.43*dy,Y+.5*dy+.43*dx,h+.26])
     }
    }
   }
   // Orchard in the north court, Victoria water lilies to the south.
   for(let i=0;i<4;i++){
    const v=149+i*61
    for(const t of pair){
     const u=-33+t*19
     post(u,v,0,1.11,7,'umber',.78,6)
     stone(u,v,11,7.74,8.91,6.27,choose(greens))
     for(let j=0;j<7;j++)stone(u+6.57*cos(j*2.4),v+7.32*sin(j*2.4),10+random()*3,.61,.63,.68,0xe29938,4)
    }
    turn(-33,-v,[[24,0],[24,1.92],[22,2]],'stone',18)
    disk(-33,-v,1.82,22,'water',18)
    for(let j=0;j<13;j++){
     const r=4*j**.6
     disk(-33+r*cos(j*2.4),-v+r*sin(j*2.4),1.93,2+random()*1.36,choose(greens),9)
    }
   }
   for(let j=0;j<6;j++){
    const v=s*(132+j*43)
    fan(38,v,0,12,21)
    if(s<0&&j<4)continue
    block(-101,v,0,9,32,2.81,'oak')
    block(-101,v,2.81,9.55,32.32,.39,'ivory')
    for(let i=-4;i<=4;i++)stone(-101,v+3.2*i,3.87,1.37,.99,1,choose([0xebbf52,0x7d9145,0xb84a36]),4)
   }
  }
  stone(-42,0,25.93,12,30,9.6,0x706452,12)
  for(let i=0;i<17;i++){
   const x=-42+9*cos(2.4*i),y=i*1.93-15.47
   stone(x,y,23.12,5.52,4.31,5.92,choose([0x76745c,0x4b5434,0x635f54]))
   post(x,y,15.97+random()*2,.02,6.3,i%4?'dayGlass':'bulb',1.11,6)
   if(i%2===0)fan(x,y,30.66,5,11)
   const q=-31+2.2*sin(i*3),H=19+random()*5.84
   bar([-34,y,29],[q,y,H],.21,0x456538,.08)
   for(let j=0;j<7;j++){
    const z=28-j*(28-H)/7
    quad(choose(greens),[q,y,z],[q+.51,y-1,z-1],[q+.23,y,z-2.62],[q+.83,y+.97,z-1])
   }
  }
 }
 // Small fish models and case specimens are static. D1 describes the
 // occupants, but does not establish a species-by-tank list for one date.
 function fish(f,x,y,z,L,k,flip=1){
  const p=(u,v,h)=>f.point(x+u*L*flip,y+v*L,z+h*L)
  const pts=[p(.49,0,0),p(.22,0,.143),p(-.16,0,.15),p(-.36,0,.035),p(-.36,0,-.03),
   p(-.16,0,-.1),p(.18,0,-.13),p(.06,.105,0),p(.06,-.105,0)]
  const triangles=[]
  for(let i=0;i<7;i++)triangles.push(7,i,(i+1)%7,8,(i+1)%7,i)
  patch(k,pts,triangles)
  patch(k,[p(-.34,0,0),p(-.59,0,.18),p(-.51,0,0),p(-.61,0,-.16),p(-.1,0,.12),p(-.19,0,.26),p(.12,0,.12)],[0,1,2,0,2,3,4,5,6])
  for(const b of pair)patch(0x142827,[p(.24,.089*b,.04),p(.293,.075*b,.064),p(.274,.082*b,.008)],[0,1,2])
 }
 function vessel(x,y,L,a,rigged){
  const f=local(x,y,a),p=f.point
  f.beam(0,0,0,L*.89,L*.25,.68,'oak')
  f.beam(0,0,.68,L*.9,L*.26,.17,'gilt')
  const edge=(t,b,z)=>Array.from({length:13},(_,i)=>{
   const u=i/6-1
   return p(u*L*t,b*L*(1-.94*u*u),z+L*.037*u*u)
  })
  for(const b of pair){
   for(let i=0;i<5;i++)strip(i===4?'wine':i%2?'umber':'oak',
    edge(.42+i*.015,b*(.022+.018*i),.88+L*.023*i),
    edge(.435+i*.015,b*(.04+.018*i),.88+L*.023*(i+1)))
   strip('trim',edge(.495,b*.112,.88+L*.115),edge(.495,b*.103,1.06+L*.115))
  }
  for(let i=-3;i<=3;i++)f.beam(i*L*.109,0,.81+L*.089,1.14,L*(.18-.008*i*i),.25,'ivory')
  if(rigged){
   for(const [pos,H] of [[-.21,.5],[.11,.74]]){
    const U=pos*L
    bar(p(U,0,1),p(U,0,H*L),.4,'oak',.19,6)
    bar(p(U-.23*L,0,L*.212),p(U+.036*L,0,L*.212),.18,'oak')
    quad('staff',p(U-.215*L,0,L*.231),p(U-.033*L,0,.231*L),p(U-.033*L,0,L*(H-.052)),p(U-.213*L,0,L*(H-.14)))
    for(const b of pair)bar(p(U,b*.105*L,.12*L),p(U,0,H*L),.069,'bronze')
   }
   patch('trim',[p(.144*L,0,.254*L),p(.479*L,0,.173*L),p(.144*L,0,.695*L)],[0,1,2])
  }else for(const b of pair){
   bar(p(-.32*L,.04*b*L,.86+L*.082),p(.23*L,-.08*b*L,1.45+L*.11),.14,'oak')
   bar(p(.23*L,-.08*b*L,1.45+L*.11),p(.36*L,-.114*b*L,1.79+L*.116),.21,'umber',.58)
  }
 }
 function rods(f){
  f.beam(0,0,0,16,3.4,2.81,'oak')
  f.beam(0,0,2.81,16.44,3.9,.28,'gilt')
  f.beam(0,0,3.09,15.77,2.19,.98,'glaze')
  for(const j of pair)f.beam(j*7,0,3.14,.61,.77,10.8,'oak')
  f.beam(0,0,12.84,15,.9,.8,'oak')
  for(let i=-4;i<=4;i++){
   const q=i*1.26
   bar(f.point(q*.55,1.23,3.97),f.point(q*1.26,1.23,12.6+.84*cos(i)),.139,'umber',.041)
   bar(f.point(q*.63,1.24,4.81),f.point(q*.63,1.6,4.81),.37,'gilt',.37,6)
  }
 }
 function aquarium(cx){
  // Sixty-foot central rotunda, ten large tanks, two open approaches.
  for(const side of pair){
   for(let i=0;i<5;i++){
    const a=side*(36+i*27)*pi/180
    tankBay(a,39.21,12,14.61,5.49,true)
   }
   for(let i=0;i<7;i++)tankBay(side*(28+124*i/6)*pi/180,63.71,7,19.81,4.19,false)
  }
  function tankBay(a,r,depth,length,height,inner){
   const f=local(cx+r*cos(a),r*sin(a),a-pi/2),p=f.point
   const z=2.92,h=height+z
   f.beam(0,0,0,length,depth,z,'patina')
   f.beam(0,0,z-.31,length+.17,depth+.47,.31,'gilt')
   f.beam(0,0,z,length,depth,.15,'stone')
   f.beam(0,0,h,length+.16,depth+.4,.73,'oak')
   f.beam(0,0,h+.74,length+.42,depth+.71,.27,'gilt')
   f.beam(0,0,h+1,length,depth,inner?6.05:3,'patina')
   f.beam(0,0,h+(inner?7.05:4),length+.62,depth+.93,.49,'trim')
   if(inner)for(const b of pair){
    f.beam(0,b*6.17,h+3.94,length,.48,.31,'gilt')
    for(const j of [-1,0,1])fish(f,j*3.9,b*6.27,h+5.27,3.19,0xd9b468)
   }
   for(const j of pair){
    f.beam(j*(length/2-.32),0,z,.69,depth,height,'oak')
    if(inner||j<0){
     quad(tank,p(-length*.5,j*depth*.5,z),p(length*.5,j*depth*.5,z),
      p(length*.5,j*depth*.5,h),p(-length*.5,j*depth*.5,h))
     f.beam(0,j*(depth*.5+.04),h+2.41,6,.32,.91,'gilt')
     const A=p(0,j*(depth*.5+.13),h+2.41)
     block(A[0],A[1],A[2]-.31,5.73,.21,.62,'ivory',a-pi/2)
    }
   }
   if(!inner)f.beam(0,depth*.5-.18,z,length,.33,height,'tankBlue')
   else f.beam(0,0,z,length,.21,height,'tankBlue')
   for(const b of inner?pair:[-1]){
    for(let j=0;j<3;j++){
     const x=(j-1)*(length*.29),y=b*1.46
     stone(...p(x,y,z+.4),1.84,1.2,.78+random()*.61,choose([0x637558,0x405442,0x536563]),5)
     fan(...p(x,y,z+.59),1.4+random()*1.68,5)
     fish(f,x+1.25*random(),b*depth*.336,z+height*(.45+.35*random()),
      inner?2.47+random()*1.98:1.71+random()*1.48,choose([0xe2c392,0x9eb7ad,0xcf955d,0xd3d4a4,0xd96942]),j%2?1:-1)
    }
   }
  }
  turn(cx,0,[[13.02,-.18],[13.02,2.01],[13.41,2.1],[13.41,2.38],[12.22,2.38]],'stone',32)
  disk(cx,0,2.19,12.55,'water',32)
  for(let j=0;j<5;j++){
   const z=j*3.14
   stone(cx+.41*sin(j*2),0,3.23+z,7.13-.86*j,7.74-j,4.01,choose([0x656351,0x566440,0x566037]),9)
   fan(cx+3*cos(j*1.4),3*sin(j*1.4),z+5,3.3)
  }
  for(const s of pair)falls(cx+2.19*s,.2,14.76,cx+9.43*s,.29,2.32,3.21)
  for(let i=0;i<15;i++)fan(cx+9*cos(i*2.4),9*sin(i*2.4),2.11,1.56+random()*2.42,8)
  for(let i=0;i<24;i++){
   const t=i*2.39,r=8.61-.19*i,h=3.07+.49*i,x=cx+r*cos(t),y=r*sin(t)
   stone(x,y,h,2.39,2.36,1.92,choose([0x715e4b,0x667045,0x756e59,0x506035]),6)
   fan(x,y,h+1.34,1.47+random()*2.57,8)
  }
  for(let i=0;i<12;i++){
   const t=pi*i/6
   fish(local(cx+11.36*cos(t),11.36*sin(t),t+1.3),0,0,2.31,1.23,i%2?0xe4a44e:0xd75e26)
  }
  ring(cx,0,15.64,46.98,14.24,1.02,'ivory',36)
  for(let i=0;i<12;i++){
   const a=(i+.5)*pi/6
   post(cx+37.11*cos(a),37.11*sin(a),16.61,.88,19.49,'trim',.69,7)
  }
  ring(cx,0,35.82,39.27,4.6,1.87,'staff',36)
 }
 function fishExhibit(){
  // D1-1016/17 ground and gallery axes. Fishing boats, nets and cases
  // stand on islands between the central cross and the side galleries.
  for(const j of pair){
   const v=j*62.5
   block(0,v,18.7,380,30,1.36,'stone')
   for(const z of [18.18,21.31,23.51])block(0,j*47.5,z,378,.82,.56,'trim')
   for(let i=0;i<15;i++){
    const u=(i-7)*25.1
    if(i!==7){
     turn(u,47.86*j,[[2.04,0],[2.04,2.06],[1.33,2.34],[1.09,16.86],[2.27,18.22],[2.27,19.03]],'ivory',8)
     post(u,j*47.86,20,1.11,22.29,'trim',.78,7)
     block(u,j*59,20.13,14.31,4,5.79,'oak')
     block(u,j*56.96,22.18,13.32,.22,3.38,'glaze')
    }
    for(let q=-3;q<=3;q++)block(u+3.5*q,j*47.52,19.99,.24,.31,3.64,'bronze')
    if(Math.abs(u)>65){
     bar([u,j*76,40],[u,0,72.41],1.13,'umber')
     bar([u,j*47.77,39.32],[u,j*10,68],.7,'oak')
     bar([u,j*47.81,42],[u,0,42],.92,'ivory')
     bar([u,j*47.81,42],[u,j*47.81,52.4],.87,'oak')
    }
   }
   for(const s of pair){
    for(const i of [0,1]){
     if(i===1&&j<0&&s<0){newSouthWales();continue}
     const x=(58+78*i)*s
     vessel(x,29*j,i?34:41,i?.08*j:0,i===0)
     rods(local(x+30*s,j*28,j>0?pi:0))
     // Hanging nets behind the boats, on the edge of each long aisle.
     const f=local(x,43*j,0)
     for(let k=-8;k<=8;k++){
      for(const d of pair)bar(f.point(k*1.65,0,3),f.point(k*1.65+d*5.4,0,14),.057,'umber')
     }
     for(const z of [2.98,14])f.beam(0,0,z,37.1,.29,.28,'oak')
    }
   }
  }
  ring(0,0,74.33,65,5,2.7,'ivory',24)
  ring(0,0,36,65,4,2.67,'trim',24)
  for(let i=0;i<8;i++){
   const a=(i+.5)*pi/4
   post(63*cos(a),63*sin(a),0,1.56,75,'ivory',1.33,8)
  }
  // Radial cases in the western Angling Pavilion. The eastward aisle
  // deliberately continues to the center of the annex.
  const cx=99-w/2
  for(let i=0;i<12;i++){
   const a=pi*(i+.5)/6
   if(Math.abs(sin(a))<.29)continue
   const x=cx+53*cos(a),y=53*sin(a)
   rods(local(x,y,a+pi/2))
   post(x,y,13.47,1.05,34.11,'trim',.83,7)
   const f=local(cx+68*cos(a),68*sin(a),a+pi/2)
   f.beam(0,0,0,24,4,8,'oak')
   f.beam(0,2.06,2,22.64,.15,5.52,'tankBlue')
   for(let j=-1;j<=1;j++)fish(f,j*6,2.88,4.76,4.1,0xc8b896)
  }
  for(const s of pair)vessel(cx,s*28,41,.09*s,s>0)
  ring(cx,0,46.27,55,4.08,2.51,'trim',36)
  aquarium(-cx)
 }
 if(hort)gardens()
 else fisheries()
 finish()
 room.enter()
 if(hort)conservatory()
 else fishExhibit()
 finish()
}
