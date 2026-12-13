// The album leaf and the corresponding modeled viewpoint stay together when
// exported. A photograph verifies visible features, seldom floor coordinates.
function planPhotographedRooms(fair){
 const {publicHalls,manufactures}=fair.navigation
 const routes=fair.grounds.routes
 const tour=fair.navigation.photoTour=[]
 const extra=new Map()
 // Insert intermediate vertices in an existing straight aisle. The original
 // endpoints and intersections remain untouched, including the main junction.
 function register(paths,p,level=false){
  const [u,v]=p
  for(const path of paths){
   if(path.some(([x,y])=>x===u&&y===v))return
   for(let j=1;j<path.length;j++){
    const [x,y]=path[j-1],[a,b]=path[j]
    const t=((u-x)*(a-x)+(v-y)*(b-y))/((a-x)**2+(b-y)**2)
    if(t>0&&t<1&&Math.hypot(x+t*(a-x)-u,y+t*(b-y)-v)<.001){
     path.splice(j,0,level?[u,v,0]:p)
     return
    }
   }
  }
  throw Error('Exhibit outside aisle at '+p)
 }
 fair.revision=16
 for(const plate of exhibitionPhotos){
  const {kind,id,title,eye,target,via,note,...data}=plate
  fair.photos.push({id,title,...data,exhibition:!!kind})
  if(!kind)continue
  const ml=kind==='manufactures'
  const room=ml?{x:manufactures.center[0],y:manufactures.center[1],angle:0,interior:'Manufactures_Stands',name:'Manufactures'}:
   publicHalls.rooms.find(h=>h.kind===kind)
  const at=hallFrame(room),p=at(...eye),view=at(...target)
  if(ml)register([manufactures.routes[0],manufactures.routes[2]],p,true)
  else{
   if(via){
    // A single branch serves successive displays along the same side aisle.
    if(!extra.has(kind)){
     const branch={name:room.name+' · fruit displays',width:14,points:[],photoHall:room.interior}
     routes.push(branch)
     extra.set(kind,branch)
    }
    const branch=extra.get(kind)
    for(const v of via){
     const [x,y]=at(...v)
     if(!branch.points.some(([a,b])=>a===x&&b===y))branch.points.push([x,y])
    }
   }
   register(routes.filter(r=>r.interior===room.interior||r.photoHall===room.interior).map(r=>r.points),p)
   if(!room.records.includes(id))room.records.push(id)
  }
  const stop=plate.stop
  if(stop!=='S'+fair.stops.length||plate.hall!==room.name)throw Error('Photo tour layout mismatch at '+id)
  const refs=[id,...(ml?[eye[1]<0?'D1-228':'D1-229']:room.records.filter(key=>!key.startsWith('PH-')))]
  fair.stops.push([stop,title,...p,5.5,...view,target[2],note])
  fair.interactions.push({id:'coh.inspect.'+stop,stop,target:'coh.'+room.interior,radius:14,records:refs})
  tour.push({stop,kind,hall:room.name,photo:id,original:plate.record,sourceImage:plate.url})
 }
}
planPhotographedRooms(FAIR)
