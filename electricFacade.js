// D1 lines 99934–99962, 21764–65 and pp. 649–650. The elevations follow
// P2-028 and P2-029. Repeated bay counts and ornamental profiles are inferred.
function makeElectricFacade({T,box,drum,rod,oval,put,pillar,dome,facade,pennant,figure},x,y){
 const pi=Math.PI, signs=[-1,1], front=y-350
 // Use indexed prisms so the wall panels merge with the rest of the exhibit.
 function panel(points,depth,X,Y,Z,key,angle=0){
  const count=points.length, vs=[], uv=[], indices=[]
  for(const d of [-depth/2,depth/2])for(const [u,v] of points){
   vs.push(u,v,d)
   uv.push(u,v)
  }
  for(const tri of T.ShapeUtils.triangulateShape(points.map(([u,v])=>new T.Vector2(u,v)),[])){
   indices.push(tri[2],tri[1],tri[0],tri[0]+count,tri[1]+count,tri[2]+count)
  }
  for(let i=0;i<count;i++){
   const j=(i+1)%count
   indices.push(i,j,i+count,j,j+count,i+count)
  }
  const g=new T.BufferGeometry()
  g.setIndex(indices)
  g.setAttribute('position',new T.Float32BufferAttribute(vs,3))
  g.setAttribute('uv',new T.Float32BufferAttribute(uv,2))
  g.computeVertexNormals()
  put(g,X,Y,Z,key,angle)
 }
 function windowWall(X,Y,angle,length,bays,south=false){
  const {block,place}=facade(X,Y,angle)
  const spacing=length/bays
  // The wall behind each shallow fanlight also closes the interior.
  block(0,-1.5,0,length,3,8.5,'stone')
  block(0,-1.5,8.5,length,3,42)
  block(0,-1.5,50.5,length,3,18,'ivory')
  block(0,0,7.5,length,4,1,'trim')
  block(0,0,50.5,length,4.4,2,'trim')
  block(0,0,57,length,5.4,2,'trim')
  block(0,0,67,length,4,1.5,'trim')
  const r=(spacing-5)/2
  const arch=[[-r,0],[r,0]]
  for(let i=0;i<=10;i++){
   const a=pi*i/10
   arch.push([r*Math.cos(a),40-r+r*Math.sin(a)])
  }
  for(let j=0;j<bays;j++){
   const u=-length/2+(j+.5)*spacing, p=place(u,.23)
   panel(arch,.33,...p,9,'glass',angle)
   block(u,-3.1,11,2*r,.36,35,'glaze')
   block(u,-3.4,29,2*r,.5,2,'ivory')
   block(u,.6,10,.6,.55,39,'trim')
   block(u,.55,30,r*2+.4,1,2,'ivory')
   block(u,.55,49-r,r*2,.5,.46,'gilt')
   // 3 ft 6 in by 42 ft continuous order on an 8 ft 6 in stylobate.
   const b=u-spacing/2
   block(b,.75,8.5,3.5,2,42,'staff')
   block(b,1,8.5,4,2.5,2,'ivory')
   block(b,1,47,4.2,2.5,3.5,'trim')
   if(south){
    pillar(...place(u,5.1),0,29,1.03)
    block(u,5.1,26.5,3,3,.8,'bronze')
   }
  }
  if(south){
   block(0,3.7,29,length,8,1.8,'trim')
   block(0,4,30.8,length,8,.6,'gilt')
  }
 }
 // East, west and lagoon fronts. Window positions are schematic.
 for(const s of signs)windowWall(x+s*172.5,y,-s*pi/2,700,32)
 windowWall(x,y+350,0,345,16)
 for(const s of signs)windowWall(x+s*112.25,front,pi,120.5,6,true)

 // Corner pavilions and lanterns. Tier heights subdivide the 169 ft envelope.
 function lantern(cx,cy,base,scale,round){
  const k=scale
  function tier(z,w,h,key){
   box(cx,cy,base+z*k,w*k,w*k,h*k,key)
  }
  tier(0,26,3,'stone')
  tier(3,23,4,'staff')
  tier(7,25,1.7,'trim')
  for(const e of signs)for(const n of signs){
   const a=cx+e*8.3*k,b=cy+n*8.3*k
   box(a,b,base+8.7*k,4*k,4*k,20*k,'staff')
   box(a,b,base+26*k,5*k,5*k,2.7*k,'trim')
  }
  tier(28.7,23,2,'trim')
  tier(30.7,18,3,'stone')
  if(round){
   drum(cx,cy,base+33.7*k,9*k,2.3*k,'trim',9*k,16)
   put(new T.SphereGeometry(1,16,6,0,2*pi,0,pi/2).scale(8.65*k,8*k,8.65*k),
       cx,cy,base+36*k,'patina')
   for(let j=0;j<4;j++){
    const rib=new T.TorusGeometry(1,.033,4,12,pi).scale(8.73*k,8.12*k,k*8)
    put(rib,cx,cy,base+36*k,'gilt',j*pi/4)
   }
  }else{
   const cap=new T.CylinderGeometry(4*k,14*k,10.3*k,4).rotateY(pi/4)
   put(cap,cx,cy,base+38.85*k,'patina')
  }
  drum(cx,cy,base+44*k,.9*k,4*k,'gilt',.19*k,8)
 }
 for(const e of signs){
  for(const n of signs){
   const cx=x+e*158,cy=y+n*335.5
   box(cx,cy,68.5,28,28,23.5)
   box(cx,cy,90,30,30,2,'trim')
   for(const s of signs){
    box(cx+s*14,cy,73,1,7,11,'glass')
    box(cx,cy+s*14,73,7,1,11,'glass')
   }
   lantern(cx,cy,92,77/48,true)
   // Lower square lanterns on intermediate side pavilions.
   const b=y+n*175
   box(cx,b,68.5,30,34,2.2,'ivory')
   lantern(cx,b,70.7,.69,false)
   box(cx+e*14,b,24,8,23,2,'trim')
   box(cx+e*17,b,26,1,23,3,'stone')
  }
  // The pair flanking the north transept window is visible in plate 29.
  box(x+e*69,y+338,68.5,21,24,36)
  lantern(x+e*69,y+338,104.5,.85,true)
 }

 // P2-028. The portal is an open arch, with the screen of Ionic columns
 // continuing only across its flanks. The lowest soffit begins at 60 ft.
 const spring=60,radius=34
 const spandrel=[[radius,spring],[52,spring],[52,99],[-52,99],[-52,spring],[-radius,spring]]
 for(let j=1;j<32;j++){
  const a=pi*(1-j/32)
  spandrel.push([radius*Math.cos(a),spring+radius*Math.sin(a)])
 }
 panel(spandrel,16,x,front+3,0,'ivory')
 for(const s of signs){
  const center=x+s*43
  box(center,front+3,0,18,16,spring,'staff')
  box(center,front+3,0,20,17,8.5,'stone')
  box(center,front+3,57,20,18,3,'trim')
  for(const u of [35,49]){
   pillar(x+s*u,front-7,8.5,42,1.75)
   box(x+s*u,front-7,47,5,5,3.5,'bronze')
   box(x+s*u,front-6,50.5,5,6,5,'ivory')
   box(x+s*u,front-5.5,68,3,2,29,'trim')
  }
  put(new T.TorusGeometry(4.8,.65,5,20),x+s*43,front-5.3,65,'trim')
  put(new T.CylinderGeometry(3.4,3.4,.6,16).rotateX(pi/2),x+s*43,front-5.1,65,'gilt')
 }
 for(const d of [-5.2,-1,3,7,11]){
  put(new T.TorusGeometry(radius,1.05,6,32,pi),x,front+d,spring,'trim')
 }
 put(new T.TorusGeometry(36,.65,5,32,pi),x,front-5.4,spring,'gilt')
 box(x,front+3,99,109,19,3,'trim')
 panel([[-54,0],[54,0],[0,17]],16,x,front+3,102,'staff')
 panel([[-44,0],[44,0],[0,13]],.7,x,front-5.2,103,'stone')
 for(const s of signs)rod(x,front-5.5,119,x+s*55,front-5.5,102,1.2,1.2,'trim')
 // Small central relief rather than guessed lettering.
 oval(x,front-6,109,4,1.1,4,'gilt')
 for(const s of signs)for(let j=0;j<4;j++)
  rod(x+s*3,front-6,106+j,x+s*(21-3*j),front-6,105.5+j,.85,.47,'trim')

 // Franklin in the southern entrance, D1 lines 21764–21765. The pose
 // and coat are broad silhouettes. Everything lies within a 6 ft radius.
 const fy=front+15
 for(const [z,width,h,key] of [[0,8.3,1.8,'stone'],[1.8,7.8,1.6,'ivory'],
    [3.4,6.4,11.2,'staff'],[14.6,7.3,1.4,'stone'],[16,8,1.1,'trim']])
  box(x,fy,z,width,width,h,key)
 box(x,fy-3.23,6,4,.19,6,'bronze')
 for(const s of signs)rod(x+s*1.25,fy-.5,17.1,x+s,fy,23,.63,.9,'bronze')
 drum(x,fy,20.8,2.35,5.9,'bronze',1.36,10)
 oval(x,fy,26,1.86,1.32,1.7,'bronze')
 oval(x,fy,29,1.15,1.08,1.53,'bronze')
 rod(x-1.6,fy,26,x-2.3,fy-2,23,.56,.44,'bronze')
 rod(x+1.6,fy,26,x+2.1,fy-2,25,.56,.44,'bronze')
}
