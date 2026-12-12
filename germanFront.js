// Manufactures interior. P2-008/009 and ML-GERMAN guide the front elevations.
// Local feet, u along the aisle and v into each exhibit. The 120 × 64 ft
// slices, palette, sculpture, arc radii, casework and room depths are inferred.
function buildGermanFront({T,box,drum,rod,put},x,y,angle,kind){
 const pair=[-1,1],pi=Math.PI,c=Math.cos(angle),s=Math.sin(angle)
 const at=(u,v)=>[x+c*u-s*v,y+s*u+c*v]
 const block=(u,v,z,w,d,h,m='staff',a=0)=>box(...at(u,v),z,w,d,h,m,angle+a)
 const place=(g,u,v,z,m,a=0)=>put(g,...at(u,v),z,m,angle+a)
 const post=(u,v,z,r,h,m,t=r,n=8)=>drum(...at(u,v),z,r,h,m,t,n)
 const stem=(u,v,z,U,V,Z,r,m,t=r)=>rod(...at(u,v),z,...at(U,V),Z,r,t,m)
 const bead=(u,v,z,w,d,h,m)=>place(new T.SphereGeometry(1,8,5).scale(w,h,d),u,v,z,m)
 const turn=(u,v,z,p,m,n=8)=>place(new T.LatheGeometry(p.map(([a,b])=>new T.Vector2(a,b)),n),u,v,z,m)
 function relief(u,v,z,p,d,m,a=0){
  const g=new T.ExtrudeGeometry(new T.Shape(p.map(([i,j])=>new T.Vector2(i,j))),{bevelEnabled:false,depth:d})
  g.setIndex(Array.from({length:g.attributes.position.count},(_,i)=>i))
  place(g.translate(0,0,-d/2),u,v,z,m,a)
 }
 function sweep(u,v,z,p,r,m,n=12){
  const path=new T.CatmullRomCurve3(p.map(([i,j,k=0])=>new T.Vector3(i,j,-k)))
  place(new T.TubeGeometry(path,n,r,4,false),u,v,z,m)
 }
 // Carve the opening completely through the spandrel. A second arch
 // follows the soffit as a projecting archivolt.
 function arch(u,v,z,w,h,top,d,m='staff',a=0){
  const curve=(W,H)=>Array.from({length:17},(_,i)=>[W*Math.cos(pi*i/16),H*Math.sin(pi*i/16)])
  relief(u,v,z,[...curve(w,h),[-w,top],[w,top]],d,m,a)
  const shift=d/2+.06
  relief(u+Math.sin(a)*shift,v-Math.cos(a)*shift,z,[...curve(w,h),...curve(w+.59,h+.54).reverse()],.28,'trim',a)
 }
 function plaque(u,v,z,w,h,m='ivory'){
  block(u,v+.14,z-h/2,w,.26,h,'gilt')
  block(u,v+.025,z-h/2+.11,w-.24,.05,h-.22,m)
 }
 function eagle(u,v,z,k){
  post(u,v,z,.84*k,.7*k,'gilt',.5*k)
  bead(u,v,z+1.7*k,.68*k,.51*k,1.24*k,'gold')
  for(const b of pair){
   const wing=[[.25,1],[1.48,1.5],[2.66,2.7],[1.74,2.38],[3.36,3.5],[2.2,3.12],
    [3.87,4.45],[2.56,3.95],[3.94,5.14],[2.47,4.7],[1.12,3.81],[.76,2.75],[.23,2.53]]
   relief(u,v,z,wing.map(([i,j])=>[i*k*b,j*k]),.32*k,'gold')
   stem(u+b*.51*k,v,z+.38*k,u+b*.25*k,v,z+1.3*k,.095*k,'gold',.23*k)
  }
  bead(u-.19*k,v,z+3.03*k,.43*k,.38*k,.53*k,'gold')
  stem(u-.39*k,v,z+3.07*k,u-1.02*k,v-.19*k,z+2.87*k,.25*k,'gold',.03*k)
 }
 // Rear wall cases give the open arches a second plane of detail.
 function rooms(v,h){
  block(0,63.5,0,120,1,h,'ivory')
  block(0,(v+63)/2,h-.9,120,63-v,.9,'stone')
  for(const b of pair)block(59.45*b,(v+63)/2,0,1.1,63-v,h-.9,'ivory')
  for(let u=-48;u<=48;u+=16){
   block(u,61.5,0,15,3,11,'oak')
   block(u,59.84,2.65,13.8,.36,7.33,'glass')
   for(const z of [2.5,6,9.94,10.8])block(u,59.71,z,14.9,.52,.18,'gilt')
   for(const i of [-1,0,1])block(u+6.8*i,59.54,2.6,.23,.28,7.36,'umber')
   block(u,53.4,0,12,3,2.54,'oak')
   block(u,53.4,2.54,12.26,3.17,.26,'gilt')
   block(u,53.4,2.8,11.9,2.93,1.73,'glaze')
   block(u,53.4,4.53,12.13,3.11,.12,'gilt')
  }
 }
 if(kind==='austria'){
  // D1 lines 13201–04. High central crown, eagle-topped end aedicules,
  // open corner scrolls, arched galleries and the AUSTRIA tablets.
  rooms(26,15.7)
  for(const b of pair){
   const end=54*b
   block(end,13,0,12,26,16.6,'staff')
   for(let i=1;i<9;i++)block(end,-.025,i*1.74,12,.06,.047,'stone')
   for(const h of [0,14.86,15.4,16.64])block(end,13,h,12.86,26.84,.38,h===15.4?'stone':'trim')
   block(end,-.14,0,6,.37,8.56,'stone')
   for(const i of pair){
    block(end+i*1.29,-.35,0,2.56,.21,8.04,'soffit')
    block(end+i*1.29,-.49,2.58,2.09,.13,5,'glass')
    block(end+i*1.29,-.49,.44,2.09,.13,1.71,'umber')
   }
   plaque(end,-.33,10.71,7.4,1.82)
   bead(end,-.28,15.23,2.22,.46,2.43,'gilt')
   bead(end,-.57,15.22,1.42,.31,1.74,'wine')
   block(end,-.91,14.87,2.62,.15,.6,'trim')
   for(const i of pair)for(const j of pair){
    sweep(end,6.5,17,[[4.8*i,0,4.8*j],[5.17*i,1.99,5.17*j],[2.51*i,5.14,2.51*j],[1.48*i,8.34,1.48*j]],.46,'trim',9)
    block(end+i*4.8,6.5+j*4.8,16.96,1.85,1.85,.79,'staff')
   }
   block(end,6.5,25.1,4.45,4.45,.71,'trim')
   turn(end,6.5,25.81,[[2,0],[1.23,.45],[.68,1.92],[.34,2.37]],'staff')
   bead(end,6.5,28.6,.92,.92,.92,'gold')
   eagle(end,6.5,29.3,.9)
   for(const i of [20,40]){
    const u=b*i
    arch(u,1.86,8.94,8,3.9,6.73,2.47)
    plaque(u,.24,13.8,8.74,1.69,'staff')
    for(const z of [.15,2.07,2.48])block(u,1.85,z,16,1.1,.33,'stone')
    for(let j=-7;j<=7;j+=1.4)turn(u+j,1.85,.48,[[.28,0],[.14,.61],[.29,1.14],[.17,1.59]],'trim',6)
    for(const j of pair){
     const t=u+j*8.59
     block(t,1.86,0,1.3,2.54,12.6,'staff')
     block(t,1.86,0,1.95,3.25,2.5,'stone')
     block(t,1.86,2.5,2.21,3.52,.39,'trim')
     post(t,.83,2.89,.68,5.45,'trim',.53)
     post(t,.83,8.34,.75,.6,'gilt',.86)
     block(t,1.86,8.94,2,3.16,.38,'trim')
    }
   }
   block(30*b,1.86,9.55,4,2.5,6.12,'staff')
   block(30*b,1.86,0,2.3,1.5,9.56,'staff')
   for(const z of [14.79,15.55])block(30*b,1.86,z,36,3.21,.34,'trim')
  }
  // Main square canopy with openings on all four sides.
  for(const b of pair)for(const i of pair){
   const u=10.42*b,v=12+10.42*i
   block(u,v,0,3.4,3.4,24.35)
   for(let j=1;j<=8;j++)block(u,v,j*1.47,3.46,3.46,.06,'stone')
   for(const z of [0,2.3,12.53,13.19,23.99,24.64])block(u,v,z,4.18,4.18,.59,z===12.53?'stone':'trim')
   post(u,v,25.2,1.14,1.42,'stone',.72)
   bead(u,v,26.9,.79,.79,.96,'gilt')
  }
  for(const a of [0,pi/2,pi,pi*1.5]){
   const u=10.42*Math.sin(a),v=12-10.42*Math.cos(a)
   arch(u,v,13.43,8.72,7.88,10.92,3.4,'staff',a)
   for(const z of [23.99,24.64,26.87])block(u,v,z,20.95,3.88,.49,'trim',a)
   for(let j=-8;j<=8;j+=1.45)post(u+Math.cos(a)*j,v+Math.sin(a)*j,25.13,.28,1.74,'staff',.21,6)
  }
  plaque(0,-.36,23.15,13.79,2.23,'staff')
  // Carved figures at the ends of the balustrade, each holding a wreath.
  for(const b of pair){
   const u=b*10.42
   turn(u,1.45,26.75,[[.99,0],[.85,.31],[.51,1.04],[.72,1.69],[.45,2.18],[.67,2.89],[.32,3.34]],'trim')
   bead(u,1.41,30.56,.39,.42,.56,'trim')
   for(const j of pair){
    const arm=u+j*1.16
    stem(u+j*.45,1.44,29.74,arm,1.17,29.76+b*j*.54,.21,'trim',.18)
    stem(arm,1.17,29.76+b*j*.54,arm+j*.58,1.23,30.63+b*j*1.25,.18,'trim',.12)
    relief(u,1.8,29.25,[[.29,0],[1.47,.58],[2.41,1.45],[1.48,1.11],[2.53,2.24],
     [1.5,1.63],[2.18,2.93],[1.34,2.47],[.75,1.64],[.33,.61]].map(([w,z])=>[w*j,z]),.28,'staff')
   }
   place(new T.TorusGeometry(.56,.12,5,12),u+b*1.74,1.23,32.32,'gilt')
   for(const i of [20,40]){
    const t=i*b
    for(const j of pair){
     sweep(t,.32,13.18,[[0,0],[1.38*j,-.51],[2.68*j,-.29],[3.12*j,.28]],.095,'gilt',8)
     sweep(t,.34,9.17,[[j*7.4,0],[j*7.22,1.7],[j*6.13,2.46],[j*6.34,1.62]],.135,'gilt',9)
    }
    bead(t,.18,12.99,.45,.29,.48,'gold')
   }
  }
  for(const i of pair)for(const j of pair){
   const points=[[10.4,0],[7.29,2.36],[5.88,6.18],[4.34,9.51],[1.02,12.48]]
   const curve=points.map(([w,h])=>[i*w,h,j*w])
   sweep(0,12,27.26,curve,.99,'staff',16)
   sweep(0,12,27.26,curve.map(([u,z,v])=>[1.078*u,z+.5,1.078*v]),.23,'gilt',16)
  }
  for(const b of pair){
   sweep(0,12,27.26,[[-6.2,5.9,6.2*b],[-3.45,8.07,5.12*b],[0,7.36,4.69*b],[3.45,8.07,5.12*b],[6.2,5.9,6.2*b]],.42,'trim',20)
   sweep(0,12,27.26,[[6.2*b,5.9,-6.2],[4.6*b,7.46,0],[6.2*b,5.9,6.2]],.44,'trim',16)
  }
  turn(0,12,37.81,[[3.19,0],[2.46,1.86],[2.89,2.54],[2.12,3.32],[2.28,3.59]],'trim',12)
  post(0,12,41.4,2.44,.78,'gold',2.81,16)
  bead(0,12,43,2.65,2.65,2.2,'wine')
  for(let j=0;j<8;j++){
   const a=pi*j/4
   sweep(0,12,42.08,[2.63,3.02,1.96,0].map((r,i)=>[r*Math.cos(a),[0,1.64,2.74,3.41][i],r*Math.sin(a)]),.17,'gold',8)
  }
  bead(0,12,45.8,.47,.47,.47,'gold')
  block(0,12,46.09,.24,.24,1.4,'gold')
  block(0,12,46.85,1.17,.24,.24,'gold')
  return
 }
 // D1 lines 14273–89. Two open iron gates before the arc of the
 // German exhibit. The water group belongs to the separate fountain.
 rooms(37,16)
 function gate(u){
  for(const i of pair){
   const U=u+i*7.96
   block(U,.6,0,.67,1.16,16.14,'iron')
   post(U,.6,16.14,.56,1.22,'iron',.14)
   for(const z of [.14,3.01,13.59,14.18])block(U,.6,z,.92,1.48,.33,'iron')
   for(const h of [0,1.27]){
    sweep(u,.58,13.74+h,[[0,4.23],[1.88*i,3.46],[4.64*i,.62],[7.71*i,0]],.26,'iron',12)
   }
   for(const j of [-1,1])sweep(u,.51,2.93+j*.31,[[0,.96],[2*i,1.48],[4.32*i,.22],[7.8*i,0]],.13,'iron',10)
   for(const [z,w,k,flip] of [[18,5.8,.98,1],[19.43,2.3,.88,-1],[14.62,3.29,.91,1],[5.09,3.02,.72,-1],[1.74,5.48,.59,1]]){
    const curl=[[1.94,-2.55],[.65,-1.96],[-1.39,-.29],[-1.13,1.34],[.51,1.95],[1.28,.92],[.73,.04],[-.16,.09],[-.39,.88],[.24,.98]]
    sweep(u+i*w,.27,z,curl.map(([a,b])=>[a*i*flip*k,b*k]),.124,'iron',23)
   }
   sweep(u,.5,15,[[0,8.19],[1.51*i,6.34],[2.2*i,2.57],[5.74*i,.38],[7.76*i,1.77]],.14,'iron',14)
   for(const z of [3.09,15.96,18.54])post(u+i*5.93,.46,z,.29,.82,'gilt',.01,5)
   // Narrow pierced side panels within the larger scrolls.
   for(const h of [3.3,6.74,10.18]){
    sweep(u+i*6.77,.31,h,[[-.57,0],[.48,.68],[.52,1.64],[-.57,2.32],[-.47,3.01],[.49,3.44]],.105,'iron',12)
    sweep(u+i*6.77,.32,h,[[.58,0],[-.48,.68],[-.52,1.64],[.57,2.32],[.47,3.01],[-.49,3.44]],.09,'iron',12)
   }
   sweep(u,.24,20.33,[[0,3.82],[1.44*i,2.59],[1.68*i,1.52],[1.07*i,.73],[.6*i,1.3],[1*i,1.57]],.127,'iron',16)
  }
  for(let j=-9;j<=9;j++){
   const t=Math.abs(j/10),height=14+3.86*(1-t)**2
   block(u+j*.79,.57,.53,j?.115:.33,.24,height-.53,'iron')
   if(j%2===0)post(u+j*.79,.57,height,.21,.73,'iron',.02,5)
  }
  for(const h of [.11,.57])block(u,.5,h,16,.56,.31,'iron')
  for(const z of [2.13,16.44,20.55]){
   place(new T.TorusGeometry(1.17,.16,4,14).scale(1,1.21,1),u,.34,z,'iron')
   bead(u,.18,z,.57,.22,.88,'gilt')
  }
  block(u,.57,17,.32,.28,7.1,'iron')
  post(u,.57,23.19,.54,1.52,'iron',.015)
 }
 for(const i of pair)gate(17*i)
 function rail(u,width){
  block(u,.78,0,width,1.55,2.58,'stone')
  for(const z of [.04,2.54])block(u,.78,z,width,1.92,.34,'trim')
  for(let j=1;j<width;j++)block(u-width/2+j,.73,2.88,.12,.17,3.73,'iron')
  for(const z of [3.04,6.26,6.64])block(u,.73,z,width,.27,.19,'iron')
  const n=Math.round(width/7)
  for(let j=0;j<=n;j++){
   const t=u-width/2+width*j/n
   block(t,.73,2.85,.28,.33,4.66,'iron')
   post(t,.73,7.5,.24,.8,'gilt',.04,5)
   if(j<n)sweep(t,.76,7.5,[[0,0],[width/n/2,-1.06],[width/n,0]],.087,'iron',8)
  }
 }
 rail(0,17.2)
 for(const b of pair){
  rail(36.7*b,23)
  // End returns with open arches and a stone-capped parapet.
  const u=54*b
  for(const j of pair){
   block(u+4.99*j,3,0,2,5.9,16,'ivory')
   post(u+4.99*j,.39,1,.66,9.06,'trim',.54)
  }
  arch(u,3,9.91,4,3.15,6.09,5.9,'ivory')
  for(const z of [14.71,16.01])block(u,3,z,12.54,6.78,.44,'trim')
  block(59.5*b,21.5,0,1,31,16,'ivory')
  block(u,21.5,15.18,11,31,.82,'stone')
  // End towers. The upper lanterns are open on all sides.
  const t=38*b
  for(const i of pair)for(const j of pair){
   const U=t+i*4.74,V=14+j*4.74
   block(U,V,0,2.82,2.82,2.14,'stone')
   turn(U,V,2.14,[[1.43,0],[1.43,.44],[1.12,.68],[.92,1.36],[.77,10.38],[1.14,10.74],[1.33,11.35]],'trim',10)
   post(U,V,12.33,.92,.41,'gilt')
   block(U,V,13.49,2.89,2.89,.54,'trim')
   for(const d of pair){
    const face=new T.CylinderGeometry(.49,.49,.42,9).rotateX(pi/2)
    place(face,U+.92*d,V+1.05*j,13.17,'gilt')
    place(new T.CylinderGeometry(.27,.27,.48,8).rotateX(pi/2),U+.92*d,V+1.05*j,13.17,'ivory')
   }
  }
  block(t,14,14.03,12.36,12.36,4.94,'staff')
  for(const z of [14,14.54,18.8])block(t,14,z,13.62,13.62,.57,'trim')
  bead(t,7.57,16.91,1.93,.49,1.92,'gilt')
  bead(t,7.27,16.91,1.52,.41,1.48,'bronze')
  for(const i of pair)for(const j of pair){
   const U=t+i*2.88,V=14+j*2.88
   block(U,V,19.37,1.58,1.58,7.59,'staff')
   post(U,V,19.37,.96,6.8,'trim',.79)
   post(U,V,25.72,.98,.66,'gilt',1.14)
  }
  for(const a of [0,pi/2,pi,pi*1.5]){
   arch(t+Math.sin(a)*2.88,14-Math.cos(a)*2.88,26.28,2.11,1.84,2.44,1.58,'ivory',a)
  }
  block(t,14,28.72,8.47,8.47,.63,'trim')
  const roof=[[5.84,0],[4.13,1.12],[3.23,2.91],[2.89,4.17]].map(([w,h])=>new T.Vector2(w,h))
  place(new T.LatheGeometry(roof,4),t,14,29.35,'patina',pi/4)
  block(t,14,33.48,4.43,4.43,.48,'trim')
  post(t,14,33.96,1.48,1.49,'ivory',.88)
  bead(t,14,35.63,.93,.93,.79,'gold')
  eagle(t,14,36.31,1.29)
  // A quarter-circle gallery connects the towers to the central arch.
  const R=38*Math.SQRT2,first=Math.asin(12/R),step=(pi/4-first)/6
  for(let i=0;i<6;i++){
   const a=b*(first+(i+.5)*step),U=R*Math.sin(a),V=R*Math.cos(a)-24
   block(U,V,11.72,5.48,7.4,2.31,'ivory',-a)
   for(const h of [11.56,13.99,15.74])block(U,V,h,5.51,8.34,.38,'trim',-a)
   block(U,V,14.32,5.2,.96,1.46,'stone',-a)
   if(i%2===0){
    post(U,V,0,1.42,1.83,'stone')
    post(U,V,1.83,1,9.21,'trim',.75)
    post(U,V,11.04,.94,.52,'gilt',1.29)
   }
  }
 }
 // Rear crest seen above the central domed arch in ML-GERMAN.
 for(const b of pair){
  const u=b*8.18
  block(u,35,0,3.56,4.46,5,'ivory')
  post(u,35,5,1.38,28.75,'trim',1.12,12)
  post(u,35,32.28,1.49,1.55,'gilt',1.93,12)
  block(u,35,33.82,4.26,5.2,1.11,'trim')
  for(const i of pair){
   const t=11.53*b+1.07*i
   post(t,28.46,0,1.24,1.94,'stone')
   post(t,28.46,1.94,.88,11.89,'staff',.73)
   post(t,28.46,13.83,.96,.68,'gilt',1.07)
  }
  block(b*11.46,29.74,14.51,4.74,5.88,1.42,'trim')
  sweep(0,26.73,15.76,[[b*2.7,7.83],[b*6.25,5.11],[b*10.33,1.35],[b*12.6,1.13],[b*12.27,2.62],[b*11.37,2.11]],.37,'gilt',17)
 }
 arch(0,29.74,15.93,10,7.42,8.17,5.07,'ivory')
 place(new T.SphereGeometry(1,20,8,0,2*pi,0,pi/2).scale(10.77,6.79,8.8),0,31.88,24.1,'patina')
 post(0,31.88,30.83,2.52,.87,'gold',2.1,12)
 bead(0,31.88,32.32,.93,.93,1.26,'gilt')
 bead(0,26.94,23.77,2.46,.57,2.23,'gold')
 bead(0,26.51,23.77,1.67,.43,1.68,'ivory')
 block(0,35,34.92,19.42,5.61,3.91,'ivory')
 plaque(0,31.96,36.7,14.49,2.86,'stone')
 block(0,35,38.81,20.88,6.47,.7,'trim')
 block(0,35,39.51,17.83,5.52,.41,'gilt')
 eagle(0,35,39.92,1.86)
}
