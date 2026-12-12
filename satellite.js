// Secondary exteriors share the site plan's feet and local bearings.
// M1 provides locations. Repeated houses are scale proxies, not portraits.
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
 if(kind==='japan'){
  // D1 15016–36 and P2-054/055. Timber frames and copper roofs.
  for(const k of [-1,0,1]){
   const u=k*65,v=k?-8:8,b=k?37:55,l=k?45:54,rise=k?13:19,z=k?18:22
   mass(u,v,b+7,l+7,3,'umber')
   block(u,v,3,b-6,l-6,z-3,'ivory')
   for(const side of pair){
    for(let n=-2;n<=2;n++){
     block(u+n*b/4,v+side*(l/2-1),3,1.2,1.2,z-3,'oak')
     block(u+side*(b/2-1),v+n*l/4,3,1.2,1.2,z-3,'oak')
    }
    block(u,v+side*(l/2-1),z-5,b,1.2,.85,'oak')
    block(u+side*(b/2-1),v,z-5,1.2,l,.85,'oak')
    block(u,v+side*(l/2-3),3,9,.7,z-8,'glass')
   }
   block(u,v,z-1.5,b+5,l+5,1.5,'oak')
   roof(u,v,z,b+11,l+13,rise,'patina',true)
   if(k){
    mass(k*37,0,22,16,3,'umber')
    for(const j of pair)block(k*37,j*6,3,1.2,1.2,11,'oak')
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
   for(let j=-3;j<=3;j++){
    for(const z of [5,17])block(j*17,k*56,z,3,.65,6,'glass')
    block(k*72,j*13,16,.65,3.5,7,'glass')
   }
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
 }else if(kind==='arena'){
  // D1 184885–95. Stepped oval seating, bare arena and Romanesque arcade.
  const n=44,points=[],indices=[]
  for(const [scale,z] of [[1,base],[1,48],[.84,48],[.65,3],[.65,base]]){
   for(let j=0;j<n;j++){
    const t=2*Math.PI*j/n
    points.push([w*.5*scale*Math.cos(t),d*.5*scale*Math.sin(t),z])
   }
  }
  for(let j=0;j<n;j++)for(let k=0;k<4;k++){
   const p=k*n+j,q=k*n+(j+1)%n
   indices.push(p,q,q+n,p,q+n,p+n)
  }
  surface(points,indices,'staff')
  for(let j=0;j<n;j++){
   const t=2*Math.PI*(j+.5)/n,X=Math.cos(t),Y=Math.sin(t)
   const b=Math.atan2(d*X,-w*Y),u=w*.5*X,v=d*.5*Y
   block(u,v,2,15,1,24,'glass',b)
   put(new T.CircleGeometry(7.5,10),...xy(u,v),26,'glass',a+b)
   const len=Math.PI*Math.hypot(w*Y,d*X)/n
   block(u*.995,v*.995,37,len+.5,3,3,'stone',b)
   block(u*.992,v*.992,48,3,3,6,'ivory')
   block(u*.992,v*.992,54,len,3,1.8,'trim',b)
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
   }
   const back=k*(d/2-20)
   roof(0,back,19,w,40,12,'clay')
   mass(0,back,w-4,35,19,'umber')
  }
 }else if(['annex','shed','works','theatre'].includes(kind)){
  const long=d>w,wide=Math.min(w,d),len=Math.max(w,d)
  const industrial=kind==='works'||kind==='shed'
  const horizontal=(u,v,z,b,l,H,key)=>long?block(u,v,z,b,l,H,key):block(v,u,z,l,b,H,key)
  mass(0,0,w-3,d-3,h*.64,industrial?'stone':'staff')
  roof(0,0,h*.64,w,d,h*.14,industrial?'shade':'roof')
  const count=Math.min(12,Math.ceil(len/43))
  for(const k of pair){
   horizontal(k*(wide/2-1.5),0,h*.24,.65,len-6,h*.27,'glass')
   for(let j=0;j<=count;j++)
    horizontal(k*(wide/2-1),((j/count)-.5)*(len-8),1,2,3,h*.61,'ivory')
  }
  if(kind==='works'){
   for(const j of pair)post(j*w*.35,0,h*.64,6,h*1.65,'wine',4,8)
  }else if(kind==='theatre'){
   post(0,0,h*.67,60,h*.14,'ivory',60,16)
   post(0,0,h*.81,63,h*.19,'patina',14,16)
  }else{
   horizontal(0,0,h*.71,wide*.44,len*.87,h*.14,'glaze')
   roof(0,0,h*.85,long?w*.5:w*.9,long?d*.9:d*.5,h*.15,'roof')
  }
 }else if(kind==='compound'){
  for(const k of pair)for(const j of pair){
   mass(w*.24*k,d*.24*j,w*.34,d*.34,h*.56,'ivory')
   roof(w*.24*k,d*.24*j,h*.56,w*.39,d*.39,h*.35,'umber')
  }
 }else if(kind==='kiosk'){
  const r=Math.min(w,d)*.48
  post(0,0,base,r*.76,h*.58,'ivory',r*.76,8)
  post(0,0,h*.22,r*.78,h*.26,'glass',r*.78,8)
  post(0,0,h*.55,r,h*.38,'patina',r*.17,8)
  post(0,0,h*.93,2,h*.07,'gilt',.25)
 }else if(['villa','foreign','state'].includes(kind)){
  // P2-063 gives a range of heights and roof shapes across the state sites.
  const variant=i%5,col=['ivory','staff','stone','staff','clay'][variant]
  const top=['clay','patina','vault','umber','roof'][variant]
  const z=h*.61,side=i%2?1:-1
  mass(0,0,w*.91,d*.73,z,col)
  block(0,0,z*.46,w*.93,d*.75,1.35,'trim')
  roof(0,0,z,w*.98,d*.81,h*.25,top)
  for(const k of pair){
   for(const level of [.15,.62])for(const j of [-2,-1,0,1,2])
    block(j*w*.16,k*d*.365,z*level,w*.075,.5,z*.25,'glass')
   block(w*.455*k,0,z*.56,.5,d*.52,z*.28,'glass')
  }
  mass(0,side*d*.42,w*.54,d*.15,2,'stone')
  for(const j of [-3,-1,1,3])block(j*w*.082,side*d*.48,2,1.35,1.35,z*.48,'trim')
  roof(0,side*d*.414,z*.48+2,w*.58,d*.19,h*.086,top)
  if(variant<2){
   const u=w*.29
   post(u,0,z*.8,8,h*.29,col,8,8)
   post(u,0,z*.8+h*.29,9,h*.22,top,1,8)
  }else if(variant===2){
   block(0,0,h*.79,w*.24,d*.33,h*.13,'ivory')
   roof(0,0,h*.92,w*.28,d*.35,h*.08,top)
  }else{
   block(-w*.3,0,z,5,6,h*.33,'wine')
   block(-w*.3,0,h*.94,6,7,1.5,'stone')
  }
 }
}
