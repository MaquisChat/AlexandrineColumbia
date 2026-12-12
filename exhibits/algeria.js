// Algerian and Tunisian Village. D1, lines 20800–01, lists the bazaars,
// café and concert hall. The square's spans, colors and merchandise are
// estimates. The photographic views show different stall arrangements.
function algeriaExhibit({T,put,at,heading,block,post,face,rect,line,disk,arch,windowPane,gate,title,both,pi,beam,cap,hip,gable}){
 // DC-N173 and PW-N222. Raised corner wings, paired lights either side
 // of a group of five, striped shades and the glass engraver sign.
 function shade(x,d,z,width,length,drop,count,cloth){
  for(let i=0;i<count;i++){
   const a=x+width*(i/count-.5),b=a+width/count,key=i%2?cloth:'trim'
   const lip=d-length
   face(d,key,[a,z-drop,lip],[b,z-drop,lip],[b,z-drop*.7,d-length*.55],[a,z-drop*.7,d-length*.55])
   face(d,key,[a,z-drop*.7,d-length*.55],[b,z-drop*.7,d-length*.55],[b,z],[a,z])
   rect((a+b)/2,lip,z-drop-.9,b-a,.9,key)
   face(lip,key,[a,z-drop-.9],[(a+b)/2,z-drop-1.27],[b,z-drop-.9])
  }
  for(const k of both)beam(x+k*width*.49,d,z-drop-.1,x+k*width*.49,d-length,z-drop-.1,.12,'iron')
 }
 function notches(x,d,z,width,n){
  for(let i=0;i<n;i++){
   const u=x+width*((i+.5)/n-.5)
   face(d,'staff',[u-.75,z],[u+.75,z],[u+.57,z+1.25],[u,z+1.94],[u-.57,z+1.25])
  }
 }
 function crescent(x,d,z){
  post(x,d,z,.94,1.2,'bronze',.62)
  post(x,d,z+1.2,.58,1.15,'gilt',.2)
  put(new T.TorusGeometry(.74,.13,5,14,pi*1.42).rotateZ(pi*.79),...at(x,d),z+3,'bronze',heading)
 }
 function lightingBay(x,d,z){
  arch(x,d,z,1.94,8.65,'stone')
  arch(x,d-.07,z+.42,1.56,7.93,'oak')
  arch(x,d-.12,z+.75,1.36,7.38,'glass')
  for(const h of [2.8,5.78])rect(x,d-.19,z+h,2.8,.18,'bronze')
 }
 block(50,78,0,100,64,40,'ivory')
 block(50,78,40,101,65,1.14,'stone')
 block(50,46,39,51,2.7,1,'staff')
 block(50,45.75,36.4,48,1,2.6,'stone')
 title('ALGERIAN THEATRE',50,45.12,36.83,36,1.78,'oak')
 notches(50,45.52,41.14,51,17)
 rect(50,45.92,23,26,11.55,'soffit')
 rect(50,45.83,23.5,25,10.5,'staff')
 for(let i=-2;i<=2;i++)lightingBay(50+i*4.75,45.74,24)
 for(const z of [23.27,34.29])for(let i=-16;i<=16;i++)
  rect(50+i*.78,45.76,z-.19,.35,.37,i%2?'patina':'wine')
 cap(50,66,41.1,14.75,7.8,'staff')
 crescent(50,66,48.9)
 post(50,46.8,40,.13,23,'bronze')
 face(46.85,'wine',[39,55],[44,56.7],[44,62.65],[39,61])
 face(46.8,'wine',[44,56.7],[50,56.1],[50,62.1],[44,62.65])
 for(const k of both){
  const x=50+k*39
  block(x,55,0,22,20,41.3,'staff')
  block(x,55,39.1,23,21,1.45,'stone')
  block(x,55,40.48,24,22,.95,'ivory')
  cap(x,55,41.4,9.35,6.6,'staff')
  crescent(x,55,48)
  arch(x,45.7,41.4,.99,4.12,'stone')
  arch(x,45.55,41.4,.56,3.51,'bronze')
  notches(x,44.23,41.43,22,7)
  rect(x,44.91,33.5,12.4,1.4,'stone')
  for(const s of both)lightingBay(x+2.67*s,44.81,24.8)
  const a=50+k*25
  rect(a,45.92,0,5.7,38,'umber')
  for(const h of [6,26]){
   rect(a,45.82,h,4.4,9.35,'stone')
   rect(a,45.7,h+1.15,1.38,6.97,'iron')
  }
  for(const h of [16,20,24])rect(a,45.79,h,5.4,1.88,'ivory')
  // Return on the side elevation, visible in the oblique view.
  for(const y of [51,56,70,80,85,90,95,100]){
   const u=50+k*50.13
   const pane=[[u,24,y-1.46],[u,24,y+1.46]]
   for(let j=0;j<=8;j++)pane.push([u,30.66+1.46*Math.sin(j*pi/8),y+1.46*Math.cos(j*pi/8)])
   face(y,'umber',...pane)
  }
  rect(x,44.69,0,18.5,15.1,'oak')
  for(let j=-2;j<=2;j++)windowPane(x+3.33*j,44.56,3.7,2.8,7.14,'umber',2,3)
  shade(x,44.48,17.8,19.85,10.5,6.82,23,'wine')
  // Merchandise under the canvas, inferred from the visible signage.
  block(x,40,0,16,5.8,3.15,'oak')
  block(x,40,3.14,16.4,6,.27,'soffit')
  for(let j=-4;j<=4;j++){
   const a=x+1.7*j
   rect(a,37.01,.3,1.47,2.46,j%2?'patina':'wine')
   disk(a,36.94,1.53,.54,'gilt',4)
   if(k<0){
    const h=1.03+.5*Math.cos(j*4)
    post(a,38.36,3.41,.38,h,'glaze',.55,10)
    post(a,38.36,3.41+h,.55,.52,'opal',.23,10)
    post(a,38.36,3.93+h,.23,.28,'dayGlass',.28)
   }else{
    for(let m=0;m<3+(j&1);m++)block(a,38.8,3.41+m*.29,1.55,2.7,.3,['patina','wine','trim','fabric'][(j+m+4)%4])
   }
  }
 }
 rect(11,44.91,20,21.5,3.22,'stone')
 title('GLASS ENGRAVER',11,44.83,20.7,19.8,1.77,'oak')
 for(const i of [-1,0,1]){
  const x=50+i*13.55
  arch(x,45.84,0,6.62,17.4,'soffit')
  arch(x,45.7,0,6.14,16.7,'midnight')
  gate(x,45.58,10,11.7)
  post(x+6.8,45,0,.38,16,'stone')
 }
 shade(50,44.46,20.1,42,13.6,8.92,59,'patina')
 // The arcade in the distance joins the two halves of the court.
 for(const [x,w,n] of [[-23,46,5],[107,14,1]]){
  block(x,103,0,w,14,14.8,'ivory')
  block(x,103,14.8,w+1,15,.84,'stone')
  notches(x,95.6,15.64,w,n*4)
  for(let i=0;i<n;i++){
   const u=x+w*((i+.5)/n-.5)
   arch(u,95.9,0,4.12,11.45,'soffit')
   arch(u,95.8,0,3.75,10.96,'bronze')
   gate(u,95.68,6.68,7.12)
   post(u-4.3,95.2,0,.51,8,'staff')
   post(u-4.3,95.2,7.36,.67,.82,'stone',.86)
  }
 }
 // SH-517, also reproduced in BF-867. The open, shaded gallery sits on
 // a tall faceted shaft with a smaller lantern rising above its roof.
 block(-80,83,0,68,54,26,'ivory')
 block(-80,83,26,69,55,1.25,'stone')
 block(-96,67.44,0,34,25,29,'staff')
 hip(-96,67.44,29,36,27,3,'iron')
 title('CAFE CONCERT',-96,54.8,24,30.2,3.5,'oak')
 rect(-96,54.76,20.9,25.3,2.4,'oak')
 title('ADMISSION FREE',-96,54.62,21.34,21,1.38,'trim')
 arch(-96,54.8,0,11,20.38,'soffit')
 arch(-96,54.66,0,9.75,19.42,'midnight')
 gate(-96,54.4,14.7,12.2)
 for(const s of both){
  const x=-96+s*13
  rect(x,54.82,1,3.42,19.2,'patina')
  for(let i=0;i<5;i++)title('TUNIS'[i],x,54.7,16.5-i*3.51,2.17,2.7,'staff')
 }
 for(const x of [-74,-50])windowPane(x,55.86,12,5,7.65)
 const tx=-59,td=62
 block(tx,td,0,14,14,27,'ivory')
 post(tx,td,25,6.84,29,'staff',6.53,8)
 post(tx,td,30,6.96,.86,'stone')
 post(tx,td,53.7,6.6,1.74,'stone',7.82)
 post(tx,td,55.44,7.9,.54,'ivory')
 const ring=(i,r)=>[tx+r*Math.cos(i*pi/4),td+r*Math.sin(i*pi/4)]
 for(let i=0;i<8;i++){
  post(...ring(i,6.72),55.9,.24,10.52,'oak')
  post(...ring(i+.5,6.23),55.94,.12,3.15,'oak')
  for(const z of [57,59])beam(...ring(i,6.72),z,...ring(i+1,6.72),z,.16,'oak')
 }
 post(tx,td,66.33,9.16,1.62,'iron',2.7)
 post(tx,td,67.86,2.63,5.12,'ivory')
 for(let i=0;i<8;i++)post(...ring(i,2.66),68,.26,4.68,'oak')
 post(tx,td,72.94,3.32,7.31,'iron',.27)
 post(tx,td,80.2,.28,2.31,'gilt',.11)
 // Low vendor stand in front of the tower.
 block(-59,47,0,17,15,3.62,'umber')
 for(const k of both)for(const j of both)post(-59+8*k,47+7*j,3.5,.2,6.6,'bronze')
 hip(-59,47,10,19.88,18.36,2.92,'patina')
 for(let i=-6;i<=6;i++)disk(-59+i*1.24,39.42,1.82,.51,'gilt',4)
 // BF-867. Freestanding arcaded stall off the axis of the fountain.
 block(10,16,0,16,14,3.42,'oak')
 for(let i=-5;i<=5;i++)rect(10+i*1.37,8.84,.4,.85,2.65,'clay')
 for(let i=-2;i<=2;i++){
  for(const d of [9,23])post(10+4*i,d,3.25,.23,7.6,'ivory')
  if(i===2)continue
  for(let j=0;j<8;j++){
   const a=pi*j/8,b=pi*(j+1)/8
   line(11.98+4*i+2*Math.cos(a),8.81,8.15+2*Math.sin(a),11.98+4*i+2*Math.cos(b),8.15+2*Math.sin(b),.33,'trim')
  }
 }
 block(10,16,10.25,17,15,.83,'wine')
 hip(10,16,11,18.7,16.7,2.5,'iron')
 notches(10,8.66,11.07,17,11)
 // DC-N173. A tiled basin, flared pedestal and shallow raised bowl.
 function oct(z,r,h,key,top=r){
  put(new T.CylinderGeometry(top,r,h,8).rotateY(pi/8),...at(50,12),z+h/2,key,heading)
 }
 oct(0,8.3,.51,'stone')
 oct(.5,7.97,1.62,'ivory')
 oct(2.12,8.11,.29,'stone')
 oct(2.41,7.32,.06,'glaze')
 for(let i=0;i<8;i++){
  const a=pi*i/4
  function pt(t,z){return [50+7.39*Math.sin(a)+t*Math.cos(a),z,12-7.39*Math.cos(a)+t*Math.sin(a)]}
  for(let j=-2;j<=2;j++){
   const t=j*1.19
   face(0,'patina',pt(t-.49,1.31),pt(t,.78),pt(t+.49,1.31),pt(t,1.84))
  }
 }
 post(50,12,2.45,1.8,2.54,'staff',.86,16)
 post(50,12,4.95,.88,1.5,'staff',1.97,16)
 post(50,12,6.38,1.98,1.43,'stone',3.41,16)
 post(50,12,7.8,3.56,.36,'ivory',3.56,16)
 post(50,12,8.15,3.11,.06,'glaze',3.11,16)
 post(50,12,8.21,.89,1.26,'bronze',.24,12)
 post(50,12,9.47,.46,.77,'gilt',.22,10)
}
