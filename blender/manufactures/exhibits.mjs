// Export only the existing exhibition designs. Keep each national front and
// each stall editable. The hall, galleries, central clock and roof are rebuilt
// in Blender. Coordinates in the binary file are metric relative to the chime.
import {readFileSync, writeFileSync, mkdirSync, openSync, writeSync, closeSync} from 'node:fs'
import {createRequire} from 'node:module'
import {join} from 'node:path'
import {createContext, runInContext} from 'node:vm'
import assert from 'node:assert/strict'
import * as T from 'three'
import {mergeGeometries} from 'three/addons/utils/BufferGeometryUtils.js'
const {createCanvas, Path2D}=createRequire(import.meta.url)('@napi-rs/canvas')
const folder=process.argv[2]
assert(folder,'node blender/manufactures/exhibits.mjs OUTPUT')
mkdirSync(folder,{recursive:true})
const read=name=>readFileSync(name,'utf8')
const html=read('index.html')
const slice=(a,b)=>{
 const i=html.indexOf(a),j=html.indexOf(b,i)
 assert(i>=0&&j>i,a)
 return html.slice(i,j)
}
const document={createElement:name=>{assert.equal(name,'canvas');return createCanvas(2,2)}}
// The browser multiplies the woven motif by three dye colours. Bake these
// linear-space tints into the maps so glTF readers need no custom shader.
function albedo(map,material){
 const source=map.image
 if(material.color.every(c=>c===1))return source
 const {width,height}=source
 const canvas=createCanvas(width,height)
 const pen=canvas.getContext('2d')
 pen.drawImage(source,0,0)
 const image=pen.getImageData(0,0,width,height)
 const table=material.color.map(k=>Array.from({length:256},(_,i)=>{
  const v=i/255
  const l=k*(v<=.04045?v/12.92:((v+.055)/1.055)**2.4)
  return Math.round(255*(l<=.0031308?12.92*l:1.055*l**(1/2.4)-.055))
 }))
 for(let i=0;i<image.data.length;i+=4){
  for(let j=0;j<3;j++)image.data[i+j]=table[j][image.data[i+j]]
 }
 pen.putImageData(image,0,0)
 return canvas
}
const ctx=createContext({T,mergeGeometries,document,Path2D,console})
const run=(code,filename='index.html')=>runInContext(code,ctx,{filename})
for(const name of ['world','midway','grounds','manufacturesPlan','franceBelgium','jewelry','horology','russia','germanFront']){
 run(read(name+'.js'),name+'.js')
}
// Preserve the same decorative fabric, benches and aisle pendants but leave
// all five coronas, the gallery and the ground surface to the new model.
const avenue=read('avenue.js')
const cutoff=avenue.indexOf(' // WI-304 describes each corona')
assert(cutoff>0)
run(avenue.slice(0,cutoff)+'\n}', 'avenue.js')
const source=read('manufactures.js')
assert(source.includes(' // A soft occlusion pass')&&source.includes(' for(const {kind,position:'))
const install=source.slice(0,source.indexOf(' // A soft occlusion pass'))+
 " buildAvenue(kit,m)\n"+source.slice(source.indexOf(' for(const {kind,position:')) 
run(install.replace('for(const stand of m.stands)buildStand(...stand)',`
 for(const [i,stand] of m.stands.entries()){
  const [e,n,a,title,d,w,k,z]=stand
  const refs=[z?'D1-230':n<y?'D1-228':'D1-229',z?'ML-GALLERY':'ML-GROUND']
  if(!z&&d===62&&['DANMARK','WOOLENS','GREAT BRITAIN'].includes(title))
   refs.unshift(...(title==='DANMARK'?['PH-090','PH-092']:[title==='WOOLENS'?'PH-072':w===70?'PH-128':'PH-126']))
  start('Stand '+String(i+1).padStart(3,'0')+' · '+title,refs)
  kit.current().userData.stand=stand
  buildStand(...stand)
 }`),'manufactures.js')
run(slice('const ft=FAIR.metersPerFoot','const projectSurface=')+
 slice('let group, parts={','// Flush individual lots')+
 `function finish(){
  for(const [key,list] of Object.entries(parts)){
   if(key==='floorShade')continue
   const geo=mergeGeometries(list)
   if(!geo||!mats[key])throw Error('Failed to assemble '+key)
   group.add(new T.Mesh(geo,mats[key]))
  }
  parts={}
 }
 function pointFeet(x,y,z){return new T.Vector3(x,z,-y)}
 `+slice('function put(g,x,y,h,key', "start('Ground',")+
 slice('function facade(x,y,angle)',"start('Administration',")+
 slice('function oval(x,y,z,a,b,c', 'function horse(')+
 `buildManufactures({T,box,drum,rod,oval,put,pillar,dome,start,mats,figure,facade,ft,current:()=>group},FAIR.navigation.manufactures)
 finish()`)
const {model,m,stops,interactions,ft}=run('({model,m:FAIR.navigation.manufactures,stops:FAIR.stops,interactions:FAIR.interactions,ft})')
const [x,y]=m.center
assert.deepEqual([x,y],[65,1138.5])
model.updateMatrixWorld()
const out=openSync(join(folder,'install.bin'),'w')
const write=a=>writeSync(out,Buffer.from(a.buffer,a.byteOffset,a.byteLength))
const materials={},lots=[]
let total=0
for(const group of model.children){
 if(!group.children.length)continue
 const lot={name:group.name,refs:group.userData.refs.filter(id=>id!=='D1'),stand:group.userData.stand,parts:[]}
 group.traverse(obj=>{
  if(!obj.isMesh)return
  const mat=obj.material,key=mat.name,geo=obj.geometry
  const {position:p,uv,color}=geo.attributes
  if(!materials[key]){
   const item=materials[key]={color:mat.color.toArray(),rough:mat.roughness,metal:mat.metalness}
   if(mat.map){
    item.texture=key+'.png'
    writeFileSync(join(folder,item.texture),albedo(mat.map,item).toBuffer('image/png'))
   }
  }
  const xyz=new Float32Array(p.count*3),t=new T.Vector3()
  for(let i=0;i<p.count;i++){
   t.fromBufferAttribute(p,i).applyMatrix4(obj.matrixWorld)
   xyz.set([t.x-x*ft,-t.z-y*ft,t.y],3*i)
  }
  const idx=geo.index?new Uint32Array(geo.index.array):Uint32Array.from({length:p.count},(_,i)=>i)
  assert.equal(idx.length%3,0)
  assert(uv||!mat.map)
  const vertexColor=Boolean(color&&mat.vertexColors)
  lot.parts.push({key,points:p.count,indices:idx.length,vertexColor})
  write(xyz);write(idx)
  if(mat.map)write(uv.array)
  if(vertexColor)write(color.array)
  total+=idx.length/3
 })
 lots.push(lot)
}
closeSync(out)
assert(lots.length===1+8+m.stands.length)
assert.equal(m.stops[0],'S35')
assert.equal(m.stops.at(-1),'S46')
const plan={version:1,lots,materials,center:m.center,stairs:m.stairs,routes:m.routes,
 benches:m.benches,stops:stops.filter(row=>m.stops.includes(row[0])).map(row=>[...row.slice(0,8),interactions.find(i=>i.stop===row[0]).records])}
writeFileSync(join(folder,'install.json'),JSON.stringify(plan))
console.log(lots.length,'exhibition lots including',m.stands.length,'stands,',total,'triangles')
