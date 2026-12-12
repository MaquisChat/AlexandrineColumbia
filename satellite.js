// Secondary exteriors share the site plan's feet and local bearings.
// Study 12. M1 positions, Official Views and Directory elevations.
// The compact northern lots retain their original navigation envelopes.
function buildPavilion({T,box,put,drum},item,i){
 const [name,x,y,w,d,a,kind,h]=item
 const c=Math.cos(a),s=Math.sin(a),pair=[-1,1],base=-.35
 const xy=(u,v)=>[x+u*c-v*s,y+u*s+v*c]
 const block=(u,v,z,b,l,height,m='staff',r=0)=>box(...xy(u,v),z,b,l,height,m,a+r)
 const mass=(u,v,b,l,top,m)=>block(u,v,base,b,l,top-base,m)
 function post(u,v,z,r,height,m,t=r,k=6){drum(...xy(u,v),z,r,height,m,t,k)}
 function surface(verts,faces,key){
  const g=new T.BufferGeometry()
  g.setAttribute('position',new T.Float32BufferAttribute(verts.flatMap(([u,v,z])=>[u,z,-v]),3))
  g.setAttribute('uv',new T.Float32BufferAttribute(new Float32Array(verts.length*2),2))
  g.setIndex(faces)
  g.computeVertexNormals()
  put(g,x,y,0,key,a)
 }
 // Hipped roof, optionally curved in two slopes.
 function roof(u,v,z,width,depth,rise,key,sweep=false){
  const turn=depth>width,b=Math.max(width,depth)/2,l=Math.min(width,depth)/2
  const pt=(X,Y,Z)=>turn?[u-Y,v+X,z+Z]:[u+X,v+Y,z+Z]
  const vertices=[],tri=[]
  for(const t of sweep?[0,.45,1]:[0,1]){
   const span=b-l*.68*t
   for(const [j,k] of [[-1,-1],[1,-1],[1,1],[-1,1]]){
    const eave=rise*(sweep?t**1.6:t)
    vertices.push(pt(j*span,k*l*(1-.96*t),eave))
   }
   if(!t)continue
   const p=vertices.length-8
   for(let j=0;j<4;j++){
    const r=p+j,q=p+(j+1)%4
    tri.push(r,q,q+4,r,q+4,r+4)
   }
  }
  const r=vertices.length-4
  tri.push(r,r+1,r+2,r,r+2,r+3,0,2,1,0,3,2)
  surface(vertices,tri,key)
  if(sweep){
   const span=b-l*.68
   block(u,v,z+rise-.4,2*span+2,1.9,1.55,'bronze',turn?Math.PI/2:0)
   for(const k of pair)post(...(turn?[u,v+k*span]:[u+k*span,v]),z+rise,.84,1.82,'bronze',.24)
  }
 }
 // Printed views show hundreds of repeated window divisions, railing
 // uprights and eave brackets. Cut them from flat indexed sheets, batched
 // here by material, instead of adding a Three object for every stroke.
 const sheets={},all=[0,1,2,3]
 function face(key,...verts){
  const {points,indices}=sheets[key]??={points:[],indices:[]}
  const j=points.length/3
  for(const [u,v,z] of verts)points.push(u,z,-v)
  for(let k=2;k<verts.length;k++)indices.push(j,j+k-1,j+k)
 }
 // Axes 0..3 face the local south, east, north and west respectively.
 // U goes to the viewer's right. V is the distance out from the center.
 const pt=(j,u,v,z)=>[[u,-v,z],[v,u,z],[-u,v,z],[-v,-u,z]][j]
 function strip(j,u,v,z,b,height,m){
  face(m,pt(j,u-b/2,v,z),pt(j,u+b/2,v,z),pt(j,u+b/2,v,z+height),pt(j,u-b/2,v,z+height))
 }
 function arch(j,u,v,z,b,height,m,n=8){
  const edge=[pt(j,u+b/2,v,z)]
  for(let i=0;i<=n;i++){
   const t=Math.PI*i/n
   edge.push(pt(j,u+b/2*Math.cos(t),v,z+height-b/2*(1-Math.sin(t))))
  }
  face(m,...edge,pt(j,u-b/2,v,z))
 }
 function pane(j,u,v,z,b,H,trim='trim',round=false){
  if(round){
   arch(j,u,v+.12,z-.32,b+.92,H+.8,trim)
   arch(j,u,v+.23,z,b,H,'glass')
  }else{
   strip(j,u,v+.12,z-.32,b+.8,H+.82,trim)
   strip(j,u,v+.23,z,b,H,'glass')
  }
  strip(j,u,v+.32,z,.19,H,trim)
  strip(j,u,v+.32,z+H*.62,b,.24,trim)
 }
 function run(j,u,v,z,b,l,H,m){
  const [U,V]=pt(j,u,v,z)
  block(U,V,z,j%2?l:b,j%2?b:l,H,m)
 }
 function rail(j,u,v,z,b,key='trim',H=3.4){
  run(j,u,v,z+H-.5,b,.62,.5,key)
  strip(j,u,v,z+.32,b,.32,key)
  const n=Math.ceil(b/2.3)
  for(let i=0;i<=n;i++)strip(j,u+b*(i/n-.5),v,z,.43,H,key)
 }
 function pediment(j,u,v,z,b,rise,key='ivory',cap='stone'){
  face(key,pt(j,u-b/2,v,z),pt(j,u+b/2,v,z),pt(j,u,v,z+rise))
  for(const k of pair){
   const q=u+k*b/2
   face(cap,pt(j,q,v+.15,z-.4),pt(j,u,v+.15,z+rise-.4),
     pt(j,u,v+.15,z+rise+.5),pt(j,q,v+.15,z+.5))
  }
 }
 function dormer(j,u,v,z,b,H,rise,key='staff',cap='umber',l=b){
  run(j,u,v-l*.5,z,b,l,H,key)
  pediment(j,u,v+.06,z+H,b+.7,rise,key,cap)
  for(const k of pair){
   const q=u+k*(b+.7)/2
   face(cap,pt(j,q,v+.46,z+H+.3),pt(j,u,v+.46,z+H+rise+.3),
    pt(j,u,v-l,z+H+rise+.3),pt(j,q,v-l,z+H+.3))
  }
  pane(j,u,v,z+.9,b*.58,H-1.5,'ivory')
 }
 function domeCap(u,v,z,r,H,key,n=12){
  put(new T.SphereGeometry(1,n,4,0,Math.PI*2,0,Math.PI/2).scale(r,H,r),...xy(u,v),z,key,a)
 }
 function lantern(u,v,z,r,H,wall,top,spire=0){
  post(u,v,z,r,H*.45,wall,r,8)
  if(r>=4){
   for(let j=0;j<8;j++){
    const t=j*Math.PI/4
    block(u+r*.97*Math.sin(t),v-r*.97*Math.cos(t),z+H*.1,r*.39,.47,H*.3,'glass',t)
   }
   post(u,v,z+H*.05,r*1.04,.64,'ivory',r*1.04,8)
  }
  post(u,v,z+H*.45,r*1.13,.82,'trim')
  post(u,v,z+H*.45+.82,r*1.13,H*.55,top,.45,8)
  if(spire)post(u,v,z+H,.46,spire,'gilt',.14)
 }
 function belvedere(u,v,z,r,H,key,top,rise){
  block(u,v,z,r*2,r*2,H,key)
  for(const j of all){
   const [p,q]=pt(j,u,v,0)
   const levels=Math.max(1,Math.round(H/18))
   for(let k=0;k<levels;k++){
    const h=H/levels
    if(k)run(j,p,r+q,z+k*h,r*2+.83,1.07,1.1,'stone')
    if(h>5)pane(j,p,r+q,z+k*h+h*.22,r*.86,h*.63,'stone',true)
   }
  }
  block(u,v,z+H,2*r+1.6,2*r+1.6,1,'trim')
  roof(u,v,z+H+1,2*r+2,2*r+2,rise,top)
 }
 function porch(j,depth,b,H,n=6,gable=false,key='trim'){
  const v=depth/2
  for(let k=0;k<3;k++)run(j,0,v-5.1-k*.94,k*.63,b+3,10-k*1.8,.65,'stone')
  for(let i=0;i<n;i++){
   const u=(i/(n-1)-.5)*(b-3)
   const [U,V]=pt(j,u,v-3)
   post(U,V,1.9,.97,H-2.2,key,.82)
   run(j,u,v-3,H-1.2,2.45,2.45,1.1,key)
  }
  run(j,0,v-5,H-.1,b+2,9.8,1.74,'ivory')
  if(gable){
   const rise=Math.min(8,b*.18)
   pediment(j,0,v,H+1.64,b+2,rise,'staff','stone')
   for(const k of pair)face('vault',pt(j,k*(b*.5+1),v,H+1.95),pt(j,0,v,H+1.95+rise),
    pt(j,0,v-16,H+1.95+rise),pt(j,k*(b*.5+1),v-16,H+1.95))
  }
  else rail(j,0,v-.68,H+1.53,b)
 }
 // Truncated footprints remain inside the existing lots. Use the distinctive
 // crowns and entrance profiles rather than scale every roof by the lot ratio.
 function house(){
  const is=(...names)=>names.includes(name)
  const side=['Colorado','Washington','Wisconsin'].includes(name)?1:0
  const ny=is('New York'),pa=is('Pennsylvania'),children=is('Children’s Building')
  const tudor=is('Great Britain','Germany'), swiss=is('Idaho','Delaware')
  const twin=is('Colorado','Indiana'), dome=is('Haiti','Arkansas','Montana','Vermont','Missouri','New South Wales')
  const colonnade=is('Virginia','Ohio','Nebraska','New South Wales','Kentucky','Costa Rica','Connecticut','Texas','Haiti')
  const classical=ny||pa||colonnade||is('Spain','Maryland','Canada','South Dakota','Arkansas','Montana','Vermont')
  const flat=ny||pa||children||is('Spain','Maryland','Canada','Florida','East Indies')
  const villa=kind==='villa'
  const wall=pa?'wine':tudor?'clay':swiss||is('Washington')?'umber':is('Wisconsin','North Dakota')?'clay':
   is('Vermont')?'fabric':classical?'staff':is('Michigan','Texas','Iowa')?'stone':'ivory'
  const top=tudor||is('Maine','North Dakota','South Dakota','Michigan')?'vault':
   is('Minnesota','Colorado','Ohio','Texas','Arkansas','Ceylon')?'clay':swiss||is('Washington','Wisconsin')?'umber':'roof'
  const z=ny?41:pa?31:is('Virginia')?23:is('Colorado')?26:is('Montana','Florida')?19:
    is('New South Wales')?23:is('Louisiana')?30:children?28:tudor?32:Math.max(25,Math.min(36,h*.62))
  const W=w*.9,D=d*.73
  if(is('Florida')){
   // D1 10640–45. Low four-bastioned court instead of a residential roof.
   for(const k of pair){
    mass(0,k*17,54,12,18,'stone')
    mass(k*26,0,11,37,18,'stone')
    for(const l of pair){
     block(k*27,l*16,base,13,13,22,'ivory',Math.PI/4)
     block(k*27,l*16,21.5,14,14,1.4,'stone',Math.PI/4)
    }
    arch(k>0?0:2,0,23.2,0,11,13,'oak')
    block(0,k*17,18,54,13,1.3,'ivory')
   }
   return
  }
  const floors=z<21?1:ny||is('Massachusetts','Michigan')?3:2
  mass(0,0,W,D,z,wall)
  block(0,0,.48,W+.8,D+.8,1.42,'stone')
  block(0,0,z-1.14,W+1.55,D+1.55,1.46,swiss?'oak':'trim')
  for(let i=1;i<floors;i++)block(0,0,z*i/floors,W+.97,D+.97,.77,tudor?'oak':'trim')
  for(const j of all){
   const span=j%2?D:W,v=(j%2?W:D)/2
   const count=span>83?7:span<45?3:5
   for(let n=0;n<count;n++){
    const u=span*(n-(count-1)/2)/count,mid=Math.abs(u)<.1
    for(let level=0;level<floors;level++){
     const bay=z/floors
     const door=!level&&(children?j===2&&Math.abs(n-3)===2:mid&&j===side)
     if(door){
      const wide=ny?12:tudor?9:7,high=ny?29:Math.min(14,bay-.5)
      arch(j,u,v+.45,.3,wide+1.8,high+.87,'stone')
      arch(j,u,v+.54,.3,wide,high,'oak')
      strip(j,u,v+.62,1,.24,high-2,'gilt')
     }else if(!(ny&&mid&&j===0)&&!(tudor&&j===0&&level)){
      const b=Math.min(span/count*.44,5.8)
      pane(j,u,v,level*bay+bay*.23,b,bay*.53,tudor&&level?'umber':'trim',j===side&&(dome||is('Indiana','Spain','East Indies')))
      if(j===side&&(pa||ny||tudor||colonnade))run(j,u,v+.32,level*bay+bay*.23-.61,b+1.5,.77,.54,'stone')
     }
     if(tudor&&level)for(const k of pair)strip(j,u+k*span/count*.37,v+.42,level*bay+.72,.76,bay-1.86,'oak')
    }
   }
   if(tudor)for(const z of [4.3,9.4,14.1])strip(j,0,v+.08,z,span,.74,'ivory')
   if(flat)rail(j,0,v-.42,z+.25,span,'ivory')
  }
  if(!flat)roof(0,0,z,w*.99,d*.83,tudor?21:swiss?14:classical?7:11,top)
  if(ny){
   // P2-064. Twin open belvederes, balustrades and planters.
   block(0,0,41,52,28,8,'stone')
   roof(0,0,49,55,30,4,'vault')
   for(const k of pair){
    belvedere(17*k,0,50,5,11,'staff','roof',1.6)
    for(let i=-4;i<=4;i++){
     post(i*8,21*k,44,1.09,2,'ivory',1.5)
     post(i*8,21*k,46,1.5,3.47,'grove',.76)
    }
   }
   for(const u of [-28,-14,14,28]){
    const v=D*.5
    for(let k=0;k<6;k++){
     const x=u+(k-3)*1.2
     face(k%2?'wine':'trim',[x,-v-3.2,19],[x+1.2,-v-3.2,19],[x+1.2,-v-.6,24],[x,-v-.6,24])
    }
   }
   for(let i=-8;i<=8;i++)strip(0,i*4,D/2+.14,38.68,1.4,1.02,'soffit')
   for(const k of pair){
    for(const u of [8.2,10.8])post(k*u,-24.5,1.4,.82,14.7,'trim')
    block(9.5*k,-24,15.65,6,3.3,1.17,'ivory')
   }
   run(0,0,27,.2,30,8,1.23,'stone')
  }else if(pa){
   // P2-065. Pressed-brick elevation, clock stage and bell lantern.
   porch(0,d,65,14,10)
   block(0,-17,0,19,20,46,'wine')
   for(const z of [16,31,45])block(0,-17,z,20.2,21,1.2,'trim')
   block(0,-17,46,15,15,11,'staff')
   for(const j of all){
    const [p,q]=pt(j,0,-17,0)
    const [U,V]=pt(j,p,q+7.59,0)
    put(new T.CircleGeometry(4.1,14),...xy(U,V),51.48,'bronze',a+j*Math.PI/2)
    strip(j,p,q+7.76,51.48,.28,3.41,'gilt')
    strip(j,p-1.37,q+7.76,51.34,2.78,.32,'gilt')
   }
   belvedere(0,-17,57,4.62,9,'stone','vault',4)
   post(0,-17,69,.34,12,'bronze')
   arch(0,0,27.2,1.5,10,13.66,'oak')
   for(const z of [20,34])pane(0,0,27,z,6.7,8,'stone',true)
   for(const k of pair)belvedere(k*28,-15,31,5.7,2.8,'stone','vault',6)
  }else if(children){
   // D1 20937–47. Paired north entrances, blue frieze and roof garden.
   for(const j of [0,2]){
    strip(j,0,D/2+.2,24.24,W,2.46,'vault')
    for(let i=0;i<4;i++)put(new T.CircleGeometry(1.11,10),...xy((i-1.5)*25,(j?1:-1)*(D/2+.42)),25.48,'ivory',a+j*Math.PI/2)
    for(let i=-4;i<=4;i++)post(i*12,j?19:-19,28,1.87,4,'grove',.75)
   }
   for(const k of pair){
    for(const j of pair)for(const m of pair)post(k*31+j*15,m*14,28,.32,9.6,'oak')
    for(let n=0;n<10;n++)block(k*31+(n-4.5)*3.4,0,37.34,3.4,30,.42,n%2?'trim':'fabric')
   }
  }else if(tudor){
   // P2-071/072. Cross gables, striped brick and timbered upper bays.
   for(const u of [-25,-8.3,8.3,25]){
    const H=Math.abs(u)>15?12:8
    dormer(0,u,27.38,17,15,16,H,'stone','umber',20)
    for(let j=-3;j<=3;j++)strip(0,u+j*1.7,27.83,33,.48,H*(1-Math.abs(j)*.21),'oak')
    block(u,-27.3,16.5,16,1.4,1.02,'oak')
   }
   if(is('Germany')){
    belvedere(-24,4,33,6.6,43,'ivory','vault',3)
    belvedere(-24,4,78,4.2,10,'stone','vault',7)
    post(-24,4,95,.47,10,'gilt')
    lantern(30,6,35,5,33,'ivory','vault',5)
   }else{
    belvedere(0,0,48,5.4,9,'umber','vault',9)
    for(const u of [-10,0,10]){
     run(0,u,25,0,10,5,16.5,'stone')
     arch(0,u,27.7,1,8.7,13.6,'umber')
     arch(0,u,27.8,1,7.6,13,'oak')
    }
    for(const k of pair)for(const m of pair){
     block(k*23+m*2,8,36,3.52,3.52,17,'wine')
     block(k*23+m*2,8,52.6,4,4,1,'ivory')
    }
   }
  }else if(twin){
   // D1 gives total heights. Widths are compressed into the state lots.
   const ind=is('Indiana'),H=ind?150:98
   for(const k of pair){
    const u=ind?k*27:28,v=ind?-16:13*k
    belvedere(u,v,0,6.2,ind?64:57,'ivory',top,5)
    lantern(u,v,ind?68:61,6.2,H-(ind?69:62),'stone',top,1)
   }
  }else if(is('Washington','Michigan','Iowa')){
   if(is('Washington'))for(const k of pair)for(const j of pair)belvedere(30*k,18*j,z-4,5,13,'umber','umber',13)
   else if(is('Michigan'))belvedere(0,-14,z-2,8,20,'stone','patina',7)
   else for(const k of pair)lantern(k*27,-10,z-4,6,24,'stone','clay',2)
  }else if(is('Canada')){
   block(0,-17,z-5,15,15,13,'stone')
   lantern(0,-17,z+8,7.4,16,'staff','patina',7)
  }else if(is('Spain')){
   block(-20,-11,z,20,20,13,'ivory')
   for(let n=0;n<5;n++){
    block(-28+4*n,-20,z+13,2.3,2,2.62,'stone')
    block(-29,-19+4*n,z+13,2,2.3,2.62,'stone')
   }
   for(const u of [-11,0,11])arch(0,u,D/2+.57,0,9,19,'umber')
  }else if(dome||is('Colombia')){
   const r=is('Montana')?11:is('New South Wales')?15:13.8
   const Z=z+6
   post(0,0,z,r,Z-z+2,'ivory',r,12)
   domeCap(0,0,Z+2,r+1,is('Missouri')?70-Z-2:12,is('Haiti')?'gold':is('Montana','New South Wales')?'glaze':'patina')
   if(is('Missouri'))for(const k of pair){
    post(k*24,0,z,7,6,'ivory')
    domeCap(k*24,0,z+6,7.7,48-z-6,'vault',8)
   }
  }else if(is('Virginia')){
   lantern(0,0,29,4.1,18,'staff','patina',3)
   for(const k of pair)block(k*26,0,23,4,4,14,'wine')
  }else if(is('East Indies')){
   block(0,-16,z-2,22,14,13,'ivory')
   arch(0,0,D/2+.65,1,16,z+5,'bronze')
   for(const k of pair)for(const l of pair){
    lantern(10*k,-16+6*l,z+10,2.25,13,'ivory','gold',3)
    lantern(33*k,20*l,z,2.2,14,'stone','patina',2)
   }
  }else if(!flat){
   for(const k of pair)block(k*W*.32,4,z,3.4,4,14,swiss?'stone':'wine')
   if(!colonnade&&!villa)for(const u of [-w*.22,0,w*.22])dormer(0,u,D*.44,z+.54,8,5.1,3.5,'ivory','umber',8.7)
  }
  if(colonnade){
   const n=is('Ohio','Virginia')?8:is('Costa Rica')?4:6
   porch(0,d,Math.min(w*.84,65),z-.67,n,!is('Virginia','New South Wales'))
  }else if(!ny&&!pa&&!children&&!tudor&&!is('Spain','East Indies')){
   const deck=is('Louisiana','Canada','Idaho','West Virginia')
   porch(side,side?w-3.4:d,Math.min(deck?65:34,(side?d:w)*.75),z*.49,deck?8:4,!deck&&i%3===0)
   if(deck){
    for(let k=-3;k<=3;k++)post(k*9,-d/2+3,z*.49+1.6,.58,z*.51-1.6,'ivory')
    block(0,-d/2+5,z,63,10,1,'stone')
   }
  }
 }
 if(name==='California'){
  // D1 10335–57. Mission towers, deep portals and a garden at roof level.
  mass(0,0,w-4,d-4,33,'ivory')
  for(const k of pair){
   roof(k*56,0,33,30,d,9,'clay')
   roof(0,k*123,33,86,102,10,'clay')
   for(const l of pair)belvedere(k*58,l*(d/2-16),32,11,16,'stone','clay',11)
   for(const j of [1,3]){
    const u=k*83
    for(let i=-3;i<=3;i++){
     arch(j,u+i*16,w/2-1.8,2,13.6,22,'soffit')
     arch(j,u+i*16,w/2-1.64,2,11.9,20.5,'glass')
    }
   }
   for(let n=-3;n<=3;n++)post(30*k,n*18,33,4,8,'grove',1.65)
  }
  for(const j of all){
   const v=(j%2?w:d)/2
   run(j,0,v-7,0,48,12,44,'stone')
   pediment(j,0,v-.72,44,50,10,'stone','wine')
   arch(j,0,v-.73,0,24,31,'umber')
   arch(j,0,v-.55,1,20,28,'oak')
   for(const k of pair)strip(j,k*17,v-.63,1,2.4,40,'ivory')
  }
  belvedere(-36,-147,33,12,29,'stone','clay',7)
  belvedere(-36,-147,68,7.2,12,'ivory','clay',7)
 }else if(name==='Life saving station'){
  // P2-067 and D1 17091–17105. The boat doors face the west launch.
  mass(0,0,35,41,15,'stone')
  roof(0,0,15,39,46,10,'vault')
  for(const k of pair){
   strip(3,8.25*k,17.62,0,14.5,11.4,'umber')
   strip(3,8.25*k,17.79,.64,13.3,10,'glass')
   for(let i=-2;i<=2;i++)pane(k===1?0:2,i*6,20.5,4,3.52,6)
  }
  block(0,0,23,18,16,1.3,'stone')
  for(const j of all)rail(j,0,j%2?9:8,24.3,16)
  belvedere(-2,7,23.6,4.84,10,'ivory','vault',6.13)
  porch(1,53,22,12,4)
 }else if(name==='Norway'){
  // D1 15378–87. Compact 24 by 40 foot stave-church form.
  mass(0,0,40,24,15,'umber')
  for(let k=0;k<3;k++){
   const z=15+k*7
   roof(0,0,z,46-k*10,30-k*6,9,'oak')
   if(k<2)block(0,0,z+2,34-10*k,20-6*k,6,'umber')
  }
  for(const k of pair){
   for(const j of [0,2])pane(j,12*k,12,4,5,7,'planks',true)
   for(let m=-2;m<=2;m++)block(8*m,k*12,0,.7,1,15,'oak')
  }
  arch(0,0,12.7,0,8,12,'oak')
  post(0,0,36,.37,6,'gilt')
 }else if(name==='Brazil'||name==='Guatemala'){
  // P2-074/078. Cross arms with an observation dome versus a square court
  // with a low dome on each of the four tall corner towers.
  const brazil=name==='Brazil',z=brazil?39:35
  if(brazil){
   mass(0,0,75,31,z,'staff')
   mass(0,0,37,49,z,'ivory')
  }else mass(0,0,72,47,z,'stone')
  for(const j of all){
   const b=j%2?31:37,v=brazil?(j%2?37.5:24.5):(j%2?36:23.5)
   for(const t of [-1,0,1]){
    const u=t*b*.29
    for(const h of [3,21])pane(j,u,v,h,b*.22,13.25,'trim',true)
    for(const k of pair)strip(j,u+k*b*.134,v+.5,2,.77,z-3,'stone')
   }
   run(j,0,v,z-2,b+1.5,1.3,2,'trim')
   run(j,0,v,17.8,b+2,1.5,1.2,'ivory')
   if(brazil){
    pediment(j,0,v+.4,z,b+1.4,7)
    rail(j,0,v+.83,19,b)
   }
   for(let n=0;n<4;n++)run(j,0,Math.min(v, j%2?36:25)+2.4-n*.66,n*.63,19,2.8,.78,'stone')
  }
  for(const k of pair)for(const m of pair){
   const u=k*(brazil?20:28),v=m*(brazil?16:16),r=brazil?4.8:8.5
   belvedere(u,v,brazil?14:0,r,brazil?31:46,'ivory','stone',1)
   block(u,v,0,r*2,r*2,brazil?14:2,'stone')
   const Z=brazil?47:48
   if(brazil)post(u,v,Z,4.2,7,'soffit',4.16)
   domeCap(u,v,brazil?54:Z,r+1,brazil?5:13,brazil?'vault':'clay')
   post(u,v,brazil?59:61,.48,4,'gilt')
  }
  if(brazil){
   post(0,0,z,16,11,'stone',16,16)
   domeCap(0,0,50,17,20,'vault',16)
   post(0,0,69,.43,14,'gilt')
  }
 }else if(name==='Sweden'||name==='Maine'||name==='Ceylon'){
  const sw=name==='Sweden',ce=name==='Ceylon',n=sw?6:8
  // P2-075 and P2-079. Swept projecting eaves, high drum, ventilated lantern.
  if(ce){
   mass(0,0,75,40,17,'umber')
   roof(0,0,17,82,51,12,'vault',true)
   for(const j of [0,2])for(let i=-5;i<=5;i++)pane(j,i*6.42,20,4,4.74,10.5,'planks')
  }
  const r=ce?19:sw?26:25,z=ce?27:sw?33:30
  put(new T.CylinderGeometry(r,r,z,n),...xy(0,0),z*.5,sw||ce?'umber':'stone',a)
  const R=r*Math.cos(Math.PI/n)
  for(let j=0;j<n;j++){
   const t=(2*j+1)*Math.PI/n
   for(const k of [-1,0,1]){
    const u=5*k*Math.cos(t)-(R+.18)*Math.sin(t),v=5*k*Math.sin(t)+(R+.18)*Math.cos(t)
    for(const bottom of ce?[z-12]:[4,z-12]){
     block(u,v,bottom,3.44,.39,8.6,'glass',t)
     block(u,v,bottom,.33,.57,8.6,'ivory',t)
     block(u,v,bottom+5,3.44,.57,.34,'planks',t)
    }
   }
  }
  if(sw||ce){
   post(0,0,z-2,r+5,5,'vault',r-1,n)
   post(0,0,z+3,r-1,6,'umber',r-1,n)
   for(let j=0;j<n;j++){
    const t=(2*j+1)*Math.PI/n-a
    const radius=(r-1)*Math.cos(Math.PI/n)+.18
    for(const k of [-1,0,1])block(4*k*Math.cos(t)-radius*Math.sin(t),4*k*Math.sin(t)+radius*Math.cos(t),
      z+3.97,3,.61,4.17,'dayGlass',t)
   }
   post(0,0,z+9,r+4,sw?8:7,'vault',sw?24:14,n)
   post(0,0,z+(sw?17:16),sw?24:14,sw?20:14,'vault',sw?10:.62,n)
   if(sw){
    lantern(0,0,70,9,29,'umber','patina',13)
    post(0,0,111,.29,39,'bronze',.14)
    for(const u of [-23,23])lantern(u,-13,0,10,37,'umber','vault')
   }else post(0,0,z+30,.33,4,'gilt')
  }else{
   post(0,0,30,28,18,'vault',7,8)
   lantern(0,0,45,6.7,34,'umber','vault',7)
   for(const k of pair)for(const t of pair)lantern(18*k,15*t,0,7,49,'stone','vault',3)
  }
 }else if(name==='Venezuela'){
  // D1 16043–47 gives 36 ft square center, 21 ft wings and 30 ft dome.
  mass(0,0,36,36,33,'ivory')
  domeCap(0,0,33,15,12,'glaze')
  for(const k of pair){
   mass(k*28.5,0,21,30,28,'stone')
   roof(k*28.5,0,28,22,31,9,'vault')
   post(k*28.5,0,37,.5,2.4,'gilt')
   for(const l of pair)for(const j of [0,2])pane(j,k*28.5+l*5,15,3,6.7,20,'trim',true)
  }
  for(const j of [0,2]){
   run(j,0,18,31,38,2,2,'trim')
   for(const u of [-11,0,11]){
    pane(j,u,18,2,8.2,23,'stone',true)
    for(const k of pair)run(j,u+5*k,18.5,0,.81,1,30,'trim')
   }
  }
 }else if(kind==='theatre'){
  // D1 21106–22. Rounded mass, four projecting Doric porticoes.
  post(0,0,base,69,41,'ivory',69,32)
  post(0,0,41,71,3,'trim',71,32)
  post(0,0,44,62,9,'stone',62,32)
  domeCap(0,0,53,64,25,'roof',24)
  for(let j=0;j<32;j++){
   const t=(j+.5)*Math.PI/16,u=Math.sin(t),v=-Math.cos(t)
   block(69*u,69*v,11,7.33,.6,20,'glass',t)
   block(69*u,69*v,11,.64,.91,20,'trim',t)
   block(62*u,62*v,44.54,8.6,.51,7.26,'dayGlass',t)
  }
  for(const j of all){
   const v=(j%2?w:d)/2
   run(j,0,(v+40)/2-11,base,66,v-62,37,'stone')
   for(let i=-2;i<=2;i++)arch(j,i*11,v-21.63,5,8.7,23,'oak')
   for(let k=0;k<7;k++)run(j,0,v-11-1.14*k,k*.65,76-k,22-k*2,.71,'stone')
   for(let i=0;i<6;i++){
    const u=12*(i-2.5),[U,V]=pt(j,u,v-12)
    post(U,V,4.42,3.25,29,'staff',2.57,10)
    run(j,u,v-12,33.24,7.1,7.1,2,'trim')
   }
   run(j,0,v-15.8,35,72,17,4.1,'ivory')
   pediment(j,0,v-7,39,74,10)
   for(const k of pair)face('vault',pt(j,k*37,v-7,39.38),pt(j,0,v-7,49.36),
    pt(j,0,44,49.36),pt(j,k*37,44,39.38))
  }
 }else if(kind==='japan'){
  // D1 15016–36 and P2-054/055. Timber frames and copper roofs.
  for(const k of [-1,0,1]){
   const u=k*65,v=k?-8:8,b=k?37:55,l=k?45:54,rise=k?13:19,z=k?18:22
   mass(u,v,b+7,l+7,3,'umber')
   block(u,v,3,b-6,l-6,z-3,'ivory')
   // Open veranda, screens, exposed beams and layered eaves.
   block(u,v,2.92,b+7.4,l+7.4,.45,k===1?'planks':'soffit')
   for(const j of all){
    const [U,V]=pt(j,u,v,0),B=j%2?l:b,L=j%2?b:l
    const wall=V+L/2-3
    for(let n=-2;n<=2;n++){
     const x=U+n*(B-7)/5
     const H=z-9.8,W=(B-7)/5-.6
     strip(j,x,wall+.13,3.7,W,H,n%2?'umber':k===1?'walk':'staff')
     strip(j,x,wall+.24,5.2,W,H-3,n%2?'glass':'ivory')
     for(const dir of [-1,0,1]){
      strip(j,x+W*dir*.25,wall+.37,4.2,.16,H-.82,'oak')
      strip(j,x,wall+.37,3.7+H*(.5+.21*dir),W,.17,'oak')
     }
    }
    for(const side of pair)rail(j,U+side*(B*.25+4),V+L/2+2.7,3.3,B/2-5,'umber',2.75)
    run(j,U,V+L/2-1,z-3.3,B+3,1.65,.91,'umber')
    run(j,U,V+L/2+(j%2?5.1:6.1),z-.72,B+11,1.02,.87,'bronze')
    for(let n=-5;n<=5;n++)run(j,U+n*B/10,V+L/2+2.06,z-1.3,.59,6.52,.55,'oak')
   }
   for(let j=0;j<5;j++)block(u,v-l/2-4.9+j*.85,.67*j,9.8,1.02,.73,'planks')
   for(const side of pair){
    for(let n=-2;n<=2;n++){
     block(u+n*b/4,v+side*(l/2-1),3,1.2,1.2,z-3,'oak')
     block(u+side*(b/2-1),v+n*l/4,3,1.2,1.2,z-3,'oak')
    }
    block(u,v+side*(l/2-1),z-5,b,1.2,.85,'oak')
    block(u+side*(b/2-1),v,z-5,1.2,l,.85,'oak')
    block(u,v+side*(l/2-2.5),3.3,6.6,.41,z-9,'oak')
    block(u,v+side*(l/2-2.13),4.5,5.2,.23,z-11.3,'soffit')
   }
   block(u,v,z-1.5,b+5,l+5,1.5,'oak')
   roof(u,v,z,b+11,l+13,rise,'patina',true)
   // P2-054 catches the dark gable-end openings under the copper ridges.
   const turn=l+13>b+11,span=Math.max(l+13,b+11)-.68*Math.min(l+13,b+11)
   for(const j of turn?[0,2]:[1,3]){
    const [U,V]=pt(j,u,v,0),e=V+span/2
    const B=Math.min(b,l)*.64
    pediment(j,U,e+3,z+rise*.29,B,rise*.71,'umber','stone')
    pediment(j,U,e+3.23,z+rise*.32,B*.72,rise*.47,'soffit','umber')
    run(j,U,e+3.25,z+rise*.3,B+.9,.9,.65,'oak')
    for(const k of pair){
     const q=U+k*B/2
     face('vault',pt(j,q,e+3.51,z+rise*.29+.5),pt(j,U,e+3.51,z+rise+.52),
      pt(j,U,e-4,z+rise+.52),pt(j,q,e-4,z+rise*.29+.5))
    }
   }
   if(k){
    mass(k*37,0,22,16,3,'umber')
    for(const j of pair){
     block(k*37,j*6,3,1.2,1.2,11,'oak')
     block(k*37,j*6,13,22,1,1,'oak')
     rail(j>0?2:0,-j*k*37,7,3,22,'umber')
    }
    roof(k*37,0,14,24,18,4,'patina')
   }
  }
 }else if(kind==='garden'){
  // M1 rose garden. Beds and paths are speculative.
  mass(0,0,w,d,.08,'paving')
  for(const k of pair)for(const j of pair){
   mass(k*36,j*56,53,87,1.3,'leaf')
   block(k*36,j*56,1.3,48,82,.5,'umber')
   for(let row=-2;row<=2;row++){
    const v=j*56+row*15
    block(k*36,v,1.8,43,9,1.5,'frond')
    for(const off of [-14,0,14])block(k*36+off,v,3.3,10,6,.6,off?'wine':'fabric')
   }
   post(12*k,12*j,0,.55,8,'trim')
  }
  for(let j=-3;j<=3;j++)block(j*4,0,8,1.1,28,.7,'trim')
  for(const k of pair)block(0,k*12,7.4,28,1,.8,'trim')
 }else if(kind==='cloister'){
  // P2-084. Plain masonry courtyard and a two-stage bell opening.
  for(const k of pair){
   mass(0,k*39,w,34,26,'stone')
   roof(0,k*39,26,w+2,36,7,'clay')
   mass(k*56,0,32,44,25,'stone')
   roof(k*56,0,25,34,50,6,'clay')
   block(0,k*56,24.95,w+1,1.91,1.31,'soffit')
   block(k*72,0,24.85,1.71,d,1.23,'soffit')
   block(k*72,0,0,1.25,d,2.45,'shade')
   const side=k===1?1:3
   for(let j=-3;j<=3;j++){
    for(const z of [5,17]){
     if(k>0||j!==-1)pane(k===1?2:0,j*17,56,z,2.95,6,'umber')
     if(j%2||z>5)pane(side,13*j,72,z,3,6.53,'umber')
    }
    if(j===0||Math.abs(j)>2)run(side,13*j,72,0,2,1.97,15,'ivory')
   }
   for(let j=-3;j<=3;j++)arch(k>0?0:2,j*10,-22+.14,0,7.1,12.4,'soffit')
  }
  mass(-47,-28,42,47,33,'ivory')
  roof(-47,-28,33,44,49,7,'clay')
  mass(-14,-48,16,16,38,'ivory')
  block(-14,-48,38,11,10,10,'ivory')
  for(const k of pair){
   block(-14,-48+k*8,28,5,.65,8,'glass')
   block(-14,-48+k*5,39,4,.65,7,'glass')
  }
  block(-14,-48,37,18,18,1.5,'stone')
  roof(-14,-48,48,14,13,3,'clay')
  block(-14,-56,0,8,1,13,'oak')
  for(const j of all){
   const [u,v]=pt(j,-14,-48,0)
   for(const [z,b,r] of [[28,5,8.45],[39,4,5.36]])arch(j,u,v+r,z,b,8.33,'iron')
  }
  block(-14,-48,48,13,12,.55,'stone')
  block(-14,-56.6,13.32,11.94,1.33,1.31,'soffit')
  for(const k of pair)block(-14+4.6*k,-56.6,0,.88,.96,13.4,'ivory')
  block(-14,-48,50.81,.49,.53,5,'bronze')
  block(-14,-48,53.88,3.26,.53,.5,'bronze')
 }else if(kind==='forest'){
  // D1 183086–143. Natural trunks clustered three to a column.
  mass(0,0,w-32,d-32,34,'umber')
  for(const k of pair){
   for(const z of [6,21])block(k*(w/2-16),0,z,1,d-43,9,'glass')
   for(let j=-9;j<=9;j++)block(k*(w/2-15),25*j,0,1.7,2,32,'oak')
   for(let j=-10;j<=10;j++)for(let m=-1;m<=1;m++)
    post(k*(w/2-4)+(m?0:1.8),j*(d-14)/20+m*1.8,base,1.15,30.35,m?'oak':'clay',.75,5)
   for(let j=-3;j<=3;j++)for(let m=-1;m<=1;m++)
    post(24*j+m*1.8,k*(d/2-6)+(m?0:1.8),base,1.15,30.35,m?'umber':'oak',.75,5)
  }
  block(0,0,29,w,d,2,'oak')
  roof(0,0,31,w+2,d+2,14,'clay')
  block(0,0,40,w*.46,d*.86,9,'umber')
  for(const k of pair)block(k*w*.23,0,43,1,d*.84,4,'glaze')
  roof(0,0,49,w*.48,d*.87,h-49,'oak')
  // Species tablets belong on the trunk clusters. Keep the surfaces
  // unsigned until their actual inscriptions and order are established.
  for(const j of all){
   const side=j%2,n=side?10:3
   for(let m=-n;m<=n;m++){
    const u=side?m*(d-14)/20:m*24
    const v=side?w/2-1.15:d/2-3
    run(j,u,v,5.32,3.17,.65,2.6,'ivory')
    strip(j,u,v+.42,5.7,2.75,1.85,'soffit')
    run(j,u,v-1.3,26.58,6.1,3.6,2.3,'planks')
   }
   const l=side?d:w,V=side?w/2:d/2
   for(let t=-1;t<=1;t++)strip(j,0,V+.13,30+t*.61,l,.32,'planks')
   for(let n=0;n<l/5;n++){
    const u=n*5-l/2+2
    strip(j,u,V-15.27,5,.43,24,'planks')
    if(side)strip(j,u*.84,w*.23+.66,42,.52,6.7,'oak')
   }
   for(let n=0;n<2;n++)strip(j,0,V-15.26,10+14*n,l-40,.61,'oak')
  }
  // The long eastern porch and yellow-pine entry.
  run(1,0,w/2-10,0,37,10,27,'planks')
  arch(1,0,w/2-4.73,0,20,24,'umber')
  arch(1,0,w/2-4.56,0,17,22,'oak')
  pediment(1,0,w/2+.67,30.56,54,13,'umber','stone')
  for(const k of pair)face('umber',[100.7,27*k,31],[100.7,0,43.97],[38,0,43.97],[38,27*k,31])
 }else if(kind==='arena'){
  // D1 184885–95. Stepped oval seating, bare arena and Romanesque arcade.
  const n=44,points=[]
  const contour=[[1,base],[1,48],[.84,48]]
  for(let i=1;i<=20;i++){
   const r=.84-.19*(i-1)/20
   contour.push([r,48-45*i/20],[r-.19/20,48-45*i/20])
  }
  contour.push([.65,base])
  for(const [scale,z] of contour){
   for(let j=0;j<n;j++){
    const t=2*Math.PI*j/n
    points.push([w*.5*scale*Math.cos(t),d*.5*scale*Math.sin(t),z])
   }
  }
  // Narrow timber terraces step down toward the parade floor.
  for(let k=0;k<contour.length-1;k++){
   const key=k<2?'staff':k%2?'planks':'umber'
   for(let j=0;j<n;j++){
    const p=k*n+j,q=k*n+(j+1)%n
    face(key,points[p],points[q],points[q+n],points[p+n])
   }
  }
  for(let j=0;j<n;j++){
   const t=2*Math.PI*(j+.5)/n,X=Math.cos(t),Y=Math.sin(t)
   const b=Math.atan2(d*X,-w*Y),u=w*.5*X,v=d*.5*Y
   const gate=j===10||j===11
   const C=Math.cos(b),S=Math.sin(b)
   const local=(x,z,off)=>[u+x*C+off*S,v+x*S-off*C,z]
   for(const [r,key,off] of [[9.34,'stone',.49],[7.76,'soffit',.61],[7.06,'glass',.73]]){
    const poly=[local(r,1.72,off)]
    for(let i=0;i<=9;i++){
     const t=Math.PI*i/9
     poly.push(local(r*Math.cos(t),26+r*Math.sin(t),off))
    }
    face(key,...poly,local(-r,1.72,off))
   }
   block(u+S*.85,v-C*.85,1.76,14,.23,gate?22:11,gate?'oak':'umber',b)
   if(!gate)block(u+S*.85,v-C*.85,13.1,.64,.22,18,'stone',b)
   const len=Math.PI*Math.hypot(w*Y,d*X)/n
   block(u*.995,v*.995,37,len+.5,3,3,'stone',b)
   block(u*.992,v*.992,48,3,3,6,'ivory')
   block(u*.992,v*.992,54,len,3,1.8,'trim',b)
   for(let i=-4;i<=4;i++){
    const x=i*len/9
    face('stone',local(x-.46,48,-1),local(x+.46,48,-1),local(x+.46,54,-1),local(x-.46,54,-1))
   }
  }
 }else if(kind==='barn'){
  // Two facing, open-sided U-shaped courts per plot, after M1.
  for(const k of pair){
   const length=d*.395
   for(const j of pair){
    const u=j*(w/2-23),v=k*d*.235
    roof(u,v,18,46,length,11,'umber')
    for(let t=-2;t<=2;t++)for(const side of pair)
     mass(u+side*20,v+t*(length-6)/4,2.1,2.1,18,'oak')
    mass(u+20*j,v,2,length,7,'clay')
    for(const side of pair){
     block(u+20*side,v,16.45,2,length,1.55,'umber')
     block(u+20*side,v,6.76,1.27,length,1.3,'planks')
    }
    for(let n=-4;n<=4;n++)block(u,v+n*(length-6)/8,.36,37,.7,4.4,'umber')
   }
   const back=k*(d/2-20)
   roof(0,back,19,w,40,12,'clay')
   mass(0,back,w-4,35,19,'umber')
   for(let n=-5;n<=5;n++){
    const j=k>0?2:0
    strip(j,n*21,d*.5-2.21,2,14.95,13.37,'oak')
    strip(j,n*21,d*.5-2.02,10,12,4,'glass')
    strip(j,n*21,d*.5-1.88,2,.44,12,'planks')
   }
   for(let n=-1;n<=1;n++)lantern(n*69,back,28,3.19,8,'stone','umber')
  }
 }else if(['annex','shed','works'].includes(kind)){
  const long=d>w,wide=Math.min(w,d),len=Math.max(w,d)
  const industrial=kind==='works'||kind==='shed'
  const horizontal=(u,v,z,b,l,H,key)=>long?block(u,v,z,b,l,H,key):block(v,u,z,l,b,H,key)
  mass(0,0,w-3,d-3,h*.64,industrial?'stone':'staff')
  roof(0,0,h*.64,w,d,h*.14,industrial?'shade':'roof')
  const count=Math.min(38,Math.ceil(len/(industrial?29:22)))
  for(const k of pair){
   horizontal(k*(wide/2-1.5),0,h*.24,.65,len-6,h*.27,'glass')
   for(let j=0;j<=count;j++)
    horizontal(k*(wide/2-1),((j/count)-.5)*(len-8),1,2,3,h*.61,'ivory')
  }
  for(const j of all){
   const flank=(j%2===1)===long,B=flank?len:wide,V=(flank?wide:len)/2
   const bays=flank?count:Math.ceil(B/25)
   run(j,0,V-1.11,h*.6,B,.96,h*.038,'soffit')
   run(j,0,V-1.2,.18,B-1,1,2.1,'shade')
   for(let n=0;n<bays;n++){
    const step=(B-8)/bays,u=(n+.5-bays/2)*step
    if(!flank||Math.abs(u)<step*.51){
     const gate=Math.abs(u)<step*.51||industrial&&!flank
     const high=gate?h*.56:h*.37,width=Math.min(step-4,gate?16:11,high*1.41)
     const z=gate?.62:h*.17
     arch(j,u,V-.73,z,width+1.87,high+1.17,industrial?'umber':'stone')
     arch(j,u,V-.56,z,width,high,'glass')
     strip(j,u,V-.36,z,width,gate?high*.63:1.1,gate?'oak':'soffit')
     strip(j,u,V-.28,z,.57,high,'ivory')
    }else{
     for(const k of pair)strip(j,u+k*step*.17,V-.75,h*.23,.42,h*.29,'iron')
     strip(j,u,V-.64,h*.39,step-2,.35,'stone')
    }
   }
   if(flank&&kind!=='works'){
    const cornice=wide*.22+.1
    for(let i=-count;i<=count;i++)strip(j,i*len*.427/count,cornice,h*.74,.53,h*.11,'iron')
    run(j,0,cornice,h*.842,len*.87,1,.56,'shade')
   }
  }
  if(name==='Dairy Building'){
   // D1 66969–77. Quiet exterior with a cafe balcony facing the water.
   run(2,0,d*.5-2,16,78,5.6,1.4,'ivory')
   rail(2,0,d*.5+.56,17.28,76,'trim')
   for(let i=-3;i<=3;i++)post(i*12,d*.5-.33,0,.74,16,'stone')
  }
  if(kind==='works'){
   for(const j of pair){
    post(j*w*.35,0,h*.64,6,h*1.65,'wine',4,8)
    for(const scale of [2.04,2.24])post(j*w*.35,0,h*scale,5,1.3,'stone')
    post(j*w*.35,0,h*2.29,4.16,1.6,'iron')
   }
  }else{
   horizontal(0,0,h*.71,wide*.44,len*.87,h*.14,'glaze')
   roof(0,0,h*.85,long?w*.5:w*.9,long?d*.9:d*.5,h*.15,'roof')
  }
 }else if(kind==='compound'){
  for(const k of pair)for(const j of pair){
   mass(w*.24*k,d*.24*j,w*.34,d*.34,h*.56,'ivory')
   roof(w*.24*k,d*.24*j,h*.56,w*.39,d*.39,h*.35,'umber')
   for(const side of all){
    const [u,v]=pt(side,w*.24*k,d*.24*j,0)
    const pitch=Math.min(8,(side%2?d:w)*.109)
    for(const m of pair)pane(side,u+m*pitch,v+(side%2?w:d)*.17,2.22,pitch*.74,h*.28,'oak')
   }
  }
 }else if(kind==='kiosk'){
  const r=Math.min(w,d)*.48
  post(0,0,base,r*.76,h*.58,'ivory',r*.76,8)
  post(0,0,h*.22,r*.78,h*.26,'glass',r*.78,8)
  post(0,0,h*.55,r,h*.38,'patina',r*.17,8)
  post(0,0,h*.93,2,h*.07,'gilt',.25)
  for(let n=0;n<8;n++){
   const t=n*Math.PI/4,u=.77*r*Math.cos(t),v=.77*r*Math.sin(t)
   post(u,v,0,.68,h*.55,'trim')
   post(u,v,h*.47,1.13,1.94,'ivory')
  }
  post(0,0,h*.53,r*.91,1.28,'umber',r*.91,8)
 }else if(['villa','foreign','state'].includes(kind)){
  house()
 }
 for(const [key,{points,indices}] of Object.entries(sheets)){
  const g=new T.BufferGeometry()
  g.setAttribute('position',new T.Float32BufferAttribute(points,3))
  g.setAttribute('uv',new T.Float32BufferAttribute(points.length/3*2,2))
  g.setIndex(indices)
  g.computeVertexNormals()
  put(g,x,y,0,key,a)
 }
}
