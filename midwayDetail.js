// Study 10 · Street fronts from the Official Views. These are scenic
// elevations on the existing Midway envelopes, in feet. See SOURCES.md.
function buildMidwayDetail({T,box,drum,put,rod},plan){
 const {origin:[east,north],angle,lots}=plan.midway
 const c=Math.cos(angle),s=Math.sin(angle),both=[-1,1],pi=Math.PI
 // Local x is right when facing the concession. Depth increases into
 // its lot on BOTH sides of the avenue. No geometry on the road.
 let X,Y,heading,cos,sin,sheets
 function front(kind,draw){
  const lot=Array.isArray(kind)?kind:lots.find(row=>row[5]===kind)
  if(!lot)return
  const [,lo,hi,offset]=lot,station=(lo+hi)*.5
  X=east+c*station-s*offset
  Y=north+s*station+c*offset
  heading=angle+(offset<0?pi:0)
  cos=Math.cos(heading);sin=Math.sin(heading)
  sheets={}
  draw()
  // Batch all the cutouts, glazing bars and painted strokes by finish.
  // Indexed geometry stays compatible with the site's static GLB export.
  for(const [key,{points,indices}] of Object.entries(sheets)){
   const g=new T.BufferGeometry()
   g.setAttribute('position',new T.Float32BufferAttribute(points,3))
   g.setAttribute('uv',new T.Float32BufferAttribute(points.length/3*2,2))
   g.setIndex(indices)
   g.computeVertexNormals()
   put(g,X,Y,0,key,heading)
  }
 }
 const at=(x,d)=>[X+cos*x-sin*d,Y+sin*x+cos*d]
 function block(x,d,z,w,depth,h,key='stone'){
  box(...at(x,d),z,w,depth,h,key,heading)
 }
 function post(x,d,z,r,h,key,top=r,n=8){
  drum(...at(x,d),z,r,h,key,top,n)
 }
 function face(d,key,...vertices){
  const {points,indices}=sheets[key]??={points:[],indices:[]}
  const first=points.length/3
  for(const [x,z,v=d] of vertices)points.push(x,z,-v)
  for(let i=2;i<vertices.length;i++)indices.push(first,first+i-1,first+i)
 }
 function rect(x,d,z,w,h,key){
  face(d,key,[x-w/2,z],[x+w/2,z],[x+w/2,z+h],[x-w/2,z+h])
 }
 function line(x,d,z,u,v,weight,key){
  const t=weight/(2*Math.hypot(u-x,v-z)),dx=(z-v)*t,dz=(u-x)*t
  face(d,key,[x-dx,z-dz],[u-dx,v-dz],[u+dx,v+dz],[x+dx,z+dz])
 }
 function disk(x,d,z,r,key,n=12){
  const edge=[]
  for(let j=0;j<n;j++)edge.push([x+r*Math.cos(2*pi*j/n),z+r*Math.sin(2*pi*j/n)])
  face(d,key,...edge)
 }
 function arch(x,d,z,r,h,key,point=0){
  const edge=[]
  for(let i=0;i<=12;i++){
   const t=pi*i/12
   edge.push([x+r*Math.cos(t),z+h-r-point+r*Math.sin(t)+point*(1-Math.abs(Math.cos(t)))])
  }
  face(d,key,[x+r,z],...edge,[x-r,z])
 }
 function windowPane(x,d,z,w,h,frame='oak',cols=3,rows=3){
  rect(x,d,z,w+.65,h+.65,frame)
  rect(x,d-.07,z+.32,w,h,'glass')
  for(let j=1;j<cols;j++)rect(x+w*(j/cols-.5),d-.14,z+.32,.15,h,frame)
  for(let j=1;j<rows;j++)rect(x,d-.14,z+.32+h*j/rows,w,.15,frame)
 }
 function gate(x,d,w,h){
  rect(x,d,0,w,h,'oak')
  for(let i=-6;i<6;i++)rect(x+(i+.5)*w/12,d-.05,0,w/13,h,'umber')
  for(const side of both){
   const u=x+side*w*.25
   for(const z of [h*.21,h*.8]){
    rect(u,d-.1,z,w*.42,.36,'iron')
    for(const k of both)disk(u+k*w*.176,d-.18,z+.18,.14,'gilt',6)
   }
   disk(x+side*.7,d-.11,4.32,.46,'iron')
   disk(x+side*.7,d-.19,4.32,.21,'gilt')
  }
  rect(x,d-.12,0,.36,h,'oak')
 }
 // Stroked capitals keep the titles legible offline and in a mesh export.
 // Wording is drawn from the photographs or the directory, lettering inferred.
 const letters={
  F:'00 06 46|03 33',J:'06 46|36 31 20 10 01',P:'00 06 36 45 44 33 03',Q:'01 05 16 36 45 41 30 10 01|22 40',
  U:'06 01 10 30 41 46',W:'06 10 23 30 46',X:'00 46|06 40',Z:'06 46 00 40',
  0:'01 05 16 36 45 41 30 10 01',1:'15 26 20|00 40',2:'05 16 36 45 44 00 40',3:'06 46 23 43 41 30 00',
  4:'30 36 02 42',5:'46 06 03 33 42 41 30 00',6:'46 16 05 01 10 30 41 42 33 03',7:'06 46 10',
  8:'13 04 05 16 36 45 44 33 13 02 01 10 30 41 42 33',9:'03 05 16 36 45 41 30 00|03 43',
  A:'00 26 40|12 32',B:'00 06 36 45 44 33 03|33 42 41 30 00',
  C:'45 36 16 05 01 10 30 41',D:'00 06 26 44 42 20 00',
  E:'46 06 00 40|03 33',G:'45 36 16 05 01 10 30 41 43 23',
  H:'00 06|40 46|03 43',I:'20 26|00 40|06 46',
  K:'00 06|46 02|13 40',L:'06 00 40',M:'00 06 23 46 40',
  N:'00 06 40 46',O:'10 01 05 16 36 45 41 30 10',R:'00 06 36 45 44 33 03|23 40',
  S:'45 36 16 05 04 13 33 42 41 30 10 01',T:'06 46|26 20',
  V:'06 20 46',Y:'06 23 46|23 20','’':'26 15'
 }
 function title(text,x,d,z,w,h,key){
  const step=w/text.length
  for(let j=0;j<text.length;j++){
   if(text[j]===' ')continue
   const cx=x+(j-(text.length-1)/2)*step
   for(const sequence of letters[text[j]].split('|')){
    let prev
    for(const point of sequence.split(' ')){
     const a=cx+(Number(point[0])-2)*step*.16,b=z+Number(point[1])*h/6
     if(prev)line(prev[0],d,prev[1],a,b,Math.min(h*.14,step*.17),key)
     prev=[a,b]
    }
   }
  }
 }
 // Reuse the plaque lettering and local frame, including the south side reversal.
 function beam(x,d,z,u,v,h,r,key='oak'){rod(...at(x,d),z,...at(u,v),h,r,r,key)}
 function cap(x,d,z,r,h,key='patina'){
  put(new T.SphereGeometry(1,20,7,0,2*pi,0,pi/2).scale(r,h,r),...at(x,d),z,key,heading)
 }
 function hip(x,d,z,w,depth,h,key='umber'){
  const g=new T.CylinderGeometry(.025,Math.SQRT1_2,h,4).rotateY(pi/4).scale(w,1,depth)
  put(g,...at(x,d),z+h/2,key,heading)
 }
 function gable(x,d,z,w,dep,h,key='umber'){
  const slope=Math.atan2(h,dep/2),len=Math.hypot(h,dep/2)
  for(const side of both){
   const panel=new T.BoxGeometry(w,1,len+.4).rotateX(-side*slope)
   put(panel,...at(x,d+side*dep/4),z+h/2,key,heading)
   const b=x+side*(w/2-.2)
   face(d,key,[b,z,d+side*dep/2],[b,z,d-side*dep/2],[b,z+h,d])
  }
 }
 const builders={chinese:chineseExhibit,kilauea:kilaueaExhibit,java:javaExhibit,japanese:japaneseExhibit,
  algeria:algeriaExhibit,libbey:libbeyExhibit,diving:divingExhibit}
 for(const e of plan.midway.exhibits){
  front(lots[e.lot],()=>{
   const [,lo,hi,first,last]=lots[e.lot]
   block(0,Math.abs(last-first)/2,-.36,hi-lo-1,Math.abs(last-first),.29,'walk')
   // Start the level approach on the existing road surface and stop at the gate.
   const distance=Math.abs(first)-e.street
   block(e.axis,-distance/2,-.33,15,distance,.25,'walk')
   builders[e.id]({T,put,at,heading,block,post,face,rect,line,disk,arch,windowPane,gate,title,both,pi,beam,cap,hip,gable})
  })
 }
 front('cairo',()=>{
  // P2-103 · stepped parapets, paired apertures with round lights above,
  // a low striped canopy, and the open rails on three projecting galleries.
  block(0,6.9,32.8,50,8,2,'stone')
  block(4,7.2,34.8,28,7,3,'ivory')
  block(4,7.2,37.8,29,7.3,.65,'umber')
  block(0,3.1,32,50,1.5,.8,'umber')
  for(const side of both){
   const u=side*19
   block(u,3.2,0,7.8,1.8,19,'stone')
   for(let j=0;j<6;j++)rect(u,2.21,1+3*j,7.8,.62,'soffit')
   windowPane(u,2.12,6.8,4.6,8,'bronze',4,6)
   for(const i of [14,18,22]){
    const x=i*side
    arch(x,2.76,21,1.39,5.8,'glass')
    disk(x,2.72,28.1,.82,'bronze')
   }
   for(const i of [1,6.7])windowPane(side*i,3.58,35.1,2.4,1.9,'umber',3,2)
  }
  arch(0,2.97,0,10.5,25,'umber',2)
  arch(0,2.85,0,9.7,24.25,'paving',2)
  arch(0,2.72,0,8.6,23.1,'midnight',2)
  gate(0,2.56,13,14)
  title('CAIRO',0,2.68,26.45,21,4.3,'oak')
  // P2-103 shows a narrow decorated fabric edge and a "Cairo Street"
  // banner. Its precise location against the entry is uncertain.
  for(let i=0;i<28;i++){
   const x=(i-14)
   face(3,'wine',[x,13.9,1],[x+1,13.9,1],[x+1,18],[x,18])
   rect(x+.5,.94,12.8,1,1.15,i%2?'staff':'wine')
   face(.94,i%2?'staff':'wine',[x,12.8],[x+.5,12.22],[x+1,12.8])
  }
  for(const side of both)post(side*13.4,1.3,-.24,.15,14.4,'bronze')
  rect(0,1.25,17.95,25,3.6,'midnight')
  title('CAIRO STREET',0,1.12,18.56,23,2.26,'ivory')
  for(const side of both)for(let bay=0;bay<3;bay++){
   const x=side*(51+52*bay),z=bay===1?32:27
   const fabric=bay===1?'patina':'wine'
   // Resolve the alternating shop roofs into projecting upper storeys.
   block(x,11.84,14.12,45,12.66,z-14.12,bay===1?'ivory':'stone')
   block(x,11.8,13.62,45.4,13.33,.67,'soffit')
   block(x,11.7,z-.22,46,14.08,.8,'umber')
   block(x,11.7,z+.55,45,13,1.35,'ivory')
   for(const offset of [-15,0,15]){
    const u=x+offset
    for(const j of both){
     arch(u+j*2.05,5.32,z-8.2,1.64,5.2,'glass')
     rect(u+j*2.05,5.15,z-8.2,.14,4.9,'bronze')
    }
    disk(u,5.28,z-2.1,.97,'soffit')
    disk(u,5.17,z-2.1,.66,'midnight')
    block(u,5,z-8.86,10.2,1.74,.56,'ivory')
    for(const j of both)block(u+j*3.74,4.92,z-10,.67,1.55,1.17,'umber')
   }
   if(bay===1){
    block(x,4.67,14.2,13,3,14.3,'umber')
    for(let i=-1;i<2;i++)windowPane(x+4*i,3.03,16.8,3.25,9.38,'oak',4,9)
    for(const z of [14.1,27.9])block(x,4.6,z,14.1,4,.72,'oak')
   }
   for(let i=-2;i<=2;i++){
    const u=x+8*i
    windowPane(u,8.37,4.18,6.9,5.32,'oak',4,2)
    rect(u,7.74,.11,7.4,2.59,fabric)
    rect(u,7.63,.45,6.77,1.89,'planks')
   }
   for(let i=0;i<24;i++){
    const w=44/24,u=x-22+(i+.5)*w,key=i%2?fabric:'trim'
    rect(u,2.06,9.75,w,1.35,key)
    face(2.06,key,[u-w/2,9.75],[u,9.12],[u+w/2,9.75])
   }
  }
  // The low western corner has a deep cornice above a banded wall.
  block(-201,10,0,45,14,22.7,'soffit')
  for(let i=0;i<12;i++)rect(-201,2.93,.41+i*1.61,45,1.44,'ivory')
  for(const z of [18,20.54,22.37])block(-201,10,z,46.3,15.44,.66,'umber')
  for(const u of [-214,-201,-188]){
   windowPane(u,2.7,4.48,7.9,9.69,'bronze',3,5)
   block(u,2.8,14.67,9.1,1.2,.64,'stone')
  }
  for(const z of [40.32,57.12,72.24]){
   const x=-45,d=61
   for(let j=0;j<3;j++)post(x,d,z+.87*j,6.97+j*.9,.62,'stone',7.8+j*.9,20)
   post(x,d,z+3.9,9.3,.38,'ivory',9.3,24)
   for(let j=0;j<24;j++){
    const theta=2*pi*j/24
    post(x+8.62*Math.sin(theta),d+8.62*Math.cos(theta),z+4,.17,3.3,'bronze',.17,4)
    // Hollow rail, leaving the existing gallery lantern visible.
    const theta2=theta+pi/12
    for(const h of [z+5.15,z+6.7]){
     const edge=(t,b)=>[x+8.66*Math.sin(t),b,d-8.66*Math.cos(t)]
     face(0,'umber',edge(theta,h),edge(theta2,h),edge(theta2,h+.26),edge(theta,h+.26))
    }
   }
  }
  for(const h of [32,36,50.7,54,68.2])post(-45,61,h,9.45-h*.058,.93,'soffit',9.45-h*.058,12)
 })
 // P2-093 · the pointed opening, signboards, turret crowns and the
 // projecting parapet of the keep. P2-095 depicts a different gate.
 front('castle',()=>{
  const x=-14
  block(x,4.75,0,37.7,1.5,35.7,'shade')
  arch(x,3.91,0,17.5,28.9,'umber',6.4)
  arch(x,3.76,0,16.8,28.1,'stone',6.3)
  arch(x,3.63,0,15.4,26.78,'shade',6.2)
  arch(x,3.51,0,14.6,25.56,'iron',6)
  arch(x,3.39,0,13.2,23.65,'oak',5.8)
  gate(x,3.27,26,12.8)
  block(x,3.62,12.5,25,1.3,2.8,'ivory')
  title('IRISH VILLAGE',x,2.83,12.98,22.3,1.8,'oak')
  block(x,3.91,29.12,31,.96,3.8,'ivory')
  title('IRISH VILLAGE',x,3.22,29.79,28.9,2.42,'oak')
  block(x,4.87,34.42,39,2.6,1.5,'stone')
  for(let i=-6;i<=6;i++)block(x+2.92*i,4.66,33.33,1,1.9,1.08,'soffit')
  for(const side of both){
   const u=x+side*22
   post(u,8,40.12,4.1,2.3,'soffit',5.3,12)
   post(u,8,42.4,5.37,1,'stone',5.37,12)
   for(let j=0;j<8;j++){
    const t=j*pi/4
    block(u+4.1*Math.sin(t),8+4.1*Math.cos(t),45,1.8,1.9,1.7,'stone')
   }
   rect(u,3.78,32.4,1.23,4.46,'iron')
   rect(u,3.7,6.2,5.18,3.5,'ivory')
   for(let i=0;i<4;i++)rect(u,3.55,6.87+i*.63,3.56,.28,'oak')
  }
  block(31,68.6,53.8,47,5.3,3.5,'stone')
  for(let i=-7;i<=7;i++)block(31+i*3,67.3,49.64,1.4,2.3,4.23,'soffit')
  block(31,65.93,54,41.5,.53,4.32,'ivory')
  title('BLARNEY CASTLE',31,65.39,54.82,39.5,2.71,'oak')
  for(const u of [19,31,43])for(const z of [17,39])windowPane(u,66.78,z,4.24,7.71,'umber',2,2)
  block(52,87,0,12,31,61,'shade')
  for(let i=0;i<5;i++)rect(52,71.25,14+10*i,2.5,5,'iron')
  for(let i=0;i<3;i++)block(47.9+i*4.12,72,61,2.33,2.5,3,'stone')
  // Pitched shop roofs and the striped shade below the keep in P2-093.
  for(const x of [21,45]){
   block(x,10.64,0,22,12,15,'ivory')
   face(4.53,'stone',[x-11,15],[x+11,15],[x,22.68])
   face(16.74,'stone',[x-11,15],[x+11,15],[x,22.68])
   for(const k of both){
    const u=x+11.94*k
    face(0,'umber',[u,14.84,4.05],[x,23.12,4.05],[x,23.12,17],[u,14.84,17])
    line(u,3.98,14.84,x,23.12,.56,'soffit')
    windowPane(x+5*k,4.43,3.69,8.91,6.66,'oak',3,2)
    post(x+k*10,.95,-.2,.2,10.53,'umber')
   }
   for(let i=-5;i<=5;i++){
    const u=x+i*2
    face(4.68,i%2?'wine':'staff',[u-1,10.3,.79],[u+1,10.3,.79],[u+1,13.93],[u-1,13.93])
   }
  }
 })
 // Reduced silhouettes of the painted imperial eagles in P2-099/106.
 function eagle(x,d,z,r,key,twin=false){
  for(const side of both){
   for(let i=0;i<7;i++){
    const a=i*.079
    line(x+side*r*.16,d,z+r*(.18-a*.87),x+side*r*(1-a*.9),z+r*(.24-a*1.96),r*.096,key)
   }
   line(x,d,z-r*.21,x+side*r*.35,z-r*.83,r*.11,key)
   if(side===1||twin){
    const head=x-side*r*.13
    line(x,d,z,head,z+.41*r,r*.15,key)
    disk(head,d,z+.43*r,.146*r,key)
    line(head,d,z+.47*r,x-side*r*.34,z+.4*r,.081*r,key)
   }
  }
  disk(x,d,z,r*.28,key)
  disk(x,d-.08,z,r*.16,'gilt')
  rect(x,d-.16,z-.09*r,r*.15,.21*r,'wine')
 }
 function kiosk(x,d,z,w,h){
  block(x,d+4,z,w,8,h,'ivory')
  windowPane(x,d-.23,z+3,w*.75,h-6,'oak',4,4)
  for(const side of both)block(x+side*(w*.5-.52),d,z,1,1,h,'oak')
  for(const b of [z,z+h-2.14])block(x,d,b,w+1,1.4,1.1,'oak')
  for(const side of both)line(x-side*w*.36,d-.31,z+h-1.24,x+side*w*.36,z+h-5.5,.7,'oak')
 }
 front('timber',()=>{
  // P2-099 · round-headed gate and timber-framed ticket bays.
  block(0,7.55,0,51.8,3.69,43.9,'ivory')
  arch(0,5.5,0,14.6,25.6,'oak')
  arch(0,5.35,0,13.76,24.59,'soffit')
  arch(0,5.2,0,12.34,23.71,'iron')
  arch(0,5.05,0,10.2,21,'oak')
  gate(0,4.9,19.87,13.36)
  eagle(0,4.34,33,11.67,'iron')
  for(const side of both){
   kiosk(side*20.6,3.58,0,11.97,15.8)
   kiosk(side*20.6,4.46,15.8,11.97,9.4)
   block(side*20.6,3.7,15.56,13,4,.84,'clay')
  }
  block(0,6.5,37.87,51.8,2.6,1.28,'oak')
  block(0,6.7,43.31,54,3.87,1.4,'umber')
  for(let i=-3;i<=3;i++){
   windowPane(i*7,5.36,39.24,4.7,3.68,'oak',4,3)
   for(const side of both)line(i*7-side*2.51,5.1,39.27,i*7+side*2.51,43,.52,'oak')
  }
  // P2-100 · the long name wall reads from the approach, with a swag
  // hung from tall poles. The photograph doesn't fix the bay on M1.
  const x=-127
  block(x,5,0,129,3.5,18.8,'stone')
  block(x,4.74,18.72,131,4.7,.92,'ivory')
  for(let i=-10;i<=10;i++){
   const u=x+i*6
   arch(u,3.08,13.52,2.39,4.26,'soffit')
   arch(u,2.92,13.51,2.08,3.55,'ivory')
  }
  title('GERMAN VILLAGE',x,2.94,7.55,110,5.26,'umber')
  for(const side of both){
   const u=x+side*59
   post(u,2.34,0,.46,34.47,'bronze')
   post(u,2.34,34.47,1.16,2.05,'gilt',.1)
   block(u,3.67,0,5.59,4.6,21.65,'ivory')
   for(let i=0;i<20;i++){
    const t=i/20,u=t+.05
    line(x+side*59*t,1.6,22+12*t*t,x+side*59*u,22+12*u*u,.86,'grove')
   }
  }
  for(const [u,d,h,r] of [[86,124,65,13],[-142,149,83,14]]){
   post(u,d,h-12,r+.4,5.1,'umber',r+2,8)
   post(u,d,h-7,r+1.84,6.8,'glass',r+1.84,8)
   for(let j=0;j<8;j++){
    const a=j*pi/4
    post(u+(r+2)*Math.cos(a),d+(r+2)*Math.sin(a),h-7,.51,7.4,'oak')
   }
   post(u,d,h-.4,r+3.6,1.4,'oak',r+3.6,8)
   post(u,d,h+r*2.5-6,2.97,7,'bronze',2.97,8)
   post(u,d,h+r*2.5+1,4.58,8,'iron',.12,8)
  }
 })
 front('vienna',()=>{
  // P2-106/108 · the pointed gate, projecting oriel, flanking town
  // fronts and crenellated walls carrying painted placards.
  block(0,8,0,42,3,44,'shade')
  arch(0,6.26,0,12.71,23.65,'stone',4.3)
  arch(0,6.13,0,11.4,22.4,'umber',4.3)
  arch(0,6,0,10.14,20.86,'iron',4.3)
  for(let j=-4;j<=4;j++)rect(j*2.16,5.86,0,.28,14.91,'bronze')
  eagle(0,5.8,32,11.3,'iron',true)
  kiosk(0,1.21,39.3,14,14.76)
  const cap=new T.CylinderGeometry(.05,Math.SQRT2,14.2,4).rotateY(pi/4).scale(8.44,1,5.44)
  put(cap,...at(0,5.87),61.1,'umber',heading)
  for(const side of both){
   for(let j=0;j<4;j++)block(side*(1.22+j*1.56),3.72,37.3+j*.45,.77,4.58,2.38,'oak')
   block(side*17,7.41,0,11,7.62,17.2,'ivory')
   windowPane(side*17,3.48,4,9,11,'oak',4,4)
   block(side*17,4.8,17.15,12.8,5.33,.78,'umber')
   // Steep street-facing gable with an attic pair.
   const x=side*49,h=side>0?39:32
   block(x,12.46,0,31,15,h,'stone')
   face(4.94,'ivory',[x-15.5,h],[x+15.5,h],[x+4,h+19],[x-4,h+19])
   face(20.33,'stone',[x-15.5,h],[x+15.5,h],[x+4,h+19],[x-4,h+19])
   for(const k of both){
    const a=x+k*16,b=x+k*4
    face(0,'umber',[a,h,4.4],[b,h+19,4.4],[b,h+19,20.4],[a,h,20.4])
    line(a,4.3,h,b,h+19,1.2,'umber')
    for(const z of [h-13,h-25])windowPane(x+k*7,4.68,z,6.6,7.6,'umber',3,3)
    windowPane(x+k*3.6,4.58,h+3.42,4.7,5.66,'umber',2,2)
   }
   block(x,12.4,h+18.98,9,16.4,.78,'umber')
   block(x,5.18,h-15.64,32,2.02,.96,'soffit')
   block(x,5.18,h-.48,32,2.02,.96,'soffit')
   const w=side*90
   block(w,4.63,0,57,5.22,13.94,'shade')
   for(let i=-4;i<=4;i++)block(w+6.14*i,4.63,13.9,3.75,5.22,3.64,'stone')
   block(w,2.23,2.27,30,1,10.38,'ivory')
   title('OLD VIENNA',w,1.52,8,27.19,3.16,'umber')
   for(const i of [0,1,2])rect(w,1.5,3.97+1.21*i,17+i*3,.35,'soffit')
  }
  block(16,4.11,17.62,17.65,4.84,3.18,'ivory')
  title('OLD VIENNA',16,1.48,18.24,16.24,1.93,'umber')
 })
 front('arena',()=>{
  // P2-094 · double storeys of glazing, paired columns, oculus,
  // projecting awning and name frieze at Hagenbeck's entrance.
  for(const side of both){
   for(let i=0;i<3;i++){
    const u=side*(32+17.2*i)
    block(u,7.85,0,17,2.6,32.6,'stone')
    windowPane(u,6.3,2,13,12,'iron',6,5)
    windowPane(u,6.3,17,13,8,'iron',4,3)
    for(const k of both)rect(u+5.8*k,6,17,2.2,8.5,'umber')
    block(u,6.65,14.88,17,1.25,1.25,'ivory')
   }
   block(side*51,8,26.65,56,5.57,5.72,'ivory')
   block(side*51,7.82,32.3,57,6.18,1.6,'staff')
   for(const u of [14,19]){
    post(u*side,2.22,0,1.62,29.25,'ivory',1.19,10)
    post(u*side,2.22,28.27,1.31,1.32,'staff',2.1,10)
    post(u*side,2.22,0,2.06,3.13,'stone',1.78,10)
   }
  }
  block(0,2.52,29.49,44,4.6,5.43,'ivory')
  title('HAGENBECK’S ARENA',0,.16,30.79,39.6,2.81,'umber')
  block(0,2.52,34.86,45,4.6,1,'staff')
  face(.9,'stone',[-22,35],[22,35],[0,45.92])
  for(const side of both)line(0,.53,46,side*22.5,35.55,1,'ivory')
  disk(0,.59,39.46,3.25,'staff')
  disk(0,.47,39.46,2.54,'iron')
  windowPane(0,.93,21.71,20.6,6.79,'oak',6,2)
  gate(0,.87,21.24,13.98)
  for(let j=-6;j<=6;j++){
   const x=(j-.5)*1.83
   face(.82,'fabric',[x,14,.28],[x+1.83,14,.28],[x+1.83,21.62],[x,21.62])
   rect(x+.915,.27,13.12,1.83,.91,j%2?'trim':'fabric')
  }
 })
}
