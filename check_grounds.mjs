// Offline verification of every new streamed layer and its camera.
// Run from the repo root with Node >=20 and three@0.180.0.
import assert from 'node:assert/strict'
import {readFileSync} from 'node:fs'
import {runInNewContext} from 'node:vm'
import {gunzipSync} from 'node:zlib'
import * as T from 'three'
const read=f=>readFileSync(f,'utf8')
const html=read('index.html')
let files=['studyViews','studyStills','studyFinishes','architectureList','architecture']
const requests=[]
let stall=false,fail=false
const env={console:{warn(...args){if(!fail)console.warn(...args)}},TextDecoder,Uint8Array,Float32Array,DataView,
 Response,Blob,DecompressionStream,setTimeout,clearTimeout,AbortController,
 fetch(url,{signal}){
  requests.push(url)
  if(stall)return new Promise((resolve,reject)=>signal.addEventListener('abort',()=>reject(Error('Cancelled'))))
  const resp=fail?new Response(null,{status:503}):new Response(readFileSync(url))
  return Promise.resolve(resp)
 }}
const ctx=runInNewContext(files.map(s=>read(s+'.js')).join('\n')+
 ';({architectureList,architectureGroups,studyPlateUrl,studyViews,studyPhotos,readArchitecture,makeArchitecture})',env)
const {views,palette,photos}=ctx.architectureList
const citations={...ctx.architectureList.citations,...Object.fromEntries(ctx.studyPhotos.map(r=>[r.id,r]))}
const grouped=ctx.architectureGroups(ctx.architectureList)
assert.equal(new Set(views.map(v=>v.id)).size,views.length)
assert.equal(grouped.reduce((n,[,v])=>n+v.length,0),views.length)
assert.equal(ctx.studyViews.length,31+views.length)
assert(html.includes('architecture.prepare('))
assert(html.includes('architectureGroups(architectureList)'))
const scene=new T.Scene(),camera=new T.PerspectiveCamera(50,1.5,.28,6500)
const material=new T.MeshStandardMaterial({side:T.DoubleSide})
const convert=([x,y,z])=>new T.Vector3(x*.3048,z*.3048,-y*.3048)
let faces=0,bytes=0
for(const v of ctx.studyViews){
 const file=ctx.studyPlateUrl(v.id,false)
 if(!process.argv.includes('--building'))assert.equal(readFileSync(file).toString('ascii',8,12),'WEBP',file)
 for(const r of v.records){
  assert(citations[r]?.record?.startsWith('https://'),r+' in '+v.name)
  assert(citations[r]?.title,r)
 }
 if(!v.district)continue
 assert(/^B-[a-z0-9-]+$/.test(v.id),v.id)
 const packed=readFileSync('browser-models/grounds/'+v.id+'.'+(v.format||'bin'))
 assert.equal(packed.byteLength,v.bytes,v.id)
 const contents=v.format==='json'?packed:gunzipSync(packed)
 const data=contents.buffer.slice(contents.byteOffset,contents.byteOffset+contents.length)
 bytes+=packed.byteLength
 for(const full of [false,true]){
  const node=ctx.readArchitecture(T,data,v,material,full)
  node.updateMatrixWorld(true)
  camera.position.copy(convert(v.eye));camera.lookAt(convert(v.target))
  camera.fov=v.vfov;camera.updateProjectionMatrix();camera.updateMatrixWorld()
  const frustum=new T.Frustum().setFromProjectionMatrix(new T.Matrix4().multiplyMatrices(camera.projectionMatrix,camera.matrixWorldInverse))
  let n=0
  const box=new T.Box3()
  for(const o of node.children){
   const attr=o.geometry.attributes
   n+=attr.position.count/3
   assert.equal(attr.normal.count,attr.position.count)
   assert(attr.finish.array.every(b=>b<palette.length),v.id)
   assert(attr.position.array.every(Number.isFinite))
   o.geometry.computeBoundingBox()
   box.union(o.geometry.boundingBox)
   o.geometry.dispose()
  }
  if(full){
   for(const [i,corner] of [box.min,box.max].entries())assert(corner.distanceTo(new T.Vector3(v.bounds[i][0],v.bounds[i][2],-v.bounds[1-i][1]))<.002,v.id)
   faces+=n
  }
  assert.equal(n,v.triangles[0]+(full?v.triangles[1]:0))
  assert(frustum.intersectsBox(box.applyMatrix4(node.matrixWorld)),v.id+' out of frame')
 }
}
for(const p of photos)assert(/^[a-f0-9]{64}$/.test(p.sha256)&&p.record.startsWith('https://'),p.id)
const status={},retry={}
const engine=ctx.makeArchitecture({T,scene,list:ctx.architectureList,status,retry,invalidate(){}})
function aim(v){
 camera.position.copy(convert(v.eye))
 camera.lookAt(convert(v.target))
 camera.fov=v.vfov;camera.updateProjectionMatrix()
}
const pass=(level='balanced',fair=true)=>engine.prepare(camera,level,fair,'night')
const wait=()=>new Promise(r=>setTimeout(r,15))
const first=views.find(v=>v.id==='B-manufactures')
aim(first)
pass('low')
assert.equal(requests.length,0)
stall=true;pass()
assert(requests.length>0)
pass('high',false)
await wait()
assert(!scene.children.length)
stall=false;fail=true;pass()
await wait();pass()
assert.equal(retry.hidden,false)
fail=false;retry.onclick()
pass()
for(let i=0;i<250&&!scene.getObjectByName(first.id);i++)await wait()
pass()
assert(scene.getObjectByName(first.id))
assert(scene.children.length<=2)
assert.equal(scene.getObjectByName(first.id).children.length,1)
pass('high')
assert.equal(scene.getObjectByName(first.id).children.length,2)
pass('high',false)
assert(!scene.children.length)
for(const [district,items] of grouped){
 const v=items[0]
 aim(v);pass()
 for(let i=0;i<250&&!scene.getObjectByName(v.id);i++)await wait()
 assert(scene.getObjectByName(v.id),v.id)
 pass('low')
 assert.equal(scene.children.length,0)
}
const cliff=views.find(v=>v.id==='B-cliff-dwellers')
assert(cliff.standalone&&cliff.records.includes('OV-090'))
aim(cliff)
pass('low')
for(let i=0;i<250&&!scene.getObjectByName(cliff.id);i++)await wait()
assert.equal(scene.getObjectByName(cliff.id).children.length,1)
pass('low',false)
assert.equal(scene.children.length,0)
assert.throws(()=>ctx.readArchitecture(T,new ArrayBuffer(4),first,material,true))
console.log('PASS',views.length,'new sites,',faces,'triangles,',bytes,'packed bytes,',photos.length,'additional scans')
console.log('PASS all tiers, material slots, bounds, source links, camera framing, cancellation, retry and timeline removal')
