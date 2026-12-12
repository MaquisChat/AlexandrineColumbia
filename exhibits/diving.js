// DC-N179. The painted ships, pump balcony, suit board and pay booth
// follow the photograph. Color, dimensions and interior layout are inferred.
function divingExhibit({T,put,at,heading,block,post,face,rect,line,disk,arch,windowPane,title,both,pi,beam,hip}){
 const globe=(x,d,z,w,h,b,key)=>put(new T.SphereGeometry(1,12,7).scale(w,h,b),...at(x,d),z,key,heading)
 function ring(x,d,z,r,b,key){
  put(new T.TorusGeometry(r,b,6,24),...at(x,d),z,key,heading)
 }
 // Two-storey clapboard hall, paired portals, shallow square turrets.
 block(0,36,-.17,38,58,.22,'planks')
 block(0,64.5,0,38,1,27,'planks')
 block(0,36,26.8,38.4,58.4,.65,'roof')
 block(0,7.45,10.8,38,.9,16.3,'planks')
 block(0,7.45,0,.76,1,11,'umber')
 block(0,7.1,10.36,23,1.3,.53,'oak')
 block(0,11,10.82,25.9,8,.6,'umber')
 for(const k of both){
  block(k*18.6,36,0,.8,58,27,'planks')
  block(k*15.06,7.45,0,7.9,.9,11,'planks')
  block(k*11.05,7.2,0,.55,1.4,10.5,'ivory')
  block(k*18.78,7.14,0,.44,.77,27.4,'ivory')
  windowPane(k*15.42,6.82,16.9,3.67,6.47,'ivory',2,2)
  for(const d of [22,43,57])for(const z of [3,17]){
   block(k*19.06,d,z,.2,4.6,6.7,'ivory')
   block(k*19.2,d,z+.28,.2,4,6.11,'glass')
   block(k*19.36,d,z+3.27,.15,4.1,.23,'ivory')
  }
  const x=k*16.68
  block(x,9.4,27,4.5,4.5,5.86,'planks')
  for(const j of both)block(x+j*2.08,7.13,27,.26,.28,5.76,'ivory')
  for(let j=0;j<8;j++)rect(x,7.1,27.41+.66*j,3.93,.055,'soffit')
  block(x,9.4,32.52,5.21,5.21,.38,'umber')
  hip(x,9.4,32.9,5.62,5.62,2.84,'wine')
  post(x,9.4,35.49,.083,5.28,'bronze')
 }
 for(let j=0;j<24;j++)rect(0,6.96,11.3+j*.66,37.8,.05,'soffit')
 block(0,7.33,26.74,38.4,1.1,.63,'ivory')
 for(let j=-11;j<=11;j++)post(j*1.26,7.54,27.37,.052,1.41,'iron',.052,5)
 block(0,7.54,28.77,29,.14,.14,'iron')

 // Painted marine panorama. Two ships above a wreck and its floating line.
 rect(0,6.71,13.19,23.92,14.25,'umber')
 rect(0,6.67,13.35,23.6,13.94,'glaze')
 rect(0,6.64,13.35,23.6,11.51,'water')
 for(const k of both){
  const x=k*6.22
  face(6.6,'oak',[x-3.22,24.64],[x+2.6,24.64],[x+4.15,25.7],[x-4.1,25.7])
  line(x-.42,6.57,25.6,x-.42,27.3,.1,'iron')
  line(x-.42,6.55,27.26,x+3.43,25.68,.055,'umber')
  line(x-.42,6.56,27.26,x-3.71,25.68,.055,'umber')
  rect(x+.58,6.58,25.64,1.6,.52,'ivory')
  for(let j=0;j<11;j++){
   const a=x-4.41+j*.86,b=24.92-.41*(j%3)
   face(6.52,'staff',[a-.63,b+.45],[a,b-.05],[a+.79,b],[a,b+.14])
  }
 }
 face(6.57,'midnight',[-11.78,14.28],[-7.7,13.58],[-5.04,17.12],[-11.78,15.52])
 line(-11.73,6.53,15.4,-5,17.09,.17,'ivory')
 line(-6.7,6.55,16.45,-5.97,19.67,.13,'umber')
 for(let i=0;i<4;i++)disk(-10.78+1.17*i,6.46,14.87+.29*i,.2,'gilt')
 title('UNITED',-7.57,6.5,21.77,7.51,1.48,'ivory')
 title('STATES',-7.17,6.5,19.65,7.32,1.43,'ivory')
 title('DIVING',6.68,6.5,21.82,8.33,1.48,'ivory')
 title('EXHIBIT',6.99,6.5,19.8,8.4,1.43,'ivory')
 // Elevated hand pump with paired flywheels, crank and curved hose.
 block(2.39,4.72,12.4,10.68,4.71,.65,'ivory')
 for(const k of both){
  const x=2.39+k*5.14
  beam(x,6.91,10.66,x,2.74,12.5,.13,'umber')
  block(x,4.62,16.24,.16,4.56,.18,'iron')
  for(let j=0;j<6;j++)post(x,2.51+j*.8,13,.087,3.29,'iron')
 }
 block(2.39,2.43,16.24,10.58,.21,.18,'iron')
 for(let j=0;j<12;j++)post(-2.15+j*.83,2.43,13,.079,3.26,'iron')
 block(1.34,4.74,13,4.92,2.79,.33,'oak')
 for(const d of [3.83,5.62]){
  ring(.08,d,15.32,1.83,.112,'iron')
  for(let j=0;j<4;j++){
   const dx=1.81*Math.cos(j*pi/4),dz=1.81*Math.sin(j*pi/4)
   beam(.08-dx,d,15.32-dz,.08+dx,d,15.32+dz,.073,'iron')
  }
  beam(.08,d,15.32,.08,d,13.31,.2,'bronze')
 }
 beam(.08,3.57,15.32,.08,5.87,15.32,.21,'gilt')
 beam(.08,3.63,15.32,.66,3.63,16.18,.09,'iron')
 beam(.66,3.63,16.18,.66,2.77,16.18,.125,'oak')
 post(2.78,4.69,13.32,.55,2.63,'gilt')
 beam(.68,4.77,16.18,2.78,4.77,15.88,.107,'iron')
 block(2.39,2.22,12.22,9.59,.25,2.17,'ivory')
 title('THIS PUMP',2.39,2.04,13.49,6.46,.66,'wine')
 title('SUPPLIES AIR',2.39,2.04,12.61,8.5,.62,'oak')
 beam(5.45,2.28,14.62,5.45,.53,14.62,.11,'iron')
 post(5.45,.53,12.12,.09,2.55,'iron')
 post(5.45,.53,11.72,.54,.51,'iron',.2)
 globe(5.45,.53,11.08,.58,.81,.58,'lantern')

 // Free-standing painted suit board and pay window flanking the portal.
 block(-14.55,1.77,0,7.68,.39,11.68,'umber')
 rect(-14.55,1.52,.22,7.36,11.22,'water')
 rect(-14.55,1.47,9.54,7.47,2,'ivory')
 title('NO WAITING',-14.55,1.41,10.83,5.46,.5,'wine')
 title('EXHIBITION GOING ON',-14.55,1.41,10.25,7.27,.39,'oak')
 title('ALL THE TIME',-14.55,1.41,9.71,6.43,.38,'oak')
 block(-9.41,1.85,8.61,2.58,.26,2.63,'ivory')
 post(-9.41,1.92,.03,.089,8.79,'umber')
 title('CATALOGUE',-9.41,1.63,10.62,2.41,.35,'oak')
 title('NUMBER',-9.41,1.63,10.06,2.2,.32,'oak')
 title('3 A',-9.41,1.63,8.94,1.89,.74,'wine')
 for(const k of both){
  beam(-14.55+3.65*k,1.76,8.9,-14.55+3.65*k,5.14,0,.1,'oak')
  rect(-14.55+k*.53,1.41,1.45,.83,3.27,'midnight')
  rect(-14.55+k*.74,1.35,1,1.32,.63,'oak')
  line(-14.55+k,1.39,6.41,-14.55+k*1.51,4.26,.68,'midnight')
 }
 rect(-14.55,1.34,4.14,2.38,2.86,'midnight')
 rect(-14.55,1.24,4.8,2.44,.31,'gilt')
 disk(-14.55,1.34,7.48,1.12,'fabric',18)
 disk(-14.55,1.27,7.48,.78,'gold',18)
 disk(-14.55,1.22,7.48,.63,'glass')
 line(-15.1,1.17,7.48,-14,7.48,.081,'ivory')
 line(-14.55,1.17,6.89,-14.55,8.07,.081,'ivory')
 line(-15.44,1.29,7.75,-16.46,8.43,.19,'oak')
 line(-16.46,1.29,8.4,-16.84,9.54,.19,'oak')
 block(15.27,4.46,0,5.31,4.61,9.8,'wine')
 block(15.27,3.91,9.68,6.09,6.76,.6,'umber')
 block(15.27,1.14,.12,6.15,2.12,.8,'oak')
 for(const k of both)post(15.27+2.78*k,.78,.92,.097,8.91,'iron')
 arch(15.27,2.13,4.17,1.47,4.4,'gilt')
 arch(15.27,2.08,4.3,1.26,4.05,'midnight')
 block(15.27,1.91,4,3.18,1,.31,'ivory')
 rect(15.27,2,5.99,2.65,.13,'gilt')
 rect(15.27,2.03,2.31,4.32,1.51,'staff')
 title('ADMISSION',15.27,1.96,3.16,3.97,.38,'oak')
 title('10 CENTS',15.27,1.96,2.56,3.48,.46,'wine')
 block(19.96,1.35,0,3.85,.31,5.64,'oak')
 rect(19.96,1.13,.14,3.58,5.36,'ivory')
 for(const [i,t] of ['MAMMOTH','TANK','40000','GALLONS','OF WATER'].entries())title(t,19.96,1.08,4.53-i,3.27,.61,i===2?'wine':'oak')

 // DC-N179 describes two pine stairways, a lecturer at the surface,
 // peepholes below and coins tossed for Charley to read over the telephone.
 // The lower gallery stays level. The middle opening is enlarged for viewing.
 for(const k of both){
  for(let i=0;i<15;i++)block(k*15.53,8.36+i*.66,0,4.91,.68,(i+1)*.77,'planks')
  beam(k*13.21,8.36,3.27,k*13.21,17.6,14.07,.11,'oak')
  for(let i=0;i<15;i+=3)post(k*13.21,8.36+i*.66,(i+1)*.77,.083,2.55,'oak')
  block(k*15.53,21.13,11.11,4.91,6.41,.44,"planks")
  block(k*16.33,35.35,11.11,3.88,22.1,.44,'planks')
  block(k*14.35,37.82,0,.69,17.9,11.55,'patina')
  block(k*16.36,29.43,.03,3.93,1.3,11.48,'umber')
  for(const x of [5,10.6,14.2]){
   block(k*x,28.98,.1,.52,.82,11.46,'iron')
   for(let i=0;i<10;i++)disk(k*x,28.52,i+1,.1,'gilt',7)
  }
  for(const x of [7.77,12.46]){
   const w=x<8?5.39:3.44
   block(k*x,28.97,2.09,w,.35,1.91,'bronze')
   block(k*x,28.97,7.72,w,.35,1.66,'bronze')
  }
 }
 block(0,26.59,11.05,36.52,4.65,.5,'planks')
 for(const x of [-13,-7,0,7,13])post(x,28.69,11.55,.08,2.85,'oak')
 block(0,28.69,14.31,26.17,.18,.18,'oak')
 block(0,29.02,0,28.6,.67,2.16,'bronze')
 block(0,29.02,9.32,28.6,.67,1.99,'bronze')
 for(const z of [2.03,9.2])block(0,28.71,z,28.6,.59,.19,'gilt')
 rect(0,29.1,2.11,28,7.4,'tankPane')
 block(0,46.84,.1,28.69,.8,11.45,'water')
 block(0,37.82,.09,28,17.43,.37,'vault')
 block(0,37.82,11.43,28,17.43,.07,'glaze')
 // Reflected bands on the far tank wall. Bottom, ladder, spare helmet
 // on a support and bubble trails are scenic inferences.
 const wave=(i,j)=>[1.69*i,1.1+j*1.54+.31*Math.sin(2*i+j),46.39]
 for(let j=0;j<7;j++)for(let i=-8;i<8;i++){
  const a=wave(i,j),b=wave(i+1,j)
  face(0,'vault',a,b,[b[0],b[1]+.074,b[2]],[a[0],a[1]+.29,a[2]])
 }
 for(const x of [2.31,4.45])beam(x,37,.51,x,43,12.77,.105,'gilt')
 for(let i=0;i<12;i++)beam(2.31,37.25+i*.49,1+i,4.45,37.25+i*.49,1+i,.071,'bronze')
 for(let j=0;j<47;j++){
  const x=12.36*Math.sin(43*j),d=30.8+14*((17*j)%47)/47,r=.57+.87*Math.cos(j*7.13)**2
  put(new T.SphereGeometry(1,6,4).scale(r,r*.69,r*.79).rotateY(j),...at(x,d),.41,['shade','soffit','glass','patina'][j%4],heading)
 }
 for(let i=0;i<19;i++)post(5.1*Math.sin(17*i),30.3+i%5,.46,.127,.043,'gold')
 const x=-1.37
 block(x,35.4,.43,3,2.95,2.17,'umber')
 for(const z of [.62,2.19])block(x,35.4,z,3.18,3.1,.26,'oak')
 for(const k of both)block(x+k*1.13,33.83,.52,.23,.21,2.06,'bronze')
 post(x,35.4,2.57,1.37,.65,'fabric',.83,20)
 post(x,35.4,3.13,1.01,.27,'gold',1.01,20)
 globe(x,35.4,4.2,1.16,1.28,1.16,'clay')
 for(const k of both)globe(x+k*1.05,35.17,4.16,.29,.57,.57,'gilt')
 disk(x,34.39,4.2,.66,'midnight',20)
 ring(x,34.35,4.2,.66,.113,'gold')
 for(const k of [-1,0,1]){
  const r=k?.44:.57
  line(x-r,34.28,4.2+.31*k,x+r,4.2+.31*k,.061,'gilt')
  line(x+.31*k,34.25,4.2-r,x+.31*k,4.2+r,.061,'gilt')
 }
 for(let j=0;j<2;j++){
  const path=[[-2,35.6,4.8],[-2.8,36.2,5.1],[-3.76,36.8,6.93],[-4.21,37.4,9.16],[-4.17,36,11.77],[-3.14,33,12.68],[-3.14,27,12.5]]
  for(let i=1;i<path.length;i++){
   const [a,b,c]=path[i-1],[u,v,w]=path[i]
   beam(a+j*.18,b,c,u+j*.18,v,w,j?.055:.11,j?'bronze':'oak')
  }
 }
 for(let j=0;j<39;j++){
  const h=5.14+j*.15,u=-1.16+Math.sin(.55*j)*.49+Math.sin(13*j)*.24,v=35+.61*Math.sin(5*j),r=.055+.108*(Math.sin(j*2.11)**2)
  disk(u,v,h,r,'glaze',10)
  disk(u-r*.25,v-.024,h+r*.35,r*.33,'skylight',7)
 }
}
