// Film cameras, source records and streamed Blender relief for the wider grounds.
function architectureGroups(list){
 return Object.entries(list.districts).map(([key,title])=>[
  title,list.views.filter(v=>v.district===key).sort((a,b)=>a.name.localeCompare(b.name,'en'))
 ]).filter(([,views])=>views.length)
}

// AC18 contains a common layer and an optional fine layer. Expand one
// triangle at a time so adjacent faces keep sharp normals and distinct finishes.
function readArchitecture(T,buffer,view,material,full){
 const text=view.format==='json'?JSON.parse(new TextDecoder().decode(buffer)):null
 const data=text?null:new DataView(buffer)
 if(!text&&data.getUint32(0)!==0x41433138)throw Error('Unknown architecture format')
 const group=new T.Group()
 group.name=view.id
 group.userData={building:view.name,records:view.records}
 group.position.set(view.origin[0]*.3048,0,-view.origin[1]*.3048)
 group.rotation.y=view.angle
 let off=4
 try{
  for(const [level,count] of view.triangles.entries()){
   if(!count||level&&!full)continue
   const pos=new Float32Array(9*count),finish=new Uint8Array(3*count)
   if(text){
    const {vertices,faces}=text.levels[level]
    if(faces.length!==count)throw Error('Incompatible site faces')
    for(let i=0;i<count;i++){
     const face=faces[i]
     for(let j=0;j<3;j++){
      const [x,y,z]=vertices[face[j]],k=3*i+j
      pos[3*k]=x
      pos[3*k+1]=z
      pos[3*k+2]=-y
      finish[k]=face[3]
     }
    }
   }else{
    const n=data.getUint32(off,true),faces=data.getUint32(off+4,true)
    if(n<3||faces!==count||faces>400000)throw Error('Incompatible site geometry')
    const [x,y,z,dx,dy,dz]=Array.from({length:6},(_,i)=>data.getFloat32(off+8+4*i,true))
    off+=32
    const points=off,indices=points+6*n,width=n<=65535?2:4
    const slots=indices+count*3*width
    off=slots+count
    if(off>buffer.byteLength)throw Error('Truncated site geometry')
    for(let i=0;i<finish.length;i++){
     const index=width===2?data.getUint16(indices+2*i,true):data.getUint32(indices+4*i,true)
     if(index>=n)throw Error('Invalid site vertex')
     const p=points+6*index
     pos[3*i]=x+dx*data.getUint16(p,true)
     pos[3*i+1]=z+dz*data.getUint16(p+4,true)
     pos[3*i+2]=-y-dy*data.getUint16(p+2,true)
     finish[i]=data.getUint8(slots+Math.floor(i/3))
    }
   }
   const geo=new T.BufferGeometry()
   geo.setAttribute('position',new T.BufferAttribute(pos,3))
   geo.setAttribute('finish',new T.BufferAttribute(finish,1))
   geo.computeVertexNormals()
   const mesh=new T.Mesh(geo,material)
   mesh.name=view.name+(level?' · fine relief':' · architecture')
   mesh.castShadow=mesh.receiveShadow=true
   group.add(mesh)
  }
  return group
 }catch(err){for(const child of group.children)child.geometry.dispose();throw err}
}

function makeArchitecture({T,scene,list,invalidate,status,retry}){
 const colors=makeStudyFinishes(T,list.palette,'grounds')
 const sites=list.views.map(view=>{
  const [a,b]=view.bounds
  const bounds=new T.Box3(new T.Vector3(a[0],a[2],-b[1]),new T.Vector3(b[0],b[2],-a[1]))
  const origin=new T.Vector3(view.origin[0]*.3048,0,-view.origin[1]*.3048)
  bounds.applyMatrix4(new T.Matrix4().makeRotationY(view.angle).setPosition(origin))
  const [x,y,z]=view.eye
  return {view,bounds,eye:new T.Vector3(x*.3048,z*.3048,-y*.3048)}
 })
 const active=new Map(),frustum=new T.Frustum(),matrix=new T.Matrix4()
 function release(s){
  const entry=active.get(s)
  active.delete(s)
  entry.controller.abort()
  if(entry.node){
   entry.node.removeFromParent()
   for(const mesh of entry.node.children)mesh.geometry.dispose()
  }
 }
 function install(e,full){
  const node=readArchitecture(T,e.buffer,e.site.view,colors.material,full)
  scene.add(node)
  if(e.node){
   e.node.removeFromParent()
   for(const mesh of e.node.children)mesh.geometry.dispose()
  }
  e.node=node
  e.full=full
 }
 async function request(site,full){
  const controller=new AbortController()
  const e={site,controller,full}
  active.set(site,e)
  const timer=setTimeout(()=>controller.abort(),30000)
  try{
   const response=await fetch('browser-models/grounds/'+site.view.id+'.'+(site.view.format||'bin'),{signal:controller.signal})
   if(!response.ok)throw Error('HTTP '+response.status)
   let buffer=await response.arrayBuffer()
   if(new DataView(buffer).getUint16(0)===0x1f8b){
    const stream=new Blob([buffer]).stream().pipeThrough(new DecompressionStream('gzip'))
    buffer=await new Response(stream).arrayBuffer()
   }
   if(active.get(site)!==e)return
   e.buffer=buffer
   install(e,e.full)
  }catch(error){
   if(active.get(site)!==e)return
   e.failed=true
   console.warn('Using base geometry for '+site.view.name,error)
  }finally{
   clearTimeout(timer)
   invalidate()
  }
 }
 retry.onclick=()=>{
  for(const [s,e] of active)if(e.failed)release(s)
  invalidate()
 }
 function prepare(camera,level,fair,lighting,replacements){
  const high=level==='high',near=[]
  if(fair){
   camera.updateMatrixWorld()
   frustum.setFromProjectionMatrix(matrix.multiplyMatrices(camera.projectionMatrix,camera.matrixWorldInverse))
   for(const site of sites){
    // These lots have a complete replacement shell and their own cameras.
    if(replacements?.has(site.view.name))continue
    // Sites with no underlying fair model need the primary mesh on Low as well.
    if(level==='low'&&!site.view.standalone)continue
    const distance=site.bounds.distanceToPoint(camera.position)
    const keep=active.has(site)
    const composed=camera.position.distanceToSquared(site.eye)<4
    if(!composed&&(distance>(high?165:88)+(keep?18:0)||distance>10&&!frustum.intersectsBox(site.bounds)))continue
    site.priority=composed?-100:distance-(keep?8:0)
    site.full=high&&(composed||distance<(active.get(site)?.full?104:86))
    near.push(site)
   }
   near.sort((a,b)=>a.priority-b.priority)
   near.length=Math.min(near.length,high?5:2)
  }
  let dirty=false
  for(const site of active.keys())if(!near.includes(site)){release(site);dirty=true}
  for(const site of near){
   const e=active.get(site)
   if(!e)request(site,site.full)
   else if(e.full!==site.full&&!e.failed){
    if(e.node){
     try{install(e,site.full)}catch{e.failed=true}
     dirty=true
    }else e.full=site.full
   }
  }
  colors.update(lighting,0)
  const focus=near[0],first=active.get(focus)
  const failed=near.some(s=>active.get(s).failed)
  retry.hidden=!failed
  const message=!focus?'':failed?'Some relief unavailable':
   first.node?focus.view.name+(first.full?' · full':' · reduced'):'Loading '+focus.view.name+'…'
  if(status.textContent!==message)status.textContent=message
  if(dirty)invalidate()
 }
 return {prepare}
}

// Register only in the interactive viewer. The standalone building guide
// reads the same manifest without loading the asset library or Three.js.
if(typeof studyViews!=='undefined'){
 studyViews.push(...architectureList.views)
 studyPhotos.push(...architectureList.photos)
}
