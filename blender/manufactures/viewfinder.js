// Free camera for the lightweight export. The source model stays at its
// surveyed translation. All camera vectors in the sidecar are local feet.
import * as T from 'three'
import {GLTFLoader} from 'three/addons/loaders/GLTFLoader.js'
import {prepare} from './previewGeometry.js'

const $=id=>document.getElementById(id)
const canvas=$('scene'), views=CAMERA_DATA, sources=SOURCE_DATA
const ft=.3048
const home='Avenue from above', track='Avenue dolly'
const point=([x,y,z])=>new T.Vector3(x+65,z,-(y+1138.5)).multiplyScalar(ft)

async function unpack(){
 const tag=$('model')
 const compressed=typeof Uint8Array.fromBase64==='function'
   ?Uint8Array.fromBase64(tag.textContent)
   :Uint8Array.from(atob(tag.textContent),c=>c.charCodeAt(0))
 tag.remove()
 const stream=new Blob([compressed]).stream().pipeThrough(new DecompressionStream('gzip'))
 return new Response(stream).arrayBuffer()
}

async function start(){
 const small=matchMedia('(pointer:coarse)').matches
 const engine=new T.WebGLRenderer({canvas,alpha:false,antialias:!small,powerPreference:'high-performance'})
 engine.setPixelRatio(Math.min(devicePixelRatio,small?1.35:1.5))
 engine.toneMapping=T.ACESFilmicToneMapping
 const world=new T.Scene(), camera=new T.PerspectiveCamera(54,1,.075,2200)
 camera.rotation.order='YXZ'
 const {scene}=await new GLTFLoader().parseAsync(await unpack(),'')
 const setNight=prepare(scene)
 const sky=new T.HemisphereLight(), sun=new T.DirectionalLight()
 sun.position.set(-.67,1,.76)
 const ground=new T.Mesh(new T.PlaneGeometry(3800,3800),new T.MeshStandardMaterial({color:0xc8bfad}))
 ground.rotation.x=-Math.PI/2
 ground.position.y=-.08
 world.add(scene,sky,sun,ground)
 let night=false,playing=false,position=0,shot,dirty=true,queued=false,last=0
 const keys=new Set()
 function paint(){
  dirty=true
  if(!queued){queued=true;requestAnimationFrame(frame)}
 }
 function light(){
  world.background=new T.Color(night?0x1c3049:0xa1c9e1)
  world.fog=new T.FogExp2(world.background,night ? .00135 : .00079)
  sky.color.set(night?0xffd9ac:0xfff9f1)
  sky.groundColor.set(night?0x91694d:0xdec8b2)
  sky.intensity=night ? .96 : 2.32
  sun.color.set(night?0x9db8ee:0xffefda)
  sun.intensity=night ? .44 : 1.95
  setNight(night)
  engine.toneMappingExposure=night?1.07:1.06
  $('night').setAttribute('aria-pressed',String(night))
  paint()
 }
 function resize(){
  const {clientWidth:w,clientHeight:h}=canvas
  engine.setSize(w,h,false)
  camera.aspect=w/h
  // Match the 36 mm horizontal sensor in landscape. In portrait preserve
  // the vertical composition of a square crop instead of stretching it.
  const mm=Number($('lens').value)
  camera.fov=T.MathUtils.radToDeg(2*Math.atan(18/(mm*Math.max(1,camera.aspect))))
  camera.updateProjectionMatrix()
  $('mm').value=mm+' mm'
  paint()
 }
 function setWalk(enabled){
  playing=enabled
  $('play').textContent=enabled?'Ⅱ  Pause walk':'▶︎  Walk the aisle'
  last=performance.now()
  paint()
 }
 function scrub(seconds){
  position=seconds
  camera.position.copy(point([shot.eye[0],shot.eye[1]+366*position/60,shot.eye[2]]))
  $('time').value=position
  $('clock').value=seconds>=60?'01:00':'00:'+String(Math.floor(seconds)).padStart(2,'0')
  paint()
 }
 function select(name){
  shot=views.find(v=>v.name===name)
  $('view').value=name
  const outside=name==='South terrace'
  $('terrace').hidden=!outside
  for(const control of ['lens','night','reset'])$(control).disabled=outside
  $('lens').value=shot.mm
  $('shot').textContent=name
  keys.clear()
  camera.position.copy(point(shot.eye))
  camera.lookAt(point(shot.target))
  setWalk(false)
  $('scrub').hidden=name!==track
  if(name===track)scrub(0)
  $('reference').replaceChildren(...shot.records.map(id=>{
   const a=document.createElement('a'),b=document.createElement('b')
   b.textContent=id
   a.href=sources[id].record
   a.target='_blank'
   a.rel='noopener noreferrer'
   a.append(b,sources[id].title)
   return a
  }))
  resize()
 }
 function frame(now){
  queued=false
  const dt=Math.max(0,(now-last)/1000)
  last=now
  if(playing){
   scrub(Math.min(60,position+dt))
   if(position===60)setWalk(false)
  }
  if(keys.size){
   const speed=(keys.has('shift')?13:2.5)*Math.min(dt,.15)
   const axis=(a,b)=>Number(keys.has(a))-Number(keys.has(b))
   const move=new T.Vector3(axis('d','a'),axis('e','q'),axis('s','w'))
   move.applyAxisAngle(new T.Vector3(0,1,0),camera.rotation.y)
   camera.position.addScaledVector(move,speed)
   paint()
  }
  if(dirty){engine.render(world,camera);dirty=false}
 }
 const priority=[home,'Columbia Avenue','Above the hall','South portal',track]
 const rank=s=>priority.includes(s.name)?priority.indexOf(s.name):s.stop?10:11
 views.sort((a,b)=>rank(a)-rank(b))
 for(const {name} of views){
  const label=name==='South terrace'?'South terrace · Fair still':name
  $('view').add(new Option(label,name))
 }
 const turn=step=>select(views[($('view').selectedIndex+step+views.length)%views.length].name)
 $('view').onchange=e=>select(e.target.value)
 $('previous').onclick=()=>turn(-1)
 $('next').onclick=()=>turn(1)
 $('reset').onclick=()=>select(shot.name)
 $('night').onclick=()=>{night=!night;light()}
 $('play').onclick=()=>{
  if(shot.name!==track||position>=60)select(track)
  if(!playing)scrub(position)
  setWalk(!playing)
 }
 $('time').oninput=e=>{setWalk(false);scrub(+e.target.value)}
 $('lens').oninput=resize
 $('save').onclick=()=>{
  if(shot.name==='South terrace'){
   const a=document.createElement('a')
   a.download='1893 South terrace.webp'
   a.href=$('terrace').src
   a.click()
   return
  }
  engine.render(world,camera)
  canvas.toBlob(blob=>{
   if(!blob)return
   const a=document.createElement('a')
   a.download='1893 '+shot.name+(night?' at night':'')+'.png'
   a.href=URL.createObjectURL(blob)
   a.click()
   setTimeout(()=>URL.revokeObjectURL(a.href),60000)
  })
 }
 function details(show){
  $('details').hidden=!show
  $('info').setAttribute('aria-expanded',String(show))
 }
 $('close').onclick=()=>details(false)
 $('info').onclick=()=>details($('details').hidden)
 const touches=new Map()
 const span=()=>{
  const [a,b]=touches.values()
  return a&&b?Math.hypot(a.x-b.x,a.y-b.y):0
 }
 canvas.onpointerdown=e=>{
  canvas.focus()
  canvas.setPointerCapture(e.pointerId)
  touches.set(e.pointerId,{x:e.clientX,y:e.clientY})
 }
 canvas.onpointermove=e=>{
  const prev=touches.get(e.pointerId)
  if(!prev)return
  const before=span()
  touches.set(e.pointerId,{x:e.clientX,y:e.clientY})
  if(touches.size===2&&before>3){
   $('lens').value=+$('lens').value*span()/before
   resize()
  }else if(touches.size===1){
   const f=camera.fov*Math.PI/180/canvas.clientHeight
   camera.rotation.y-=(e.clientX-prev.x)*f
   camera.rotation.x=T.MathUtils.clamp(camera.rotation.x-(e.clientY-prev.y)*f,-1.49,1.49)
   paint()
  }
 }
 canvas.onpointercancel=canvas.onpointerup=canvas.onlostpointercapture=e=>touches.delete(e.pointerId)
 canvas.onwheel=e=>{
  e.preventDefault()
  $('lens').value=+$('lens').value-Math.sign(e.deltaY)*2
  resize()
 }
 addEventListener('keydown',e=>{
  if(e.key==='Escape')details(false)
  if(shot.name==='South terrace'||e.altKey||e.metaKey||e.ctrlKey||e.target.matches('input,select'))return
  const key=e.key.toLowerCase()
  if(!['w','a','s','d','q','e','shift'].includes(key))return
  if(playing)setWalk(false)
  if(!keys.size)last=performance.now()
  keys.add(key)
  paint()
 })
 addEventListener('keyup',e=>keys.delete(e.key.toLowerCase()))
 addEventListener('blur',()=>{keys.clear();touches.clear();setWalk(false)})
 addEventListener('resize',resize)
 canvas.addEventListener('webglcontextlost',()=>{
  $('status').textContent='Graphics paused. Reload to reopen the model.'
  $('status').hidden=false
 })
 select(home)
 light()
 $('status').hidden=true
 document.querySelector('main').hidden=false
}
start().catch(err=>{
 console.error(err)
 $('status').textContent='Could not open the model. Use a recent WebGL 2 browser with hardware acceleration.'
})
