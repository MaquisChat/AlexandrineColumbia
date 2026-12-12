// Jackson Park after clearance. The 1895 plan and a later Rand McNally
// map guide the havens and drives. The 1893 land outline is shared.
function buildRestoredPark({T,ft,mats},plan){
 const root=new T.Group(),statue=new T.Group()
 root.name='Restored_Park'
 statue.name='Centennial_Statue'
 root.add(statue)
 const {sin,cos,hypot,PI}=Math,tau=2*PI
 // Local feet in east, north, up. Merge by finish for the fair-wide views.
 const parts=new Map(),V=(x,y,z)=>new T.Vector3(x,z,-y)
 function batch(name){
  if(!parts.has(name))parts.set(name,{verts:[],faces:[]})
  return parts.get(name)
 }
 function add(geometry,key,x=0,y=0,z=0){
  const {verts,faces}=batch(key),start=verts.length/3,p=geometry.attributes.position
  for(let i=0;i<p.count;i++)verts.push(x+p.getX(i),z+p.getY(i),p.getZ(i)-y)
  if(geometry.index)for(const i of geometry.index.array)faces.push(start+i)
  else for(let i=0;i<p.count;i++)faces.push(start+i)
 }
 function finish(parent){
  for(const [key,{verts,faces}] of parts){
   const g=new T.BufferGeometry()
   g.setIndex(faces)
   g.setAttribute('position',new T.Float32BufferAttribute(verts,3))
   g.scale(ft,ft,ft)
   g.computeVertexNormals()
   // UV sphere poles and duplicated cap points may have unused normals.
   const n=g.attributes.normal
   for(let i=0;i<n.count;i++)if(!n.getX(i)&&!n.getY(i)&&!n.getZ(i))n.setXYZ(i,0,1,0)
   const uv=[],s=mats[key].userData.repeatMeters||3
   for(let i=0;i<verts.length;i+=3)
    uv.push((verts[i]+verts[i+1]*.3)*ft/s,(verts[i+2]+verts[i+1]) *ft/s)
   g.setAttribute('uv',new T.Float32BufferAttribute(uv,2))
   const mesh=new T.Mesh(g,mats[key])
   mesh.name=parent.name+'_'+key
   mesh.castShadow=!['walk','water','paving','lawn'].includes(key)
   mesh.receiveShadow=true
   parent.add(mesh)
  }
  parts.clear()
 }
 const ball=(x,y,z,a,b,h,k)=>add(new T.SphereGeometry(1,a<.16?5:12,a<.16?3:8).scale(a,h,b),k,x,y,z)
 function link(p,q,r,R,k,n=8){
  const a=V(...p),b=V(...q),v=b.clone().sub(a)
  const g=new T.CylinderGeometry(R,r,v.length(),n)
  g.applyQuaternion(new T.Quaternion().setFromUnitVectors(V(0,0,1),v.normalize()))
  add(g,k,(a.x+b.x)/2,-(a.z+b.z)/2,(a.y+b.y)/2)
 }
 function smooth(points,loop=false){
  const path=new T.CatmullRomCurve3(points.map(([x,y])=>V(x,y,0)),loop)
  const a=path.getPoints((points.length-Number(!loop))*7)
  if(loop)a.pop()
  return a.map(t=>[t.x,-t.z])
 }
 function polygon(points,holes,key,z){
  const shape=a=>new T.Shape(a.map(([x,y])=>new T.Vector2(x,y)))
  const g=shape(points)
  g.holes=holes.map(shape)
  add(new T.ShapeGeometry(g).rotateX(-PI/2),key,0,0,z)
 }
 function ribbon(points,width,key,z,loop=false){
  const {verts,faces}=batch(key),base=verts.length/3,L=points.length
  for(let i=0;i<L;i++){
   const [x,y]=points[i],a=points[i?i-1:loop?L-1:0],b=points[i<L-1?i+1:loop?0:i]
   const dx=b[0]-a[0],dy=b[1]-a[1],w=width*.5/hypot(dx,dy)
   verts.push(x+w*dy,z,-y+w*dx,x-w*dy,z,-y-w*dx)
   if(i||loop){
    const j=base+2*i,h=base+2*((i+L-1)%L)
    faces.push(h,j,h+1,h+1,j,j+1)
   }
  }
  // Low gravel shoulders continue down to the older park lawn.
  if(key!=='walk'&&key!=='paving')return
  for(const side of [0,1]){
   const start=verts.length/3
   for(let i=0;i<L;i++){
    const k=3*(base+2*i+side),x=verts[k],u=verts[k+2]
    verts.push(x,z,u,x,-.55,u)
    if(i||loop){
     const a=start+2*((i+L-1)%L),b=start+2*i
     if(side)faces.push(a,b,a+1,a+1,b,b+1)
     else faces.push(a,a+1,b,a+1,b+1,b)
    }
   }
  }
 }
 // New openings into the former Court and South Pond. Keep the two inlets
 // distinct. Solid embankments cover the old straight canal on either side.
 const north=smooth([[-500,946],[-590,765],[-615,592],[-755,232],[-740,-53],[-694,-459],
  [-726,-933],[-576,-1046],[-341,-1003],[-226,-777],[-282,-455],[-242,-248],
  [-109,-151],[251,-144],[492,-48],[529,140],[424,252],[110,279],
  [-169,205],[-299,254],[-348,484],[-391,757]],true)
 const south=smooth([[763,-325],[625,-465],[521,-720],[586,-921],[758,-1395],
  [625,-1590],[267,-1692],[81,-1582],[-5,-1267],[22,-848],[137,-593],[367,-366],[647,-291]],true)
 const ground=[[-1320,970],[-1320,-1740],[942,-1740],[928,-620],[878,-300],[878,410],[658,662],[645,970]]
 const havens=[north,south]
 polygon(ground,havens,'lawn',.74)
 for(const shape of havens){
  polygon(shape,[],'water',.14)
  ribbon(shape,9,'shade',.8,true)
 }
 // Narrow lagoon neck, harbor mouth and low breakwaters.
 ribbon([[-492,853],[-489,984]],69,'water',.89)
 ribbon([[455,22],[698,7],[893,-3]],94,'water',.89)
 ribbon([[675,-358],[820,-254],[896,-174]],76,'water',.89)
 for(const [x,y,u,v] of [[703,77,2591,98],[870,-176,1420,-162],[915,2883,1655,2920]])
  link([x,y,-3],[u,v,-3],8,8,'stone',6)
 // Parkland and broad drives. Paths outside the new ground lie just above
 // the original park. Keep their materials opaque in both scene exports.
 const corridors=[]
 function way(p,w,loop=false,key='walk',level=1){
  const line=smooth(p,loop)
  ribbon(line,w,key,level,loop)
  for(let i=loop?0:1;i<line.length;i++){
   const [x,y]=line[(i+line.length-1)%line.length],[u,v]=line[i]
   corridors.push([x,y,u-x,v-y,w/2])
  }
 }
 const oval=(x,y,a,b,angle=0)=>Array.from({length:16},(_,i)=>{
  const u=a*cos(tau*i/16),v=b*sin(tau*i/16)
  return [x+cos(angle)*u-sin(angle)*v,y+sin(angle)*u+cos(angle)*v]
 })
 // A parkway winding from the Midway past the site of Administration
 // around the ball fields and up along the lakeshore.
 way([[-1545,3390],[-1385,3080],[-1440,2610],[-1725,1680],[-1900,1190],[-1620,718],
  [-1321,345],[-1108,86]],42)
 way([[-1545,3390],[-1255,3520],[-945,3532],[-642,3467],[-326,3457],[140,3327],
  [541,3166],[874,2898],[733,2477],[606,1825],[574,1225],[600,722],[647,295],
  [640,33],[704,-252],[930,-814],[955,-1199],[1144,-1830],[1217,-2246],[1038,-2630],
  [414,-2488],[-306,-2197],[-1115,-1834],[-2113,-1428],[-2807,-1060],[-2700,-448],
  [-2209,91],[-1684,139],[-1155,0]],41)
 way([[-935,17],[-806,285],[-508,441],[-280,538],[104,459],[483,545],[604,722]],34)
 way([[-327,3457],[-87,3151],[294,3028],[658,3100],[844,3322],[701,4032],[510,4510],
  [320,4644],[-12,4720],[-575,4835],[-797,4632],[-1025,4123],[-1082,3739],[-944,3532]],27)
 way([[-1057,-103],[-1167,-464],[-1218,-921],[-1302,-1321],[-1499,-1650]],38)
 way([[-1167,-464],[-1061,-1024],[-649,-1344],[-257,-1786],[-181,-2250]],22)
 way([[-326,-2190],[-55,-1975],[316,-1891],[896,-1858],[1140,-1831]],18)
 way([[-55,-1975],[-70,-1422],[-132,-731],[-34,-308],[349,-234],[633,-165],[702,-252]],23)
 way([[-1319,349],[-980,558],[-833,786],[-1107,939],[-1618,718]],15)
 way([[-280,538],[-236,1058],[-58,1749],[79,2331],[226,2581],[728,2474]],31)
 way([[-175,3749],[-516,3619],[-892,3920],[-697,4357],[-449,4607],[67,4493],[433,4275],[404,3841],[137,3662]],16)
 way([[-1023,4122],[-743,4275],[-359,4512],[-18,4511],[241,4345],[424,3930]],23)
 way([[-1564,2531],[-1993,2239],[-2300,1621],[-2468,973],[-2212,789],[-1841,1027]],21)
 way([[-2209,91],[-2378,399],[-2259,789]],21)
 way(oval(-1050,0,105,105),34,true,'paving',1.1)
 for(const [x,y] of [[-1084,82],[-962,-10],[-1136,-21],[-1047,-91]])way([[x,y],[-1050,0]],10,false,'paving',1.13)
 // Shoreside footpaths and bridge parapets.
 way([[594,9],[591,219],[495,356],[260,399],[12,318],[-168,313],[-240,571],[-333,888],[-312,1192],[-249,1765]],12)
 way([[-891,295],[-887,-124],[-857,-864],[-618,-1120],[-320,-1144],[-112,-885]],12)
 way([[-1610,722],[-1886,385],[-2685,-557],[-2629,-940],[-2317,-1205],[-1315,-1497]],14)
 for(const [a,b,w] of [[[645,85],[634,-64],41],[[-627,399],[-358,511],34],[[801,3161],[861,2856],45]]){
  const [x,y]=a,[u,v]=b,d=hypot(u-x,v-y)
  for(const k of [-1,1]){
   const X=(y-v)/d*k*w/2,Y=(u-x)/d*k*w/2
   link([x+X,y+Y,2],[u+X,v+Y,2],1,1,'stone')
   link([x+X,y+Y,4],[u+X,v+Y,4],.42,.42,'ivory')
   for(let i=0;i<=16;i++)link([x+X+(u-x)*i/16,y+Y+(v-y)*i/16,.8],
    [x+X+(u-x)*i/16,y+Y+(v-y)*i/16,4],.65,.58,'stone')
  }
 }
 const {origin:[ox,oy],angle,length}=plan.midway
 const mid=(u,v)=>[ox+cos(angle)*u-sin(angle)*v,oy+sin(angle)*u+cos(angle)*v]
 for(const k of [-1,1]){
  way([mid(6,197*k),mid(length,197*k)],42)
  way([mid(6,107*k),mid(length,107*k)],14)
 }
 for(const u of [26,1395,2305,3215,4395])way([mid(u,-292),mid(u,292)],24)
 // Double avenues of shade trees on the Midway and irregular groups
 // on the former exhibition lots. Leave open recreation grounds.
 let seed=18970501
 function random(){
  seed=(Math.imul(seed,1664525)+1013904223)>>>0
  return seed/4294967296
 }
 const crowns=[]
 function tree(x,y,h){
  const r=h*(.27+.11*random()),a=random()*tau
  const color=['elm','grove','willow','linden'][Math.floor(random()*4)]
  link([x,y,-.45],[x+cos(a),y+sin(a),h*.69],h*.027,h*.014,'oak',5)
  for(let i=0;i<3;i++){
   const f=a+i*tau/3
   const g=new T.IcosahedronGeometry(1,0).scale(.73*r,h*(i?.235:.302),.68*r).rotateY(f)
   add(g,i===2?'elm':color,x+cos(f)*r*.45,y+sin(f)*r*.45,h*(i?.58:.71))
  }
  crowns.push([x,y,r])
 }
 for(const k of [-1,1])for(const v of [65,148,243])for(let i=66;i<length-40;i+=60){
  if(k===1&&Math.hypot(i-plan.midway.oak.position[0],v-plan.midway.oak.position[1])<43)continue
  if([1395,2305,3215,4395].every(u=>Math.abs(i-u)>35))
   tree(...mid(i,k*v),21+12*random())
 }
 function inside(x,y,ring){
  let hit=false
  for(let i=0,j=ring.length-1;i<ring.length;j=i++){
   const [a,b]=ring[i],[u,v]=ring[j]
   if((b>y)!==(v>y)&&x<a+(u-a)*(y-b)/(v-b))hit=!hit
  }
  return hit
 }
 const nearDrive=(x,y,r)=>corridors.some(([u,v,dx,dy,w])=>{
  if(x<Math.min(u,u+dx)-r-w||x>Math.max(u,u+dx)+r+w)return false
  const t=Math.max(0,Math.min(1,((x-u)*dx+(y-v)*dy)/(dx*dx+dy*dy)))
  return (x-u-t*dx)**2+(y-v-t*dy)**2<(w+r)**2
 })
 const water=[...plan.water,...havens]
 function plant(x,y,h){
  if(!inside(x,y,plan.land)||water.some(p=>inside(x,y,p)))return
  if(hypot(x+1050,y)<148||Math.abs(y)<122&&x>373)return
  if(y>3950&&y<4430&&Math.abs(x+104)<350)return
  if(hypot(x-709,y-3401)<140||hypot(x-794,y+634)<134)return
  if(nearDrive(x,y,h*.4)||crowns.some(([u,v,r])=>(x-u)**2+(y-v)**2<(r+h*.35)**2))return
  tree(x,y,h)
 }
 for(const [x,y,dx,dy,n] of [[-1360,3740,1740,1040,24],[-1860,283,800,1510,30],
     [-606,503,1120,2340,33],[-1580,-2050,2220,2420,46],[-3020,-855,922,1700,29]]){
  for(let i=0;i<n;i++){
   const u=x+dx*random(),v=y+dy*random()
   for(let k=0;k<9;k++)plant(u+162*random()-81,v+200*random()-100,15+random()*29)
  }
 }
 for(let i=0;i<44;i++){
  const t=tau*i/44
  if(Math.abs(sin(t))>.31&&Math.abs(cos(t))>.37)tree(-1050+171*cos(t),171*sin(t),23+12*random())
 }
 finish(root)
 // Daniel Chester French, 1918. A new bronze on Bacon's stepped base.
 // Set the statue's pivot at the center of the former Administration site.
 statue.position.set(-1050*ft,1.13*ft,0)
 const box=(x,y,z,w,d,h,k)=>add(new T.BoxGeometry(w,h,d),k,x,y,z+h/2)
 const lathe=(p,k,x=0,y=0,z=0)=>add(new T.LatheGeometry(p.map(([r,h])=>new T.Vector2(r,h)),28),k,x,y,z)
 for(const [z,w,h] of [[0,31,.58],[.58,27,.52],[1.1,24,.51],[1.61,13,1.1],[2.71,13.35,.33],
  [3.04,10,1.09],[4.13,7.9,.55],[4.68,7.38,4.56],[9.24,7.05,.5],[9.74,6.52,.26]])
  box(0,0,z,w,w,h,'stone')
 for(let side=0;side<4;side++){
  const f=side*PI/2
  for(let j=-16;j<=16;j++){
   const t=j*.18,z=8.91-.68*(1+cos(t))*Math.abs(cos(t*1.6))
   ball(3.69*cos(f)+t*sin(f),3.69*sin(f)-t*cos(f),z,.143,.143,.24,'ivory')
  }
 }
 const robe=[[2.49,10],[2.38,10.3],[2.07,13],[1.84,16],[1.69,19.3],[1.88,20.1],
  [1.38,20.96],[1.74,22],[1.85,22.94],[1.63,23.8],[.61,24.36],[.54,25.29]]
 lathe(robe,'gold')
 for(let i=0;i<22;i++){
  const a=tau*i/22
  for(let j=1;j<robe.length-2;j++){
   const [r,h]=robe[j-1],[R,H]=robe[j],t=a+sin(h*.4+a*4)*.16,u=a+sin(H*.4+a*4)*.16
   link([r*cos(t),r*sin(t),h],[R*cos(u),R*sin(u),H],.20,.17,'gold',5)
  }
 }
 ball(0,0,25.95,.94,.91,1.23,'gold')
 ball(.43,0,26.47,.94,1.02,1.16,'gilt')
 ball(-.91,0,25.91,.2,.154,.31,'gold')
 lathe([[1.03,26.57],[1.12,26.79],[1.16,27.06]],'gold')
 for(let i=0;i<12;i++){
  const t=tau*i/12
  link([1.08*cos(t),1.08*sin(t),26.92],[1.29*cos(t),1.29*sin(t),27.61],.25,.036,'gold',6)
 }
 for(const k of [-1,1]){
  const z=k>0?29.15:28.33
  link([0,k*1.13,23.21],[-.43,k*2.88,24.05],.84,.59,'gold')
  link([-.43,k*2.88,24.05],[-1.3,k*3.11,z],.6,.36,'gold')
  ball(-1.3,k*3.11,z,.44,.42,.71,'gold')
  for(let i=0;i<9;i++){
   const t=sin(i*.61)
   link([.88*cos(i*.61),k*(2.51+t*.58),24.49],[.46+cos(i*.61)*.7,k*(2.48+t*.88),21.24+t*.57],.26,.29,'gold')
  }
 }
 // Orb and spread eagle in the figure's right hand, tall emblemed
 // standard at left. Ornament, pose and folds are approximate.
 ball(-1.31,3.11,29.96,.65,.65,.69,'gold')
 ball(-1.34,3.11,30.94,.24,.28,.57,'gold')
 for(const k of [-1,1])for(let i=0;i<5;i++)
  link([-1.35,3.11+k*.15,30.9],[-1.33,3.11+k*(1.27-.15*i),32.39-.12*i],.18,.036,'gold',6)
 link([-1.31,-3.11,10],[-1.31,-3.11,32.13],.13,.14,'gold')
 ball(-1.31,-3.11,32.56,.4,1.09,1.09,'gold')
 for(let i=0;i<20;i++){
  const a=i*tau/20
  link([-1.31,-3.11+cos(a),32.56+sin(a)],[-1.31,-3.11+1.44*cos(a),32.56+1.44*sin(a)],.14,.04,'gold',6)
 }
 finish(statue)
 return root
}
