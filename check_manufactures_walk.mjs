// Run node check_manufactures_walk.mjs from the repository root with Three.js.
// Exercise actual input, two-axis stepping and elevator controls. The larger
// check_route suite checks the graph. This test checks movement across frames.
import assert from 'node:assert/strict'
import {readFileSync} from 'node:fs'
import {runInNewContext} from 'node:vm'
import * as T from 'three'

const read=name=>readFileSync(name,'utf8')
const html=read('index.html')
function section(start,end){
 const a=html.indexOf(start),b=html.indexOf(end,a)
 assert(a>=0&&b>a,'Missing viewer logic at '+start)
 return html.slice(a,b)
}
const scripts=['world','midway','grounds','manufacturesPlan','showPlan','showProgramme',
 'hallPlan','roofWalk','history','exhibits/sources','exhibits/plates','exhibits/plan','anthropologyWalk','forestryWalk']
const position=new T.Vector3(),camera={position,rotation:{y:0}}
const studies={openHalls:new Set(),blocked:()=>false}
const lift={dataset:{}},oak={}
const {FAIR,move,showLift}=runInNewContext(
 scripts.map(n=>read(n+'.js')).join('\n;')+`
 const ft=FAIR.metersPerFoot,roof=FAIR.navigation.manufactures.roof
 const tracking=false,flying=false
 `+section('function inside(', "$('#fly').onclick")+
 section("const liftButton=$('#roofLift')",'const requested=location.hash')+`
 function move(keys,gesture,dt){
  ${section('const axis=(a,b)=>Number(keys.has', "$('#readout').textContent=(flying")}
 }
 ;({FAIR,move,showLift})`,
 {T,camera,studies,historyView:{fair:true},inShow:false,releaseTracking(){},goToId:id=>id,
  $:name=>name==='#roofLift'?lift:oak})

const {metersPerFoot:ft}=FAIR,hall=FAIR.navigation.manufactures
const [cx,cy]=hall.center,roof=hall.roof,high=roof.level
const pose=([x,y,h=0])=>new T.Vector3((cx+x)*ft,(5.5+h)*ft,-(cy+y)*ft)
const stop=id=>{
 const [,,x,y,z]=FAIR.stops.find(row=>row[0]===id)
 return [x-cx,y-cy,z-5.5]
}
// Use the actual landing point and alignment of the main fair link.
const entrance=runInNewContext(section('const southDoor=', 'const stops=')+';southDoor')
assert.equal(entrance[0],'manufactures-entrance')
assert(entrance[2]===entrance[5]&&entrance[3]<entrance[6]&&entrance[4]===5.5)
const lane=entrance[2]-cx,approach=entrance[3]-cy
let frames=0
function follow(points,touch){
 const speed=1.55*(touch?1:5)
 position.copy(pose(points[0]))
 for(const target of points.slice(1)){
  const finish=pose(target)
  const x=finish.x-position.x,z=finish.z-position.z
  assert(Math.min(Math.abs(x),Math.abs(z))<1e-6,'Expected an axis aligned route')
  const distance=Math.max(Math.abs(x),Math.abs(z))
  if(distance>1e-6){
   // A steady joystick and maximum sprint on a slow keyboard frame.
   const dx=Math.round(x/distance),dz=Math.round(z/distance)
   const keys=touch?new Set():new Set(['ShiftLeft',dx?(dx>0?'KeyD':'KeyA'):(dz>0?'KeyS':'KeyW')])
   const gesture=touch?{x:dx,y:dz,fast:false}:null
   const dt=touch?1/20:.08
   const count=Math.ceil(distance/(dt*speed))
   for(let i=0;i<count;i++){
    move(keys,gesture,Math.min(dt,distance/speed-i*dt))
    frames++
   }
  }
  assert(position.distanceTo(finish)<1e-5,
   (touch?'Joystick':'Keyboard')+' blocked at '+position.toArray()+' toward '+target)
 }
}
function checkLift(from,to){
 position.copy(pose(stop(from)))
 showLift(position)
 assert.equal(lift.hidden,false)
 assert.equal(lift.onclick(),to)
}
for(const touch of [false,true]){
 if(touch)studies.openHalls.add('manufactures')
 const roundTrip=points=>{
  follow(points,touch)
  follow(points.slice().reverse(),touch)
 }
 // From the Court approach, follow the clear west lane without steering.
 roundTrip([[lane,approach],[lane,909.5]])
 // Now enter centrally and sidestep the rows of seats. Cross the other
 // axis from the lagoon to the lake.
 roundTrip([[0,-876],[0,-800],[-11,-800],[-11,800],[0,800],[0,909.5]])
 roundTrip([[-440,-75],[-440,0],[465,0],[465,75]])
 // Climb each flight from below, reach the landing, and come back down.
 assert.equal(hall.stairs.length,30)
 for(const [x,y,e,n] of hall.stairs){
  const i=6*Math.sign(e-x),j=6*Math.sign(n-y)
  roundTrip([[x-cx-i,y-cy-j],[e-cx+i,n-cy+j,hall.level]])
 }
 roundTrip(hall.routes[4].map(([x,y,h])=>[x-cx,y-cy,h]))
 // Approach on foot from the crossing, ride up, cross the bridge and walk
 // around both sides of the roof before returning to the ground floor.
 const {lower,upper}=roof.elevator
 roundTrip([[-11,0],[-11,365],stop(lower)])
 checkLift(lower,upper)
 roundTrip([stop(upper),[-58,400,high],[-58,-536,high],[58,-536,high],
  [58,536,high],[-58,536,high],[-58,400,high],stop(upper)])
 roundTrip([stop(upper),[-11,380,high],[11,380,high],[11,400,high],[58,400,high]])
 checkLift(upper,lower)
}
console.log('PASS',frames,'keyboard and touch frames, four doors, 30 flights, lift and roof circuit')

// Verify the real Blender pack at each tier. Navigation is deliberately
// shared with Low quality, but geometry could still obstruct a valid route.
const {readStudyPack,makeStudyLayer}=runInNewContext(
 read('studyFinishes.js')+'\n'+read('studyBuildings.js')+';({readStudyPack,makeStudyLayer})',
 {fetch:async url=>new Response(readFileSync(url)),Response,Blob,DecompressionStream,TextDecoder,
  Uint8Array,Int8Array,Uint16Array,Uint32Array,Float32Array})
for(const prefix of ['manufactures','manufactures-full']){
 const layers=[]
 const scene=new T.Scene()
 for(const part of ['exterior','interior']){
  const data=await readStudyPack('browser-models/'+prefix+'-'+part+'.bin',undefined,'manufactures',part)
  const layer=makeStudyLayer(T,data,prefix+'-'+part)
  layers.push(layer)
  scene.add(layer.group)
 }
 scene.updateMatrixWorld(true)
 const cast=new T.Raycaster()
 function ray(a,b){
  const p=pose(a),v=pose(b).sub(p)
  cast.far=v.length()
  cast.set(p,v.normalize())
  return cast.intersectObjects(scene.children,true)[0]
 }
 let probes=0
 function clear(from,to){
  const hit=ray(from,to)
  assert(!hit,'Blocked '+[from,to]+' by '+hit?.object.name)
  probes++
 }
 function floor(x,y,z){
  const hit=ray([x,y,z],[x,y,z-6])
  assert(hit&&Math.abs(hit.point.y/ft-z)<.035,'Missing floor at '+[x,y,z]+' hit '+hit?.object.name+' '+hit?.point.y/ft)
  probes++
 }
 for(const offset of [lane,-lane]){
  // Sweep each avenue and all four doors at torso and eye height.
  for(const delta of [-3,0]){
   clear([offset,approach,delta],[offset,910,delta])
   clear([-440,offset,delta],[465,offset,delta])
  }
 }
 for(const [x,y,e,n] of hall.stairs){
  const i=(e-x)/44,j=(n-y)/44
  clear([x-cx,y-cy],[e-cx,n-cy,hall.level])
  floor(x-cx+21.5*i,y-cy+21.5*j,hall.level/2)
  floor(e-cx+i,n-cy+j,hall.level)
 }
 // Continue from the west landing along the projecting walkway to S43.
 const gallery=hall.routes[4].filter(([, ,h])=>h===hall.level)
 for(const path of [gallery,...roof.routes]){
  const points=path.map(([x,y,z])=>[x-cx,y-cy,z])
  for(let i=1;i<points.length;i++)clear(points[i-1],points[i])
 }
 for(const id of ['S43',...roof.stops])floor(...stop(id))
 for(const layer of layers)layer.dispose()
 console.log('PASS',prefix,probes,'physical passage and deck checks')
}
