// Bake the current fair's static setting and site frames for Blender. Run from the repo root.
import {mkdirSync,writeFileSync,openSync,closeSync,writeSync} from 'node:fs'
import {join} from 'node:path'
import {readFileSync} from 'node:fs'
import {createContext,runInContext} from 'node:vm'
import assert from 'node:assert/strict'
import * as T from 'three'
import {mergeGeometries} from 'three/addons/utils/BufferGeometryUtils.js'
const read=f=>readFileSync(f,'utf8'),html=read('index.html')
const surface=new Proxy({measureText:()=>({width:81,actualBoundingBoxAscent:12}),createImageData:(u,v)=>({data:new Uint8ClampedArray(u*v*4)}),createLinearGradient:()=>({addColorStop(){}}),createRadialGradient:()=>({addColorStop(){}})},{get:(o,k)=>o[k]||(()=>{})})
const dir=process.argv[2]||'grounds-build'
mkdirSync(dir,{recursive:true})
const document={createElement:()=>({getContext:()=>surface})}
const ctx=createContext({console,T,mergeGeometries,document,Path2D:class{},touchMode:false})
const run=(src,filename='index.html')=>runInContext(src,ctx,{filename})
for(const [,file] of html.matchAll(/<script src="([^"?]+\.js)(?:\?[^"]*)?"/g)){
 if(!['touch.js','visit.js','architecture.js','architectureList.js'].includes(file))run(read(file),file)
}
run(html.slice(html.indexOf('const ft=FAIR.metersPerFoot'),html.indexOf('const wildWest=FAIR.grounds.wildWest'))+'\nfinish()')
const {model,fair}=run('({model,fair:FAIR})')
const {lots,midway}=fair.grounds
const anchors={}
for(const [name,x,y,w,d,a,kind,h] of lots){
 const key=name==='Fine Arts annex'?(x<0?'Fine Arts west annex':'Fine Arts east annex'):name
 anchors[key]={x,y,w,d,a,h,kind}
}
for(const [name,l,r,front,back,kind] of midway.lots){
 const a=midway.angle,station=(l+r)/2,c=Math.cos(a),s=Math.sin(a)
 const x=midway.origin[0]+c*station-s*front,y=midway.origin[1]+s*station+c*front
 anchors[name]={x,y,w:r-l,d:Math.abs(back-front),a:a+(front<0?Math.PI:0),h:0,kind,midway:true}
}
const out=openSync(join(dir,'context.bin'),'w'),objects=[]
model.updateMatrixWorld()
for(const group of model.children){
 let tris=0
 group.traverseVisible(obj=>{
  if(!obj.isMesh||obj.isInstancedMesh)return
  const geo=obj.geometry,mat=obj.material,p=geo.attributes.position
  const v=new Float32Array(p.count*3)
  const pt=new T.Vector3()
  for(let i=0;i<p.count;i++){
   pt.fromBufferAttribute(p,i).applyMatrix4(obj.matrixWorld)
   v[3*i]=pt.x; v[3*i+1]=-pt.z; v[3*i+2]=pt.y
  }
  const idx=geo.index?new Uint32Array(geo.index.array):Uint32Array.from({length:p.count},(_,i)=>i)
  assert(idx.length%3===0)
  tris+=idx.length/3
  objects.push({group:group.name,refs:group.userData.refs,mat:mat.name,color:mat.color.toArray(),vertices:p.count,triangles:idx.length/3})
  writeSync(out,Buffer.from(v.buffer));writeSync(out,Buffer.from(idx.buffer))
 })
 console.log(group.name,tris)
}
closeSync(out)
const sources=[...fair.photos,...run('studyPhotos')]
writeFileSync(join(dir,'context.json'),JSON.stringify({objects,anchors,sources,priorRecords:run('studyViews.flatMap(v=>v.records)')}))
console.log('Total',objects.reduce((v,o)=>v+o.triangles,0))
