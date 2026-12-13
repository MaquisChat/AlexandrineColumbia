// Western exhibition fronts in local feet. u runs north along the facade,
// v faces east toward the court or lagoon. The room frame takes these in reverse.
function buildWestHall({T,mats,box,put,drum,oval},kind,x,y,a,w,d,h,room){
 const pi=Math.PI,pair=[-1,1],end=d/2,front=w/2
 const xy=(u,v)=>room.at(v,u)
 const block=(u,v,z,len,depth,height,key='staff')=>box(...xy(u,v),z,depth,len,height,key,a)
 function line(u,v,z,U,V,Z,r,key){
  const axis=new T.Vector3(V-v,Z-z,u-U)
  const beam=new T.BoxGeometry(2*r,axis.length(),2*r)
  beam.applyQuaternion(new T.Quaternion().setFromUnitVectors(new T.Vector3(0,1,0),axis.normalize()))
  put(beam,...xy((u+U)/2,(v+V)/2),(z+Z)/2,key,a)
 }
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
 // Model freestanding walls around the through route. The eastern
 // curtain leaves a full-height opening for each triumphal entrance.
 const post=(u,v,z,r,h,m,t=r,n=8)=>drum(...xy(u,v),z,r,h,m,t,n)
 const place=(g,u,v,z,m,b=pi/2)=>put(g,...xy(u,v),z,m,a+b)
 const disc=(u,v,z,r,m,b=pi/2)=>place(new T.CircleGeometry(r,16),u,v,z,m,b)
 const lamp=(u,v,z,H)=>{
  block(u,v,z,.23,.23,H-z,'bronze')
  post(u,v,z-.4,1.5,.55,'gilt',.82)
  place(new T.SphereGeometry(1.35,8,5),u,v,z-1.4,'bulb')
 }
 function enclosure(open,H,m='staff',edge=front){
  block(0,1-edge,-.2,d,2,H+.2,m)
  for(const k of pair){
   block(k*(end-1),0,-.2,2,2*edge,H+.2,m)
   block(k*(end+open)/2,edge-1,-.2,end-open,2,H+.2,m)
  }
 }
 function column(u,v,z,H,r,key='trim'){
  block(u,v,z,r*2.7,r*2.7,1.25,'stone')
  post(u,v,z+1.25,r,H-3.25,key,.81*r)
  post(u,v,z+H-2,.85*r,1.25,'gilt',1.29*r)
  block(u,v,z+H-.75,r*2.66,r*2.66,.75,'ivory')
 }
 // Curved opening cut into a rectangular face. The intrados extends
 // back into the building, so the depth reads from a moving camera.
 function vault(u,v,z,r,H,depth,m,b=pi/2,n=16){
  const p=[],idx=[]
  for(let j=0;j<=n;j++){
   const t=pi*j/n,x=r*Math.cos(t),y=r*Math.sin(t)
   p.push(x,y,0,x,H,0,x,y,-depth)
   const k=3*j
   if(j)idx.push(k-3,k-2,k,k-2,k+1,k,k-3,k,k-1,k-1,k,k+2)
  }
  face(p,idx,u,v,z,m,b)
 }
 // One small atlas per hall. Top half is reserved for the clock face,
 // embroidered textile or the ornamental lunette above the Golden Door.
 const atlas='hallPrint_'+kind
 const titles={
  terminal:['TICKETS','LUNCH ROOM','CHECK ROOM','WAITING ROOM'],
  transport:['TRANSPORTATION','LOCOMOTIVES','CARRIAGES','GERMANY'],
  woman:['CERAMICS','EMBROIDERIES','APPLIED ARTS','TAPESTRIES']
 }[kind]
 if(typeof document!=='undefined'&&mats){
  const sheet=document.createElement('canvas')
  sheet.width=1024;sheet.height=1024
  const g=sheet.getContext('2d'),gold='#efd08c',ink='#2c2322'
  g.fillStyle=kind==='terminal'?ink:kind==='woman'?'#512433':'#314747'
  g.fillRect(0,0,1024,1024)
  g.textAlign='center';g.textBaseline='middle'
  g.strokeStyle=gold;g.fillStyle=gold;g.lineWidth=4
  titles.forEach((t,i)=>{
   const y=512+i*128
   g.strokeRect(10,y+9,1004,110)
   g.strokeRect(16,y+15,992,98)
   g.font='bold 78px Georgia,serif'
   g.fillText(t,512,y+69,956)
  })
  if(kind==='terminal'){
   g.translate(512,256);g.scale(2,1);g.fillStyle='#fff3ca'
   g.beginPath();g.arc(0,0,235,0,2*pi);g.fill()
   g.fillStyle=ink;g.font='bold 56px Georgia,serif'
   for(const label of ['XII','I','II','III','IIII','V','VI','VII','VIII','IX','X','XI']){
    g.fillText(label,0,-177)
    for(let i=0;i<5;i++){g.fillRect(-2,-224,4,i?9:20);g.rotate(pi/30)}
   }
  }else{
   g.fillStyle=kind==='woman'?'#214245':'#763b2e'
   g.fillRect(0,0,1024,512)
   if(kind==='transport')g.scale(.33334,.33334)
   const rows=kind==='woman'?3:9
   for(let j=0;j<rows;j++)for(let i=0;i<rows*2;i++){
    g.save();g.translate(85+171*i,85+171*j)
    g.strokeStyle=gold;g.strokeRect(-79,-79,158,158)
    for(let k=0;k<12;k++){
     g.fillStyle=k%2?'#ba7545':gold
     g.beginPath();g.ellipse(0,40,11,32,0,0,2*pi);g.fill()
     g.rotate(pi/6)
    }
    g.fillStyle='#e9ddc4';g.beginPath();g.arc(0,0,18,0,2*pi);g.fill()
    g.restore()
   }
  }
  const map=new T.CanvasTexture(sheet)
  map.colorSpace=T.SRGBColorSpace
  mats[atlas]=new T.MeshStandardMaterial({map,side:T.DoubleSide,roughness:.77})
 }
 function print(u,v,z,w,h,i=-1,b=pi/2,g=new T.PlaneGeometry(w,h)){
  const uv=g.attributes.uv
  for(let j=0;j<uv.count;j++)uv.setY(j,i<0? .502+.496*uv.getY(j):.377-.125*i+.121*uv.getY(j))
  place(g,u,v,z,mats?.[atlas]?atlas:'ivory',b)
 }
 function bench(u,v,z,len){
  block(u,v,z+1.6,len,2.8,.38,'oak')
  block(u,v-1.2,z+2,len,.24,2.24,'umber')
  for(const k of pair)block(u+k*(len/2-1.1),v,z,.42,2.6,2,'oak')
 }
 if(kind==='transport'){
  // D1 120979–121007, P2-039 and 041. Three roof divisions,
  // arcaded clerestory, central Golden Door and a 165 ft cupola.
  enclosure(70,54,'clay')
  for(const k of pair){
   block(k*(end+70)/2,front,0,end-70,1,7,'wine')
   block(0,k*93.5,53,d,63,2.5,'roof')
   block(0,k*front,51,d+2,2,3.5,'gilt')
   block(0,k*63,54,d-10,2,30,'wine')
   block(0,k*63,82,d-7,4,3,'gilt')
   block(k*(end-6),0,54,2,126,31,'wine')
  }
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
  // Broad entrance with stepped gilded rings, the painted lunette,
  // stylised rosettes, tablet jambs and a recessed 40-foot opening.
  for(const k of pair){
   block(k*45,front+2,-.2,50,7,19,'wine')
   block(k*45,front+5.6,1,47,1,16,'gilt')
   block(k*44,front+6.3,3,37,1,12,'gold')
   print(k*44,front+6.9,9,33,10)
   column(k*20.7,front+1,-.15,18.3,1.6,'gold')
  }
  block(0,front+1,18,140,7,69,'wine')
  block(0,front+4.6,18,133,.5,61,'gilt')
  print(0,front+5,48.4,129,60)
  arch(0,front+5.25,18,55,55,'oak',pi/2,40)
  for(let i=0;i<6;i++){
   const r=54-6.5*i,depth=8.1-i*.49
   arch(0,front+depth-.3,18,r,5,i%2?'gilt':'gold',pi/2,40)
   arch(0,front+depth,18,r,1,'gold',pi/2,40)
   for(let j=0;j<27-i*3;j++){
    const t=pi*(j+.5)/(27-i*3)
    const u=(r-2.9)*Math.cos(t),z=18+(r-2.9)*Math.sin(t)
    place(new T.CircleGeometry(1.68,6).rotateZ(t),u,front+depth,z,'wine')
    place(new T.CircleGeometry(1.23,4).rotateZ(t),u,front+depth+.1,z,'gold')
   }
  }
  print(0,front+5.6,18,0,0,-1,pi/2,new T.CircleGeometry(16,30,0,pi))
  block(0,front+4,16.7,42,6,2.1,'gold')
  block(0,front+3,79,145,12,3,'gold')
  block(0,front+3,87,138,10,2.5,'patina')
  for(let j=-11;j<=11;j++)block(6*j,front+8,82,2.7,1.6,4.9,'gold')
  for(const k of pair){
   block(k*63,front+5,0,17,9,21,'wine')
   post(k*63,front+5,21,4.5,4,'gold',2,10)
   for(let i=0;i<13;i++){
    const u=k*(70+(i+1)*(end-70)/14)
    disc(u,front+1.7,43,2.9,'ivory')
    for(const t of pair)place(new T.BoxGeometry(8.7,1.3,.55).rotateZ(t*.48),u+3.7*t,front+1.65,45,'ivory')
   }
  }
  for(const [z,r,height,m,t] of [[85,46,25,'wine',46],[110,48,4,'gold',48],
    [114,39,18,'patina',39],[132,45,4,'gilt',45],[136,27,13,'wine',27],[149,30,16,'gold',3]])
   drum(x,y,z,r,height,m,t,12)
  for(let i=0;i<16;i++){
   const t=i*pi/8
   for(const [r,z,h] of [[39,114,18],[27,136,13]])
    drum(...xy(r*Math.sin(t),r*Math.cos(t)),z,1.5,h,'ivory',1.5,6)
  }
  room.enter()
  // D1 pp. 783–785. Two column rows, side galleries and clerestory.
  for(const k of pair){
   block(0,k*93,29,955,61,2,'planks')
   block(0,k*62,29,955,2,3,'gilt')
   block(0,k*62,34.6,955,.7,.68,'bronze')
   block(0,k*62,50,955,3,4,'gilt')
   for(let j=-10;j<10;j++){
    const u=(j+.5)*47
    column(u,k*62,-.15,29.3,2.1,'wine')
    column(u,k*62,31,19,1.45,'patina')
    block(u,k*62,31,.45,.45,4,'bronze')
    block(u,k*93,53,2,61,1.5,'soffit')
    block(u,k*61,56,1.4,1.1,28,'iron')
    block(u,k*61,67,1.5,.8,10,'skylight')
    line(u,0,93,u,k*63,83,.52,'bronze')
    line(u,0,80,u,k*63,80,.43,'bronze')
    line(u,0,80,u,k*32,87,.33,'bronze')
    line(u,k*32,87,u,k*62,80,.34,'bronze')
    if(k>0)lamp(u,0,64,92)
   }
   for(let j=-27;j<=27;j++){
    const u=j*16.8
    block(u,k*61.5,59,11.9,.4,10,'skylight')
    arch(u,k*61.2,69,5.95,5.95,'skylight',-k*pi/2,8)
    block(u,k*61,59,.5,.6,15.9,'gilt')
   }
   for(let j=-8;j<=8;j++){
    if(j===0&&k>0)continue
    const u=54*j
    block(u,122*k,4,42,.9,43,'wine')
    block(u,121*k,7,37,.9,38,'clay')
    block(u,120*k,11,32,.9,29,'dayGlass')
    for(const q of [-9,0,9])block(u+q,119*k,11,1,1,29,'bronze')
   }
  }
  // Facing display engines in the central nave. Wheels are flanged
  // discs with a connecting rod. No specific engine number is assumed.
  function engine(u,k,i){
   const enamel=['patina','wine','midnight'][i%3]
   const car=(v,z,len,depth,height,m)=>block(u,k*v,z,len,depth,height,m)
   const boiler=(v,z,r,len,m)=>place(new T.CylinderGeometry(r,r,len,12).rotateZ(pi/2),u,k*v,z,m,0)
   car(39,.05,12,38,.44,'oak')
   for(const t of pair)block(u+t*2.4,k*39,.5,.38,38,.58,'iron')
   car(39,4.1,8.2,34,1.25,enamel)
   boiler(35,8.35,3.28,23,'iron')
   for(const v of [23.5,29,39,46])boiler(v,8.35,3.44,.57,'gilt')
   post(u,k*27,11,1.15,4.7,'iron',1.7)
   post(u,k*27,15.7,1.88,.63,'gilt')
   post(u,k*38,11,1.7,3.15,enamel,1.39)
   post(u,k*38,14,1.54,.86,'gilt',.79)
   car(50,5.2,10,9,8,enamel)
   car(50,13.2,11,10,.64,'oak')
   car(21.5,4,11,2,.75,'gilt')
   car(22.7,10,1.95,1.9,1.95,'bulb')
   for(const q of [-4,-2,0,2,4])line(u+q,k*21.5,4.4,u+q*.67,k*18,1.2,.18,'iron')
   for(const s of pair){
    block(u+s*5,k*50,8,.37,6.7,4,'dayGlass')
    block(u+s*2.7,k*45.44,9,3,.33,3.6,'dayGlass')
    for(const v of [26,34,41,49]){
     const r=v===34||v===41?3.26:2
     place(new T.CylinderGeometry(r,r,.57,10).rotateX(pi/2),u+4*s,k*v,r+.61,'iron',0)
     disc(u+4.31*s,k*v,r+.61,r*.75,enamel,s>0?pi:0)
     disc(u+4.33*s,k*v,r+.61,.64,'gilt',s>0?pi:0)
    }
    block(u+4.5*s,k*37,3.6,.37,18,.42,'ivory')
   }
  }
  // PH-FRENCH-WHEELS. The Shepps' frontal view shows an open arch
  // beneath the center stack. Pair the wheels along receding axles.
  function frenchRailwayWheels(u,v){
   const rim=(x,y,z,r,thick,key)=>place(new T.TorusGeometry(r,thick,5,24),u+x,v+y,z,key)
   const hub=(x,y,z,r,len,key)=>place(new T.CylinderGeometry(r,r,len,14).rotateX(pi/2),u+x,v+y,z,key)
   function axle(x,z,r,n,key,d=0){
    hub(x,d-2.5,z,.24,7.4,'bronze')
    for(const y of [d,d-5]){
     rim(x,y,z,r,.21,'iron')
     rim(x,y+.16,z,r+.035,.063,'stone')
     if(n===0){
      hub(x,y,z,r-.1,.26,key)
      for(let i=0;i<12;i++){
       const t=2*pi*i/12
       hub(x+(r-.39)*Math.cos(t),y+.17,z+(r-.39)*Math.sin(t),.065,.13,'iron')
      }
     }else for(let j=0;j<n;j++){
      const t=j*pi/n
      place(new T.BoxGeometry(2*r,.17,.18).rotateZ(t),u+x,v+y,z,key)
     }
     hub(x,y,z,.59,.62,key)
     hub(x,y+.33,z,.42,.14,'gilt')
    }
   }
   for(const k of pair){
    for(const j of [0,-5]){
     block(u+6*k,v+j,.01,6,1,.55,'oak')
     block(u+11.75*k,v+j,.01,4,1,.55,'oak')
     line(u+7.5*k,v+j-.45,2,u,v+j-.45,16,.17,'iron')
     line(u+12*k,v+j-.45,3,u+3.8*k,v+j-.45,11,.14,'iron')
    }
    axle(k*6,3.88,3.15,9,'iron')
    axle(k*11.8,3.15,2.38,5,'iron')
    axle(k*10.72,7.4,1.77,0,'midnight')
    axle(k*5.08,9.45,2.23,6,k===1?'iron':'stone')
    axle(k*2.86,12.93,1.77,0,'stone')
   }
   for(const v0 of [v-.49,v-5.49]){
    arch(u,v0,1,6.75,.23,'iron')
    block(u,v0,7.55,12.5,.52,.32,'iron')
   }
   axle(0,3.66,2.37,10,'stone',-5.8)
   axle(0,9.99,1.96,0,'ivory')
   axle(0,15.19,1.64,4,'iron')
   axle(0,17.92,1.07,3,'iron')
   for(const i of [-1,0,1]){
    post(u+13*i,v+4,0,.21,2.8,'bronze')
    post(u+13*i,v+4,2.8,.31,.36,'gilt',.15)
    if(i)for(const j of [0,1])line(u+i*j*6.5,v+4,2.55-.58*j,u+i*(j+1)*6.5,v+4,1.97+.58*j,.052,'wine')
   }
  }
  frenchRailwayWheels(-98,-25)
  // PH-SICILIAN-CART. Tall wheels with exposed hubs, two projecting
  // shafts and a tilted, panelled box. Painted details are interpretive.
  function sicilianCart(u,v){
   block(u-2,v,0,14,7,.14,'planks')
   const r=2.29,z=2.52
   place(new T.CylinderGeometry(.17,.17,6.48,10).rotateX(pi/2),u,v,z,'iron')
   for(const k of pair){
    const y=v+2.71*k
    place(new T.TorusGeometry(r,.118,5,24),u,y,z,'oak')
    place(new T.TorusGeometry(r+.087,.05,4,24),u,y,z,'iron')
    for(let i=0;i<6;i++)place(new T.BoxGeometry(2*r,.102,.132).rotateZ(i*pi/6),u,y,z,'wine')
    for(const [dy,radius,len,mat] of [[0,.38,.61,'wine'],[.32,.26,.12,'gilt'],[.42,.145,.14,'iron']])
     place(new T.CylinderGeometry(radius,radius,len,12).rotateX(pi/2),u,y+dy*k,z,mat)
    for(const j of [-1,0,1])post(u+2.67*j,v+1.98*k,3.4+.26*j,.101,1.84,'wine',.073)
    line(u-8.5,v+1.48*k,.25,u+3.7,v+1.48*k,3.86,.127,'oak')
    line(u-2.8,v+2*k,3.38,u+2.8,v+2*k,3.91,.107,'wine')
    line(u-2.8,v+2*k,4.79,u+2.8,v+2*k,5.32,.1,'gilt')
    for(const j of pair){
     const x=u+1.32*j,h=4.1+.13*j
     place(new T.BoxGeometry(2.54,1.23,.135).rotateZ(.097),x,v+1.98*k,h,'patina')
     place(new T.TorusGeometry(.48,.045,4,12).scale(1.8,1,1),x,v+2.062*k,h,'gilt')
     for(let i=0;i<6;i++)place(new T.BoxGeometry(.72,.074,.045).rotateZ(i*pi/6),x,v+2.09*k,h,i%2?'clay':'ivory')
     post(u+j*1.84,v+1.09*k,z,.18,1.15+j*.18,'wine')
    }
   }
   place(new T.BoxGeometry(5.63,.29,4.13).rotateZ(.097),u,v,3.5,'oak')
   block(u+2.76,v,3.89,.12,4,1.31,'patina')
   block(u+2.8,v,5.2,.2,4,.13,'gilt')
   block(u,v,2.66,.31,4.94,.48,'bronze')
   for(let j=-4;j<=4;j++)place(new T.TorusGeometry(.13,.037,4,8),u+j*.39,v+1.8,3.05+j*.04,'gilt')
  }
  sicilianCart(306,-16)
  for(const k of pair){
   for(const [i,u] of [-388,-240,-98,-39,54,140,224].entries())if(k>0||u!==-98)engine(u,k,i)
   for(const u of [306,361,418]){
    if(k<0&&u===306)continue
    for(const v of [17,53]){
     block(u,v*k,3.2,39,.37,.4,'gilt')
     for(const t of [-18,0,18])post(u+t,v*k,0,.27,3.5,'gilt')
    }
    block(u,35*k,3.2,13,6.6,3,'wine')
    block(u,35*k,9.1,12,7.4,.6,'oak')
    for(const j of pair)for(const l of pair){
     block(u+j*4.8,35*k+3*l,6,.26,.35,3.15,'gilt')
     const V=35*k+3.8*l,U=u+4.5*j
     place(new T.TorusGeometry(2.4,.26,3,10),U,V,2.7,'iron')
     for(let p=0;p<5;p++)place(new T.BoxGeometry(4.6,.21,.24).rotateZ(pi*p/5),U,V,2.7,'oak')
    }
   }
   for(const t of pair){
    block(266,k*32+t*11,0,.36,.36,15,'bronze')
    block(-17,k*36+t*12,0,.36,.36,19,'bronze')
    print(266+t*.16,32*k,14,26,3.25,2,t>0?pi:0)
    print(-17+t*.16,36*k,18,28,3.5,1,t>0?pi:0)
   }
  }
  // P2-040. Openwork iron gateway shown as a separate exhibit.
  for(const k of pair){
   column(k*16,-91,0,23,1.7,'iron')
   for(let j=0;j<10;j++)block(k*(19+1.5*j),-91,0,.33,.42,17,'iron')
   for(const z of [2,15,17])block(k*25.5,-91,z,18,.68,.5,'iron')
   for(let j=0;j<4;j++){
    const u=k*(20+3.54*j)
    place(new T.TorusGeometry(1.75,.17,4,10),u,-91,19,'iron')
   }
   line(16*k,-91,21,0,-91,28,.43,'iron')
   line(16*k,-91,23,0,-91,31,.33,'bronze')
  }
  block(0,-91,20,34,.78,1,'bronze')
  disc(0,-90.5,28,3.6,'gilt')
  print(0,-90.4,22.5,22,3.2,3)
  print(0,-119,38,62,7.75,0)
 }else if(kind==='woman'){
  // D1 19414–31 gives the triple arch, upper loggia and 60 ft corner
  // pavilions before their open colonnades. P2-045 shows the high skylight.
  for(const k of pair){
   block(k*(end-1),0,-.2,2,w,54)
   block(0,k*94,30,d,2,22)
   block(0,k*94,30,d,5,2.2,'ivory')
   block(0,k*68.5,51,d,55,2,'trim')
   block(k*(end-33),0,51,66,86,2,'trim')
   block(0,k*40,53,d-130,2,11)
   block(k*134,0,53,2,80,11)
   block(k*78,77,0,116,2,30)
  }
  block(0,-93,0,d,2,30)
  roof(0,0,64,d-128,85,8,'skylight')
  for(let j=-5;j<=5;j++)for(const k of pair)line(22*j,0,72.6,22*j,k*42,64.6,.7,'trim')
  for(const k of pair){
   const center=k*(end-32)
   for(const side of pair){
    const v=side*(front-32)
    block(center,side*98,0,64,4,60)
    block(k*136,v,0,2,64,60)
    block(center,v,57,64,64,3,'stone')
    for(const z of [30,56,59])block(center,v,z,67,67,1.6,'ivory')
    block(center,v,71,66,66,2,'trim')
    for(let i=-3;i<=3;i++){
     column(center+i*9.8,v+side*29,60,11,1.18)
     if(Math.abs(i)<3)column(center+29*k,v+i*9.8,60,11,1.19)
    }
    for(let j=-1;j<=1;j++){
     block(center+12*j,side*front,36,5,.6,14,'glass')
     block(k*end,v+12*j,36,.6,5,14,'glass')
     block(center+12*j,side*front,8,8,.6,15,'glass')
     arch(center+12*j,side*(front+.45),23,4,4,'glass',side*pi/2)
     arch(center+12*j,side*(front+.65),23,5,1,'ivory',side*pi/2)
     block(k*end,v+12*j,8,.65,8,16,'glass')
    }
   }
   for(let i=0;i<8;i++){
    const u=k*(46+i*12)
    vault(u,94,22,6,8,8,'staff')
    arch(u,94.2,22,6,.76,'stone')
    column(u+k*6,93,-.15,22.2,1.09)
    block(u,78.3,3,8,.7,18,'glass')
    for(const t of pair){
     block(u,95*t,36,5,.6,14,'glass')
     block(u,95*t,50,7,.9,.74,'ivory')
     block(u,95*t,35.5,7,.9,.74,'ivory')
    }
    block(u,-94,10,9,.5,16,'glass')
    bay(u*.88,41,55,3.3,59,'stone')
    block(u,93,4,12,1,.6,'trim')
    for(let j=-2;j<=2;j++)post(u+j*2,93,0,.32,4,'ivory',.21,6)
   }
  }
  // The D1 ten-foot approach has been levelled at the shared walk grade.
  for(const k of pair){
   block(40*k,92,0,3,24,32)
   block(37.5*k,97,0,5,13,32)
   block(12*k,97,0,2,13,20)
   column(k*12.3,102,-.15,20.2,1.42)
   column(k*34.3,102,-.15,20.2,1.42)
  }
  for(const i of [-1,0,1]){
   vault(23.5*i,104,20,11.75,12.5,12,'staff')
   arch(23.5*i,104.2,20,11.75,.96,'ivory')
  }
  block(0,93,31,82,29,2,'ivory')
  block(0,87,33,74,1,20,'stone')
  for(const i of [-30,-18,-6,6,18,30])column(i,106,33,20,1.56)
  block(0,99,53,83,20,3,'trim')
  pediment(0,107,56,42,10)
  for(let j=-3;j<=3;j++)disc(8*j,107.25,59,2.6-.48*Math.abs(j),'stone')
  block(0,104,36,79,1,1,'trim')
  for(let j=-14;j<=14;j++)post(2.6*j,104,33,.42,3,'stone',.24,6)
  room.enter()
  // D1 p.179. Central 70 x 65 court with two arcaded storeys.
  for(const k of pair){
   block(0,k*63.25,28,396,61.5,2,'planks')
   block(116*k,0,28,162,65,2,'planks')
   block(0,k*33,27.4,71,2,1,'gilt')
   block(35*k,0,27.4,2,66,1,'gilt')
   block(0,k*33,33,71,.7,.74,'patina')
   block(35*k,0,33,.74,65,.74,'patina')
   for(let i=-9;i<=9;i++){
    post(i*3.5,k*33,30,.21,3,'bronze',.17,6)
    post(k*35,i*3.3,30,.21,3,'bronze',.17,6)
   }
   for(const z of [0,30]){
    const H=z?21:28,spr=z?9:16
    for(const t of pair){
     column(t*35,k*32.5,z,H,1.55)
     column(t*12.5,k*32.5,z,spr,1.39)
     column(k*35,t*12.5,z,spr,1.39)
    }
    for(const i of [-1,0,1]){
     const r=i?10.5:11.5
     vault(i*23.8,k*31,z+spr,r,H-spr,3,'staff',-k*pi/2)
     vault(k*33.5,i*22.5,z+spr,i?9.8:r,H-spr,3,'staff',k>0?0:pi)
     arch(i*23.8,k*30.75,z+spr,r,.81,'gilt',-k*pi/2)
     arch(k*33.25,i*22.5,z+spr,i?9.8:r,.81,'gilt',k>0?0:pi)
    }
   }
   for(const u of [-32,-16,0,16,32]){
    line(u,0,70,u,k*41,63,.6,'gilt')
    line(u,0,60,u,k*41,60,.32,'patina')
    line(u,k*32,60,u,k*13,67,.32,'patina')
   }
   for(const t of pair){
    lamp(k*22,23*t,39,60)
    for(const u of [61,111,158]){
     column(u*k,t*32,0,28,1.5)
     column(u*k,t*32,30,21,1.4)
     if(t>0)lamp(k*u,0,19,28)
     block(k*u,62*t,7,36,1,15,'patina')
     print(k*u,61*t,14,34,13,-1,-t*pi/2)
     bench(k*u,47*t,0,15)
    }
   }
  }
  // The original plates identify the hanging arrangements. These small
  // illustrated surfaces suggest genres and patterns, with no attribution
  // to a specific artist. Use one shared sheet for export and mobile.
  const studies='hallPrint_woman_details'
  if(mats)mats.gardenGlazing??=new T.MeshStandardMaterial({name:'gardenGlazing',side:T.DoubleSide,
    color:0xacd4df,transparent:true,opacity:.5,depthWrite:false,roughness:.33,emissive:0x355264})
  if(typeof document!=='undefined'&&mats){
   const c=document.createElement('canvas')
   c.width=c.height=768
   const g=c.getContext('2d')
   function ellipse(x,y,r,s,fill){
    g.fillStyle=fill
    g.beginPath()
    g.ellipse(x,y,r,s,0,0,2*pi)
    g.fill()
   }
   function ribbon(x,y,scale){
    for(let j=0;j<11;j++){
     const t=j*2*pi/11
     ellipse(x+scale*Math.cos(t),y+scale*Math.sin(t),.53*scale,.53*scale,'#f5d187')
    }
    ellipse(x,y,.83*scale,.83*scale,'#ac4f34')
   }
   for(let i=0;i<9;i++){
    g.save()
    g.translate(i%3*256,Math.floor(i/3)*256)
    g.fillStyle=['#322631','#b1c1be','#634142','#e5d0ab','#e5d0ab','#28534d','#ccb187','#763c28','#b9cbd1'][i]
    g.fillRect(0,0,256,256)
    if(!i){
     g.fillStyle='#ffde9c';g.textAlign='center';g.font='bold 152px Georgia, serif'
     g.fillText('SIAM.',128,186,228)
    }else if(i===1||i===8){
     ellipse(174,58,26,26,'#fff1be')
     for(let j=0;j<5;j++)ellipse(160*Math.sin(j*7)+120,190+j*19,183,96,'#768876')
     g.fillStyle='#8fa599';g.fillRect(0,155,256,101)
     for(let j=0;j<38;j++)ellipse((j*31)%243,166+(j*79)%91,13,1,'#e2c997')
     for(let j=0;j<19;j++){
      const x=(j*59)%126-27
      ellipse(x,143+.39*x,22+(j%4)*5,34+.56*x,j%2?'#2c4844':'#43553b')
     }
     if(i===8){g.fillStyle='#564431';g.fillRect(197,102,5,103);ellipse(201,107,23,62,'#2c4844')}
    }else if(i===2){
     ellipse(128,196,43,54,'#b97748')
     ellipse(128,161,49,12,'#e2bf87')
     for(let j=0;j<46;j++){
      const t=2*pi*j/31,r=(j*23)%76
      ellipse(130+r*Math.cos(t),98+r*Math.sin(t),21,15,['#a54c3d','#ede5c3','#4f613e','#ca7b45'][j%4])
     }
    }else if(i===3){
     // A schematic silhouette represents the central portrait.
     ellipse(128,111,55,67,'#493630')
     ellipse(128,125,37,47,'#a16949')
     ellipse(128,253,96,93,'#453b3b')
     ribbon(128,190,10)
    }else if(i===4){
     for(let j=0;j<7;j++){
      ellipse(128,30+j*14,7+7*j,12,'#744c38')
      for(const k of pair)ellipse(128+k*(57+j*4),180-j*12,19,22,'#725336')
     }
     ellipse(128,141,46,53,'#b17639')
     ribbon(128,135,24)
    }else{
     for(let j=0;j<5;j++)for(let k=0;k<5;k++)ribbon(26+j*51,26+k*51,11)
     g.strokeStyle='#e9ca94';g.lineWidth=5;g.strokeRect(8,8,240,240)
    }
    g.restore()
   }
   const map=new T.CanvasTexture(c)
   map.colorSpace=T.SRGBColorSpace
   mats[studies]=new T.MeshStandardMaterial({name:studies,map,side:T.DoubleSide,roughness:.87})
  }
  function study(u,v,z,w,h,tile,angle){
   const panel=new T.PlaneGeometry(w,h),uv=panel.attributes.uv
   for(let j=0;j<uv.count;j++)uv.setXY(j,((tile%3)+.018+uv.getX(j)*.964)/3,(2-Math.floor(tile/3)+.018+uv.getY(j)*.964)/3)
   place(panel,u,v,z,mats?.[studies]?studies:'ivory',angle)
  }
  // PH-GERMAN-GALLERY. A tall landscape at left, tiers of small works,
  // a glazed cabinet and parallel low viewing cases with turned feet.
  function germanGallery(u,v){
   block(u,v,0,30,.48,18,'stone')
   block(u,v-.33,17.1,30.5,.9,.52,'ivory')
   block(u,v-.32,16.7,30.4,.7,.24,'gilt')
   block(u,v-.33,0,30.3,.7,2.9,'oak')
   const layout=[
    [-10.55,10.86,6.8,8.74,1],[-4,14.42,5.3,3.12,8],
    [-4,10.63,5.3,3.66,2],[-4,6.97,5.3,2.91,1],
    [1.45,13.82,4.72,4.02,2],[1.4,9.91,4.61,3.08,6],
    [1.42,6.62,4.68,2.52,8],[10,13.87,6.34,4.21,1],
    [10,9.77,6.32,3.32,2],[10,6.06,6.36,3.32,8]
   ]
   for(let j=0;j<6;j++)layout.push([-12.9+j*2.41,4.51,2.14,1.82,j%2?2:1])
   for(const [x,y,W,H,i] of layout){
    block(u-x,v-.42,y-H/2,W,.4,H,'umber')
    block(u-x,v-.66,y-H/2+.12,W-.23,.16,H-.24,'gilt')
    study(u-x,v-.75,y,W-.62,H-.62,i,-pi/2)
   }
   for(const [depth,z,length,base] of [[4.6,2.8,26,0],[13.4,2.5,21,1.4]]){
    for(const x of [-.48,-.16,.16,.48])for(const k of pair){
     const X=u+base+x*length,Y=v-depth+k*1.45
     post(X,Y,0,.113,z,'umber',.16)
     post(X,Y,.15,.17,.21,'gilt')
     post(X,Y,z,.071,.95,'bronze')
    }
    block(u+base,v-depth,z,length,3.14,.19,'oak')
    block(u+base,v-depth,z+.19,length-.19,2.96,.06,'ivory')
    for(const k of pair)block(u+base,v-depth+k*1.52,z+.91,length,.15,.16,'umber')
    for(let i=0;i<15;i++){
     const x=u+base+(i-7)*length/16
     block(x,v-depth,z+.26,1,1.83,.123,i%2?'wine':'patina')
     post(x,v-depth,z+.39,.28,.135,'gilt',.23)
    }
    block(u+base,v-depth,z+1,length,3.14,.068,'gardenGlazing')
   }
   block(u+9,v-8,2.94,6,3,4.4,'gardenGlazing')
   for(const k of pair){
    block(u+9,v-8,k<0?2.93:7.2,6.4,3.2,.28,'umber')
    for(const j of pair)block(u+9+2.96*k,v-8+1.46*j,2.96,.13,.13,4.4,'bronze')
   }
   for(let j=-2;j<=2;j++){
    const h=1.7+.43*Math.sin(j+2)
    post(u+9+j,v-8,3.21,.41,h,'ivory',.18)
    post(u+9+j,v-8,3.21+h,.2,.24,'gold')
   }
  }
  germanGallery(93,26.9)

  // PH-SIAM-CASE. Recessed front, flanking cases, portrait and emblems
  // above the needlework. The scrollwork and textiles are approximations.
  function siam(u,v){
   block(u,v,.04,15.3,10.72,.51,'planks')
   block(u,v-4.94,.53,14,.4,12.63,'umber')
   for(const k of pair){
    block(u+6.74*k,v,.53,.65,10,12.6,'wine')
    block(u+6.74*k,v+5,.53,2.1,1.34,3.36,'umber')
    study(u+6.74*k,v+5.69,2.22,1.76,2.64,5,pi/2)
    for(const z of [3.86,11.83])block(u+6.74*k,v+5,z,2.26,1.53,.42,'gilt')
    post(u+6.75*k,v+5,4.2,.53,7.72,'wine')
    for(let j=0;j<7;j++)place(new T.TorusGeometry(.45,.053,4,12),u+6.74*k,v+5.57,4.92+j*1.03,'gold')
    post(u+6.74*k,v+5,13.17,.337,1.19,'gilt',.04)
    for(const y of [-2,1,4])study(u+6.36*k,v+y,5.5,2.6,5,7,k>0?0:pi)
   }
   for(let i=-2;i<=2;i++){
    const x=u+i*2.51
    block(x,v-4.04,.54,2.5,1.42,.42,'oak')
    block(x,v-4.57,.97,2.5,.3,6.47,'midnight')
    for(const z of [1.08,3.24,5.4,7.53])block(x,v-4,z,2.52,1.6,.14,'gilt')
    for(let j=0;j<3;j++){
     const h=2.22+j*2.16
     study(x,v-4.26,h,2,1.61,5+(j+2+i)%3,pi/2)
     if(i===-1)for(let l=0;l<9;l++)post(x+.22*(l-4),v-4.19,h-.92,.044,.31,'ivory')
    }
    block(x,v-3.31,1,2.46,.066,6.4,'gardenGlazing')
    for(const k of pair)block(x+k*1.2,v-3.22,.98,.12,.2,6.58,'oak')
    block(x,v-3.52,7.84,2.49,.35,3.3,'gilt')
    study(x,v-3.31,9.48,2.14,2.97,i===0?3:Math.abs(i)===1?4:8,pi/2)
   }
   block(u,v+5.04,12.17,15,.8,1.11,'umber')
   for(const z of [12.1,13.24])block(u,v+5.05,z,15.45,1,.16,'gilt')
   for(let i=-2;i<=2;i++){
    const x=u+i*2.56
    for(const z of [12.1,12.33])place(new T.TorusGeometry(1.31,.055,4,12,pi).rotateZ(pi).scale(1,.55,1),x,v+5.6,z,'gold')
    post(x,v+5.59,10.79,.03,.61,'gilt',.172)
   }
   block(u,v+5.15,12.92,9,.54,2.28,'gilt')
   study(u,v+5.44,14.06,8.88,2.08,0,pi/2)
   for(const k of pair){
    line(u,v+5.17,16.32,u+4.61*k,v+5.17,15.15,.13,'gilt')
    line(u,v+5.17,15.73,u+4.51*k,v+5.17,15.06,.16,'wine')
    for(let i=0;i<5;i++)post(u+k*i*.94,v+5.2,15.81-i*.18,.13,.51,'gilt',.05)
   }
   arch(u,v+5.14,15.1,1.12,1.12,'wine')
   place(new T.TorusGeometry(.41,.084,4,10),u,v+5.5,15.65,'gilt')
   bench(u+3.5,v+1,.55,2.55)
  }
  siam(-54,-20)

  // PH-CEYLON-TEA. In the southern end of the main floor, the low
  // carved furnishings of the cordoned parlor face the restaurant.
  function teaRoom(){
   const inlay=(u,v,z,r)=>post(u,v,z,r,.06,'gilt',r,12)
   const dot=(u,v,z,r,k)=>place(new T.SphereGeometry(r,7,5),u,v,z,k)
   block(-177,0,.02,37,54,.11,'oak')
   block(-176,-8,.13,27,21,.04,'wine')
   for(const k of pair){
    block(-176,-8+9.8*k,.17,26,.18,.012,'gold')
    block(-176+12.9*k,-8,.17,.21,19.7,.012,'gold')
   }
   for(let i=-2;i<=2;i++)for(let j=-2;j<=2;j++){
    const x=-176+i*5,y=-8+j*3.8
    post(x,y,.178,1.6,.02,'velvet',1.6,4)
    post(x,y,.198,.85,.02,'gilt',.85,4)
    post(x,y,.218,.68,.02,'patina',.68,4)
   }
   for(let j=0;j<5;j++){
    const v=-23+j*11.5
    study(-195.77,v,9.85,11.2,18,j%2?7:5,0)
    for(const y of [-5.6,5.6])block(-195.55,v+y,1,.39,.32,19,'gold')
    for(let i=-3;i<=3;i++){
     line(-195.3,v+i*1.5,18.3,-195.3,v,13.82+.39*Math.abs(i),.52,'wine')
     if(!j||j===4)post(-195.08,v+1.5*i,12.88+.43*Math.abs(i),.085,.92,'gilt')
    }
   }
   block(-177,0,20.21,38,56,1.4,'umber')
   for(const y of [-19,-6,7,20]){
    block(-177,y,19.91,38,1.8,.51,'oak')
    for(let j=0;j<9;j++)dot(-193+4*j,y,19.62,.31,'bulb')
   }
   function chair(x,y,k,tall){
    const ht=tall?4.58:3.45
    block(x,y,1.45,2,2.14,.31,'oak')
    block(x,y,1.73,2,2.04,.24,tall?'wine':'patina')
    for(const side of pair){
     for(const dir of pair)post(x+side*.83,y+dir*.86,.17,.11,2.23,'umber',.085,6)
     block(x,y+.92*side,2.33,2.11,.14,.18,'gilt')
     post(x-k*.83,y+side*.91,2.42,.11,ht-2.42,'oak')
     dot(x-k*.83,y+side*.91,ht,.135,'gilt')
    }
    block(x-k*.83,y,2.13,.16,1.8,ht-2.08,'umber')
    study(x-k*.72,y,.5*(ht+2.22),1.54,ht-2.42,tall?6:7,k>0?0:pi)
   }
   function lowTable(x,y,r,ht){
    post(x,y,ht-.26,r,.24,'oak',r,10)
    inlay(x,y,ht,r*.98)
    post(x,y,ht+.06,.84*r,.035,'patina',r*.84,10)
    post(x,y,.22,r*.84,.18,'umber',r*.9,10)
    for(let j=0;j<8;j++){
     const t=j*pi/4,u=x+r*.77*Math.cos(t),v=y+r*.77*Math.sin(t)
     post(u,v,.42,.08,ht-.67,'oak',.13,6)
     dot(u,v,.72,.12,'gilt')
    }
   }
   lowTable(-169,-12,1.92,2.74)
   lowTable(-168,-5,1.46,1.93)
   for(const [x,y,k] of [[-172,-12,1],[-172,-6,1],[-169,-16,1],[-166,-5,-1]])chair(x,y,k,false)
   // A deep, low settee, two taller chairs and a display vase.
   block(-179,-7,.42,2.9,7.16,1,'oak')
   block(-179,-7,1.42,3.04,7.36,.57,'wine')
   block(-180.3,-7,1.73,.28,7.22,1.57,'velvet')
   study(-180.11,-7,2.67,6.8,1.18,7,0)
   for(const k of pair)block(-179,-7+3.6*k,1.81,2.92,.37,.72,'gilt')
   post(-169,-12,2.84,.39,.89,'ivory',.69,11)
   post(-169,-12,3.73,.69,.58,'ivory',.29,11)
   inlay(-169,-12,4.31,.36)
   for(let j=0;j<3;j++){
    lowTable(-165-j*10,12,2.57,2.86)
    for(const k of pair)for(const t of pair){
     chair(-165-j*10+k*3.28,12+t*1.39,-k,true)
     post(-165-j*10+k*1.42,12+t*.83,2.97,.46,.061,'ivory')
     post(-165-j*10+k*1.42,12+t*.83,3.03,.22,.4,'ivory',.32)
    }
   }
   for(let j=0;j<4;j++){
    const v=1-j*7
    post(-162.5,v,.12,.16,2.78,'bronze')
    dot(-162.5,v,3.1,.25,'gilt')
    if(j)for(const k of pair)line(-162.5,v+3.5,2.16,-162.5,v+3.5+k*3.5,2.85,.063,'velvet')
   }
  }
  teaRoom()
  // Cases of painted ceramics, embroidered hangings and applied arts.
  function cabinet(u,v,i){
   const k=Math.sign(v),yaw=-k*pi/2
   block(u,v,0,20,6,2.3,'oak')
   block(u,v+2.7*k,2.3,20,.44,10,'midnight')
   print(u,v+3*k,6.7,18,7.6,-1,-yaw)
   block(u,v,12,21,6,1,'umber')
   for(const s of pair)column(u+9.5*s,v-2*k,2.3,9.7,.47,'oak')
   print(u,v-3.1*k,11,18,2.25,i,yaw)
   if(i%2){
    print(u,v,6.1,17,7.45,-1,yaw)
    for(let q=-6;q<=6;q++)block(u+q*1.22,v,2,.1,.3,.61,'gilt')
   }else{
    block(u,v,5.95,19,5,.25,'gilt')
    for(const z of [2.3,6.2])for(let j=-2;j<=2;j++){
     const body=j===0?'wine':j%2?'glaze':'trim'
     const shape=[[.56,0],[.47,.43],[1.08,1.21],[.86,1.83],[.47,2.22],[.59,2.53]]
     place(new T.LatheGeometry(shape.map(p=>new T.Vector2(...p)),9),u+3.3*j,v,z,body)
     post(u+3.3*j,v,z+1.16,1.11,.13,'gold',1.11,9)
    }
   }
  }
  for(const k of pair){
   for(let j=0;j<4;j++)for(const t of pair){
    if((k<0&&j===3)||(k<0&&j===0&&t<0)||(k>0&&j===1&&t>0))continue
    cabinet(k*(54+j*39),t*20,(j+(t+k+2)/2)%4)
   }
   for(const t of pair){
    cabinet(k*24,t*55,t>0?0:1)
    column(20*k,77*t,0,28,1.58)
    if(k>0)lamp(0,56*t,19,28)
   }
   if(k<0)continue
   block(k*197,0,4,1,38,21,'patina')
   print(k*196.3,0,14,36,18,-1,k>0?0:pi)
  }
  block(0,-89,3,36,1,21,'patina')
  print(0,-88,13,34,18)
 }else if(kind==='terminal'){
  // D1 21824–50. P2-036 shows three deep arched portals, repeated
  // transverse gables, balustrades and tall pilasters in front of the wings.
  enclosure(95,58)
  for(const k of pair){
   for(const z of [4,43,54]){
    block(k*(end+97)/2,front,z,end-97,3,2.6,'ivory')
    block(k*end,0,z,3,w+1,2.6,'ivory')
    block(k*(end+97)/2,-front,z,end-97,3,2.6,'ivory')
   }
   block(k*(end+100)/2,0,56,end-100,w,2,'stone')
   block(k*100,0,57,3,w,19,'staff')
   for(let j=0;j<18;j++){
    const u=k*(8.5+16*j)
    block(u,front,58,3.6,4,5,'ivory')
    block(u,front,63,16.8,3,1,'trim')
    for(let q=-2;q<=2;q++)post(u+7.8+2.3*q,front,58,.65,5,'trim',.37,6)
   }
  }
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
  block(0,front+1,58,207,9,2,'ivory')
  block(0,front+2,64,209,9,2,'trim')
  block(0,-front+1,56,200,2,20,'stone')
  for(let i=-1;i<=1;i++){
   const u=i*63
   vault(u,front,28,28,31,18,'staff',pi/2,24)
   arch(u,front+1,28,30,1.9,'ivory',pi/2,24)
   for(const offset of [1,6,11,16])arch(u,front-offset,28,28,1.3,'stone',pi/2,24)
   for(let j=0;j<18;j++){
    const t=pi*(j+.5)/18
    place(new T.BoxGeometry(14,.64,.74).rotateX(t),u+27.6*Math.cos(t),front-8,28+27.6*Math.sin(t),'ivory',0)
   }
   for(const k of pair){
    column(u+k*27,front-1,-.15,28,1.52)
    block(u+k*29.9,front-7,0,4.8,14,57,'trim')
    column(u+k*30,front+1,-.15,55,1.36)
    line(u,front+1,87,u+k*32,front+1,76,1.68,'trim')
    put(new T.BoxGeometry(w+1,1.5,35).rotateX(-k*.32),...xy(u+k*16.5,0),81.5,'roof',a)
    block(u+k*31,front+1,63,1,1,23,'bronze')
   }
   block(u,front-1,59,64,2,17)
   pediment(u,front+1,76,33,11)
   face([-33,0,0,33,0,0,0,11,0],[0,1,2],u,1-front,76,'staff')
   block(u,front+1,67,20,.5,7,'glass')
   arch(u,front+1.4,74,10,10,'glass',pi/2,12)
   for(const j of [-1,0,1])block(u+j*6,front+1.8,67,.73,.7,16-Math.abs(j)*2,'ivory')
  }
  room.enter()
  // D1 pp.204–205. Wrap a 25-foot gallery around the 200-foot
  // vestibule, leaving its two central stairs and the crossing clear.
  for(const k of pair){
   block(0,k*47.5,20,200,25,2,'stone')
   block(k*87.5,0,20,25,70,2,'stone')
   block(k*100,0,19.75,3,w,56,'ivory')
   block(k*100,0,17,3,24,3,'ivory')
   for(const q of pair){
    block(k*100,36*q,0,3,48,20,'staff')
    column(k*100,14*q,-.15,20.2,1.9)
    column(k*75,35*q,-.15,20.2,1.78)
    column(k*75,35*q,22,33,1.48)
    for(const j of [15,45]){
     column(k*j,35*q,-.15,20.2,1.64)
     column(k*j,35*q,22,33,1.48)
    }
    bench(k*48,q*46,22,31)
    if(q>0)bench(k*49,q*20,0,24)
   }
   for(const z of [20,22,25.7]){
    block(0,k*35,z,151,1.8,.87,z===20?'gilt':'trim')
    for(const q of pair){
     const len=q===-1?10:40
     block(k*75,q===-1?-34:15,z,1.8,len,.87,'trim')
    }
   }
   for(let j=-24;j<=24;j++)post(j*3.04,k*35,22,.44,4,'ivory',.34,6)
   for(let j=-2;j<=11;j++)post(k*75,j*3,22,.44,4,'ivory',.34,6)
   for(let j=0;j<34;j++){
    const u=k*(24.75+j*1.5),top=(j+1)*22/34
    block(u,-20,-.15,1.51,15,top+.15,'stone')
    block(u,-20,top-.13,1.58,15.2,.13,'trim')
    if(j%3===0)for(const t of pair)post(u,-20+t*7.35,top,.24,3.5,'bronze')
   }
   for(const t of pair)line(24*k,-20+t*7.35,3.9,75*k,-20+t*7.35,25.84,.32,'gilt')
  }
  // Clock positions and readings illustrate the frieze, with the
  // documented count and five-foot diameter. No specific cities inferred.
  function clock(u,v,b,i){
   const offset=d=>[u-d*Math.cos(b),v+d*Math.sin(b)]
   disc(u,v,49.5,3,'gilt',b)
   print(...offset(.15),49.5,0,0,-1,b,new T.CircleGeometry(2.5,32))
   for(const [angle,r] of [[0,2.05],[i*pi/6,1.39]]){
    const d=r*.5*Math.sin(angle)
    place(new T.BoxGeometry(.18,r,.14).rotateZ(-angle),u+d*Math.sin(b)-.29*Math.cos(b),v+d*Math.cos(b)+.29*Math.sin(b),49.5+r*.5*Math.cos(angle),'iron',b)
   }
  }
  for(const k of pair){
   block(0,k*33,45.5,194,1.8,8,'patina')
   block(k*97,0,45.5,2,68,8,'patina')
   for(const z of [45,53.6]){
    block(0,k*33,z,196,2.7,.58,'gilt')
    block(k*97,0,z,2.7,68,.58,'gilt')
   }
   for(let j=0;j<8;j++)clock(k*(j-3.5)*23.5,k*31.96,-k*pi/2,j+6+6*k)
   for(let j=0;j<4;j++)clock(95.8*k,k*(1.5-j)*16,k===1?0:pi,j+14+6*k)
   for(let j=-2;j<=2;j++){
    const u=j*34
    line(u,0,74,u,k*57,74,1,'ivory')
    line(u,0,69,u,k*33,54,.68,'gilt')
    line(u,0,70,u,k*53,70,.68,'trim')
    line(u,k*33,53,u,k*33,74,1,'trim')
    if(k===1)lamp(u,0,49,74)
   }
   if(k<0)for(const j of [-1,0,1]){
    const u=j*63
    block(u,-57,24,52,.6,14,'skylight')
    arch(u,-56,38,23,23,'skylight',pi/2,20)
    for(let t=-2;t<=2;t++)block(u+t*9,-55.7,24,.93,.82,36-4*Math.abs(t),'bronze')
    block(u,-57,0,47,.76,18,'oak')
    for(let t=-2;t<=2;t++){
     block(u+t*9,-56,2,8,.6,14,'umber')
     block(u+t*9,-55.5,7,7,.42,8,'dayGlass')
    }
   }
   // Waiting and refreshment wings with counters and parcel checks.
   for(const z of [19.8,39.8])block(k*200,0,z,199,w-3,2,'planks')
   for(let i=0;i<6;i++){
    const u=k*(118+i*31)
    for(const q of pair){
     column(u,41*q,-.15,20,1.35)
     block(u,56*q,5,20,.7,12,'dayGlass')
     block(u,55.5*q,5,.55,.71,12,'bronze')
     bench(u,24*q,0,19)
     bench(u,33*q,0,19)
    }
    lamp(u,0,18.4,20)
   }
   print(k*97.5,0,27,31,3.87,3,k>0?0:pi)
   for(const j of pair){
    const u=j*56
    const label=k<0?0:j<0?1:2
    block(u,k*47,0,35,7,4,'oak')
    block(u,k*47,4,36,8,.45,'planks')
    block(u,k*47,13,36,7,1.4,'umber')
    for(let i=-2;i<=2;i++)post(u+i*8.45,k*44,4,.38,9,'gilt')
    block(u,k*47,10,31,7,4,'oak')
    for(const t of pair)print(u,k*47+3.62*t,12,31,3.88,label,t*pi/2)
    for(let t=0;t<8;t++){
     if(label===1){
      post(u+4*t-14,k*40,0,.32,2.45,'bronze')
      post(u+4*t-14,k*40,2.45,1.1,.56,'wine')
     }else block(u+4*t-14,k*47,4.45,3.1,2.9,t%2?1.27:2.12,t%2?'clay':'umber')
    }
   }
  }
 }
}
