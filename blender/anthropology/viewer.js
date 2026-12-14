import * as T from 'three'
import {GLTFLoader} from 'three/addons/loaders/GLTFLoader.js'

const $=id=>document.getElementById(id)
const {sources,views,stills,model}=JSON.parse($('payload').textContent)
const place=$('place'),canvas=$('view'),msg=$('msg')
const items=views.filter(v=>v.name!=='Aisle walk'),walk=views.find(v=>v.name==='Aisle walk')
for(const v of items)place.add(new Option(v.name,v.name))
let live=false,renderer,animation=null,dirty=true,last=0
const camera=new T.PerspectiveCamera(60,1,.038,600)
camera.rotation.order='YXZ'
const scene=new T.Scene(),keys=new Set()
const to3=([x,y,z])=>new T.Vector3(x,z,-y).multiplyScalar(.3048)
const current=()=>items[place.selectedIndex]
function size(){
 const w=canvas.clientWidth,h=canvas.clientHeight
 if(!w||!h)return
 camera.aspect=w/h
 camera.fov=T.MathUtils.radToDeg(2*Math.atan(Math.min(1.5,18/(current().mm*Math.min(1.5,w/h)))))
 camera.updateProjectionMatrix()
 renderer.setSize(w,h,false)
 dirty=true
}
function halt(){
 animation=null
 $('walk').textContent='Play aisle walk'
}
function setCamera(v){
 camera.position.copy(to3(v.eye))
 camera.lookAt(to3(v.target))
 size()
 dirty=true
}
function choose(name){
 halt()
 place.value=name
 const v=current()
 $('image').src=stills[name]||stills['Main aisle']
 $('image').alt='Blender view of '+name
 $('source').replaceChildren(...v.records.map(id=>{
   const r=sources.find(s=>s.id===id),a=document.createElement('a')
   a.textContent=id
   a.title=r.title
   a.href=r.record
   a.target='_blank'
   a.rel='noopener'
   return a
 }))
 if(live)setCamera(v)
}
function step(n){choose(items[(place.selectedIndex+n+items.length)%items.length].name)}
$('next').onclick=()=>step(1)
$('back').onclick=()=>step(-1)
$('home').onclick=()=>choose(place.value)
place.onchange=()=>choose(place.value)
choose('Main aisle')
const keydown=e=>{
 const k=e.key.toLowerCase()
 if(!live||!['w','s','a','d','q','e'].includes(k)||e.altKey||e.metaKey||e.ctrlKey)return
 halt()
 keys.add(k)
}
window.addEventListener('keydown',keydown)
window.addEventListener('keyup',e=>keys.delete(e.key.toLowerCase()))
window.addEventListener('blur',()=>keys.clear())
for(const b of document.querySelectorAll('[data-key]')){
 b.onpointerdown=e=>{b.setPointerCapture(e.pointerId);halt();keys.add(b.dataset.key)}
 b.onlostpointercapture=()=>keys.delete(b.dataset.key)
}
let ptr
canvas.onpointerdown=e=>{
 halt()
 canvas.setPointerCapture(e.pointerId)
 ptr=[e.clientX,e.clientY]
}
canvas.onlostpointercapture=()=>ptr=null
canvas.onpointermove=e=>{
 if(!ptr||!canvas.hasPointerCapture(e.pointerId))return
 camera.rotation.y-=(e.clientX-ptr[0])*.005
 camera.rotation.x=T.MathUtils.clamp(camera.rotation.x-(e.clientY-ptr[1])*.005,-1.53,1.53)
 ptr=[e.clientX,e.clientY]
 dirty=true
}
canvas.onwheel=e=>{
 e.preventDefault()
 halt()
 camera.translateZ(T.MathUtils.clamp(e.deltaY,-140,140)*.009)
 dirty=true
}
$('walk').onclick=()=>{
 if(animation!==null){halt();return}
 choose('Main aisle')
 setCamera(walk)
 animation=performance.now()
 $('walk').textContent='Stop walk'
}
function tick(t){
 if(!live)return
 const d=Math.min(.08,(t-last)*.001)*2.7
 last=t
 if(animation!==null){
  const p=Math.min(1,(t-animation)/36000)
  camera.position.z=(-202+144*p)*.3048
  if(p===1)halt()
  dirty=true
 }
 if(keys.size){
  camera.translateZ(d*(keys.has('s')-keys.has('w')))
  camera.translateX(d*(keys.has('d')-keys.has('a')))
  camera.position.y+=d*(keys.has('e')-keys.has('q'))
  dirty=true
 }
 if(dirty){renderer.render(scene,camera);dirty=false}
 requestAnimationFrame(tick)
}
function show(l){
 live=l
 for(const i of ['view','move','home','walk'])$(i).hidden=!l
 $('image').hidden=l
 $('mode').textContent=l?'Blender render':'Explore in 3D'
 msg.textContent=l?'Drag to look around. Move with the arrows or WASD. Use Q and E to change height. Free flight passes through walls.':''
 keys.clear()
 choose(place.value)
 if(l)requestAnimationFrame(tick)
}
async function start(){
 const context=canvas.getContext('webgl2',{antialias:true})
 if(!context)throw Error('WebGL 2 unavailable')
 renderer=new T.WebGLRenderer({canvas,context})
 renderer.setPixelRatio(Math.min(window.devicePixelRatio,1.6))
 const data=Uint8Array.from(atob(model),c=>c.charCodeAt(0))
 const gltf=await new GLTFLoader().parseAsync(data.buffer,'')
 const root=gltf.scene.children.find(c=>c.userData.id==='coh.Anthropology')
 root.position.set(0,0,0)
 root.rotation.set(0,0,0)
 scene.add(root)
 scene.background=new T.Color(0xbcd4db)
 const sky=new T.HemisphereLight(0xfffcf3,0xf7dac1,2.12)
 const key=new T.DirectionalLight(0xffefd6,1.85)
 key.position.set(-.58,1,-.67)
 scene.add(sky,key)
 const ground=new T.Mesh(new T.PlaneGeometry(470,470),new T.MeshLambertMaterial({color:0xb6ac92}))
 ground.rotation.x=-Math.PI/2
 ground.position.y=-1.22
 scene.add(ground)
 window.addEventListener('resize',size)
}
$('mode').onclick=async()=>{
 if(live){show(false);return}
 $('mode').disabled=true
 try{
  if(!renderer){msg.textContent='Loading the reduced Blender model…';await start()}
  show(true)
 }catch(err){
  show(false)
  msg.textContent='This browser could not load the 3D view. The Blender renders and source links are still available.'
  console.warn(err)
  renderer?.dispose()
  renderer=undefined
 }finally{$('mode').disabled=false}
}
