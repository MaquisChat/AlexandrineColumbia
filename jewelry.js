// P2-006 and P2-011. Repeated bays, colors, cases and all depths are estimates.
// Coordinates in feet from the middle of the front, looking into the exhibit.
function buildJewelryFront({T,box,drum,rod,oval,put,pillar,dome},x,y,angle,kind){
 const c=Math.cos(angle),s=Math.sin(angle),pair=[-1,1],pi=Math.PI
 const xy=(u,v)=>[x+c*u-s*v,y+s*u+c*v]
 const slab=(u,v,z,w,d,h,m)=>box(...xy(u,v),z,w,d,h,m,angle)
 const column=(u,v,z,r,h,m,t=r)=>drum(...xy(u,v),z,r,h,m,t,10)
 const lathe=(u,v,z,m,profile,n=8)=>put(new T.LatheGeometry(profile.map(([a,b])=>new T.Vector2(a,b)),n),...xy(u,v),z,m,angle)
 const ball=(u,v,z,r,m)=>put(new T.SphereGeometry(r,8,5),...xy(u,v),z,m)
 const arc=(u,z,w,h,n=20,start=pi,end=0)=>Array.from({length:n+1},(_,i)=>{
  const a=start+(end-start)*i/n
  return [u+w*Math.cos(a),z+h*Math.sin(a)]
 })
 // Indexed facade relief. Extrude only the pieces visible in silhouette.
 const batches={}
 function face(points,m,index){
  const b=batches[m]??={p:[],i:[]},base=b.p.length/3
  for(const [u,v,z] of points)b.p.push(u,z,-v)
  for(const i of index)b.i.push(base+i)
 }
 function relief(path,v,m,d=0){
  const pts=path.map(p=>new T.Vector2(...p))
  if(T.ShapeUtils.isClockWise(pts))pts.reverse()
  const idx=T.ShapeUtils.triangulateShape(pts,[]).flat()
  face(pts.map(p=>[p.x,v,p.y]),m,idx)
  if(!d)return
  face(pts.map(p=>[p.x,v+d,p.y]),m,idx.reverse())
  pts.forEach((p,i)=>{
   const q=pts[(i+1)%pts.length]
   face([[p.x,v,p.y],[p.x,v+d,p.y],[q.x,v+d,q.y],[q.x,v,q.y]],m,[0,1,2,0,2,3])
  })
 }
 function line(p,v,w,m){
  for(let i=1;i<p.length;i++){
   const [a,b]=p[i-1],[A,B]=p[i],f=w*.5/Math.hypot(A-a,B-b),dx=(B-b)*f,dz=(a-A)*f
   face([[a+dx,v,b+dz],[A+dx,v,B+dz],[A-dx,v,B-dz],[a-dx,v,b-dz]],m,[0,1,2,0,2,3])
  }
 }
 const diamond=(u,v,z,w,h,m)=>relief([[u-w,z],[u,z-h],[u+w,z],[u,z+h]],v,m)
 function flower(u,v,z,r,m){
  for(let j=0;j<8;j++){
   const a=j*pi/4
   relief([[.17,0],[.68,.19],[1,0],[.68,-.19]].map(([p,q])=>[
    u+r*(p*Math.cos(a)-q*Math.sin(a)),z+r*(p*Math.sin(a)+q*Math.cos(a))]),v,m)
  }
  diamond(u,v-.012,z,r*.32,r*.32,'gold')
 }
 const strokes={
  A:'003960 1555',B:'00094968564404 4462604000',C:'6859190702105061',D:'00094967624100',
  E:'69090060 0464',F:'000969 0454',G:'68591907021050626434',H:'0009 6069 0464',
  I:'1050 3039 1959',K:'0009 6903 2560',L:'090060',M:'0009336960',N:'00096069',O:'105062675919070210',
  R:'00094967654404 3460',S:'685919070614546362501001',T:'0969 3930',U:'090210506269',
  W:'0910355069',Y:'093469 3430'
 }
 function inscription(text,u,v,z,w,h,m='iron'){
  const step=w/text.length
  for(let i=0;i<text.length;i++){
   if(text[i]===' ')continue
   for(const path of strokes[text[i]].split(' ')){
    const p=[]
    for(let j=0;j<path.length;j+=2)p.push([u-w/2+step*(i+.5+(+path[j]-3)/8.8),z+h*(+path[j+1]/9-.5)])
    line(p,v,Math.min(.14*step,.11*h),m)
   }
  }
 }
 function jewelry(){
  // A stone welcome pier carrying a U.S. shield with draped striped bunting.
  slab(0,2.4,0,10.8,4.8,13,'stone')
  slab(0,2.4,0,11.3,5.35,.82,'ivory')
  slab(0,2.4,13,11.7,5.6,.56,'trim')
  slab(0,2.4,13.56,12.2,5.9,.22,'gilt')
  for(const [word,z,w,h] of [['THE',11,2.1,.6],['UNITED STATES',9.87,8.4,.88],['OF',9,1,.46],
    ['AMERICA',8,6.3,.96],['BIDS',7,2.1,.5],['THE WHOLE WORLD',6,9.2,.74],['WELCOME',4.64,8,1.15]])
   inscription(word,0,-.03,z,w,h)
  column(0,3,13.78,2.4,12.32,'trim',2.1)
  for(const z of [14.1,25.4,26.1])column(0,3,z,2.6,.34,'gold')
  slab(0,1.15,13.78,11.6,1.78,10,'staff')
  for(let j=0;j<8;j++){
   const a=arc(0,23.7-j*.97,6,3.6+j*.07,20,pi,2*pi)
   const b=arc(0,22.73-j*.97,6,3.67+j*.07,20,pi,2*pi)
   relief([...a,...b.reverse()],.18-j*.016,j%2?'trim':'wine')
  }
  relief([[-2.7,22.5],[2.7,22.5],[2.35,17],[0,15.83],[-2.35,17]],-.25,'gold',.27)
  relief([[-2.38,22.21],[2.38,22.21],[2.08,17.25],[0,16.19],[-2.08,17.25]],-.29,'trim')
  for(let i=-3;i<=3;i++)line([[i*.66,20.6],[i*.625,16.38+.31*Math.abs(i)]],-.32,.31,'wine')
  slab(0,-.36,20.14,4.79,.14,2.1,'glass')
  for(let i=-3;i<=3;i++)for(const z of [20.68,21.62])diamond(i*.63,-.44,z,.2,.32,'trim')
  for(const k of pair){
   for(let i=0;i<6;i++)relief([[k*2.4,21-i*.56],[k*(5.45-.29*i),23.91-1.08*i],[k*(5.36-.27*i),23.12-1.08*i],[k*2.4,20.3-i*.56]],-.48-i*.02,'gilt')
   for(const i of [0,1,2])flower(k*(1.05+1.86*i),-.17,14.54,.83,'bronze')
   const u=k*14,L=k*24.5
   // Recessed lunette framed by a gilded archivolt and paired columns.
   slab(u,3,11.4,17.45,4.2,11.8,'staff')
   slab(u,2.68,11.47,17.45,4.5,1.54,'bronze')
   for(const z of [11.37,13])slab(u,2.53,z,17.5,4.69,.18,'gilt')
   inscription(k<0?'TIFFANY AND CO':'GORHAM',u,.38,12.22,k<0?11:7.7,.86,'trim')
   inscription(k<0?'TIFFANY AND CO':'GORHAM',u,.81,21.94,k<0?13:8.9,1.26)
   relief(arc(u,13.41,6.84,6.77),.78,'ivory')
   for(const [w,v,t,m] of [[7.35,.68,.4,'stone'],[7.05,.61,.12,'gilt'],[6.67,.49,.16,'trim']])
    line(arc(u,13.41,w,w,26),v,t,m)
   for(const [X,Z] of arc(u,13.63,5.42,5.34,8,2.91,.23))flower(X,.54,Z,.84,'patina')
   flower(u,.42,16,1.91,'gilt')
   inscription(k<0?'T':'G',u,.39,16,1.33,1.68)
   for(const U of [6.13,7.32,20.71,21.9]){
    slab(U*k,1.72,0,1.47,1.9,2.17,'ivory')
    lathe(U*k,1.65,2.17,'trim',[[.76,0],[.76,.27],[.6,.42],[.54,8.1],[.78,8.39],[.79,9.28]],10)
    column(U*k,1.65,10.75,.82,.4,'gilt')
   }
   // Piers, medallions, bundled uprights and spherical finials.
   slab(L,2.65,0,5.44,5.3,13.5,'stone')
   slab(L,2.65,13.5,4.06,4.2,9.93,'ivory')
   slab(L,2.65,0,5.92,5.65,.61,'ivory')
   for(const z of [12.61,13.5,22.45,23.35])slab(L,2.65,z,z<15?6.2:4.9,z<15?6.15:4.9,.49,z<13||z===22.45?'gilt':'trim')
   for(const p of pair)slab(L+p*1.56,.45,13.99,.34,.44,8.46,'trim')
   for(const j of [-2,-1,0,1,2]){
    diamond(L+j*1.03,-.45,13.28,.47,.38,'gilt')
    flower(L+j*1.03,-.47,13.28,.29,'bronze')
   }
   for(const i of [-1,0,1]){
    ball(L+i*1.51,.33,14.6,.75,'gilt')
    column(L+i*.98,2.65,23.84,.48,4.92,'trim')
    for(const z of [24.16,25.2,27.42,28.33])column(L+i*.98,2.65,z,.56,.18,'gilt')
    ball(L+i*.98,2.65,29,.52,'gold')
   }
   flower(L,.28,20.32,1.38,'gilt')
   flower(L,.28,16.9,.76,'bronze')
   diamond(L,.29,18.39,.24,.77,'gilt')
   inscription(k<0?'TIFFANY':'GORHAM',L,-.05,8,4.72,.86)
   inscription('NEW YORK',L,-.05,6.92,4.52,.61)
   slab(u,2.9,23.2,17.27,4.91,.42,'stone')
   // Draw the photographed lattice gates partly aside for access.
   for(const side of pair){
    const A=u+side*5.63
    for(const f of pair)slab(A+f*1.37,2.55,.14,.12,.16,5.41,'bronze')
    for(const z of [.24,1.39,5.32])slab(A,2.55,z,2.78,.21,.18,'iron')
    slab(A,2.55,.37,2.68,.12,.96,'bronze')
    for(let b=-1;b<=1;b++){
     const X=A+b*.9
     diamond(X,2.45,.88,.26,.32,'gold')
     for(let j=0;j<4;j++){
      const z=1.42+j*.98
      for(const f of pair)line([[X+f*.45,z],[X-f*.45,z+.98]],2.54,.085,'bronze')
      diamond(X,2.48,z+.49,.12,.16,'gilt')
     }
     ball(X,2.55,5.55,.19,'gold')
    }
   }
   // Open arcades and small return-bay windows on each side.
   slab(k*27.33,1.55,0,.64,2.87,13.75,'stone')
   for(let j=0;j<4;j++){
    const X=k*(31.45+j*8.04)
    slab(X,1.46,0,8.04,2.6,1.97,'stone')
    relief([...arc(X,8.18,3.59,3.65,12),[X+4.02,8.18],[X+4.02,13.38],[X-4.02,13.38],[X-4.02,8.18]],.43,'ivory',2.3)
    line(arc(X,8.18,3.56,3.63,14),.32,.24,'gilt')
    slab(X+k*3.9,1.46,1.97,.84,2.63,6.27,'staff')
    slab(X+k*3.9,1.46,8.07,1.19,2.91,.38,'gilt')
    flower(X,.3,12.65,.56,'gilt')
    slab(X,2.31,1.97,7.94,3.48,.22,'gilt')
    for(let i=-2;i<=2;i++){
     const U=X+1.31*i
     lathe(U,2.5,2.19,i%2?'trim':'gold',[[0,0],[.38,0],[.11,.16],[.1,.65],[.37,.85],[.36,1.33],[0,1.37]],6)
    }
    for(let h=0;h<6;h++)column(X+(h-2.5)*1.31,1.52,13.38,.26,1.62,'trim',.13)
   }
   for(const h of [13.34,14.93])slab(43.54*k,1.6,h,32.12,3.43,.32,'trim')
   slab(43.54*k,4.97,12.46,32.12,5.03,.92,'stone')
  }
 }
 function norway(){
  // P2-011 screen proportions refined in Study 10. Twin timber arch rings and a deep, scalloped central opening.
  const arch=(r,n=28)=>arc(0,8.55,r,r+.84,n)
  relief([...arch(10.4),[12,8.55],[12,21.6],[-12,21.6],[-12,8.55]],.37,'umber',5.55)
  for(const [r,w,v,m] of [[11.91,.47,.23,'soffit'],[11.52,.32,.17,'oak'],[11.07,.65,.16,'ivory'],[10.57,.34,.1,'oak']])
   line(arch(r),v,w,m)
  for(const [u,z] of arc(0,8.55,11.15,11.99,36,3.1,.04)){
   diamond(u,.06,z,.41,.41,'oak')
   diamond(u,.02,z,.21,.21,'gold')
  }
  function lattice(u,z,w,count){
   const pitch=w/count
   for(let i=0;i<count;i++){
    const a=u-w/2+i*pitch
    slab(a,.96,z,.35,1.16,2.79,'soffit')
    for(const k of pair)
     relief([[a+.08,z+1.4-k*1.54],[a+pitch-.08,z+1.4+k*1.06],[a+pitch-.08,z+1.4+k*1.54],[a+.08,z+1.4-k*1.06]],.55,'umber',.79)
    flower(a+pitch/2,.42,z+1.4,.57,'ivory')
   }
   slab(u+w/2,.96,z,.35,1.16,2.79,'soffit')
   for(const h of [z-.4,z+2.75])slab(u,1.16,h,w,2.47,.45,'soffit')
  }
  lattice(0,21.8,24,8)
  slab(0,1.27,25,27,3.4,.64,'oak')
  for(const k of pair){
   const X=k*12.24
   slab(X,2.95,0,1.86,5.95,25.2,'soffit')
   for(const z of [.36,6.45,8.53,21.11,24.96])slab(X,2.95,z,2.45,6.36,.37,'oak')
   for(const i of [-1,0,1]){
    slab(X+i*.54,-.04,8.84,.23,.11,12.28,'oak')
    relief([[X+i*.52-.23,.9],[X+i*.52+.23,.9],[X+i*.52,6.31]],-.09,'oak')
   }
   for(const v of [.84,5.14]){
    lathe(k*10.76,v,0,'oak',[[0,0],[.59,0],[.59,.9],[.4,1.1],[.4,7.52],[.72,7.91],[.72,8.55]])
    for(const z of [.91,4.35,7.35,8.12])column(k*10.76,v,z,.63,.21,'ivory')
   }
   // Paired heraldic lozenges and foliate spandrels.
   const a=k*9.88
   diamond(a,.15,18.95,1.84,1.84,'ivory')
   diamond(a,.12,18.95,1.65,1.65,'wine')
   relief([[.51,.72],[.56,.27],[.28,.25],[.47,-.14],[1,-.37],[.53,-.47],[.14,-.19],
    [-.42,-.47],[-.25,-.74],[.13,-.88],[-.48,-.89],[-.86,-.16],[-.39,.16],[.1,.21],[.03,.7]]
    .map(([p,q])=>[a-k*p,18.95+q]),.07,'gold')
   line([[a+k*.6,18.69],[a+k*.91,19.33],[a+k*.56,19.52]],.045,.17,'gold')
   for(let i=0;i<3;i++){
    flower(k*(3+i*1.65),.21,21-.28*i,.68,'gilt')
    flower(k*11.43,.21,12+i*1.61,.62,'gilt')
   }
   for(let i=0;i<4;i++){
    const w=5.18+i*1.84
    line(arc(k*w,20.84,.82,.58,16,0,2*pi),.24,.117,'oak')
    line(arc(k*11.41,10.55+i*1.9,.53,.87,16,0,2*pi),.24,.117,'oak')
   }
   lattice(k*22.78,16.83,18.24,6)
   for(let i=0;i<4;i++){
    const u=k*(15.94+i*4.54)
    slab(u,1.34,0,4.55,1.69,5.73,'umber')
    for(let j=0;j<7;j++)slab(u,.47,.28+j*.77,4.51,.21,.69,'soffit')
    const U=u+k*1.91
    slab(U,1.35,0,.77,1.79,6.72,'oak')
    for(const z of [1.03,5.74,6.6,7.61,11.87,12.36])slab(U,1.35,z,1.05,1.93,.2,'ivory')
    for(let j=0;j<3;j++)diamond(U,.32,2.14+j*1.2,.28,.54,'gilt')
    lathe(U,1.35,6.72,'oak',[[.59,0],[.69,.47],[.33,1.23],[.36,5.51],[.69,5.87],[.66,6.3]])
    relief([...arc(u,12.95,1.89,2.25,12),[u+2.27,12.95],[u+2.27,16.45],[u-2.27,16.45],[u-2.27,12.95]],.43,'soffit',1.75)
    line(arc(u,12.91,1.87,2.25,12),.31,.14,'oak')
    flower(U,.35,14.82,i<3?.92:.52,'oak')
   }
   slab(k*22.78,1.32,19.95,18.32,2.63,.37,'oak')
   slab(k*20,60,0,23.5,2.3,14,'soffit')
   slab(k*20,59.41,13.85,23.9,3.91,.63,'oak')
  }
  // P2-011-L resolves a gable, boarded upper story and miniature figures
  // between paired sets of raised wheels. No maker is assigned to them.
  const timber=(u,v,z,U,V,Z,w,m)=>rod(...xy(u,v),z,...xy(U,V),Z,w,w,m)
  slab(0,59,0,17.3,1.35,18.8,'soffit')
  relief([[-10,18.74],[10,18.74],[0,24.3]],57.95,'umber',2.9)
  line([[-10,18.74],[0,24.3],[10,18.74]],57.59,.56,'ivory')
  for(let j=-10;j<=10;j++){
   const h=23.73-Math.abs(j)*.43
   slab(j*.79,57.55,14,.73,.45,h-14,'soffit')
  }
  for(const h of [8,14,18.6])slab(0,57.17,h,18.09,.58,.36,'oak')
  for(const k of pair){
   slab(k*3.6,57.41,7.86,7.11,.33,6.22,'oak')
   for(let j=1;j<=7;j++)slab(k*(j-.5),57.1,8,.89,.33,5.98,'umber')
   line([[k*6.7,13.8],[k*.1,8.2]],56.85,.39,'soffit')
   for(const t of [8.19,14.48])slab(k*t,56.67,8,.55,.72,10.93,'oak')
   slab(k*11.48,57.79,14.45,6.62,1.3,4.24,'umber')
   slab(k*11.48,57.79,18.66,6.77,1.43,.43,'oak')
  }
  slab(0,57.07,15.26,7.19,.64,2.91,'ivory')
  for(let i=-2;i<=2;i++){
   slab(i*1.33,56.72,15.68,1.1,.24,1.46,'glass')
   relief(arc(i*1.33,17.14,.55,.6,8),56.54,'glass')
  }
  // A light, arcing sign is visible above the eaves.
  const word='NORWAY'
  for(let j=0;j<6;j++){
   const u=(j-2.5)*3.48
   inscription(word[j],u,57.2,27.35-.033*u*u,2.6,2,'gilt')
  }
  line(arc(0,15.9,14.71,13.3,36,2.84,.3),57.4,.12,'gilt')
  for(const k of pair)timber(0,57.5,24.2,k*8.3,57.5,25.9,.044,'iron')
  slab(0,53,0,28,7.62,7.61,'oak')
  slab(0,53,7.61,28.29,7.94,.41,'soffit')
  for(let i=-3;i<=3;i++){
   const u=i*3.88
   slab(u,49.16,1,3.57,.21,5.84,'gilt')
   slab(u,49.01,1.19,3.29,.17,5.47,'umber')
   diamond(u,48.86,3.93,1.39,2.43,'wine')
   flower(u,48.83,3.93,1.13,'ivory')
  }
  for(const k of pair){
   // Four raised displays, each with a spoked wheel, shaft and saddle.
   for(const i of [0,1]){
    const u=k*(6.18+4.14*i),v=51.19
    for(const [r,w,m] of [[1.92,.106,'iron'],[1.8,.064,'ivory']])
     put(new T.TorusGeometry(r,w,5,26),...xy(u,v),10.05,m,angle)
    for(let j=0;j<16;j++){
     const a=j*pi/8
     line([[u,10.05],[u+1.88*Math.cos(a),10.05+1.88*Math.sin(a)]],v-.03,.058,'ivory')
    }
    ball(u,v-.08,10.05,.27,'gold')
    timber(u,v+.18,10.05,u-.57*k,v+.43,13.26,.091,'oak')
    slab(u-.77*k,v+.43,13.16,1.67,.87,.36,'oak')
    timber(u,v+.26,10.05,k*(7.64+1.12*i),v+.61,19.3,.065,'iron')
   }
  }
  // Display mannequins in regional dress. D1-330, Group 104.
  for(const i of [-1,0,1]){
   const u=i*2.59,v=52
   const cloth=i?'wine':'midnight'
   for(const k of pair)column(u+k*.25,v,8,.19,2.39,'iron')
   if(i){
    column(u,v,8.15,1.12,2.16,'velvet',.51)
    relief([[u-.7,8.25],[u+.7,8.25],[u+.36,10.32],[u-.36,10.32]],v-1.04,'ivory')
   }
   lathe(u,v,10.27,cloth,[[.62,0],[.53,.22],[.73,1.22],[.23,1.42]])
   column(u,v,10.32,.64,.15,'gilt')
   for(const k of pair){
    timber(u+k*.63,v,11.43,u+k*.87,v-.18,10.63,.185,i?'ivory':cloth)
    timber(u+k*.87,v-.18,10.63,u+k*.41,v-.73,10.3,.153,i?'ivory':cloth)
    ball(u+k*.4,v-.72,10.3,.16,'soffit')
   }
   ball(u,v,12.06,.46,'soffit')
   if(i)lathe(u,v,12.13,'ivory',[[.59,0],[.51,.38],[.31,.55],[0,.58]])
   else lathe(u,v,12.33,'iron',[[.65,0],[.65,.09],[.42,.09],[.45,.61],[0,.61]])
  }
  // A carved pedestal centered at the far end of the walking lane.
  for(const [h,w,b,m] of [[0,3,.41,'oak'],[.41,2.58,2.64,'umber'],[3.05,3.1,.29,'gilt'],[3.34,2.69,.41,'oak']])
   slab(0,44,h,w,w,b,m)
  flower(0,42.63,1.79,.94,'gilt')
  lathe(0,44,3.75,'bronze',[[1,0],[.9,.32],[.57,.68],[.75,1.16],[.38,1.95],[.46,2.68],[.19,2.95]])
  ball(0,44,7.1,.43,'bronze')
  for(const k of pair)timber(k*.32,44,6.3,k*1.09,44,5.53,.14,'bronze')
  // Upper and lower rows of cases frame the raised tableau.
  for(const k of pair)for(const v of [19,41]){
   const u=k*10
   if(k===-1){
    for(const d of pair)for(const t of pair)slab(u+3.8*d,v+2.18*t,4.89,.17,.17,6.38,'oak')
    slab(u,v,11.21,8.35,5.03,.47,'oak')
    for(const h of [5.01,10.93,11.68])slab(u,v,h,8.26,4.96,.16,'gilt')
    for(const j of [-1,0,1]){
     lathe(u+2.18*j,v,5.13,'trim',[[.72,0],[.67,.23],[.47,.51],[.65,1.84],[.68,2.05],[0,2.05]])
     column(u+2.18*j,v,7.16,.76,.16,'gold',.61)
     line(arc(u+2.18*j+.63,6.3,.44,.67,12,-pi*.5,pi*.5),v,.13,'ivory')
    }
   }else{
    slab(u,v+1.87,4.76,7.81,.56,5.56,'oak')
    for(const i of [-1,0,1]){
     slab(u+i*2.47,v+1.51,5.13,2.25,.27,4.76,'umber')
     for(const h of [6.27,8.61])flower(u+i*2.47,v+1.31,h,.91,'gilt')
    }
    for(const t of pair)column(u+3.76*t,v+1.76,4.8,.25,6.11,'gilt')
    slab(u,v+1.69,10.27,8.12,1.27,.35,'soffit')
   }
  }
 }
 const american=kind==='jewelry',half=american?60:32
 if(american)jewelry()
 else norway()

 // Open vitrines and stepped velvet stands. Leave the entrance axes clear.
 function casework(u,v,w,tall){
  const h=tall?8.14:4.67
  slab(u,v,0,w,4.8,2.23,'oak')
  slab(u,v,2.24,w+.4,5.13,.25,'gilt')
  slab(u,v,2.49,w,4.74,.17,'wine')
  for(const k of pair){
   const U=u+k*w*.235
   slab(U,v-2.41,.27,w*.44,.06,1.59,'ivory')
   slab(U,v-2.46,.38,w*.44-.21,.08,1.37,'umber')
   for(const j of pair)slab(u+k*(w*.5-.18),v+2.26*j,2.49,.18,.18,h-2.49,'gilt')
  }
  slab(u,v,h,w+.38,5.13,.22,'glaze')
  if(tall){
   slab(u,v,h+.22,w+.61,5.35,.31,'oak')
   for(const k of pair)slab(u+k*w*.18,v-2.27,2.49,.12,.13,h-2.49,'gilt')
   slab(u,v,h+.53,w-.48,4.61,.31,'umber')
  }
  for(let i=-1;i<=1;i++){
   const U=u+i*w*.29,r=tall?.83:.45,q=i===0?1:.74
   if(!tall){
    lathe(U,v,2.66,'ivory',[[0,0],[.74,0],[.9,.8],[.39,1.24],[.37,1.58],[0,1.58]])
    line(arc(U,3.85,.58,.64,10,pi,2*pi),v-.78,.085,'gold')
    diamond(U,v-.85,3.23,.16,.18,'patina')
   }else{
    lathe(U,v,2.66,i?'trim':'gold',[[0,0],[r,0],[r,.18],[r*.35,.4],[r*.9,r*q*2],
     [r,r*q*2.72],[.31*r,q*r*3.23],[.44*r,q*r*3.68],[0,q*r*3.71]],7)
    ball(U,v,2.66+q*r*4.14,r*.4,'gold')
    column(U,v,2.66+r*q*2.73,r*.99,.1,i?'gold':'trim',r*.98)
   }
  }
 }
 for(const k of pair){
  slab(k*(half-.58),34.7,0,1.04,57,12,american?'ivory':'umber')
  for(const v of [13,31,49]){
   slab(k*(half-1.24),v,1.45,.45,15.5,9.25,american?'wine':'oak')
   for(const h of [1.28,10.7])slab(k*(half-1.36),v,h,.66,16,.19,'gilt')
   casework(k*(half-9.5),v,11,true)
  }
  for(const v of [19,41])casework(k*(american?28:10),v,8,false)
 }
 if(american){
  slab(0,62.6,0,118.4,1.62,14.85,'ivory')
  for(let j=-4;j<=4;j++){
   const u=j*12.64
   slab(u,61.53,1.24,11.46,.61,12.82,'gilt')
   slab(u,61.02,1.48,11,.67,12.31,j%2?'wine':'glass')
   flower(u,60.59,9.58,3.06,'ivory')
  }
  for(const v of [15,33,51])casework(0,v,10,true)
 }
 for(const [m,{p,i}] of Object.entries(batches)){
  const g=new T.BufferGeometry()
  g.setAttribute('position',new T.Float32BufferAttribute(p,3))
  g.setAttribute('uv',new T.Float32BufferAttribute(new Float32Array(p.length*2/3),2))
  g.setIndex(i)
  g.computeVertexNormals()
  put(g,x,y,0,m,angle)
 }
}
