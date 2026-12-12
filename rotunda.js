// D1, lines 20612–20628. Local origin at the rotunda center, measured in feet.
// Keep both the level floor and the passage continuous with the court promenade.
function makeRotunda({T,box,drum,rod,put,pillar,facade},x){
 const pi=Math.PI
 const ring=(r,z,t,key='gilt')=>put(new T.TorusGeometry(r,t,6,80).rotateX(Math.PI/2),x,0,z,key)
 function annulus(outer,inner,z,h,n,key){
  // Closed trim course with a clear bore for interior cameras.
  const profile=[[inner,0],[inner,h],[outer,h],[outer,0],[inner,0]]
  const g=new T.LatheGeometry(profile.map(([r,y])=>new T.Vector2(r,y)),n)
  put(g,x,0,z,key)
 }
 function wall(radius,z,height,key,n=64){
  put(new T.CylinderGeometry(radius,radius,height,n,1,true),x,0,z+height/2,key)
 }
 // Keep the four 50-foot spans clear. A1 records a glazed transom above doors.
 // Provide a central opening in the east screen for gameplay.
 for(let i=0;i<4;i++){
  const a=-pi/2+i*pi/2
  const {block,place}=facade(x,0,a)
  for(const s of [-1,1]){
   block(s*35.5,79,0,21,38,55)
   block(s*29,74,0,8,30,4,'wine')
   block(s*17,93,0,16,1,20,'oak')
   for(const z of [2,11])block(s*17,92.37,z,13,.45,7,'umber')
   block(s*9,93,0,1.5,2,21,'gilt')
  }
  if(i!==0)block(0,93,0,18,1.2,20,'oak')
  block(0,93,20,50,2,1,'gilt')
  // Barrel profile is stepped only on its hidden outer surface.
  for(let j=-24.5;j<=24.5;j++){
   const crown=25+Math.sqrt(625-j*j)
   block(j,81,crown,1.01,42,60-crown,'staff')
   block(j,93,21,1.01,1,crown-21,'glaze')
  }
  for(let j=-20;j<=20;j+=5){
   block(j,93,21,.55,1.7,4+Math.sqrt(625-j*j),'oak')
  }
  for(const z of [26,31,36,41,46])block(0,93,z,2*Math.sqrt(625-(z-25)**2),1.7,.6,'oak')
  block(0,89,21,50,9,1,'stone')
  block(0,85,25,50,.7,.6,'gilt')
  for(let j=-24;j<=24;j+=2)block(j,85,22,.4,.45,3,'bronze')
  for(const v of [60,68,76,84,92,101]){
   put(new T.TorusGeometry(25,.85,6,32,pi),...place(0,v),25,'trim',a)
   for(const s of [-1,1])block(s*25,v,0,2,2,25,'trim')
  }
  for(let k=1;k<16;k++){
   const angle=k*pi/16
   block(24.65*Math.cos(angle),81,25+24.65*Math.sin(angle),.56,42,.56,'gilt')
  }
  block(0,75,50,52,34,10,'staff')
 }
 // Diagonal bays are scenic panels, not entrances to reconstructed offices.
 for(let i=0;i<4;i++){
  const a=pi/4+i*pi/2
  const {block,place}=facade(x,0,a)
  block(0,62,0,52,4,62,'staff')
  block(0,59,0,50,2,6,'wine')
  for(const s of [-1,1]){
   pillar(...place(18*s,56),0,51,2.5)
   block(s*13,59,8,1,2,32,'gilt')
  }
  block(0,59.5,8,25,1.3,32,'umber')
  for(const z of [7,39])block(0,58.7,z,27,1,1,'gilt')
  put(new T.TorusGeometry(7,.58,6,32),...place(0,58),25,'gilt',a)
  for(let j=-11;j<=11;j+=2)block(j,58,10,.5,.6,4,'patina')
 }
 // Gallery and a 50-foot upper order. Positions within the total height are provisional.
 annulus(76,54,55,5,64,'trim')
 wall(63,60,56,'umber')
 for(let i=0;i<48;i++){
  const a=i*pi/24,c=Math.cos(a),s=Math.sin(a)
  if(i%2===0)pillar(x+59*c,59*s,63,50,2)
  else box(x+62*c,62*s,68,1,10,39,'glaze',a)
 }
 for(let i=0;i<120;i++){
  const a=i*pi/60
  drum(x+54.7*Math.cos(a),54.7*Math.sin(a),60,.4,4,'trim',.4,8)
 }
 ring(54.7,64,.55)
 annulus(72,56,112,5,64,'trim')
 ring(56,113,.85)
 // A coffered dome terminates at the rim of the 50-foot oculus, 200 ft above grade.
 const curve=t=>new T.Vector2(25+33*Math.cos(t*pi/2),116+84*Math.sin(t*pi/2))
 const profile=Array.from({length:33},(_,j)=>curve(j/32))
 put(new T.LatheGeometry(profile,96),x,0,0,'vault')
 for(let i=0;i<24;i++){
  const a=i*pi/12,c=Math.cos(a),s=Math.sin(a)
  const path=new T.CatmullRomCurve3(profile.map(({x:r,y:h})=>new T.Vector3((r-.4)*c,h,-(r-.4)*s)))
  put(new T.TubeGeometry(path,32,.56,5,false),x,0,0,'gilt')
 }
 for(let i=0;i<=9;i++){
  const p=curve(i/9)
  ring(p.x-.35,p.y,.68,'trim')
 }
 ring(25,200,.9)
 drum(x,0,203,26,1,'skylight')
 // Geometric floor inlay stands in for the unknown floor finish.
 drum(x,0,.01,64,.03,'ivory',64,8)
 for(const r of [12,14,39,41,49,51]){
  annulus(r+.43,r-.43,.045,.02,96,'wine')
 }
 for(let i=0;i<32;i++){
  const a=i*pi/16
  box(x+26.5*Math.cos(a),26.5*Math.sin(a),.045,24,.24,.016,'umber',a)
 }
 drum(x,0,.045,11,.025,'umber')
 for(let i=0;i<8;i++){
  const a=i*pi/4
  box(x,0,.07,19,.42,.012,'gilt',a)
 }
}
