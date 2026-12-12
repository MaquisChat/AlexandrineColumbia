// All motion is sampled by time, in arena feet. A new actor enters the scene
// only when needed. The same sample drives the browser, still and film take.
function createPerformance(T,mats,stage,show,pairs,shadow,ft){
 const {programme}=show,{sin,cos,PI:pi}=Math,tau=2*pi
 const wardrobe=new Map(),vehicles=[],standards=[],company=pairs.map(p=>p.horse)
 const cueAt=seconds=>programme.cues.find(c=>seconds%programme.duration<c.start+c.duration)
 let lead
 function clear(){
  for(const child of stage.children)child.visible=false
  for(const flag of standards)flag.visible=false
  lead=null
 }
 function reset(){
  clear()
  for(const actor of company)actor.visible=true
 }
 function actor(type,i){
  if(!type)return company[i]
  if(!wardrobe.has(type))wardrobe.set(type,[])
  const pool=wardrobe.get(type)
  if(!pool[i]){
   const style=i%4,tag='Cast_'+type+'_'+(i+1)
   const copy=pool[style]
   const horse=copy?cloneShowRider(copy):makeShowRider(T,mats,style,type)
   if(!copy)horse.add(shadow.clone())
   horse.name=tag
   const mesh=horse.children[0]
   mesh.name=tag+'_mount'
   mesh.castShadow=false
   for(const bone of mesh.skeleton.bones)bone.name=tag+'_'+bone.userData.joint
   stage.add(horse)
   pool[i]=horse
  }
  return pool[i]
 }
 function place(obj,x,y,yaw){
  obj.position.set(x,0,-y)
  obj.rotation.y=yaw
  obj.visible=true
 }
 function ride(type,i,x,y,yaw,distance,fast=false,step=1){
  const horse=actor(type,i)
  place(horse,x,y,yaw)
  lead??=horse
  const gait=fast?poseCanter:poseShowRider
  gait(horse,distance*tau/(fast?13.5:5.12)+i*2.47,step)
  return horse
 }
 // F01 shows standards in the files. Their colours and cut here are
 // illustrative. Parent them to the gloved hand's joint for film export.
 function standard(horse,index){
  const flag=new T.Group()
  flag.name='Review_standard_'+(index+1)
  flag.position.set(1.14,1.03,.31)
  flag.rotation.x=.09
  const pole=new T.Mesh(new T.CylinderGeometry(.047,.064,6.46,8),mats.oak)
  pole.position.y=2.51
  const finial=new T.Mesh(new T.SphereGeometry(.125,8,6),mats.gilt)
  finial.position.y=5.78
  const pos=[],tri=[]
  for(let i=0;i<=14;i++)for(let j=0;j<3;j++){
   const u=i/14,wave=10*u+j*.46+index
   pos.push(-3.43*u+.74*(j%2)*u**5,5.51-j*1.05-.85*u+.13*u*sin(wave),.26*u+.25*u*sin(wave+.8))
   const k=i*3+j
   if(i*j)tri.push(k-4,k-3,k,k-4,k,k-1)
  }
  const cloth=new T.BufferGeometry()
  cloth.setAttribute('position',new T.Float32BufferAttribute(pos,3))
  cloth.setIndex(tri)
  cloth.computeVertexNormals()
  const silk=new T.MeshStandardMaterial({color:[0xa72924,0x254964,0xeab85b][index],side:T.DoubleSide})
  flag.add(pole,finial,new T.Mesh(cloth,silk))
  horse.children[0].skeleton.bones.find(b=>b.userData.joint==='rider').add(flag)
  return flag
 }
 // C9 only. In F01 (01:51–02:23) successive files ride past a waiting
 // horse near the rail. The 1893 cast, ranks and intervals are inferred.
 function grandReview(t,u,aim){
  const {speed}=show.review,rail=show.arena.radius
  const mark=-70
  // Eleven pairs form three companies. Lateral separation is about eight
  // feet, with at least a horse length between riders in the same file.
  for(let j=0;j<22;j++){
   const rank=Math.floor(j/2),file=j%2,i=j<2?j:j+1
   const d=speed*t+.47*(sin(.72*t+i)-sin(i))
   const x=rail-18-file*8+.48*cos(i*2.7)
   const y=mark+d-rank*12.6-5*Math.floor(rank/4)-file*2.6+sin(i*1.63)
   const horse=ride(null,i,x,y,pi/2,d)
   if(j%8===0){
    const flag=standards[j/8]??=standard(horse,j/8)
    flag.visible=true
   }
  }
  // Reserve the grey mount for a stationary observer. A zero stride fixes
  // all four feet while the horse nods and the rider watches the files.
  const observer=ride(null,2,rail-9.5,mark,pi+.24,0,false,0)
  const joints=observer.children[0].skeleton.bones
  const joint=name=>joints.find(b=>b.userData.joint===name)
  joint('neck').rotation.z=-.038+.033*sin(t*1.45)+.015*sin(t*3.6)
  joint('tail').rotation.set(.045*cos(t),.16*sin(2*t)*sin(t*.53)**4,-.09+.045*sin(t))
  const rider=joint('rider')
  rider.position.y=4.89+.017*sin(t*1.6)
  rider.rotation.set(.012*cos(t*1.7),.12*cos(t*1.21),-.033+.019*sin(1.4*t))
  // A slow pullback echoes the wider closing shot without a cut inside
  // an exported take. Keep the camera just outside the low perimeter rail.
  const reveal=Math.max(0,(u-.62)/.38),wide=reveal*reveal*(3-2*reveal)
  aim(rail+1.55,mark+24+u*3+wide*8,4.57+wide*1.45,rail-18,mark,4.66)
 }
 // Traces and reins are local to the team, with fixed attachment estimates.
 function vehicle(i,coach,x,y,d){
  const index=coach?3:i
  if(!vehicles[index]){
   const wagon=makePrairieWagon(T,i+1,coach)
   const shape=new T.CylinderGeometry(.034,.034,1,5)
   function trace(a,b){
    const line=new T.Mesh(shape,mats.oak)
    const v=new T.Vector3(...a),w=new T.Vector3(...b)
    line.position.lerpVectors(v,w,.5)
    line.scale.y=w.distanceTo(v)
    line.quaternion.setFromUnitVectors(new T.Vector3(0,1,0),w.sub(v).normalize())
    wagon.add(line)
   }
   for(const s of [-1,1]){
    const end=coach?29:11
    trace([coach?5.38:5.91,coach?8.37:6.24,s*.34],[end+3,5.2,s*2.26])
    for(const z of [.74,3.26])trace([5,3,s*z],[end+.34,3.43,s*z])
   }
   const shade=shadow.clone()
   shade.scale.set(1.65,1,1.65)
   wagon.add(shade)
   vehicles[index]=wagon
   stage.add(wagon)
  }
  const wagon=vehicles[index]
  wagon.roll(d)
  place(wagon,x,y,-pi/2)
  for(let j=0;j<(coach?6:2);j++)ride('draft',2*i+j,x+(j%2?-2:2),y-11-9*Math.floor(j/2),-pi/2,d)
 }
 function update(seconds,camera,locked){
  const cue=locked?.cue??cueAt(seconds)
  const t=seconds-(locked?.start??(seconds-seconds%programme.duration+cue.start))
  const u=t/cue.duration
  function aim(x,y,z,a,b,c=4.8){
   if(!camera)return
   const [e,n]=show.at(x,y),[p,q]=show.at(a,b)
   camera.position.set(e*ft,z*ft,-n*ft)
   camera.lookAt(p*ft,c*ft,-q*ft)
  }
  clear()
  switch(cue.number){
   case 0:{
    const d=t*10.24,y=132-d
    for(let i=0;i<24;i++)ride(null,i,(i%6-2.5)*11,y+17*Math.floor(i/6),-pi/2,d)
    aim(47-26*u,y-118+50*u,29-22*u,0,y+12)
    break
   }
   case 1:
    grandReview(t,u,aim)
    break
   case 3:
   case 10:{
    const women=cue.number===10,n=women?3:4,y=260-27*t
    for(let i=0;i<n;i++){
     const lane=women?i:3-i,dx=8*(lane-(n-1)/2)
     const d=t*(27-(women?[.55,0,.87]:[0,.38,.86,1.05])[i])
     ride(women?'women':'race',i,99+dx,260-d,-pi/2,d,true)
    }
    aim(123+7*u,y-42+37*u,7.9-4.2*u,101+7*u,y+4)
    break
   }
   case 4:{
    const d=27*t,y=8+d
    ride('courier',0,0,y,pi/2,d,true)
    for(let i=0;i<2;i++)ride(null,i,-14-i*7,175+d*.12,pi/2,d*.12)
    aim(22-10*u,y+12-38*u,4.3+2*u,0,y+3)
    break
   }
   case 5:{
    const d=t*9,y=100-d
    for(let i=0;i<3;i++){
     vehicle(i,false,0,y+38*i,d)
     ride(null,i,13,y+38*i-9,-pi/2,d)
    }
    aim(66-20*u,y-71+77*u,19-12*u,2,y+13-18*u)
    break
   }
   case 6:{
    // Concentric files maintain separate radii and ground speeds.
    for(let i=0;i<8;i++){
     const sign=i%2?1:-1,r=sign>0?44:32,a=sign*(t*27/r+Math.floor(i/2)*pi/2)
     ride(null,i,r*cos(a),r*sin(a),a+sign*pi/2,t*27,true)
    }
    aim(74*cos(u),74*sin(u),27-u*19,20*cos(u),20*sin(u))
    break
   }
   case 7:{
    const d=t*10.24,y=100-d
    for(let i=0;i<12;i++)ride('red',i,(i%3-1)*8,y+Math.floor(i/3)*14,-pi/2,d)
    aim(37,y-41+37*u,9.5-4*u,0,y+15-10*u)
    break
   }
   case 12:{
    for(let i=0;i<20;i++){
     const r=48+i%5*8,a=(t-6)*.16-Math.floor(i/5)*.34
     ride(null,i,r*cos(a),r*sin(a),a+pi/2,t*r*.16)
    }
    aim(110,74-38*u,46-u*21,53,49*sin(1.92*u-1.47))
    break
   }
   case 13:{
    const d=11.4*t,y=123-d
    vehicle(0,true,0,y,d)
    aim(-45+5*u,y-62+56*u,8-4*u,0,y-14)
    break
   }
   case 19:{
    const v=Math.min(t,9),d=11*(v-Math.max(0,v-6)**2/6)
    for(let i=0;i<18;i++){
     const horse=ride(null,i,110+d-15*Math.floor(i/6),(i%6-2.5)*9,0,d,false,Math.min(1,(9-v)/1.5))
     const rider=horse.children[0].skeleton.bones.find(b=>b.userData.joint==='rider')
     rider.rotation.z-=.33*sin(pi*Math.max(0,t-9)/3)**2
    }
    aim(219,42-27*u,12,99+d,0)
    break
   }
  }
 }
 function take(frame,fps){
  const seconds=frame/fps,cue=cueAt(seconds),start=seconds-seconds%programme.duration+cue.start
  return {cue,start,frames:Math.min(show.review.takeSeconds*fps,Math.round((start+cue.duration)*fps)-frame)}
 }
 return {update,reset,cueAt,take,get lead(){return lead.name}}
}
