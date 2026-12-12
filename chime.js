// Columbia Avenue clock and chime. ML-TOWER shows the arched crossing,
// cylindrical turrets, paired belfry arches, luminous dial and lamp rings.
// D1 entry 565 identifies the bell exhibitor. Dimensions, the other three
// elevations, bell arrangement, colors and the time on the dial are inferred.
function buildChime({T,box,drum,put},x,y){
 const pi=Math.PI,pair=[-1,1],corners=[0,pi/2,pi,3*pi/2]
 // Work in an elevation, u measured toward the viewer's right, v outward.
 function elevation(cx,cy,a){
  const c=Math.cos(a),s=Math.sin(a)
  const at=(u,v)=>[cx+c*u+s*v,cy+s*u-c*v]
  const slab=(u,v,z,w,d,h,m='staff')=>box(...at(u,v),z,w,d,h,m,a)
  const fit=(g,u,v,z,m)=>put(g,...at(u,v),z,m,a)
  function ring(u,v,z,r,w,material,arc=2*pi,n=32){
   fit(new T.RingGeometry(r,r+w,n,1,0,arc),u,v,z,material)
  }
  function disc(u,v,z,r,material,n=28){
   fit(new T.CircleGeometry(r,n),u,v,z,material)
  }
  // A solid spandrel with an open passage, also used for belfry openings.
  function arch(u,v,z,r,h,d,m,steps=12){
   const shape=new T.Shape()
   shape.moveTo(-r,0)
   for(let j=1;j<=steps;j++){
    const t=pi*j/steps
    shape.lineTo(-r*Math.cos(t),r*Math.sin(t))
   }
   shape.lineTo(r,h);shape.lineTo(-r,h);shape.closePath()
   const g=new T.ExtrudeGeometry(shape,{depth:d,bevelEnabled:false})
   g.setIndex(Array.from({length:g.attributes.position.count},(_,i)=>i))
   fit(g,u,v-d,z,m)
  }
  return {at,slab,fit,ring,disc,arch}
 }
 function cupola(cx,cy,z,r,h,n){
  const cap=new T.SphereGeometry(1,n,6,0,2*pi,0,pi/2)
  put(cap.scale(r,h,r),cx,cy,z,'staff')
 }
 function globe(cx,cy,z,r,m='bulb'){
  put(new T.SphereGeometry(r,8,4),cx,cy,z,m)
 }
 // Four round piers keep the central 38 feet of both avenues clear.
 for(const sx of pair)for(const sy of pair){
  const cx=x+25*sx,cy=y+25*sy
  for(const [z,r,h,top,m] of [
   [0,6,2,6,'stone'],[2,5.95,1.2,5.4,'trim'],[3.2,5.35,34.8,5.25,'staff'],
   [9,5.47,.65,5.47,'ivory'],[37,5.5,.55,5.5,'gilt'],[38,5.4,1.5,6,'stone'],
   [39.5,6,1,6,'trim'],[40.5,5.55,4,5.55,'ivory'],[44.5,6,1,6,'gilt'],
   [45.5,6,1,5.4,'trim'],[46.5,5.4,.6,5.4,'stone'],[57,5.35,1.25,6,'trim'],
   [58.25,6,.65,6,'gilt'],[58.9,5.85,.95,5.4,'ivory']
  ])drum(cx,cy,z,r,h,m,top,16)
  for(const a of corners){
   const {slab,disc}=elevation(cx,cy,a)
   slab(0,5.22,23,1.28,.27,6.4,'vault')
   disc(0,5.37,29.4,.68,'vault',10)
   slab(0,5.33,22.5,1.9,.35,.5,'ivory')
   slab(0,5.34,32,.85,.15,1.7,'gilt')
  }
  // Open cylindrical lanterns at the four corners.
  for(let j=0;j<8;j++){
   const {slab,arch}=elevation(cx,cy,j*pi/4)
   slab(1.96,4.73,47,.94,.92,10.3,'trim')
   slab(1.96,4.73,54.75,1.19,1.15,.57,'gilt')
   slab(1.96,5.02,40.5,.5,.59,4,'patina')
   arch(0,5.05,55.2,1.58,1.95,.86,'staff',6)
  }
  cupola(cx,cy,59.8,5.4,3.7,16)
  drum(cx,cy,63.3,.72,2,'gilt',.22,8)
  globe(cx,cy,65.25,.63,'gold')
 }

 // A groin vault spans the crossing. Each quarter ends on the two
 // diagonals instead of closing either axis with a barrel end wall.
 for(const a of corners){
  const {slab,fit,arch,ring,disc}=elevation(x,y,a)
  const soffit=new T.PlaneGeometry(1,1,24,1),pos=soffit.attributes.position
  for(let i=0;i<pos.count;i++){
   const t=pi*pos.getX(i),u=19*Math.sin(t)
   pos.setXYZ(i,u,26+19*Math.cos(t),pos.getY(i)>0?Math.abs(u):25)
  }
  soffit.computeVertexNormals()
  fit(soffit,0,0,0,'vault')
  arch(0,25.5,26,19,21,1.1,'staff',24)
  for(const v of [19.35,22.5,25.55]){
   ring(0,v,26,18.76,1.05,'trim',pi,24)
   ring(0,v+.03,26,18.55,.22,'gilt',pi,24)
  }
  for(const side of pair){
   // Square pilasters occupy the flat returns of the round shafts.
   slab(20.5*side,23,0,3,5,47)
   slab(20.5*side,25.6,1,2.9,.55,24,'ivory')
   slab(20.5*side,25.6,23.8,3,.8,1.5,'trim')
   slab(20.5*side,25.6,25.3,3,.8,.7,'gilt')
   disc(16.35*side,25.58,42.4,1.88,'ivory',14)
   ring(16.35*side,25.61,42.4,1.65,.3,'gilt',2*pi,14)
   disc(16.35*side,25.63,42.4,1.05,'trim',8)
  }
  for(const [z,h,m] of [[46.5,.65,'gilt'],[47.15,3.8,'ivory'],[50.95,.75,'gilt'],[51.7,1.35,'trim']])
   slab(0,24,z,42,4.7,h,m)
  for(let i=-5;i<=5;i++){
   const u=i*3.65
   slab(u,26.5,47.3,.48,.52,3.55,'trim')
   disc(u+1.8,26.4,49,.94,'trim',12)
   disc(u+1.8,26.46,49,.46,'gold',8)
  }
  slab(0,25.7,42.8,2.6,1.4,4.1,'stone')
  // Paired open arches above the crossing plinth.
  for(const side of pair){
   slab(9.8*side,19,54,6,.44,4.4,'patina')
   slab(9.8*side,19.3,54.2,5.4,.4,4,'vault')
   arch(9.6*side,19.3,67,7.75,10,3.4,'staff')
   ring(9.6*side,19.34,67,7.77,.68,'ivory',pi,16)
   ring(9.6*side,19.37,67,8.45,.22,'gilt',pi,16)
  }
  for(const u of [-18,0,18]){
   slab(u,17.4,60,3.35,3.7,17)
   slab(u,19.4,61,1.52,.48,14,'trim')
   slab(u,19.5,74.5,2.6,.72,1.2,'ivory')
   slab(u,19.5,75.7,2.6,.72,.45,'gilt')
  }
 }
 for(const [z,w,h,m] of [
  [47,49,5,'staff'],[52,39,1,'trim'],[53,37.8,6,'staff'],[59,40,1.5,'stone'],
  [60.5,39.5,.5,'gilt'],[76.8,42,1.1,'trim'],[77.9,40,.65,'gilt'],
  [78.55,38,1,'ivory'],[79.55,35,14,'staff'],[93.55,38,.7,'gilt'],[94.25,39,1.3,'trim']
 ])box(x,y,z,w,w,h,m)
 // The chime behind the lower openings is representative, with a
 // suspension rail and four cast profiles visible from avenue level.
 for(const a of corners){
  const {slab,at}=elevation(x,y,a)
  slab(0,11,75.4,24,1.25,1.4,'oak')
  const [e,n]=at(8,11)
  for(const [z,r,h,top,m] of [[64,3.5,.55,3.4,'gilt'],[64.55,3.38,1.8,2.42,'bronze'],
    [66.35,2.42,4,1.9,'bronze'],[70.35,1.9,1,1,'gilt'],[71.3,.43,4.2,.43,'iron']])
   drum(e,n,z,r,h,m,top,12)
  globe(e,n,63.75,.54,'gilt')
 }

 // Painted marks on a raised dial. Model the Roman numerals and hands
 // as geometry so the four faces survive export without a font or decal.
 for(const a of corners){
  const {slab,ring,fit,disc}=elevation(x,y,a)
  for(const side of pair){
   slab(side*15.9,17.8,79.55,2.2,1.3,14,'ivory')
   slab(side*15.9,18.4,80,1.1,.55,13,'trim')
   slab(side*15.9,18.4,92.25,2.5,.8,1.3,'gilt')
   slab(side*10.9,17.61,81.2,5.8,.46,10.6,'ivory')
   slab(side*10.9,17.94,81.7,4.85,.28,9.6,'staff')
  }
  const z=86.6
  fit(new T.CylinderGeometry(6.36,6.36,.98,36).rotateX(pi/2),0,17.94,z,'bronze')
  disc(0,18.5,z,5.87,'lantern',48)
  ring(0,18.56,z,5.71,.58,'gold',2*pi,48)
  ring(0,18.58,z,3.52,.09,'gilt')
  const numerals=['XII','I','II','III','IIII','V','VI','VII','VIII','IX','X','XI']
  function stroke(t,u,v,U,V,width,key,depth=18.64){
   const g=new T.PlaneGeometry(Math.hypot(U-u,V-v)+.04,width)
   const b=(u+U)/2,h=(v+V)/2
   fit(g.rotateZ(Math.atan2(V-v,U-u)-t),b*Math.cos(t)+h*Math.sin(t),depth,
     z+h*Math.cos(t)-b*Math.sin(t),key)
  }
  for(let j=0;j<60;j++){
   const t=j*pi/30
   stroke(t,0,j%5===0?5.08:5.28,0,5.57,j%5===0?.16:.07,'iron')
   if(j%5)continue
   const text=numerals[j/5]
   for(let k=0;k<text.length;k++){
    const u=.53*(k-(text.length-1)/2)
    if(text[k]==='I')stroke(t,u,3.82,u,4.95,.125,'iron')
    else for(const sign of pair)stroke(t,u+.225*sign,4.95,u-(text[k]==='X'?.225*sign:0),3.82,.13,'iron')
   }
  }
  stroke(pi/3,0,-.74,0,3.8,.17,'iron',18.7)
  stroke(-11*pi/36,0,-.5,0,2.8,.3,'iron',18.73)
  disc(0,18.76,z,.46,'gold',12)
  disc(0,18.78,z,.2,'iron',10)
 }
 // Upper open lantern, parapet, partial dome and perforation studies.
 for(let i=0;i<12;i++){
  const {slab,arch,ring,disc}=elevation(x,y,i*pi/6)
  slab(-4.05,15.1,95.5,1.75,1.9,22.3)
  slab(-4.05,15.6,96,2.4,2,1.6,'ivory')
  slab(-4.05,15.6,110.7,2.45,2,1.1,'gilt')
  arch(0,16.05,111,3.33,6.6,1.9,'staff',8)
  ring(0,16.07,111,3.33,.42,'ivory',pi,10)
  slab(0,16.45,122.4,3.55,.42,.95,'vault')
  disc(0,16.67,123.4,1.79,'vault',10)
  ring(0,16.72,123.4,1.78,.43,'trim',pi,10)
 }
 drum(x,y,116.7,16.65,2.4,'ivory',17,24)
 drum(x,y,119.1,17.5,.68,'gilt',17.5,24)
 drum(x,y,119.78,17.8,1.32,'trim',17.3,24)
 cupola(x,y,121,16.75,11,24)
 drum(x,y,131.6,1.24,1.7,'gilt',.5,12)
 globe(x,y,134.1,.93,'gold')
 // Interpret the halo and smaller string as suspended festoons.
 for(const [r,h,count] of [[36,121,40],[28,95.45,28]]){
  put(new T.TorusGeometry(r,.24,5,count).rotateX(pi/2),x,y,h,'gilt')
  for(let j=0;j<count;j++){
   const t=2*pi*j/count
   const {slab,at}=elevation(x,y,t)
   if(j%(count===40?5:7)===0)slab(0,r*.68,h-.24,.36,r*.7,.4,'bronze')
   slab(0,r,h-2.65,.115,.115,2.6,'iron')
   const light=new T.OctahedronGeometry(.69)
   light.setIndex(Array.from({length:light.attributes.position.count},(_,i)=>i))
   put(light,...at(0,r),h-3,'bulb')
  }
 }
}
