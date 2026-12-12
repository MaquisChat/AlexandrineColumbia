// BC-113 · Boston College's Official Views. The photograph shows the
// three-bay displays, vases, eaves lettering, open upper stage, lanterns
// and a tea garden notice. The sale boards belong to a particular date.
// D1 p.195, 20833–34 confirms free entry and the making and sale of goods.
// The unseen stalls, back garden, colors and dimensions are interpretations.
function japaneseExhibit({T,put,at,heading,block,post,face,rect,line,disk,title,both,pi,beam,cap,gable}){
 // Use the same sections for the flared ventilator roofs and main gate.
 function eaves(x,d,sections){
  function corners([w,depth,z,rise]){
   const pts=[]
   for(const s of both){
    for(const u of [-1,-.5,0,.5])pts.push([x-s*u*w,z+rise*u*u,d+s*depth])
    for(const v of [-1,-.5,0,.5])pts.push([x-s*w,z+rise*v*v,d-s*v*depth])
   }
   return pts
  }
  let a=corners(sections[0])
  for(let k=1;k<sections.length;k++){
   const b=corners(sections[k])
   for(let i=0;i<a.length;i++){
    const j=(i+1)%a.length
    face(0,k===1?'umber':k===2?'trim':'vault',a[i],a[j],b[j],b[i])
   }
   a=b
  }
 }
 function turning(x,d,z,h,r,profile,key,n=12){
  const curve=profile.map(([v,y])=>new T.Vector2(r*v,h*y))
  put(new T.LatheGeometry(curve,n),...at(x,d),z,key,heading)
 }
 // Hollow mouths, flared lips and pale or cloisonné-like bands. BC-113
 // supports the vessel silhouettes but doesn't identify their manufacture.
 function vessel(x,d,z,h,r,j){
  const base=['staff','patina','ivory','glass'][j%4],rim=j%2?'gold':'water'
  const throat=j%3===0?.35:.59
  turning(x,d,z,h,r,[[0,0],[.56,0],[.56,.07],[.78,.15],[1,.48],[.96,.62],[.74,.72],[throat,.79],[throat,.94],[.65,.98],[.65,1],[.5,1],[.24,.68],[0,.66]],base)
  turning(x,d,z,h,r,[[.99,.58],[.978,.62],[.85,.68]],rim)
  if(z<2)turning(x,d,z,h,r,[[.66,.98],[.66,1]],'gold')
 }
 // The central awning and its raised lantern deck. The four outer posts
 // support the gallery, two inner ones divide the front into three openings.
 for(const s of both){
  for(const d of [4.8,16.8]){
   block(s*8.65,d,0,.74,.74,18.5,'oak')
   block(s*8.65,d,.01,1.08,1.08,.54,'stone')
  }
  block(s*4.95,4.8,0,.69,.75,10.4,'oak')
  block(s*4.95,4.8,7.6,1.12,1.1,1.03,'clay')
  block(s*6.85,4.84,8.18,3.55,.57,2.15,'umber')
  title(s>0?'ADMISSION':'WORLDS FAIR',s*6.85,4.48,9.35,3.1,.46,'trim')
  title(s>0?'FREE':'SOUVENIRS',s*6.85,4.48,8.72,3.02,.46,'trim')
  block(s*9.03,10.8,11.5,.17,13,.17,'ivory')
  block(s*9.03,10.8,10.56,.17,13,.17,'ivory')
  for(let i=0;i<4;i++)beam(s*9,4.4+i*3.15,10.62,s*9,7.5+i*3.15,11.45,.09,'ivory')
 }
 block(0,4.78,8.18,9.6,.82,2.14,'patina')
 title('JAPANESE BAZAAR',0,4.31,8.74,8.9,1.05,'trim')
 block(0,10.8,10.18,18.9,13.5,.46,'oak')
 for(const z of [10.53,11.48])block(0,4.12,z,18.85,.26,.16,'stone')
 for(let i=-4;i<4;i++){
  const x=i*2.3
  line(x,4.07,10.61,x+2.3,11.51,.115,'ivory')
  line(x,4.06,11.51,x+2.3,10.61,.115,'ivory')
  rect(x,4.04,10.6,.14,.98,'stone')
 }
 block(0,10.8,16.35,18.5,12.75,2.11,'umber')
 for(let k=0;k<3;k++)for(let i=-4;i<=4;i++){
  const x=i*1.82+.21*(k%2),d=5.15+3.26*k,h=14.1+.48*Math.cos(i*4+k*2)
  post(x,d,h+.43,.035,16.39-h-.43,'oak',.035,5)
  turning(x,d,h-.5,1.14,.49,[[0,0],[.59,0],[.93,.2],[1,.53],[.94,.8],[.58,1],[0,1]],(i+2*k)%4?'bulb':'fabric',8)
  post(x,d,h-.61,.18,.14,'umber')
 }
 eaves(0,10.8,[[11.3,9.4,18,.52],[11.3,9.4,18.29,.52],[11.3,9.4,18.42,.52],[9.2,6.7,18.9,.36],[7.6,4.3,19.74,.19],[7.6,.02,22.58,0]])
 for(const s of both){
  face(0,'umber',[s*7.6,19.68,6.5],[s*7.6,19.68,15.1],[s*7.6,22.6,10.8])
  beam(s*7.42,10.8,22.49,s*8.51,10.8,23.07,.15,'oak')
 }
 block(0,10.8,22.42,16.3,.72,.42,'iron')
 block(0,10.8,22.88,16.6,.82,.16,'trim')
 // Shallow curved pediment over the central ridge of the street eave.
 for(let k=-8;k<8;k++){
  const a=k*.32,b=a+.32,h=x=>19.5-.19*x*x
  face(1.34,'oak',[a,18.17],[b,18.17],[b,h(b)],[a,h(a)])
  line(a,1.30,h(a),b,h(b),.14,'trim')
 }
 disk(0,1.26,18.88,.32,'gold')
 // Hipped retail wings, deep display windows, simple cloth shades and
 // timber louvres. Each opening frames a different group of vessels.
 for(const s of both){
  const x=s*23
  block(x,42,.04,20,74,.24,'walk')
  block(x+s*9.74,42,0,.5,74,10.2,'umber')
  block(x,9.9,.25,19.9,.44,10,'oak')
  block(x,7.55,.28,20,4.5,1.01,'oak')
  block(x,7.5,1.25,20.4,5.1,.24,'ivory')
  block(x,7.7,8.34,20.1,5.3,1.73,'oak')
  title('JAPANESE BAZAAR',x,4.99,8.73,9.8,.86,'ivory')
  for(let i=0;i<4;i++){
   const u=x+6.39*(i-1.5)
   block(u,7.45,1.37,.87,4.66,7.05,'clay')
   for(let n=0;n<11;n++)rect(u,5.085,1.5+n*.61,.83,.064,'stone')
  }
  for(let i=-1;i<=1;i++){
   const u=x+6.39*i
   face(4.86,'trim',[u-2.94,7.83],[u,7.54],[u+2.94,7.83],[u+2.94,8.4],[u-2.94,8.4])
   for(let k=-1;k<=1;k++){
    const j=4+i*3+k+(s>0?2:0)
    vessel(u+k*1.72,k===0?7.7:6.48,1.49,k===0?3.6+i*.5:1.7+j%3*.48,k===0?.98:.72,j)
   }
  }
  // Gable running perpendicular to the street, lowered hipped porch.
  gable(x,9.2,10.04,22,10,1.83,'vault')
  for(const dir of both){
   const u=x+10.7*dir
   face(0,'vault',[x,15.65,8],[u,10.2,8],[u,10.2,80],[x,15.65,80])
   block(x+dir*9.53,45,9.51,.54,70,.63,'oak')
   line(x,7.86,15.6,u,10.18,.29,'trim')
  }
  face(8,'umber',[x-10.6,10.15],[x+10.6,10.15],[x,15.62])
  for(let i=0;i<11;i++)rect(x,7.95,11.96+i*.3,13.8-i*1.17,.12,'soffit')
  block(x,44,15.48,.56,72,.44,'iron')
  for(const d of [19,66]){
   block(x,d,13.75,7.1,7.3,2.61,'umber')
   block(x,d,16.29,8.11,8.5,.48,'stone')
   for(const dx of both)for(const dd of both)block(x+dx*3,d+dd*3,16.77,.42,.42,3.88,'oak')
   block(x,d-3.39,18,7.32,.19,.16,'oak')
   for(let j=-2;j<=2;j++)rect(x+1.4*j,d-3.5,16.77,.125,1.27,'oak')
   eaves(x,d,[[5.37,5.37,20.5,.46],[5.37,5.37,20.76,.46],[5.37,5.37,20.9,.46],[3,3,21.87,.2],[.01,.01,25.23,0]])
   post(x,d,25,.105,7,'oak')
  }
  for(let j=0;j<4;j++){
   const d=19+16.2*j
   block(x-s*9.5,d-7.8,.28,.61,.64,9.6,'oak')
   block(x,d+7.7,.28,19.64,.36,9.82,'clay')
   block(x-s*7.1,d,.28,3.45,12.1,2.6,'umber')
   block(x-s*7.1,d,2.88,3.8,12.53,.25,'ivory')
   for(let n=-1;n<=1;n++)vessel(x-s*7.1,d+3*n,3.13,1.65+.32*(j%3)+.2*n,.68+.13*n,1+n+j)
  }
 }
 // Sign translated to the court axis for a clear route past both displays.
 for(const s of both)post(s*8.6,82,0,.31,10,'oak')
 block(0,82,8,18,.58,2.3,'ivory')
 title('JAPANESE TEA GARDEN',0,81.62,8.6,16.4,1.16,'oak')
 block(0,177,0,65,34,11,'clay')
 gable(0,177,11,66,36,7,'vault')
 for(const s of both){
  const x=s*21
  for(const d of [96,117,138]){
   post(x,d,0,.39,2.46,'oak')
   post(x,d,2.46,2.9,.24,'clay',2.9,12)
   for(const dir of both){
    block(x,d+dir*4,.05,6,1.4,1.41,'oak')
    post(x+dir,d,2.7,.22,.38,'ivory',.29,10)
    cap(x+dir*8,d+6,0,2.95,3.7,'leaf')
   }
  }
 }
}
