// Blender studies are display layers, never children of the stable fair export.
// See blender/web/pack.py for the binary format and the two source resolutions.
function automaticQuality(device,touch){
 const memory=device.deviceMemory, cores=device.hardwareConcurrency
 if(device.connection?.saveData || memory<=2 || cores<=2)return 'low'
 return touch || memory<=4 || cores<=4 ? 'balanced':'high'
}

async function readStudyPack(url,signal,building,part){
 const response=await fetch(url,{signal})
 if(!response.ok)throw Error('HTTP '+response.status)
 let buffer=await response.arrayBuffer()
 const prefix=new Uint8Array(buffer,0,2)
 // Some servers already expand a file served with Content-Encoding: gzip.
 if(prefix[0]===31&&prefix[1]===139){
  const stream=new Blob([buffer]).stream().pipeThrough(new DecompressionStream('gzip'))
  buffer=await new Response(stream).arrayBuffer()
 }
 const length=new DataView(buffer).getUint32(0,true)
 const meta=JSON.parse(new TextDecoder().decode(new Uint8Array(buffer,4,length)))
 if(meta.version!==1||meta.building!==building||meta.part!==part||!meta.meshes.length||
    meta.anchor.source_revision!==16)throw Error('Incompatible architectural study')
 return {buffer,meta}
}

function makeStudyLayer(T,{buffer,meta},name){
 const group=new T.Group()
 const palette=makeStudyFinishes(T,meta.materials,meta.building)
 group.name=name
 group.visible=false
 group.userData=meta.anchor
 const optional=[]
 function dispose(){
  group.removeFromParent()
  for(const m of group.children){
   if(m.isInstancedMesh)m.dispose()
   m.geometry.dispose()
  }
  palette.dispose()
 }
 try{
  const transform=new T.Matrix4()
  for(const m of meta.meshes){
   // The common fair already supplies the plaza furniture.
   if(['Bronze standard','Cast iron settee'].includes(m.name))continue
   const count=m.vertices*3
   const positions=new Float32Array(count)
   const q=new Uint16Array(buffer,m.position,count)
   for(let a=0;a<3;a++){
    const scale=m.size[a]/65535,offset=m.min[a]
    for(let i=a;i<count;i+=3)positions[i]=offset+scale*q[i]
   }
   const triangles=m.indexBytes===2?Uint16Array:Uint32Array
   const g=new T.BufferGeometry()
   g.setAttribute('position',new T.BufferAttribute(positions,3))
   g.setAttribute('normal',new T.BufferAttribute(new Int8Array(buffer,m.normal,count),3,true))
   g.setAttribute('finish',new T.BufferAttribute(new Uint8Array(buffer,m.material,m.vertices),1))
   g.setIndex(new T.BufferAttribute(new triangles(buffer,m.index,m.indices),1))
   // The exported matrices already include the global anchor and axis change.
   const mesh=m.nodes.length===1?new T.Mesh(g,palette.material):
    new T.InstancedMesh(g,palette.material,m.nodes.length)
   mesh.matrixAutoUpdate=false
   for(const [i,node] of m.nodes.entries()){
    transform.fromArray(node.matrix)
    if(mesh.isInstancedMesh)mesh.setMatrixAt(i,transform)
    else mesh.matrix.copy(transform)
   }
   mesh.name=m.name
   mesh.userData=m.nodes[0].extras
   mesh.castShadow=mesh.receiveShadow=true
   if(m.name.startsWith('Columbus · east portal')||m.name==='Souvenir half dollars')optional.push(mesh)
   group.add(mesh)
  }
 }catch(e){dispose();throw e}
 return {group,dispose,update(light,seconds,flight){
  palette.update(light,seconds)
  // Keep the two removable displays for filming. They cross the S7 walk.
  for(const obj of optional)obj.visible=flight
 }}
}

function makeStudyBuildings({T,scene,model,ft,invalidate,atmosphere,status,retry}){
 const sites=[
  {name:'Administration',x:-1050,y:0,w:130,d:130,h:220,legacy:['Administration_Rotunda']},
  {name:'Electricity',x:-832,y:645,w:173,d:350,h:169,legacy:['Electricity_Interior','Electric_Tower','Electrical_Exhibits','Bell_Telephone']}
 ]
 for(const s of sites){
  s.original=model.children.filter(g=>g.name===s.name||s.legacy.includes(g.name))
  s.id=s.name.toLowerCase()
  s.bounds=new T.Box3(
   new T.Vector3(s.x-s.w-10,0,-s.y-s.d-56).multiplyScalar(ft),
   new T.Vector3(s.x+s.w+10,s.h,-s.y+s.d+10).multiplyScalar(ft))
 }
 const frustum=new T.Frustum(),projection=new T.Matrix4()
 const entries=new Map(),replaced=[]
 const base='browser-models/'
 let previous='',failed=false
 function request(s,tier,part){
  const name=s.id+(tier==='full'?'-full':'')+'-'+part
  let e=entries.get(name)
  if(!e){
   const controller=new AbortController()
   e={controller}
   entries.set(name,e)
   const timeout=setTimeout(()=>controller.abort(),30000)
   readStudyPack(base+name+'.bin',controller.signal,s.id,part).then(data=>{
    if(entries.get(name)!==e)return
    e.layer=makeStudyLayer(T,data,name)
    scene.add(e.layer.group)
   }).catch(error=>{
    if(entries.get(name)!==e)return
    e.failed=true
    console.warn('Keeping the existing fair model for '+name,error)
   }).finally(()=>{clearTimeout(timeout);invalidate()})
  }
  e.keep=true
  return e
 }
 function release(name,e){
  entries.delete(name)
  e.controller.abort()
  e.layer?.dispose()
 }
 retry.onclick=()=>{
  for(const [name,e] of entries)if(e.failed)release(name,e)
  invalidate()
 }
 function prepare(camera,level,fair,flight,lighting,t){
  camera.updateMatrixWorld()
  frustum.setFromProjectionMatrix(projection.multiplyMatrices(camera.projectionMatrix,camera.matrixWorldInverse))
  const pos=camera.position
  const x=pos.x/ft,y=-pos.z/ft,z=pos.y/ft
  for(const s of sites)s.distance=Math.hypot(
    Math.max(0,Math.abs(x-s.x)-s.w),Math.max(0,Math.abs(y-s.y)-s.d),Math.max(0,z-s.h))
  // Keep one nearby hall resident on handhelds. Use wider exit distances to
  // avoid fetching and discarding data repeatedly near a threshold.
  const priority=s=>s.distance-(s.tier==='full'||level==='balanced'&&s.tier?45:0)
  const nearest=priority(sites[0])<priority(sites[1])?sites[0]:sites[1]
  const high=level==='high'
  replaced.length=0
  for(const e of entries.values()){
   e.keep=false
   if(e.layer)e.layer.group.visible=false
  }
  const labels=[]
  failed=false
  let loading=false
  for(const s of sites){
   const near=s.distance<((high?770:395)+(s.tier?90:0))
   const offscreen=s.distance>70&&!frustum.intersectsBox(s.bounds)
   if(!fair||level==='low'||!near||(!high&&nearest!==s)||(offscreen&&!s.active)){
    s.tier=s.active=null
    continue
   }
   const full=high&&nearest===s&&s.distance<(s.tier==='full'?340:265)
   const interior=nearest===s&&s.distance<((high?250:145)+(s.inside?45:0))
   // Once off screen, retain the current set until it is out of range.
   // Avoid fetching a second resolution just because the visitor turned.
   if(offscreen&&s.active){
    for(const e of s.active)e.keep=true
    s.tier=null
    continue
   }
   s.tier=full?'full':'light'
   s.inside=interior
   const parts=[request(s,s.tier,'exterior')]
   if(interior)parts.push(request(s,s.tier,'interior'))
   // Keep a complete old level on screen until all requested parts arrive.
   // A failed full pack can still use the smaller, independently built set.
   if(parts.some(e=>e.failed)){
    failed=true
    if(full){
     parts[0]=request(s,'light','exterior')
     if(interior)parts[1]=request(s,'light','interior')
    }
   }
   if(parts.every(e=>e.layer))s.active=parts
   else{
    if(parts.some(e=>!e.layer&&!e.failed))loading=true
    if(interior&&s.active?.length===1&&s.distance<55)s.active=null
   }
   if(!s.active)continue
   for(const e of s.active){
    e.keep=true
    e.layer.group.visible=true
    e.layer.update(lighting,t,flight)
   }
   replaced.push(...s.original)
   labels.push(s.name+(s.active[0].layer.group.name.includes('-full-')?' · full':' · reduced')+
    (s.active.length===1?' exterior':''))
  }
  for(const [name,e] of entries)if(!e.keep)release(name,e)
  const signature=labels.join(' / ')+(flight?'|flight':'|walk')
  if(previous!==signature){
   previous=signature
   atmosphere.studyLamps(...sites.map(s=>!!s.active?.[0].layer.group.visible))
   invalidate()
  }
  const message=!fair?'Historical scene':level==='low'?'Original fair':
   loading?'Loading architecture…':failed?'Some detail unavailable':labels.join(' / ')||'Detail loads nearby'
  if(status.textContent!==message)status.textContent=message
  retry.hidden=!failed
  return replaced
 }
 function blocked(x,y,upper){
  const active=sites[1].active
  if(!active||active.length!==2||!active[0].layer.group.visible)return false
  const east=Math.abs(x+832)
  if(upper)return Math.abs(east-85)<4&&[-277,-232,-185,-91,91,163,209,277].some(v=>Math.abs(y-645-v)<10.5)
  return Math.hypot(east-9.5,y-321.5)<3.6||Math.hypot(east-23,y-312)<3.2
 }
 return {prepare,blocked}
}
