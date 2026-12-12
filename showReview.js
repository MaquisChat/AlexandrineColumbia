// The Chicago programme names the Grand Review. These companies, gait,
// livery and choreography are an interpretation, with no individual likenesses.
function buildShowReview({T,ft,mats,current},show){
 const {center:[e,n],angle,arena:{spring},review}=show
 const {teams,lanes,ranks,turn,stride,speed}=review
 const stage=new T.Group()
 stage.name='Grand_Review'
 stage.position.set(e*ft,0,-n*ft)
 stage.rotation.y=angle
 stage.scale.setScalar(ft)
 current().add(stage)
 const pi=Math.PI,straight=turn-spring
 const pairs=[],sources=[]
 const leadY=2
 const canvas=document.createElement('canvas')
 canvas.width=canvas.height=64
 const ctx=canvas.getContext('2d'),shade=ctx.createRadialGradient(32,32,0,32,32,32)
 shade.addColorStop(0,'#352016ad')
 shade.addColorStop(.63,'#4d331a63')
 shade.addColorStop(1,'#66442300')
 ctx.fillStyle=shade
 ctx.fillRect(0,0,64,64)
 const shadowMap=new T.CanvasTexture(canvas)
 shadowMap.colorSpace=T.SRGBColorSpace
 const shadow=new T.Mesh(new T.PlaneGeometry(10,4.7).rotateX(-pi/2),
  new T.MeshBasicMaterial({map:shadowMap,transparent:true,depthWrite:false}))
 shadow.name='Contact'
 shadow.position.y=.055
 for(let t=0;t<teams;t++)for(let rank=0;rank<ranks;rank++)for(const [file,r] of lanes.entries()){
  const i=pairs.length,style=i%12,tag='Review_'+String(i+1).padStart(2,'0')
  const horse=sources[style]?cloneShowRider(sources[style]):makeShowRider(T,mats,style)
  const mesh=horse.children[0]
  horse.name=tag
  mesh.name=tag+'_mount'
  // The sun's shadow map is cached when stationary. Move a soft contact
  // shadow with each horse, avoiding a frozen silhouette on the sand.
  mesh.castShadow=false
  for(const bone of mesh.skeleton.bones)bone.name=tag+'_'+bone.userData.joint
  if(!sources[style]){
   horse.add(shadow.clone())
   sources[style]=horse
  }
  stage.add(horse)
  // Share a lap duration between both files. Match stride rate to distance
  // in each lane, avoiding overtakes and jumps at the straight/arc joins.
  const length=2*(straight+pi*r)
  const lap=2*(straight+pi*(lanes[0]+lanes[1])/2)/speed
  const offset=length*t/teams+turn-leadY-rank*16+file*4
  pairs.push({horse,length,r,offset,velocity:length/lap,phase:i*2.4})
 }
 // Use the lead horse as a moving reference frame. Camera coordinates
 // in the plan are measured at time zero in the same feet as the arena.
 const {eye,target}=review.tracking
 function track(camera){
  const lead=pairs[0].horse,yaw=lead.rotation.y+pi/2,c=Math.cos(yaw),s=Math.sin(yaw)
  function point([x,y,z]){
   const dx=x-lanes[0],dy=y-leadY
   const [east,north]=show.at(lead.position.x+c*dx-s*dy,-lead.position.z+s*dx+c*dy)
   return new T.Vector3(east*ft,z*ft,-north*ft)
  }
  camera.position.copy(point(eye))
  camera.lookAt(point(target))
 }
 function procession(seconds,camera){
  for(const {horse,length,r,offset,velocity,phase} of pairs){
   const distance=seconds*velocity,d=(distance+offset)%length
   const half=length/2,side=d<half?1:-1,u=d%half
   const bend=Math.max(0,u-straight)/r
   const x=side*r*Math.cos(bend)
   const y=side===1?turn-Math.min(u,straight)-r*Math.sin(bend):spring+Math.min(u,straight)+r*Math.sin(bend)
   horse.position.set(x,0,-y)
   horse.rotation.y=-pi/2-(side===1?0:pi)-bend
   poseShowRider(horse,phase+distance*2*pi/stride)
  }
  if(camera)track(camera)
 }
 const performance=createPerformance(T,mats,stage,show,pairs,shadow,ft,procession)
 let programme=false
 function setProgramme(enabled){
  programme=enabled
  if(!enabled)performance.reset()
 }
 function update(seconds,camera,locked){
  if(programme)performance.update(seconds,camera,locked)
  else procession(seconds,camera)
 }
 update(0)
 // Capture a bounded take starting at the Scout frame, leaving the full
 // procedural circuit in the browser. Key only varying local TRS channels.
 function clip(frame,fps,shot,follow){
  const camera=follow?shot:null
  const take=programme?performance.take(frame,fps):null
  // Freeze the chosen act. Its last sample may coincide with a cut.
  update(frame/fps,camera,take)
  if(take)Object.assign(shot.userData,{programmeCue:take.cue.number,takeFrames:take.frames,leadName:performance.lead})
  const times=[],channels=[]
  const nodes=[]
  stage.traverseVisible(node=>{
   if(node.parent===stage||node.isBone||/_(Front|Rear)$/.test(node.name))nodes.push(node)
  })
  if(camera)nodes.push(camera)
  const prior=new T.Quaternion()
  for(const node of nodes){
   for(const key of ['position','quaternion'])channels.push({node,key,values:[]})
  }
  try{
   for(let i=0;i<=(take?.frames??review.takeSeconds*fps);i++){
    times.push((frame+i)/fps)
    update(times[i],camera,take)
    for(const {node,key,values} of channels){
     const j=values.length
     node[key].toArray(values,j)
     // Keep adjacent quaternions on the same hemisphere across the seam.
     if(key==='quaternion'&&j&&node[key].dot(prior.fromArray(values,j-4))<0)
      for(let k=j;k<j+4;k++)values[k]*=-1
    }
   }
  }finally{update(frame/fps,camera)}
  const tracks=[]
  for(const {node,key,values} of channels){
   const size=key==='position'?3:4
   if(values.every((v,i)=>v===values[i%size]))continue
   const Track=size===3?T.VectorKeyframeTrack:T.QuaternionKeyframeTrack
   tracks.push(new Track(node.uuid+'.'+key,times,values))
  }
  return new T.AnimationClip(take?'Programme '+take.cue.number:'Grand Review',-1,tracks)
 }
 return {update,clip,setProgramme,cueAt:performance.cueAt}
}
