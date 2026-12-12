// Search-Light, Roof of Manufactures and Liberal Arts Building (album image 57).
// Interpretive scale from the attendant. The pale reflector is set well back
// from the fine vertical lines across the face. No illumination is baked in.
function buildRoofLamp({T,box,put,drum,rod},x,y,z,angle){
 const {PI,cos,sin,sqrt}=Math
 const c=cos(angle),s=sin(angle),axis=4.97,pitch=.24,cp=cos(pitch),sp=sin(pitch)
 const point=(u,v,h)=>[x+c*u-s*v,y+s*u+c*v,z+h]
 const head=(u,v,h)=>point(u*cp-h*sp,v,axis+u*sp+h*cp)
 const place=(g,u,v,h,key)=>put(g.rotateZ(pitch),...head(u,v,h),key,angle)
 const sides=[-1,1]
 // Four parallel sleepers, the flared iron foot and the rotating platform.
 for(const v of [-1.68,-.56,.56,1.68])box(...point(0,v,0),4.56,1.108,.47,'umber',angle)
 drum(x,y,z+.47,2.13,.13,'bronze',2.13,24)
 drum(x,y,z+.60,1.97,.55,'iron',1.82,24)
 drum(x,y,z+1.15,1.91,.10,'bronze',1.91,24)
 drum(x,y,z+1.25,1.99,.38,'iron',1.99,24)
 for(let i=0;i<8;i++){
  const a=(i+.5)*PI/4
  const [e,n,h]=point(2.026*cos(a),2.026*sin(a),.6)
  drum(e,n,h,.09,.105,'iron',.09,6)
 }
 for(let j=0;j<4;j++){
  const a=j*PI/2
  put(new T.BoxGeometry(.107,.344,.702).rotateZ(.26),
   ...point(1.906*cos(a),1.906*sin(a),.87),'bronze',angle+a)
 }
 for(const sign of sides){
  const v=sign*2.52
  // Flat, curved arms on the outside of the drum terminate in pivot bosses.
  const path=new T.Shape()
  const arm=[[1.14,1.39],[1.94,1.35],[2.22,1.61],[2.59,2.94],[2.7,4.08],
   [2.67,axis],[2.35,axis],[2.34,4.22],[2.22,3.14],[1.8,1.96],[1.14,1.69]]
  arm.forEach(([r,h],i)=>i?path.lineTo(sign*r,h):path.moveTo(sign*r,h))
  path.closePath()
  const g=new T.ExtrudeGeometry(path,{depth:.44,bevelEnabled:false})
  g.setIndex(Array.from({length:g.attributes.position.count},(_,i)=>i))
  put(g.translate(0,0,-.22).rotateY(PI/2),x,y,z,'iron',angle)
  const pivot=(a,b,r,key,n)=>{
   const hub=new T.CylinderGeometry(r,r,b-a,n).rotateX(PI/2)
   put(hub,...point(0,sign*(a+b)/2,axis),key,angle)
  }
  pivot(2.15,2.69,.335,'iron',14)
  pivot(2.69,2.77,.233,'bronze',12)
  pivot(2.77,2.84,.119,'iron',6)
  box(...point(.53,v*.39,1.63),.73,.4,.23,'bronze',angle)
  rod(...point(.6,v*.39,1.86),...point(.98,v*.46,2.12),.052,.065,'iron')
  put(new T.TorusGeometry(.24,.032,4,12).rotateX(PI/2),...point(.98,v*.46,2.12),'bronze',angle)
  for(const a of [0,PI/2])box(...point(.98,v*.46,2.10),.46,.036,.04,'bronze',angle+a)
 }
 box(...point(1.975,0,1.31),.06,.54,.26,'gilt',angle)
 box(...point(2.011,0,1.34),.026,.46,.2,'bronze',angle)

 // Positive axial distances point out of the lamp. Reverse the order of
 // the inner profile to make the open drum visible from the front.
 function shell(profile,key){
  const section=profile.map(([u,r])=>new T.Vector2(r,u))
  place(new T.LatheGeometry(section,24).rotateZ(-PI/2),0,0,0,key)
 }
 shell([[-1.89,0],[-1.85,1.69],[-1.63,2.1],[-1.49,2.21],[1.78,2.25]],'iron')
 shell([[1.82,2.15],[-1.35,2.11],[-1.44,1.98]],'iron')
 shell([[-1.41,2.02],[-1.6,1.44],[-1.72,.81],[-1.78,0]],'lantern')
 shell([[-1.54,2.18],[-1.49,2.27],[-1.34,2.27],[-1.32,2.195]],'bronze')
 shell([[1.62,2.24],[1.64,2.31],[1.8,2.31],[1.86,2.28],[1.86,2.14],[1.76,2.14]],'bronze')
 for(let j=0;j<10;j++){
  const a=2*PI*j/10
  place(new T.BoxGeometry(.06,.078,.078),1.876,2.213*sin(a),2.213*cos(a),'iron')
 }
 place(new T.BoxGeometry(1.06, .26, .94),-.37,0,2.22,'iron')
 place(new T.BoxGeometry(1.18, .08,1.05),-.37,0,2.37,'bronze')
 place(new T.BoxGeometry(.97,.41,.89),.61,0,-2.28,'iron')
 for(const sign of sides){
  // Paired tie rods and small ears beside the front flange.
  for(const h of [-.32,.32]){
   rod(...head(.09,2.28*sign,h),...head(1.72,2.28*sign,h),.045,.045,'bronze')
   place(new T.BoxGeometry(.19,.22,.15),1.68,2.26*sign,h,'iron')
   place(new T.BoxGeometry(.16,.19,.16),.1,2.24*sign,h,'iron')
  }
  rod(...head(-.45,.77*sign,-2.01),...head(-.14,0,-.06),.044,.027,'iron')
 }
 // Fine front divisions, with a small luminous point at the center.
 for(let i=-5;i<=5;i++){
  const v=i*.377
  place(new T.BoxGeometry(.019,2*sqrt(2.17**2-v*v),.014),1.785,v,0,'iron')
 }
 rod(...head(-1.7,0,0),...head(-.1,0,0),.04,.045,'iron')
 place(new T.CylinderGeometry(.125,.125,.36,8).rotateZ(PI/2),-.18,0,0,'bronze')
 place(new T.SphereGeometry(.108,8,5),.022,0,0,'bulb')
}
