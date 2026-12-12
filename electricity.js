// D1, pp. 649–650 and the description of the Electricity Building.
// Author in period feet, with east and north relative to the crossing.
function buildElectricity(kit,plan){
 const {T,box,put,drum,rod,start}=kit
 const [x,y]=plan.center, sides=[-1,1], half=57.5, deck=plan.level
 start('Electricity',['M1','D1','D1-649','P2-028','P2-029'])
 makeElectricFacade(kit,x,y)

 // Four pitched arms meet along the diagonals. Glazing at the foot of the
 // pitch follows the written description. The spring height is inferred.
 const roof=r=>114-Math.abs(r)*.5
 function panel(points,key){
  const g=new T.BufferGeometry()
  g.setAttribute('position',new T.Float32BufferAttribute(points.flatMap(([u,v,z])=>[u,z,-v]),3))
  g.setAttribute('uv',new T.Float32BufferAttribute([0,0,1,0,1,1,0,1],2))
  g.setIndex([0,1,2,0,2,3])
  g.computeVertexNormals()
  put(g,x,y,0,key)
 }
 // Rectangular steel members use fewer faces than round stock.
 function beam([a,b,z],[c,d,h],w,key='iron'){
  const vec=new T.Vector3(c-a,h-z,b-d)
  const shape=new T.BoxGeometry(w,vec.length(),w)
  shape.applyQuaternion(new T.Quaternion().setFromUnitVectors(new T.Vector3(0,1,0),vec.normalize()))
  put(shape,x+(a+c)/2,y+(b+d)/2,(z+h)/2,key)
 }
 for(const transverse of [false,true]){
  const end=transverse?172.5:350
  const bays=transverse?4:9, pitch=(end-half)/bays
  const xyz=(r,t,z)=>transverse?[t,r,z]:[r,t,z]
  function line(r,t,z,R,L,Z,w,mat){beam(xyz(r,t,z),xyz(R,L,Z),w,mat)}
  for(const a of sides)for(const b of sides){
   const face=(r,t,z)=>xyz(r*a,t*b,z)
   for(const [l,h,key] of [[0,34,'soffit'],[34,half,'dayGlass']]){
    panel([face(l,l,roof(l)),face(h,h,roof(h)),face(h,end,roof(h)),face(l,end,roof(l))],key)
   }
   panel([face(half,half,62),face(half,end,62),face(half,end,roof(half)),face(half,half,roof(half))],'dayGlass')
   // Reserve the south arch for the deep, open vault under its pediment.
   const south=!transverse&&b<0
   const start=south?52:0
   panel([face(start,end,68.5),face(half,end,68.5),face(half,end,roof(half)),face(start,end,roof(start))],'dayGlass')
   for(let j=south?10:0;j<10;j++){
    const r=j*5.75
    beam(face(r,end,68.25),face(r,end,roof(r)),j%3===0?1.45:.45)
   }
   if(!south)for(const z of [77,85,93,101,109])beam(face(0,end,z),face(Math.min(half,2*(114-z)),end,z),1)
   for(const r of [0,17,34,46,half])beam(face(r,r,roof(r)-.38),face(r,end,roof(r)-.38),.8)
   for(const z of [62,69,78,85])beam(face(half,half,z),face(half,end,z),.75)
   beam(face(0,0,113),face(half,half,roof(half)-1),1.75)
   for(let j=0;j<=bays*4;j++){
    const t=half+pitch*j/4
    beam(face(half,t,62),face(half,t,roof(half)),.45)
    beam(face(half,t,roof(half)),face(34,t,97),.36)
   }
   for(let j=1;j<9;j++){
    const r=3.75*j
    beam(face(r,r,roof(r)-.22),face(r,end,roof(r)-.22),.42,'umber')
   }
   // P2-030. Lattice arches spring from the exposed posts. The lower
   // chords clear the galleries, both bridges and the tower finial.
   for(let j=0;j<=bays;j++){
    const t=b*(half+pitch*j), u=a*half
    const chord=r=>106-52*(r/half)**3
    line(u,t,0,u,t,roof(u),1.65)
    for(const z of [3,22,30,53,61])line(u,t,z,u,t,z+1.1,2.5,'gilt')
    for(let k=0;k<10;k++){
     const r=k*5.75,R=r+5.75
     line(a*r,t,chord(r),a*R,t,chord(R),.82)
     line(a*r,t,roof(r)-1,a*R,t,roof(R)-1,.68)
     line(a*r,t,chord(r),a*r,t,roof(r)-1,.28)
     line(a*r,t,k%2?chord(r):roof(r)-1,a*R,t,k%2?roof(R)-1:chord(R),.4)
    }
    if(j===bays)continue
    const next=t+b*pitch
    for(const z of [45,52])line(u,t,z,u,next,z,.84)
    for(let k=0;k<5;k++){
     const m=t+b*k*pitch/5,n=m+b*pitch/5
     line(u,m,45,u,n,52,.36)
     line(u,m,52,u,n,45,.36)
    }
    // Suspended globes and narrow banners leave the crossing open.
    const [e,n]=xyz(a*36,t,0)
    drum(x+e,y+n,43,.085,chord(36)-43,'iron',.085,5)
    drum(x+e,y+n,42,1.45,1.5,'gilt',.36,10)
    put(new T.SphereGeometry(1.62,8,6),x+e,y+n,40.72,'bulb')
    drum(x+e,y+n,38.7,.15,.67,'gilt',.64,8)
    if(j%2===1){
     const l=a*47,r=a*54
     panel([xyz(l,t,39),xyz(r,t,39),xyz(r,t,63),xyz(l,t,63)],a*b>0?'fabric':'wine')
     line(l,t,40,r,t,40,.4,'gilt')
     line(l,t,62,r,t,62,.4,'gilt')
     line(l-a,t,63,u,t,63,.42,'gilt')
    }
   }
  }
 }
 // Flat roofs with parallel strips of roof lights over the four side halls.
 for(const a of sides)for(const b of sides){
  for(const [l,r,key] of [[57.5,80,'roof'],[80,94,'dayGlass'],[94,133,'roof'],[133,147,'dayGlass'],[147,172.5,'roof']])
   box(x+a*(l+r)/2,y+b*203.75,61,r-l,292.5,1,key)
  for(let i=0;i<=9;i++){
   const v=b*(half+32.5*i)
   box(x+a*115,y+v,59.8,115,1.1,2.4,'iron')
   if(i===0||i===9)continue
   // This outer row sits beyond the player corridor.
   box(x+a*155,y+v,0,2.2,2.2,61,'iron')
  }
 }
 start('Electricity_Interior',['D1','D1-649','D1-650','P2-030','P2-032'])
 box(x,y,-2,345,700,2,'umber')
 put(new T.PlaneGeometry(345,700,138,280).rotateX(-Math.PI/2),x,y,.03,'parquet')
 // Framed gallery edges, with the railing absent at each bridge landing.
 function rail(u,v,U,V,z=deck){
  const span=Math.hypot(U-u,V-v), count=Math.ceil(span/5)
  for(const h of [.38,2.8,3.2])beam([u,v,z+h],[U,V,z+h],h===3.2?.4:.23,h===3.2?'gilt':'iron')
  for(let i=0;i<=count;i++){
   const e=u+(U-u)*i/count,n=v+(V-v)*i/count
   box(x+e,y+n,z,.33,.33,3.2,'iron')
   if(i<count)beam([e,n,z+.46],[e+(U-u)/count,n+(V-v)/count,z+2.75],.16,'iron')
  }
 }
 for(const a of sides)for(const b of sides){
  // Leave an actual opening in the deck at the stairs.
  for(const [l,r,f,t] of [[57.5,99,57.5,345],[117,170,57.5,345],[99,117,57.5,78],[99,117,120,345]])
   box(x+a*(l+r)/2,y+b*(f+t)/2,deck-2,r-l,t-f,2,'parquet')
  for(const [f,t] of [[58,295],[311,345]])rail(a*58,b*f,a*58,b*t)
  rail(a*58,b*58,a*170,b*58)
  for(const r of [99,117])rail(a*r,78*b,a*r,120*b)
  rail(a*99,b*78,a*117,b*78)
  for(const z of [22.8,25.4]){
   box(x+a*half,y+b*201.25,z,1.8,287.5,.57,'gilt')
   box(x+a*113.75,y+b*half,z,112.5,1.8,.57,'gilt')
  }
  box(x+a*half,y+b*201.25,23,1.25,287.5,2.5,'wine')
  box(x+a*113.75,y+b*half,23,112.5,1.25,2.5,'wine')
  for(let i=0;i<9;i++){
   const v=b*(half+32.5*i)
   for(const u of [76,138]){
    box(x+a*u,y+v,0,1.7,1.7,24,'bronze')
    box(x+a*u,y+v,21,2.8,2.8,3,'ivory')
   }
   beam([a*half,v,15],[a*half,v+b*7,23],.95,'gilt')
   beam([a*half,v+b*32.5,15],[a*half,v+b*25.5,23],.95,'gilt')
  }
 }
 // Receding fronts on the outer islands. Broad arches and banks of cases
 // are visual context from P2-030, with no particular exhibitor assigned.
 for(const a of sides)for(const b of sides){
  for(let j=0;j<5;j++){
   const e=x+a*148, n=y+b*(91+51*j), accent=j%2?'wine':'patina'
   for(const z of [0,deck]){
    box(e+a*10,n,z,8,45,15,'oak')
    box(e+a*5.8,n,z+1,1,44,11,'glaze')
    for(const dz of [1,4,7,10,14])box(e+a*4,n,z+dz,4,44,.45,'gilt')
    for(let k=-2;k<=2;k++){
     const m=n+10*k
     box(e,m,z,2.4,2.4,14,'umber')
     box(e,m,z+12,3,3,1.5,'gilt')
     put(new T.SphereGeometry(.87,6,5),e,m,z+16.6,'bulb')
    }
    box(e,n,z+13.5,3,46,2.3,accent)
    box(e,n,z+15.8,3.6,47,.36,'gilt')
   }
  }
 }
 for(const n of plan.bridges){
  box(x,n,deck-2,115,16,2,'parquet')
  for(const b of sides){
   rail(-half,n-y+8*b,half,n-y+8*b)
   box(x,n+b*8,deck-2.7,115,.87,2.7,'iron')
   box(x,n+b*8,deck-2.5,115,.96,.4,'gilt')
  }
 }
 for(const [e,from,to] of plan.stairs){
  const b=Math.sign(to-from)
  for(let i=0;i<42;i++){
   const step=deck*(i+1)/42,n=from+b*(i+.5)
   box(e,n,0,18,1,step,'parquet')
   box(e,n-b*.47,step-.14,18,.105,.13,'gilt')
   for(const a of sides)if(i%2===0)box(e+8.3*a,n,step,.4,.4,3.3,'iron')
  }
  for(const a of sides)rod(e+8.3*a,from,3.65,e+8.3*a,to,deck+3.65,.28,.28,'gilt')
 }
 start('Electric_Tower',['D1','D1-649','P2-030','P2-031'])
 makeElectricTower(kit,x,y)
 start('Bell_Telephone',['D1','D1-649','P2-032'])
 for(const item of plan.exhibits)if(item[3]==='bell')makeElectricDisplays(kit,...item)
 start('Electrical_Exhibits',['D1','D1-649','P2-030','P2-032'])
 for(const item of plan.exhibits)if(item[3]!=='bell')makeElectricDisplays(kit,...item)
}


// Model broad contact shading as vertex colors so it survives glTF export.
// Only the ground floor uses the gradient. The bridge and stair treads share
// this material and retain white vertex colors.
function shadeHallFloor(T,geometry,plan,ft){
 const p=geometry.attributes.position
 const color=new Float32Array(p.count*3).fill(1)
 for(let i=0;i<p.count;i++){
  if(Math.abs(p.getY(i)/ft-.03)>.001)continue
  const e=p.getX(i)/ft,n=-p.getZ(i)/ft
  const u=Math.abs(e-plan.center[0]),v=Math.abs(n-plan.center[1])
  let d=Math.max(0,Math.hypot(u,v)-20)
  for(const [x,y] of plan.exhibits){
   d=Math.min(d,Math.max(0,Math.abs(e-x)-9,Math.abs(n-y)-23))
  }
  const cover=Math.max(0,Math.min(1,(Math.min(u,v)-39)/32))
  const edge=Math.min(172.5-u,350-v)
  const value=(1-.61*Math.exp(-d/2.6))*(1-.4*cover)*(1-.47*Math.exp(-edge/9))
  color.fill(value,i*3,i*3+3)
 }
 geometry.setAttribute('color',new T.BufferAttribute(color,3))
}
