// Display-only quality levels. Movement, authored materials, source records
// and the model exported for Blender are independent of the active preset.
function makeGraphics({renderer,sun,reflection,model,ft,hallLights,wildWest,publicHalls,touch}){
 const levels={
  low:      {ratio:.78,pixels:1100000,shadow:0,   lamps:2,margin:180},
  balanced: {ratio:1.1,pixels:1800000,shadow:1024,lamps:4,margin:420},
  high:     {ratio:touch?1.25:1.6,pixels:touch?2100000:4500000,shadow:touch?2048:4096,lamps:6,margin:Infinity}
 }
 let level=levels.balanced
 // Measure from the outside of each shell, in feet. Leave a generous
 // approach visible through the doors. Never hide the building exteriors.
 const [east,north]=wildWest.center
 const riders={e:east,n:north,w:794,d:794,h:550,groups:['Wild_West_Review']}
 const rooms=[
  riders,
  ...publicHalls.rooms.map(({x,y,angle,w,d,interior})=>{
   const c=Math.abs(Math.cos(angle)),s=Math.abs(Math.sin(angle))
   return {e:x,n:y,w:(w*c+d*s)/2,d:(w*s+d*c)/2,h:165,groups:[interior]}
  }),
  {e:65,n:1138.5,w:393.5,d:843.5,h:237.6,
   groups:['Columbia_Avenue','Roof_Elevators','Meneely_Chime','Manufactures_Galleries','Manufactures_Stands']},
  {e:-832,n:645,w:172.5,d:350,h:169,
   groups:['Electricity_Interior','Electric_Tower','Electrical_Exhibits','Bell_Telephone']},
  {e:-1050,n:0,w:130,d:130,h:220,groups:['Administration_Rotunda']}
 ]
 for(const room of rooms){
  room.nodes=model.children.filter(g=>room.groups.includes(g.name)||
    (room.groups.includes('Columbia_Avenue')&&g.name.startsWith('Exhibit_')))
  room.culled=false
 }

 function resize(width=window.innerWidth,height=window.innerHeight){
  const ratio=Math.min(window.devicePixelRatio||1,level.ratio,
   Math.sqrt(level.pixels/Math.max(1,width*height)))
  if(renderer.getPixelRatio()!==ratio)renderer.setPixelRatio(ratio)
 }

 function apply(name){
  if(!Object.hasOwn(levels,name))throw new RangeError('Unknown graphics preset '+name)
  level=levels[name]
  resize()
  hallLights.forEach((lamp,i)=>{lamp.visible=i<level.lamps})
  reflection.visible=name==='high'

  // Three r180 retains the allocated shadow target when mapSize changes.
  // Release it first and let the next pass allocate one at the chosen size.
  const shadow=sun.shadow
  const size=Math.min(level.shadow,renderer.capabilities.maxTextureSize)
  if(shadow.map&&(!size||shadow.map.width!==size||shadow.map.height!==size)){
   shadow.map.dispose()
   shadow.map=null
  }
  if(size)shadow.mapSize.set(size,size)
  sun.castShadow=renderer.shadowMap.enabled=size>0
  renderer.shadowMap.autoUpdate=false
  renderer.shadowMap.needsUpdate=size>0
 }

 function visibleAt(room,e,n,h){
  return Math.max(Math.abs(e-room.e)-room.w,Math.abs(n-room.n)-room.d,h-room.h)<=level.margin
 }
 function reviewVisible(p){return visibleAt(riders,p.x/ft,-p.z/ft,p.y/ft)}
 function render(scene,camera,inArena=false,replaced=[]){
  const p=camera.position,e=p.x/ft,n=-p.z/ft,h=p.y/ft
  const reflect=reflection.visible,hidden=[]
  try{
   // Hide placeholders only while drawing, including the planar reflection.
   // History, exports and picking always see the original group graph.
   for(const node of replaced)if(node.visible){hidden.push(node);node.visible=false}
   if(replaced.length&&level!==levels.high)reflection.visible=false
   // The tracking lenses are enclosed by the grandstand and scene cloth.
   // Skip the distant campus and its reflector during these shots only.
   if(inArena){
    reflection.visible=false
    for(const g of model.children)if(g.visible&&!g.name.startsWith('Wild_West_')){
     hidden.push(g)
     g.visible=false
    }
   }
   if(Math.abs(e-65)<371&&Math.abs(n-1138.5)<740&&h<62)reflection.visible=false
   for(const room of rooms){
    const cull=!visibleAt(room,e,n,h)
    if(cull!==room.culled){
     if(renderer.shadowMap.enabled)renderer.shadowMap.needsUpdate=true
     room.culled=cull
    }
    if(cull)for(const g of room.nodes){
     if(g.visible){
      hidden.push(g)
      g.visible=false
     }
    }
   }
   renderer.render(scene,camera)
  }finally{
   reflection.visible=reflect
   for(const g of hidden)g.visible=true
  }
 }
 return {apply,resize,render,reviewVisible}
}
