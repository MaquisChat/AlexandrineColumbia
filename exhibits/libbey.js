// Libbey Glass Works on the north side of the Midway.
// x runs along the frontage, d into the lot, z up. All dimensions in feet.
// PW-N201 and RM-N201 give different views of the entrance and awnings.
// The visitor aisle, relative depths and locations of the trades are inferred.
function libbeyExhibit({T,put,at,heading,block,post,face,rect,line,disk,arch,windowPane,gate,title,both,pi,beam,cap,hip,gable}){
 // Concentric courses and recessed voussoirs. Their inner edge is the
 // true head of the opening. No face stretches across the visitor path.
 function arc(x,d,z,r,R,key,n=24){
  for(let j=0;j<n;j++){
   const pt=(i,u)=>[x+u*Math.cos(pi*i/n),z+u*Math.sin(pi*i/n)]
   face(d,key,pt(j,r),pt(j,R),pt(j+1,R),pt(j+1,r))
  }
 }
 function coping(x,d,z,w){
  block(x,d,z,w,1.4,.55,'trim')
  block(x,d,z+2.8,w,1.4,.45,'staff')
  const n=Math.round(w/.95)
  for(let i=0;i<=n;i++){
   const u=x+(w-.9)*(i/n-.5)
   rect(u,d, z+.5,i%7?.38:.94,2.33,'stone')
   rect(u,d-.03,z+1.4,.58,.5,'ivory')
  }
 }
 function window(x,d,z,w,h){
  rect(x,d,z-.36,w+.74,h+.78,'staff')
  windowPane(x,d-.09,z,w,h,'ivory',2,3)
  for(const a of both)line(x+.45*w*a,d-.27,z+h*.67+.38,x-.45*w*a,z+h+.22,.11,'stone')
  rect(x,d-.26,z-.28,w+.78,.4,'soffit')
 }
 const portal=8,spring=14
 block(0,17,22,34,10,17,'ivory')
 for(let i=0;i<24;i++){
  const edge=(j,d)=>[portal*Math.cos(pi*j/24),spring+portal*Math.sin(pi*j/24),d]
  const a=edge(i,12),b=edge(i+1,12)
  for(const d of [12,22])
   face(d,'ivory',[b[0],b[1]],[a[0],a[1]],[a[0],22],[b[0],22])
  face(0,'stone',a,b,edge(i+1,22),edge(i,22))
 }
 for(const [r,R,d,k] of [[8,8.5,11.94,'staff'],[8.5,9,11.89,'soffit'],[9,9.8,11.84,'trim'],
  [9.8,10.3,11.79,'stone'],[10.3,11.7,11.74,'staff'],[11.7,12.3,11.69,'stone'],[12.3,12.75,11.64,'trim']])
  arc(0,d,spring,r,R,k)
 for(let i=0;i<23;i++){
  const a=pi*(i+.5)/23,x=11*Math.cos(a),z=spring+11*Math.sin(a)
  disk(x,11.61,z,.47,'stone',8);disk(x,11.56,z,.29,'ivory',8)
 }
 for(const s of both){
  block(12.5*s,17,0,9,10,22,'ivory')
  block(10.45*s,11.87,0,4.9,1.1,2.21,'stone')
  block(10.45*s,11.88,13.53,5.12,1.46,.53,'trim')
  for(const x of [8.5,9.5,10.6,11.76])post(x*s,11.98,2.19,.41,11.36,'staff')
  for(const x of [11.8,14.4])for(const z of [23.8,26.4]){
   disk(s*x,11.88,z,1.13,'stone',8);disk(s*x,11.8,z,.88,'trim',8)
   disk(s*x,11.73,z,.43,'ivory',6)
  }
  disk(14.94*s,11.83,33.2,1.64,'staff')
  disk(14.94*s,11.78,33.2,1.3,'stone')
 }
 for(const z of [28.3,37.6,38.9])block(0,15.9,z,35,9.2,.67,'staff')
 title('LIBBEY',0,11.79,30.6,25.8,5.5,'umber')
 coping(0,12.45,39.52,33.8)
 // Square towers, triple lights, projecting balconies, open arcaded
 // lanterns and ribbed conical caps above the parapets.
 for(const s of both){
  const x=49*s
  block(x,21,0,18,18,59,'ivory')
  block(x,21,.1,18.5,18.5,3.54,'stone')
  for(const z of [14.5,48.6,57.67,59.1])block(x,21,z,z>57?21:18.75,z>57?21:18.75,.88,'staff')
  for(const z of [4,6.2,8.4,10.6,12.8])rect(x,11.97,z,18,.13,'soffit')
  for(const a of both)window(x+a*3.22,11.88,4,4.1,9.15)
  for(const z of [18.82,33.23])window(x,11.93,z,6.28,9.88)
  for(let i=-1;i<=1;i++){
   arch(x+2.4*i,11.87,51.6,1.04,4.46,'staff')
   arch(x+2.4*i,11.8,51.6,.81,4.13,'glass')
  }
  for(let i=-4;i<=4;i+=2)block(x+i,11.43,46.33,.6,2.5,2.55,'stone')
  block(x,10.81,48.72,10,3.96,.66,'staff')
  coping(x,9.28,49.34,9.82)
  coping(x,13.1,59.95,16.6)
  block(x,21,60,15,15,1.62,'stone')
  for(let i=0;i<8;i++){
   const a=pi*(i+.5)/4,u=x+6.1*Math.sin(a),v=21-6.1*Math.cos(a)
   post(u,v,61.61,.52,6.7,'staff',.44)
   post(u,v,67.16,.49,.78,'stone',.89)
   const point=(t,z)=>[x+6.1*Math.sin(a)+t*6.1*(Math.sin(a+pi/4)-Math.sin(a)),z,
                         21-6.1*Math.cos(a)-t*6.1*(Math.cos(a+pi/4)-Math.cos(a))]
   for(let j=0;j<8;j++){
    const f=k=>point(k/8,67.76+2.21*Math.sqrt(1-(k/4-1)**2))
    face(0,'ivory',f(j),f(j+1),point((j+1)/8,70.6),point(j/8,70.6))
   }
   beam(x+7.81*Math.sin(a),21-7.81*Math.cos(a),71.06,x,21,84,.13,'bronze')
  }
  post(x,21,70.48,7.15,.91,'umber',8.05)
  post(x,21,71.36,8.1,12.47,'roof',.34)
  post(x,21,83.58,.16,12.4,'bronze')
  for(let i=0;i<13;i++){
   const z=90+i*.42
   face(0,i%2?'trim':'wine',[x,z,21],[x+7,z-.8,21.8],[x+7,z-.36,21.8],[x,z+.44,21])
   face(0,i%2?'trim':'wine',[x+7,z-.8,21.8],[x+12,z-1.84,20.8],[x+12,z-1.4,20.8],[x+7,z-.36,21.8])
  }
  rect(x+2.55,20.8,92.44,5.2,3.04,'midnight')
  for(let i=0;i<9;i++)for(let j=0;j<5;j++)disk(x+i*.54+.35,20.73,92.85+j*.55,.083,'trim',4)
  block(28.5*s,19,0,23,6,35,'ivory')
  for(const z of [2.72,14.6,28.7,34.63])block(28.5*s,16,z,23,1.13,.72,'staff')
  coping(28.5*s,16.2,35.26,23)
  for(let i=0;i<4;i++)for(const z of [4.06,18.9])window(s*(20+5.58*i),15.91,z,3.84,8.64)
  title(s<0?'AMERICAN':'CUT GLASS',28.5*s,15.77,30.58,21.6,2.93,'umber')
  post(s*15.62,13.4,41,.16,25,'bronze')
  // Lower side ranges with round windows in the upper storey.
  block(69*s,108,0,32,178,30,'ivory')
  for(const z of [2.66,14.25,25.05,29.97])block(s*70,19,z,30,1.14,.73,'staff')
  title(s>0?'LIBBEY GLASS CO':'LIBBEY',s*71,18.81,26.57,25.5,2.27,'umber')
  for(const off of [63,72,81]){
   const u=s*off
   disk(u,18.85,19.75,2.56,'stone',16);disk(u,18.74,19.75,2.23,'glass',16)
   for(const a of both)window(u+2*a,18.9,3.9,3,9.14)
  }
  for(const d of [48,107,166])gable(s*70,d,30,32.86,59,6,'roof')
  // Striped shades of PW-N201, kiosks recessed to clear the centre.
  const u=26*s
  block(u,6.6,0,12,7.5,3.6,'stone')
  block(u,6.6,3.6,12,7.5,4.6,'glass')
  block(u,6.6,3.45,12.87,8,.41,'oak')
  for(let i=-2;i<=2;i++){
   rect(u+2.4*i,2.8,.36,2,2.64,'ivory')
   rect(u+2.4*i,2.7,.68,1.55,2,'staff')
   post(u+i*3,2.74,3.85,.13,4.44,'trim')
  }
  for(let i=0;i<14;i++){
   const x=u+i-7,key=i%2?'fabric':'trim'
   const point=(a,b,d)=>[x+a,b,d]
   face(0,key,point(0,8,.5),point(1,8,.5),point(1,11.44,6.5),point(0,11.44,6.5))
   face(0,key,point(0,11.44,6.5),point(1,11.44,6.5),point(1,8,12.5),point(0,8,12.5))
   rect(x+.5,.5,7.33,1,.71,key)
   face(.5,key,[x,7.33],[x+.5,6.95],[x+1,7.33])
  }
  for(const a of both)face(0,'trim',[u+a*7,8,.5],[u+a*7,8,12.5],[u+a*7,11.44,6.5])
 }
 // An open dome above the blowing room. Radial sheets leave the crown
 // visible from below, with a louvred lantern around the single stack.
 const centre=107
 const polar=(t,r,z)=>[r*Math.sin(t),z,centre-r*Math.cos(t)]
 const space=([x,z,d])=>[x,d,z]
 block(0,9,-.46,171,18,.32,'paving')
 block(0,88,-.45,108,152,.31,'planks')
 block(0,178,0,106,38,33,'stone')
 gable(0,178,33,108,40,7,'roof')
 for(const s of both){
  block(s*53.5,90,30,2,141,4.4,'stone')
  block(s*53,90,0,.66,139,5.15,'umber')
  for(let i=0;i<11;i++){
   const d=29.5+12*i
   const panel=(x,v,z,w,h,key)=>face(0,key,[x*s,z,v-w/2],[x*s,z,v+w/2],[x*s,z+h,v+w/2],[x*s,z+h,v-w/2])
   panel(52.88,d,6,9.6,17,'dayGlass')
   for(const z of [6.23,14.78,22.75])panel(52.81,d,z,10,.42,'ivory')
   for(const a of both)panel(52.75,d+1.63*a,6,.21,17,'ivory')
  }
  for(const d of [30,51,71,90,108,127,145]){
   post(s*44,d,0,.61,32.88,'umber')
   block(s*44,d,0,2.14,2.14,2.73,'stone')
   beam(s*44,d,23,s*35,d,32,.39,'umber')
  }
  block(s*44,90,31.3,1.44,139,1.45,'umber')
 }
 for(const d of [30,51]){
  block(0,d,31.97,106,1.04,1.25,'umber')
  for(const s of both)for(let j=0;j<5;j++)
   beam(s*j*10,d,32,s*(j+1)*10,d,35,.27,'bronze')
 }
 for(let j=-5;j<=5;j++){
  const x=j*9.65
  block(x,38,33.06,9.64,33,1.03,j%2?'stone':'glaze')
  if(j%2===0)for(let i=0;i<7;i++)block(x,23.2+4.76*i,32.9,9.66,.34,.24,'umber')
 }
 for(let j=0;j<32;j++){
  const a=pi*j/16,b=a+pi/16
  function strip(r,z,R,Z,key){
   face(0,key,polar(a,r,z),polar(b,r,z),polar(b,R,Z),polar(a,R,Z))
  }
  const edge=t=>53/Math.max(Math.abs(Math.sin(t)),Math.abs(Math.cos(t)))
  face(0,'stone',polar(a,52,34),polar(b,52,34),polar(b,edge(b),34),polar(a,edge(a),34))
  strip(52,34,52,40,'dayGlass')
  strip(52,40,43,48,'stone');strip(43,48,30,54,'stone');strip(30,54,15,58,'stone')
  strip(15,58,15,64,'umber')
  for(let i=0;i<6;i++)strip(15.1,58.2+.97*i,15.1,58.44+.97*i,'ivory')
  strip(16,64,4,69,'stone')
  beam(...space(polar(a,52,33.92)),...space(polar(a,52,40.2)),.42,'ivory')
  if(j%2===0){
   beam(...space(polar(a,15,57.9)),...space(polar(a,15,64)),.4,'ivory')
   beam(...space(polar(a,52,40)),...space(polar(a,15,58)),.48,'bronze')
   for(const [r,z,R,Z] of [[52,40,43,48],[43,48,30,54],[30,54,15,58]]){
    const rib=(t,u,h)=>polar(t,u,h+.15)
    face(0,'umber',rib(a,r,z),rib(a+.016,r,z),rib(a+.016,R,Z),rib(a,R,Z))
   }
  }
 }
 for(const z of [34,40,58,64]){
  const r=z>40?15.53:52.55
  for(let j=0;j<32;j++){
   const a=j*pi/16,b=a+pi/16
   face(0,'umber',polar(a,r,z-.21),polar(b,r,z-.21),polar(b,r,z+.45),polar(a,r,z+.45))
  }
 }
 // BF-841 describes a metal hood over a truncated cone with pots.
 post(0,centre,0,12,2.36,'clay',12,32)
 post(0,centre,2.33,11.8,6.3,'umber',10,32)
 post(0,centre,7.44,12.4,1.2,'iron',12.4,32)
 post(0,centre,8.63,12.4,8.9,'bronze',5.86,32)
 post(0,centre,17.5,5.9,80.7,'clay',3.39,24)
 for(const z of [17.48,21,32,58,69,94.34,97.53])post(0,centre,z,6.4-(z-17.5)*.031,.57,'umber',6.4-(z-17.5)*.031,24)
 for(let i=0;i<16;i++){
  const t=i*pi/8
  const port=(a,u,h)=>[u*Math.cos(t)-a*Math.sin(t),h,centre+u*Math.sin(t)+a*Math.cos(t)]
  const aperture=(r,h,u,key)=>{
   const edge=[]
   for(let j=0;j<=10;j++)edge.push(port(r*Math.cos(j*pi/10),u,h+r*Math.sin(j*pi/10)))
   face(0,key,port(r,u,2.52),...edge,port(-r,u,2.52))
  }
  aperture(1.73,4.35,11.75,'iron')
  aperture(1.43,4.35,11.78,'rubyLamp')
  aperture(1.24,4.2,11.81,'bulb')
  aperture(.75,3.98,11.85,'skylight')
  for(const a of both){
   const corner=t+a*pi/16
   face(0,'ivory',polar(t,3.57,94.84),polar(corner,3.53,96.78),polar(corner,3.53,97.36),polar(t,3.57,95.42))
  }
 }
 // Six-foot spinning wheel (D1, p. 226), treadle loom and suspended warp.
 function wheel(x,d,z,r){
  put(new T.TorusGeometry(r,.105,5,24),...at(x,d),z,'bronze',heading)
  for(let j=0;j<12;j++)line(x,d,z,x+r*Math.cos(j*pi/6),z+r*Math.sin(j*pi/6),.105,'oak')
  beam(x,d-.45,z,x,d+.87,z,.26,'iron')
 }
 function sign(str,x,d,w){
  block(x,d,9.7,w,.44,3.28,'midnight')
  title(str,x,d-.31,10.47,w-1.64,1.7,'ivory')
  for(const s of both)post(x+s*(w*.5-.83),d,12.98,.065,20.1,'bronze',.065,5)
 }
 sign('GLASS WEAVING',-23,47,19.6)
 wheel(-18,50,3.44,2.94)
 block(-18,50.55,0,7,1.68,.38,'oak')
 for(const s of both)beam(-18+2.9*s,50.61,.38,-18,50.61,3.45,.17,'oak')
 for(const d of [48,55]){
  for(const x of [-31,-23])block(x,d,0,.46,.46,7.4,'umber')
  for(const z of [.65,3.12,6.94])block(-27,d,z,8.76,.35,.38,'oak')
 }
 for(const x of [-31,-23])for(const z of [1.08,3.12,6.94])block(x,51.5,z,.41,7.52,.35,'umber')
 block(-27,51.5,3.41,7.54,7,.12,'dayGlass')
 for(let j=0;j<64;j++){
  const x=-30.57+j*.113
  line(x,49,3.5,x,6.94,.052,j%4?'opal':'gilt')
  line(x,47.75,2,x,3.53,.098,j%5?'dayGlass':'gilt')
 }
 for(const z of [2.15,2.52,3.12])rect(-27,47.7,z,7.3,.083,'trim')
 beam(-30.6,49.08,5,-23.4,49.08,5,.15,'oak')
 // The row of polishing wheels, troughs and overhead hoppers in BF-841.
 sign('POLISHING',23,47,16)
 for(let i=0;i<5;i++){
  const d=49+7*i
  block(20,d,.53,7.24,4.65,2.87,'umber')
  block(20,d,3.4,7.74,5.08,.28,'oak')
  for(const x of [16.58,23.42]){
   block(x,d-1.97,0,.5,.5,4,'stone')
   block(x,d,3.67,.5,1,1.21,'bronze')
  }
  beam(16.18,d,4.62,23.86,d,4.62,.21,'iron')
  for(const x of [18.41,21.59]){
   beam(x-.44,d,4.62,x+.44,d,4.62,1.39,'stone')
   post(x,d,5.93,.07,2.77,'bronze')
   post(x,d,8.7,.14,3.15,'bronze',1.35,10)
   post(x,d,11.85,1.43,.19,'iron',1.43,10)
   post(x,d,12,.056,11,'bronze')
  }
 }
 block(20,63,22.85,4.11,32,.36,'bronze')
 // Cut-glass displays. Alternating facets suggest reflections without
 // relying on a transparent shader or an external texture at export.
 function crystal(x,d,z,k,shape){
  const point=(i,r,h)=>[x+k*r*Math.sin(i*pi/5),z+k*h,d-k*r*Math.cos(i*pi/5)]
  for(let i=0;i<10;i++)for(let j=1;j<shape.length;j++){
   const a=shape[j-1],b=shape[j]
   face(0,['dayGlass','trim','glaze','opal','skylight'][i%5],point(i,...a),point(i+1,...a),point(i+1,...b),point(i,...b))
  }
 }
 for(const s of both){
  const d=33
  block(23*s,d,0,18,5,3.14,'oak')
  block(23*s,d,3.14,18.5,5.36,.31,'gilt')
  for(let j=-4;j<=4;j++){
   const x=23*s+j*1.94
   rect(x,d-2.58,.4,1.65,2.38,'umber')
   crystal(x,d,3.46,1.07+Math.cos(j)*.16,j%2?
    [[.49,0],[.08,.19],[.08,1.06],[.65,1.46],[.72,2.36],[.59,2.28]]:
    [[.56,0],[.43,.27],[.74,1.36],[.22,2.12],[.23,2.91],[.56,3.13],[.43,3]])
  }
  block(23*s,d-1.96,5.23,18.21,.1,.1,'bronze')
  for(const a of both)post(23*s+a*9,d-1.96,3.44,.12,1.93,'bronze')
  block(s*32,87,0,37,.47,3.75,'umber')
  for(let i=0;i<9;i++)rect(s*(16+i*4),86.67,.52,3.4,2.66,'oak')
  block(s*32,87,3.75,37.5,.77,.2,'gilt')
 }
 sign('ENGRAVING',-23,69,16)
 block(-23,75,0,12,4.7,3.66,'umber')
 block(-23,75,3.65,12.56,5,.36,'oak')
 wheel(-20.46,74,5.18,1.02)
 for(const x of [-26,-23,-20])crystal(x,76.28,4.01,.87,[[.56,0],[.79,.45],[.92,1.24],[.82,1.21]])
 for(let i=0;i<3;i++)beam(-20.48+i*.5,75,5.2,-26+i*.5,77,21,.089,'bronze')
 // A low visitor rail leaves the mouth of the furnace visible down the aisle.
 for(let i=-8;i<=8;i++){
  const u=i*pi/16
  post(15*Math.sin(u),centre-15*Math.cos(u),0,.12,3.38,'bronze')
  if(i!==8)for(const z of [1.22,3.28])
   beam(...space(polar(u,15,z)),...space(polar(u+pi/16,15,z)),.1,'bronze')
 }
}
