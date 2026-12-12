// D1 pp. 245 and 341. A speculative carved case for the advertised
// 20 ft clock and 100 figures. The user timeline drives all eight pivots.
function buildHorology(kit,e,n,angle){
 const {T,put,drum,facade,mats,ft=.3048}=kit
 const {block:B,place:xy}=facade(e,n,angle)
 const tau=2*Math.PI,sides=[-1,1]
 const set=(g,u,v,z,m)=>put(g,...xy(u,v),z,m,angle)
 const post=(u,v,z,r,h,m,t=r,N=10)=>drum(...xy(u,v),z,r,h,m,t,N)
 const orb=(u,v,z,r,m)=>set(new T.SphereGeometry(r,8,5),u,v,z,m)
 const ring=(u,v,z,r,w,m,N=40)=>set(new T.RingGeometry(r-w,r,N),u,v,z,m)
 const disc=(u,v,z,r,m,N=24)=>set(new T.CircleGeometry(r,N),u,v,z,m)
 const turned=(u,v,z,m,p)=>set(new T.LatheGeometry(p.map(q=>new T.Vector2(...q)),8),u,v,z,m)
 function panel(path,d=0){
  const shape=new T.Shape(path.map(p=>new T.Vector2(...p)))
  if(!d)return new T.ShapeGeometry(shape)
  const g=new T.ExtrudeGeometry(shape,{depth:d,bevelEnabled:false})
  g.setIndex(Array.from({length:g.attributes.position.count},(_,i)=>i))
  return g
 }
 function leaf(u,v,z,w,h,a,m){
  set(panel([[0,0],[-w,.28*h],[-w*.8,.68*h],[0,h],[w*.8,.68*h],[w,.28*h]]).rotateZ(a),u,v,z,m)
 }
 function rose(u,v,z,r){
  disc(u,v,z,r,'oak',16)
  for(let j=0;j<8;j++)leaf(u,v-.027,z,.16*r,.93*r,j*tau/8,'gilt')
  disc(u,v-.047,z,r*.21,'trim',8)
 }
 // Enamel and signboard atlas. Dial numerals use the conventional IIII.
 const canvas=document.createElement('canvas')
 canvas.width=1024;canvas.height=2048
 const ink=canvas.getContext('2d')
 ink.textAlign='center'
 ink.textBaseline='middle'
 ink.fillStyle='#fff4ce'
 ink.fillRect(0,0,1024,1024)
 ink.save()
 ink.translate(512,512)
 function circle(r,color,width){
  ink.strokeStyle=color
  ink.lineWidth=width
  ink.beginPath()
  ink.arc(0,0,r,0,tau)
  ink.stroke()
 }
 for(const r of [492,461,311,252])circle(r,'#543525',3)
 circle(304,'#b19049',7)
 circle(286,'#382727',28)
 for(let j=0;j<60;j++){
  ink.rotate(tau/60)
  ink.fillStyle='#301b15'
  ink.fillRect(j%5?-2:-5,-492,j%5?4:10,j%5?23:31)
  ink.fillStyle='#e4ba72'
  ink.fillRect(-4,-292,8,12)
 }
 const numerals=['XII','I','II','III','IIII','V','VI','VII','VIII','IX','X','XI']
 ink.fillStyle='#211913'
 ink.font='bold 118px Georgia,serif'
 for(const numeral of numerals){
  ink.fillText(numeral,0,-380,171)
  ink.rotate(tau/12)
 }
 ink.font='bold 39px Georgia,serif'
 ink.fillText('WATERBURY',0,-143)
 ink.font='24px Georgia,serif'
 ink.fillText('C O N N .',0,-96)
 ink.restore()
 const signs=['The Century Clock','THE  WATERBURY  WATCH  CO.','H O R O L O G Y','QUICK-WINDING  WATERBURY',
  'AMERICAN  WALTHAM','ANSONIA  CLOCK  CO.','WATCH  CASES','WATERBURY,  CONN.']
 signs.forEach((text,i)=>{
  const y=1024+128*i
  ink.fillStyle=i===0?'#492518':'#1d2835'
  ink.fillRect(0,y,1024,128)
  ink.lineWidth=2
  ink.strokeStyle='#dea959'
  for(const j of [6,12])ink.strokeRect(j,y+j,1024-2*j,128-2*j)
  ink.fillStyle='#ffdfa1'
  ink.font='bold '+(i===0?83:78)+'px Georgia,serif'
  ink.fillText(text,512,y+68,952)
 })
 const map=new T.CanvasTexture(canvas)
 map.colorSpace=T.SRGBColorSpace
 map.anisotropy=8
 mats.horologyPrint=new T.MeshStandardMaterial({name:'horologyPrint',map,roughness:.57})
 function print(g,u,v,z,i=-1){
  const uv=g.attributes.uv
  for(let j=0;j<uv.count;j++){
   const a=uv.getX(j),b=uv.getY(j)
   uv.setXY(j,.003+.994*a,i<0?.502+.496*b:1-(1027+128*i+122*(1-b))/2048)
  }
  set(g,u,v,z,'horologyPrint')
 }
 const sign=(i,u,v,z,w,h)=>print(new T.PlaneGeometry(w,h),u,v,z,i)
 function watch(u,v,z,r,metal='gold'){
  disc(u,v,z,r,metal,16)
  print(new T.CircleGeometry(r*.86,16),u,v-.016,z)
  for(const [a,l] of [[-.35,.65],[.86,.44]])
   set(new T.PlaneGeometry(.08*r,l*r).translate(0,l*r/2,0).rotateZ(a+u*.19),u,v-.038,z,'iron')
  ring(u,v,z+1.2*r,r*.23,r*.085,metal,10)
 }

 // Exhibitor hall with an open middle and deep velvet-lined cases.
 // The walkable approach stays clear for a head-on view of the clock.
 B(0,77,0,111,1.9,25,'umber')
 B(0,75.83,1,46,.59,24,'velvet')
 for(let j=-11;j<=11;j++){
  B(1.95*j,75.42,1,.64,.42,23.53,'wine')
  B(1.95*j+.44,75.56,1,.21,.55,23.53,'velvet')
 }
 for(const [z,d] of [[.31,.81],[1.22,1.07],[24.16,1.31]])B(0,76.7,z,110,2.12,d,'oak')
 B(0,75.15,24.05,110,.86,.35,'gilt')
 // Three velvet swags tucked below the rear cornice.
 for(const u of [-15,0,15]){
  for(let i=0;i<3;i++){
   const cloth=new T.RingGeometry(6.85,7.76,24,1,Math.PI,Math.PI)
   set(cloth.scale(1,.41+.15*i,1),u,74.39+.13*i,24,'velvet')
   set(new T.RingGeometry(7.53,7.72,24,1,Math.PI,Math.PI).scale(1,.41+.15*i,1),u,74.36+.13*i,24,'gilt')
  }
 }
 for(const u of [-22.5,-7.5,7.5,22.5])rose(u,74.15,23.47,.82)
 for(const k of sides){
  B(54.9*k,39,0,1.14,77.8,20,'umber')
  B(39.52*k,39,19.88,31.8,77.8,1.08,'oak')
  for(const z of [.33,2.7,18.35,19.49])B(54.14*k,39,z,.57,77.4,.34,'gilt')
  B(39.27*k,1.8,16.38,31.6,2.85,3.75,'oak')
  sign(k<0?4:5,39*k,.26,18.28,25.7,3.21)
  for(const v of [2,26,50,74]){
   const u=24.86*k
   B(u,v,0,2.8,2.84,2.7,'oak')
   turned(u,v,2.7,'umber',[[1.39,0],[1.32,.73],[.81,1.17],[.67,14.3],[1.31,15.2],[1.37,16.9]])
   for(const h of [2.56,3.35,16.31,17.02,17.93])post(u,v,h,1.34,.18,'gilt')
  }
  for(const v of [14,38,62]){
   B(54*k,v,3,1.1,21,14.9,'midnight')
   B(47*k,v,0,10,17,3,'oak')
   B(47*k,v,3,10.6,17.6,.31,'gilt')
   for(const j of [-1,0,1]){
    const u=46.7*k,t=v+j*5.5
    B(u,t,3.31,3.39,2.19,8.86,'umber')
    B(u,t-1.14,3.72,2.45,.18,5.14,'velvet')
    B(u,t,12.17,4.07,2.78,.56,'oak')
    watch(u,t-1.24,10.56,1.42)
    B(u,t-1.38,5.56,.09,.12,3.41,'gilt')
    disc(u,t-1.48,5.56,.68,'gold',12)
   }
   // Commercial counter facing the central promenade.
   const X=32*k
   B(X,v,0,11.9,5.5,2.99,'oak')
   B(X,v-2.76,.39,10.96,.12,2.24,'umber')
   B(X,v,2.99,12.23,5.96,.16,'gilt')
   B(X,v,3.15,11.97,5.58,.19,'velvet')
   for(const j of sides)for(const a of sides)B(X+5.8*j,v+2.57*a,3.34,.12,.12,3.27,'gold')
   B(X,v,6.61,12.09,5.8,.19,'glaze')
   sign(v===14?3:v===38?6:7,X,v-2.86,1.48,10.31,1.43)
   for(let i=-2;i<=2;i++){
    const a=X+2.18*i
    B(a,v,3.34,1.92,1.43,.47,'midnight')
    B(a,v,3.81,1.59,1.04,1.95,'velvet')
    watch(a,v-.6,4.79,.69,i%2?'gold':'trim')
   }
  }
 }
 B(0,2.3,23.26,52,3.3,4.88,'oak')
 sign(1,0,.55,25.7,35,4.41)
 for(const z of [23.22,27.91])B(0,2.3,z,53,4.05,.4,'gilt')
 for(const k of sides){
  B(24.86*k,2,19.57,3.62,3.55,4.52,'umber')
  rose(22.1*k,.47,25.7,1.89)
  B(42*k,75.2,19.87,24,1.2,3.64,'oak')
  sign(2,42*k,74.52,21.69,22.6,3.12)
 }

 // Stepped wood plinth and a central pendulum recess under the enamel dial.
 for(const [z,w,d,h,m] of [
  [0,23.6,8.3,.41,'oak'],[.41,23,7.74,.15,'gilt'],[.56,22.7,7.53,1.37,'umber'],
  [1.93,23.3,7.84,.27,'oak'],[2.2,23.1,7.71,.11,'gold']])B(0,55,z,w,d,h,m)
 for(const k of sides)for(let i=0;i<4;i++)rose(k*(4.45+1.75*i),51.19,1.26,.54)
 sign(7,0,51.17,1.26,7.18,1.08)
 B(0,56,2.31,8.2,4.8,9.73,'oak')
 B(0,53.39,2.31,6.72,.46,6.24,'midnight')
 for(const k of sides){
  B(k*3.29,52.71,2.31,1.55,2.23,6.81,'umber')
  for(const u of [2.62,3.86])B(k*u,51.57,2.31,.15,.14,6.34,'gold')
  for(let i=0;i<4;i++)rose(k*3.25,51.54,3.14+i*1.33,.52)
 }
 B(0,53.32,8.08,8.8,4.6,.48,'gilt')
 B(0,53.32,8.56,8.67,4.56,3.89,'oak')
 const faceZ=12.38
 set(new T.CylinderGeometry(4.28,4.28,7.21,48).rotateX(Math.PI/2),0,54.71,faceZ,'oak')
 for(const [v,r,w,m] of [[51.04,4.18,.13,'gilt'],[51.01,3.99,.49,'umber'],
   [50.99,3.57,.19,'gold'],[50.95,3.38,.12,'midnight']])ring(0,v,faceZ,r,w,m,64)
 for(let i=0;i<36;i++){
  const a=i*tau/36
  leaf(3.56*Math.sin(a),50.93,faceZ+3.56*Math.cos(a),.16,.45,-a,'gilt')
 }
 print(new T.CircleGeometry(3.28,64),0,50.93,faceZ)
 orb(0,50.44,faceZ,.16,'gold')
 // Paired theatrical niches. Each circular track has an unobstructed return.
 for(const k of sides){
  const x=7.64*k
  B(x,58.08,2.31,6.85,.52,7.96,'velvet')
  for(const z of [2.31,6.01,9.71]){
   B(x,55,z,7.24,7.26,.36,'oak')
   B(x,55,z+.36,7.45,7.5,.12,'gilt')
  }
  for(const t of sides){
   const p=x+3.17*t
   turned(p,51.94,2.78,'umber',[[.45,0],[.45,.25],[.24,.49],[.3,2.74],[.48,3.14],[.48,3.78],
    [.25,4.07],[.31,6.44],[.48,6.83],[.48,7.15]])
   for(const z of [3.03,5.75,6.71,9.46])post(p,51.94,z,.44,.16,'gilt')
   post(p,51.94,10.19,.5,1.53,'oak',.13)
   orb(p,51.94,11.74,.23,'gold')
  }
  set(panel([[-3.5,0],[3.5,0],[3.5,.6],[2.76,.86],[1.83,1.97],[0,3.04],
   [-1.83,1.97],[-2.76,.86],[-3.5,.6]],5.31),x,57.26,10.19,'oak')
  rose(x,51.91,11.39,1.12)
  for(const t of sides)for(let i=0;i<3;i++)
   leaf(x+t*1.04,51.88-i*.012,10.55,.16,1.94-i*.36,-t*(1.47-i*.36),'gilt')
  post(x,52.47,12.93,.29,1.07,'gilt',.14)
  orb(x,52.47,14.1,.33,'gold')
  // Graduated sprays, flanking the crest above the dial.
  for(let i=0;i<5;i++)
   leaf(0,51.46-i*.023,15.4,.36,4.25-i*.23,k*(.54+.22*i),'oak')
  for(let i=0;i<5;i++)
   leaf(0,51.28-i*.023,15.4,.13,4-i*.23,k*(.54+.22*i),'gilt')
 }
 B(0,52.13,16.08,10.16,2.81,1.43,'oak')
 sign(0,0,50.68,16.78,9.96,1.42)
 set(panel([[-3.23,0],[0,1.93],[3.23,0]],2.14),0,53.45,17.51,'umber')
 rose(0,51.26,18.19,.63)
 post(0,52.3,19.23,.26,.31,'gold',.17)
 orb(0,52.3,19.67,.33,'gold')

 // Keep independent local pivots in the exported model. The angle lives
 // on their common parent. All moving vertices below are in local meters.
 const host=kit.current?.(),rig=new T.Group()
 rig.name='Century_Mechanism'
 rig.position.set(e*ft,0,-n*ft)
 rig.rotation.y=angle
 host?.add(rig)
 function pivot(name,u,v,z){
  const m=new T.Group()
  m.name='Century_'+name
  m.position.set(u*ft,z*ft,-v*ft)
  rig.add(m)
  return m
 }
 function add(m,g,key){
  const mesh=new T.Mesh(g.scale(ft,ft,ft),mats[key])
  mesh.name=m.name+'_'+key+'_'+m.children.length
  mesh.castShadow=mesh.receiveShadow=true
  m.add(mesh)
 }
 const hour=pivot('Hour',0,50.84,faceZ)
 const minute=pivot('Minute',0,50.73,faceZ)
 const second=pivot('Second',0,50.61,faceZ)
 const bob=pivot('Pendulum',0,52.17,8.23)
 for(const [m,l,w] of [[hour,2.02,.16],[minute,2.84,.11]]){
  add(m,panel([[0,-.56],[-w,-.31],[-w*.53,.16],[-w*.48,l*.56],[-w*1.5,l*.71],[0,l],
   [w*1.5,l*.71],[w*.48,l*.56],[w*.53,.16],[w,-.31]],.048),'midnight')
  add(m,panel([[0,.12],[-w*.42,l*.69],[0,l*.86],[w*.42,l*.69]]).translate(0,0,.057),'gold')
 }
 add(second,new T.BoxGeometry(.045,3.92,.04).translate(0,1.11,0),'velvet')
 add(second,new T.CircleGeometry(.13,12).translate(0,-.7,.03),'velvet')
 add(bob,new T.BoxGeometry(.14,4.25,.13).translate(0,-2.125,0),'gilt')
 add(bob,new T.SphereGeometry(.91,20,8).scale(1,1,.28).translate(0,-4.25,0),'gold')
 add(bob,new T.RingGeometry(.52,.59,32).translate(0,-4.25,.212),'oak')
 add(bob,new T.CircleGeometry(.2,16).translate(0,-4.25,.268),'gilt')
 const wheels=[]
 for(const k of sides)for(const j of [0,1]){
  const pivotName='Train_'+(k<0?'L':'R')+(j?'_Upper':'_Lower')
  const wheel=pivot(pivotName,k*7.64,55,2.82+3.7*j)
  wheels.push(wheel)
  add(wheel,new T.CylinderGeometry(2.79,2.79,.14,32),'gold')
  // Turned miniature players. Triangle facets double as carved planes.
  // Alternating coats, hats and skirts distinguish the procession at scale.
  const p=[],idx=[],colors=[]
  for(let i=0;i<25;i++){
   const a=tau*i/25,c=Math.cos(a),s=Math.sin(a),R=2.39
   const q=.88+.035*((3*i+j)%5),skirt=(i+j)%3===0
   function carve(key,profile,N=5,shift=0){
    const color=mats[key].color
    let last
    for(const [r,z,d=r,o=0] of profile){
     const base=p.length/3
     for(let t=0;t<N;t++){
      const u=shift+o+r*Math.sin(t*tau/N),v=R+d*Math.cos(t*tau/N)
      p.push(c*u+s*v,.07+q*z,c*v-s*u)
      colors.push(color.r,color.g,color.b)
      if(last!==undefined){
       const h=(t+1)%N
       idx.push(last+t,last+h,base+t,base+t,last+h,base+h)
      }
     }
     last=base
    }
   }
   const cloth=['velvet','midnight','patina','wine','gilt'][(i*3+j)%5]
   if(skirt)carve(cloth,[[.286,0,.25],[.143,1.14,.13],[.247,1.72,.13],[.064,1.82]])
   else{
    for(const t of sides)carve('iron',[[.09,0,.12,t*.03],[.115,1.08]],4,t*.098)
    carve(cloth,[[.24,.79,.18],[.163,1.18],[.266,1.7,.15],[.088,1.81]])
   }
   carve('ivory',[[.078,1.77],[.174,1.94],[.155,2.15]])
   carve(i%2?'oak':'gold',[[.222,2.09],[.22,2.14],[.14,2.15],[.119,skirt?2.21:2.32],[.004,skirt?2.23:2.34]])
   for(const t of sides)carve(cloth,[[.055,1.05+.13*(i%3),.076,t*.041],[.092,1.67]],4,t*.223)
  }
  const g=new T.BufferGeometry()
  g.setAttribute('position',new T.Float32BufferAttribute(p,3))
  g.setAttribute('color',new T.Float32BufferAttribute(colors,3))
  g.setIndex(idx)
  g.computeVertexNormals()
  if(!mats.players)mats.players=new T.MeshStandardMaterial({name:'players',vertexColors:true,roughness:.72})
  add(wheel,g,'players')
  wheel.userData.figures=25
 }
 buildHorology.update=function(t){
  const a=10*3600+10*60+t
  hour.rotation.z=-tau*a/43200
  minute.rotation.z=-tau*a/3600
  second.rotation.z=-tau*Math.floor(t)/60
  bob.rotation.z=.173*Math.sin(Math.PI*t)
  wheels.forEach((wheel,i)=>wheel.rotation.y=(i===0||i===3?1:-1)*tau*t/(i%2?60:48))
 }
 buildHorology.update(0)
}
