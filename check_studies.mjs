// Node 20+ with three@0.180.0. No server or graphics hardware required.
import assert from 'node:assert/strict'
import {readFileSync} from 'node:fs'
import {runInNewContext} from 'node:vm'
import * as T from 'three'

const requests=[]
let failure=false,waitForDownload=false
const runtime={
 console:{warn(...args){if(!failure)console.warn(...args)}},Response,Blob,DecompressionStream,
 TextDecoder,setTimeout,clearTimeout,AbortController,Uint8Array,Int8Array,Uint16Array,Uint32Array,Float32Array,
 window:{devicePixelRatio:2,innerWidth:1440,innerHeight:900},
 async fetch(url,{signal}){
  requests.push(url)
  if(waitForDownload)await new Promise((_,reject)=>signal.addEventListener('abort',()=>reject(Error('cancelled'))))
  if(failure&&url.includes('-full-'))return new Response(null,{status:503})
  return new Response(readFileSync(url))
 }
}
const source=['studyViews','studyStills','studyFinishes','studyBuildings','graphics'].map(f=>readFileSync(f+'.js','utf8')).join('\n')
const api=runInNewContext(source+';({automaticQuality,makeStudyBuildings,makeGraphics,studyViews,studyPhotos,studyPlateUrl})',runtime)
assert.equal(api.automaticQuality({deviceMemory:8,hardwareConcurrency:8},false),'high')
assert.equal(api.automaticQuality({hardwareConcurrency:6},true),'balanced')
assert.equal(api.automaticQuality({deviceMemory:2},true),'low')
assert.equal(api.automaticQuality({connection:{saveData:true}},false),'low')
assert.equal(new Set(api.studyViews.map(v=>v.id)).size,31)
const world=JSON.parse(readFileSync('world.js','utf8').split(/^[^=]+=/)[1])
for(const v of api.studyViews)for(const id of v.records)assert([...world.photos,...api.studyPhotos].some(r=>r.id===id),id)

const stills=new Set()
for(const v of api.studyViews){
 for(const night of [false,true]){
  const file=api.studyPlateUrl(v.id,night)
  assert.equal(readFileSync(file).toString('ascii',8,12),'WEBP',file)
  stills.add(file)
 }
}
assert.equal(stills.size,33)

const scene=new T.Scene(),model=new T.Group(),status={},retry={},camera=new T.PerspectiveCamera(58,1,.28,6500)
scene.add(model)
const originals=['Administration','Administration_Rotunda','Electricity','Electricity_Interior','Electric_Tower','Bell_Telephone','Electrical_Exhibits','Anthropology','Forestry']
const oldHall=['Manufactures','Manufactures_Galleries','Roof_Elevators','Roof_Promenade','Meneely_Chime']
originals.push(...oldHall,'Columbia_Avenue','Manufactures_Stands','Exhibit_norway')
for(const name of originals){const g=new T.Group();g.name=name;model.add(g)}
const oldLights=new T.Group(),parquet=new T.Group()
oldLights.userData.lot='Manufactures_Coronas'
model.getObjectByName('Columbia_Avenue').add(oldLights,parquet)
const ft=world.metersPerFoot,point=([e,n,h])=>new T.Vector3(e*ft,h*ft,-n*ft)
const studies=api.makeStudyBuildings({T,scene,model,ft,invalidate(){},status,retry,atmosphere:{studyLamps(){}}})
const renderer={getPixelRatio:()=>1,setPixelRatio(){},shadowMap:{},capabilities:{maxTextureSize:2048}}
const graphics=api.makeGraphics({renderer,ft,model,hallLights:[],sun:new T.DirectionalLight(),reflection:{},
 wildWest:{center:[0,0]},publicHalls:{rooms:[]},touch:true})
let level='high',fair=true,flight=true
function visit(id){
 const view=api.studyViews.find(v=>v.id===id)
 camera.position.copy(point(view.eye))
 camera.lookAt(point(view.target))
}
let lastHidden=[],seconds=1.25
function draw(){
 graphics.apply(level)
 const hidden=studies.prepare(camera,level,fair,flight,'night',seconds)
 lastHidden=hidden.slice()
 renderer.render=()=>{
  for(const node of hidden)assert(!node.visible)
  if(studies.replacements.has('Manufactures')&&studies.openHalls.has('manufactures')){
   assert(parquet.visible&&parquet.parent.visible)
   assert(model.getObjectByName('Manufactures_Stands').visible)
   assert(model.getObjectByName('Exhibit_norway').visible)
   assert(!oldLights.visible)
  }
 }
 graphics.render(scene,camera,false,hidden)
 assert(model.children.every(o=>o.visible),'export hierarchy changed')
 return hidden.length
}
async function settle(){
 for(let i=0;i<150;i++){
  const n=draw()
  if(!status.textContent.startsWith('Loading'))return n
  await new Promise(resolve=>setTimeout(resolve,20))
 }
 throw Error('Timed out loading detail')
}
const visible=()=>scene.children.filter(o=>o!==model&&o.visible)
camera.position.copy(point(world.stops[0].slice(2,5)))
assert.equal(draw(),0)
assert.equal(requests.length,0)
visit('B8')
level='low'
assert.equal(draw(),0)
assert.equal(requests.length,0)
level='balanced'
waitForDownload=true
assert.equal(draw(),0)
fair=false
draw()
waitForDownload=false
fair=true
for(level of ['balanced','high']){
 for(const v of api.studyViews){
  visit(v.id)
  assert(await settle()>0)
  const current=visible().filter(obj=>obj.name.startsWith(v.building))
  assert.equal(current.length,2,v.id+' '+status.textContent)
  for(const group of current){
   assert.equal(group.name.includes('-full-'),level==='high')
   for(const mesh of group.children){
    const a=mesh.geometry.attributes
    assert(a.position.count===a.normal.count&&a.normal.count===a.finish.count)
    assert(mesh.userData.archive_url.startsWith('https://'))
   }
  }
 }
}
assert(studies.openHalls.has('forestry'))
assert(studies.replacements.has('Forestry'))
visit('B14')
await settle()
assert(studies.openHalls.has('anthropology'))
assert(studies.replacements.has('Anthropology'))
visit('B8')
await settle()
assert(!studies.openHalls.has('anthropology'))
assert(studies.blocked(-747,554,true))
assert(!studies.blocked(-895,554,true))
// The two studies meet at a narrow lane. Both sets of doors need to be
// present while walking, with one high-detail interior at most.
const walk=runInNewContext(readFileSync('anthropologyWalk.js','utf8')+';anthropologyPoint')
level='balanced'
camera.position.copy(point(walk(138,80,1.5)))
await settle()
assert(studies.openHalls.has('anthropology')&&studies.openHalls.has('forestry'))
assert(!visible().some(o=>o.name.includes('-full-')))
visit('B30')
await settle()
assert.deepEqual([...studies.openHalls],['forestry'])
assert.equal(studies.insideHall(camera.position),'forestry')
assert(!visible().some(o=>o.name.startsWith('anthropology')))
level='high'
visit('B3')
await settle()
const display=scene.getObjectByName('Souvenir half dollars')
assert(display.visible)
flight=false
draw()
assert(!display.visible)
fair=false
assert.equal(draw(),0)
assert.equal(scene.children.length,1,'release geometry on timeline exit')
fair=true
failure=true
visit('B8')
await settle()
assert(!retry.hidden&&visible().some(g=>g.name==='electricity-interior'),'full resolution fallback')
failure=false
retry.onclick()
await settle()
assert(retry.hidden&&visible().some(g=>g.name==='electricity-full-interior'),'recovery')
level='low'
assert.equal(draw(),0)
assert.equal(scene.children.length,1)
// The hall is a continuous part of the fair. On approach the shell can
// arrive alone. Preserve the old roof walk and lamps until both parts load.
function approach(y){
 camera.position.copy(point([54,y,5.5]))
 camera.lookAt(point([54,1500,32]))
}
for(level of ['balanced','high']){
 approach(0)
 await settle()
 assert.equal(visible().find(o=>o.name.startsWith('manufactures'))?.name,'manufactures-exterior')
 assert(lastHidden.includes(model.getObjectByName('Manufactures')))
 assert(!lastHidden.includes(oldLights)&&!lastHidden.includes(model.getObjectByName('Roof_Promenade')))
 approach(254)
 seconds=0
 await settle()
 assert(studies.openHalls.has('manufactures'))
 const expected=level==='high'?'manufactures-full-interior':'manufactures-interior'
 const hall=visible().find(o=>o.name===expected)
 assert(hall)
 assert(oldHall.every(n=>lastHidden.includes(model.getObjectByName(n)))&&lastHidden.includes(oldLights))
 assert(oldLights.visible,'render must restore originals')
 const minute=hall.getObjectByName('Chime · Minute')
 assert.equal(minute.count,4)
 const start=minute.instanceMatrix.array.slice()
 seconds=60
 approach(296)
 draw()
 const actual=new T.Matrix4(),rotation=new T.Matrix4().makeRotationY(Math.PI/30)
 for(let i=0;i<4;i++){
  minute.getMatrixAt(i,actual)
  const target=new T.Matrix4().fromArray(start,i*16).multiply(rotation)
  assert(actual.elements.every((v,j)=>Math.abs(v-target.elements[j])<1e-5))
 }
 seconds=0
 approach(934.5)
 draw()
 assert.deepEqual(minute.instanceMatrix.array,start)
 assert.equal(studies.insideHall(camera.position),undefined,'no alternate tour or still required')
 assert(visible().includes(hall))
 fair=false
 assert.equal(draw(),0)
 assert.equal(scene.children.length,1)
 assert(oldLights.visible&&!studies.openHalls.size)
 fair=true
}
failure=true
await settle()
assert(visible().some(o=>o.name==='manufactures-interior')&&!retry.hidden)
failure=false
retry.onclick()
await settle()
assert(visible().some(o=>o.name==='manufactures-full-interior')&&retry.hidden)
level='low'
assert.equal(draw(),0)
assert.equal(scene.children.length,1)
console.log('PASS  31 compositions, both tiers, mobile policy, recovery, timeline, hall approach and chime')
