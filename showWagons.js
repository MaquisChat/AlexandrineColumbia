// Chicago programme, acts 5 and 13. The drawing and description on
// pp. 23–24 show a Concord body, leather suspension, front and rear
// boots and a six-horse team. Dimensions, paint, cargo, tack and the
// anonymous passengers are illustrative. Feet, +X forward, Y up.
function makePrairieWagon(T,index,coach=false){
 const root=new T.Group(),pair=[-1,1],pi=Math.PI
 root.name=(coach?'Deadwood_Mail_':'Prairie_Wagon_')+index
 const oak=0x693c21,leather=0x3d2a21,iron=0x282727,brass=0xd4a35b,trim=0xe9cc92
 const paint=coach?0x8d3426:[0x556669,0x7b3c29,0x9a6942][index%3]
 const cloth=[0xe9d8b8,0xf4e7c7,0xd4c4a4][index%3],wood=coach?0xb07a39:0x965830
 const finish=new T.MeshStandardMaterial({name:'Coachwork',vertexColors:true,roughness:.75,side:T.DoubleSide})
 // The body and two axle assemblies share one finish. Each index is
 // local to its own mesh so rotation can be baked independently.
 const positions=[],normals=[],colors=[],triangles=[],palette=new Map()
 function add(g,x,y,z,key){
  if(!palette.has(key))palette.set(key,new T.Color(key))
  const c=palette.get(key),offset=positions.length/3
  const {position:p,normal:n}=g.attributes
  for(let j=0;j<p.count;j++){
   positions.push(x+p.getX(j),y+p.getY(j),z+p.getZ(j))
   normals.push(n.getX(j),n.getY(j),n.getZ(j))
   colors.push(c.r,c.g,c.b)
  }
  for(const j of g.index.array)triangles.push(j+offset)
  g.dispose()
 }
 function batch(name,x=0,y=0){
  const g=new T.BufferGeometry()
  for(const [key,array] of [['position',positions],['normal',normals],['color',colors]])
   g.setAttribute(key,new T.Float32BufferAttribute(array,3))
  g.setIndex(triangles.slice())
  positions.length=normals.length=colors.length=triangles.length=0
  const obj=new T.Mesh(g,finish)
  obj.name=root.name+'_'+name
  obj.position.set(x,y,0)
  obj.receiveShadow=true
  root.add(obj)
  return obj
 }
 const box=(x,y,z,w,h,d,m)=>add(new T.BoxGeometry(w,h,d),x,y,z,m)
 const oval=(x,y,z,w,h,d,m)=>add(new T.SphereGeometry(1,7,5).scale(w,h,d),x,y,z,m)
 function beam(a,b,r,m,t=r,n=5){
  const mid=a.map((v,i)=>(v+b[i])/2)
  const dir=new T.Vector3(...b).sub(new T.Vector3(...a))
  const g=new T.CylinderGeometry(t,r,dir.length(),n,1,true)
  g.applyQuaternion(new T.Quaternion().setFromUnitVectors(new T.Vector3(0,1,0),dir.normalize()))
  add(g,...mid,m)
 }
 function panels(verts,ids,m){
  const g=new T.BufferGeometry()
  g.setAttribute('position',new T.Float32BufferAttribute(verts.flat(),3))
  g.setIndex(ids)
  g.computeVertexNormals()
  add(g,0,0,0,m)
 }
 function trunk(x,y,z,w,h,d){
  box(x,y,z,w,h,d,oak)
  box(x,y+h*.45,z,w+.04,.12,d+.04,wood)
  for(const t of pair)box(x+t*w*.3,y,z,.1,h+.08,d+.07,leather)
  box(x,y+.1,z+d/2,.23,.32,.11,brass)
 }
 // Riders sit on actual boards. The driver's hands are aligned with the
 // moving reins attached by the show controller.
 function passenger(x,y,z,dir,driver,id){
  const coat=[0x273d52,0x803832,0x3f5747,0x6f4b35][(id+index)%4]
  const pants=0x403a38,skin=id%2?0xa56d48:0xc28b65,hat=id%2?0x392e29:0x976537
  const at=(a,b,c=0)=>[x+dir*a,y+b,z+c]
  oval(...at(0,.85),.49,.97,.74,coat)
  beam(at(0,1.36),at(.1,1.99),.26,trim,.2)
  oval(...at(.12,2.18),.34,.46,.33,skin)
  oval(...at(-.055,2.32),.3,.36,.36,leather)
  box(...at(.447,2.16),.1,.12,.13,skin)
  add(new T.CylinderGeometry(.62,.63,.079,9),...at(.1,2.52),hat)
  add(new T.CylinderGeometry(.33,.42,.39,8),...at(.1,2.74),hat)
  add(new T.CylinderGeometry(.425,.426,.094,8),...at(.1,2.6),iron)
  for(const k of pair){
   const knee=at(1.29,.14,k*.46),foot=at(1.43,-1.26,k*.46)
   beam(at(0,.25,k*.31),knee,.31,pants,.24)
   beam(knee,foot,.24,pants,.18)
   box(...at(1.59,-1.35,k*.46),.67,.31,.4,leather)
   const elbow=at(.56,.92,k*.72)
   const hand=driver?at(1.53,1.55,k*.34):at(1.12,.53,k*.35)
   beam(at(.03,1.42,k*.53),elbow,.23,coat,.18)
   beam(elbow,hand,.19,coat,.13)
   oval(...hand,.18,.13,.135,skin)
  }
 }
 // Running gear, drawbar, and parallel traces along either flank. Only
 // the coach uses three pairs. The horses and reins live in the show rig.
 const back=coach?-3.85:-3.74,front=coach?3.8:3.55
 const rearRadius=coach?2.42:2.21,frontRadius=coach?1.92:1.73,track=3.08
 for(const k of pair){
  const z=k*1.7
  box(0,2.52,z,9.2,.36,.32,wood)
  beam([back,rearRadius,z],[front,frontRadius,z],.15,oak)
  box(front,2.33,z,.52,.83,.5,wood)
  box(back,2.62,z,.5,.56,.46,wood)
  beam([front,2.39,z],[6.34,2.71,0],.14,oak)
 }
 beam([front,2.21,0],[13.12,3.41,0],.17,wood,.097,7)
 box(6.3,2.75,0,.22,.22,6.35,wood)
 for(const k of pair){
  const z=2*k
  for(const f of (coach?[11,20,29]:[11])){
   const neck=f+1.96
   add(new T.TorusGeometry(1,.135,4,14).scale(1.02,1.17,1).rotateY(pi/2).rotateZ(-.28),neck,4.4,z,leather)
   // Each trace is carried by a narrow band over the horse's back.
   add(new T.TorusGeometry(1,.091,4,10,pi).scale(1.08,.51,1).rotateY(pi/2),f-.34,4.44,z,leather)
   for(const side of pair){
    const sideZ=z+1.08*side
    const start=f===11?[6.3,2.79,sideZ]:[neck-9,3.81,sideZ]
    beam(start,[f-.34,3.51,sideZ],.066,leather,.07,4)
    beam([f-.34,3.51,sideZ],[neck,3.86,sideZ],.065,leather,.085,4)
    beam([f-.34,3.51,sideZ],[f-.34,4.44,sideZ],.08,leather,.08,4)
    box(neck,3.94,sideZ,.19,.28,.17,brass)
   }
  }
 }
 if(coach){
  // The lower panels curve under the body between the leather slings.
  for(const k of pair){
   const z=k*1.72
   for(const s of pair){
    beam([4.48*s,4.45,z],[3.86*s,2.63,z],.22,wood)
    beam([4.48*s,4.45,z],[2.28*s,3.19,z],.18,leather)
   }
   beam([-2.3,3.19,z],[2.3,3.19,z],.18,leather)
  }
  const hoops=[],idx=[]
  for(const [h,w,d] of [[3.29,1.99,1.93],[3.66,2.96,2.17],[4.71,3.76,2.4],[6.05,3.93,2.43]]){
   const j=hoops.length
   hoops.push([-w,h,-d],[w,h,-d],[w,h,d],[-w,h,d])
   if(j)for(let i=0;i<4;i++){
    const a=j+i,b=j+(i+1)%4
    idx.push(a-4,a,b,b,b-4,a-4)
   }
  }
  panels(hoops,idx,paint)
  box(0,4.41,0,6.6,.12,4.4,oak)
  box(-.56,8.53,0,7.1,.4,5.36,paint)
  box(-.56,8.81,0,7.36,.24,5.64,leather)
  for(const t of pair){
   const z=t*2.45
   box(0,6,z,8,.19,.16,brass)
   box(3.82*t,6,0,.2,.19,4.83,brass)
   box(-.49,8.16,z,7,.32,.27,leather)
   box(-.49,8.43,z,7.26,.11,.52,brass)
   box(-.53,8.12,z,6.36,.12,.33,brass)
   box(0,5.09,z,2.56,1.8,.12,paint)
   for(const k of pair){
    beam([k*3.84,6,z],[k>0?2.95:-3.84,8.45,z],.165,paint,.165,6)
    box(k*1.28,6.35,z,.19,4,.22,paint)
    box(k*1.15,5.08,z*1.04,.08,1.84,.064,brass)
    box(0,5.08+.89*k,z*1.04,2.37,.076,.071,brass)
    beam([k*.85,4.48,z],[k*.85,3.14,t*3.22],.099,iron)
    box(k>0?2.11:-2.56,7.96,z,k>0?1.47:2.24,.46,.24,oak)
    for(let j=0;j<4;j++){
     const angle=pi*j/2
     const X=k*2.36+.38*Math.cos(angle),Y=5.28+.27*Math.sin(angle)
     add(new T.CircleGeometry(.16,4).rotateZ(angle).scale(1.55,1,1),X,Y,t*2.47,brass)
    }
   }
   box(t*2.06,5.05,0,1.8,.33,4.2,leather)
   box(0,3.13,t*3.11,2.41,.17,.94,wood)
   add(new T.CircleGeometry(.55,12),0,5.08,t*2.58,brass)
   add(new T.CircleGeometry(.39,10),0,5.08,t*2.6,paint)
   box(-.86,5.62,t*2.61,.39,.12,.18,brass)
   box(-.57,9.54,z,6.85,.11,.11,iron)
   for(const j of [-3.9,0,2.75])box(j,9.18,z,.11,.8,.11,iron)
   beam([-4,9.52,z],[-4,9.52,0],.07,iron)
   // Lamps, side doors and boots.
   box(4.01,7.21,z,.44,.85,.5,brass)
   box(4.01,7.2,t*2.72,.34,.53,.07,trim)
   beam([3.8,6.44,z],[5.08,5.14,t*2.21],.12,leather)
   passenger(2.06*t,5.21,t*1.16,-t,false,t+2)
  }
  box(-4.42,5.38,0,1.41,1.82,4.72,leather)
  add(new T.BoxGeometry(1.96,.38,4.83).rotateZ(.37),-4.4,6.35,0,oak)
  box(4.63,5.27,0,1.93,1.14,4.55,leather)
  box(4.01,6.63,0,1.62,.38,4.63,oak)
  box(5.56,5.18,0,1.16,.22,4.61,wood)
  for(const k of pair)trunk(-2.13,9.54,k*1.14,3,1.24,1.83)
  trunk(1.18,9.44,0,2.86,1.06,3.71)
  passenger(3.85,6.82,0,1,true,0)
  passenger(3.85,6.82,-1.48,1,false,1)
 }else{
  // Bowed cotton cover. Slight sag between hoops and an open rear
  // preserve the view through to a passenger, bedroll and luggage.
  box(0,2.99,0,10.68,.53,4.83,oak)
  for(const k of pair){
   box(0,4.12,2.41*k,10.7,1.87,.21,paint)
   box(0,5.11,2.41*k,10.85,.18,.31,wood)
   box(5.17*k,3.79,0,.22,1.42,4.73,paint)
  }
  const points=[],ids=[]
  for(let i=0;i<=8;i++){
   const x=i*1.06-5.18,sag=i%2?.18:0
   const bow=[[x,5,2.39]]
   for(let j=0;j<=10;j++){
    const a=pi*j/10
    bow.push([x,6.53+Math.sin(a)*(2.71-sag),(2.64-sag/2)*Math.cos(a)])
   }
   bow.push([x,5,-2.39])
   for(let j=0;j<bow.length;j++){
    const n=points.length
    points.push(bow[j])
    if(i&&j)ids.push(n-14,n-1,n,n,n-13,n-14)
    if(i%2===0&&j)beam(bow[j-1],bow[j],i===0||i===8?.083:.046,i===0||i===8?oak:0xc7af8c)
   }
   if(i%2===0)for(const k of pair){
    box(x,4.08,k*2.57,.24,2.32,.19,wood)
    beam([x-.18,5.28,k*2.49],[x+.16,3.76,k*2.71],.054,trim)
   }
  }
  panels(points,ids,cloth)
  box(4.17,4.54,0,1.58,.3,4.9,wood)
  box(1.4,4.61,0,1.65,.34,4.52,oak)
  box(5.73,3.09,0,1.25,.25,4.52,wood)
  trunk(-3.65,3.97,1.12,2.46,1.49,1.81)
  trunk(-1.67,4,0,1.61,1.5,4.09)
  add(new T.CylinderGeometry(.68,.68,2.28,10).rotateX(pi/2),-3.48,5.34,.91,leather)
  // A strapped water cask and a rolled cloth bundle break up the two flanks.
  for(const j of pair){
   add(new T.CylinderGeometry(.56,.64,.91,9).rotateZ(-j*pi/2),j*.45,3.92,3,wood)
   add(new T.CylinderGeometry(.64,.64,.15,9).rotateZ(pi/2),j*.49,3.92,3,iron)
   beam([j*.6,3.36,3],[j*.6,5.13,2.44],.055,leather)
  }
  add(new T.CylinderGeometry(.43,.43,3.65,8).rotateZ(pi/2),0,4.35,-2.91,paint)
  for(const j of pair)add(new T.CylinderGeometry(.46,.46,.17,8).rotateZ(pi/2),j*1.13,4.35,-2.91,leather)
  passenger(4.38,4.69,0,1,true,0)
  passenger(1.39,4.78,-.91,-1,false,1)
  if(index%2===0)passenger(1.39,4.78,.91,1,false,2)
 }
 batch('Body')
 // Local Z is the axle. The tire speed at the ground cancels the
 // forward movement of the carriage at both differing wheel radii.
 const wheels=[]
 for(const [x,r] of [[back,rearRadius],[front,frontRadius]]){
  box(0,0,0,.33,.33,2*track+.36,iron)
  for(const k of pair){
   const z=k*track
   add(new T.TorusGeometry(r-.087,.087,4,20),0,0,z,iron)
   add(new T.TorusGeometry(r-.22,.146,4,20),0,0,z,wood)
   for(let i=0;i<7;i++)add(new T.BoxGeometry(2*r-.34,.12,.14).rotateZ(i*pi/7),0,0,z,wood)
   add(new T.CylinderGeometry(.34,.34,.64,9).rotateX(pi/2),0,0,z,paint)
   add(new T.CylinderGeometry(.18,.18,.21,8).rotateX(pi/2),0,0,z+k*.38,brass)
  }
  wheels.push({mesh:batch(x<0?'Rear':'Front',x,r),radius:r})
 }
 root.roll=distanceFeet=>{
  for(const {mesh,radius} of wheels)mesh.rotation.z=-distanceFeet/radius
 }
 return root
}
