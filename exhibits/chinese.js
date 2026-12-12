// Wah Mee Exposition Co. • D1 20809–10. Modeled as a view into the fair display.
// Portal from PW-N198 and SH-521, temple case from DC-N54 and BF-866.
// The route joining them, palette, heights and precise spacing are interpreted.
function chineseExhibit({T,put,at,heading,block,post,face,rect,line,disk,arch,windowPane,gate,title,both,pi,beam,cap,hip,gable}){
 // View the four faces from outside in turn. Keep the arch openings truly open.
 const turns=[[1,0],[0,1],[-1,0],[0,-1]]
 function tier(cx,cy,z,width,rise,paired,crown){
  const a=width/2,span=paired?a:width
  const r=span*.346,head=rise-.53-r
  for(const [c,s] of turns){
   const point=(u,h,v)=>[cx+c*u-s*v,z+h,cy+s*u+c*v]
   const sheet=(u,v,w,h,d,key)=>face(0,key,point(u,v,d),point(u+w,v,d),point(u+w,v+h,d),point(u,v+h,d))
   for(const x of paired?[-span/2,span/2]:[0]){
    for(const k of both)sheet(x+(k<0?-span/2:r),0,span/2-r,rise,-a,'staff')
    for(let j=0;j<8;j++){
     const t=pi*j/8,q=t+pi/8
     const u=x-r*Math.cos(t),v=x-r*Math.cos(q)
     const h=head+r*Math.sin(t),H=head+r*Math.sin(q)
     face(0,'staff',point(u,h,-a),point(v,H,-a),point(v,rise,-a),point(u,rise,-a))
     face(0,'umber',point(u,h,-a-.025),point(v,H,-a-.025),point(v,H+.14,-a-.025),point(u,h+.14,-a-.025))
    }
   }
   // Lacquer balcony with an upturned drip edge and little corner bells.
   const b=a+1.24
   for(const h of [.12,1.08])sheet(-b,h,2*b,.14,-b,'umber')
   for(let i=0;i<7;i++)sheet(-b+i*b/3,0,.14,1.2,-b,'umber')
   for(let i=0;i<6;i++){
    const lip=i=>point((i/3-1)*(b+.28),-.23+.95*Math.pow((i-3)/3,4),-b-.28)
    const foot=i=>point((i/3-1)*a,-1.12,-a)
    face(0,'wine',foot(i),foot(i+1),lip(i+1),lip(i))
   }
   const [x,,d]=point(-b-.28,0,-b-.28)
   post(x,d,z-.69,.07,1.37,'bronze',.07,4)
   post(x,d,z-1.3,.5,.66,'gilt',.18,6)
  }
  block(cx,cy,z-.4,width+2.45,width+2.45,.48,'umber')
  if(crown){
   hip(cx,cy,z+rise,width+3,width+3,6,'wine')
   for(const k of both)for(const j of both){
    const x=cx+k*(a+1.5),d=cy+j*(a+1.5)
    beam(x,d,z+rise,x+.83*k,d+.83*j,z+rise+1.24,.17,'bronze')
    post(x,d,z+rise-1.33,.52,.84,'gilt',.11,7)
    post(x,d,z+rise-.5,.065,.65,'bronze',.065,4)
   }
   post(cx,cy,z+rise+5,.13,8,'gilt')
   face(cy,'wine',[cx,z+rise+9],[cx+4.6,z+rise+8,cy+.85],[cx+4.6,z+rise+11.6,cy+.85],[cx,z+rise+12.75])
  }
 }
 for(const k of both){
  const x=23.5*k
  block(x,14.5,0,17,17,29,'ivory')
  block(x,14.5,0,17.4,17.4,1.2,'stone')
  for(const edge of both){
   block(x+edge*8.32,14.5,0,.39,17.35,29,'oak')
   for(const z of [4,18]){
    block(x+edge*8.52,14.5,z,.24,11,7,'glass')
    for(const d of [9,14.5,20])block(x+edge*8.68,d,z,.18,.22,7,'oak')
   }
  }
  windowPane(x,5.89,3.6,11.2,8.4,'oak',4,3)
  windowPane(x,5.89,17.7,11.2,7.4,'oak',2,1)
  title('CHINESE THEATRE',x,5.85,14,14.9,1.62,'wine')
  block(x,14.5,28.2,18,18,1.4,'oak')
  let z=30
  for(let i=0;i<6;i++){
   const h=8.21-i*.47
   tier(x,14.5,z,15-i*1.74,h,i<3,i===5)
   z+=h
  }
  // Lower storefronts, upper timber galleries and rear pavilions.
  block(k*44.5,8,0,25,3.5,11,'ivory')
  windowPane(k*44.5,6.13,1.3,21,6.2,'oak',6,2)
  title(k<0?'THEATRE':'TEA HOUSE',k*44.5,6.09,8.7,18,1.7,'umber')
  block(k*44.5,8,10.94,25.7,4.4,.72,'umber')
  block(k*39,44,0,34,48,22,'ivory')
  gable(k*39,44,22,36.5,51,10,'umber')
  for(let j=-1;j<=1;j++)windowPane(k*44+j*7,19.79,13,5.45,6,'oak',2,2)
  for(let j=0;j<5;j++){
   const d=26+j*8.6
   for(const h of [3,14]){
    block(k*21.85,d,h,.35,6,6,'glass')
    block(k*21.57,d,h+.12,.27,.23,5.9,'oak')
    block(k*21.57,d,h+3,.27,6,.25,'oak')
   }
   post(k*16.4,d,0,.45,21,'wine')
   post(k*16.4,d,0,.72,1.5,'stone')
  }
  block(k*19,44,10.7,7.5,44,.76,'oak')
  block(k*19,44,21,9,45,1,'umber')
  for(const h of [11.7,14.1])block(k*16.2,44,h,.36,44,.34,'wine')
  for(let j=0;j<26;j++)block(k*16.2,23+j*1.65,11.4,.16,.18,2.7,'oak')
  // Ticket windows leave the way to the display clear between the pillars.
  block(k*11.5,11.5,0,7,8,12.6,'wine')
  windowPane(k*11.5,7.42,3.4,5.9,7.8,'gilt',3,3)
  post(k*7.7,7,0,.53,14,'wine')
  for(const h of [0,11.75])post(k*7.7,7,h,.76,1.2,'gilt')
  for(const d of [9,21])post(k*11,d,14,.49,13,'wine')
 }
 block(0,14.5,12.7,31,19,1.5,'umber')
 block(0,12,14.15,30,10,5.5,'midnight')
 for(const z of [14.24,19.25])rect(0,6.89,z,29.95,.22,'gilt')
 title('WAH MEE EXPOSITION CO',0,6.8,17.3,26,1.66,'trim')
 title('CHINESE VILLAGE CHINESE THEATRE',0,6.8,15.95,22,.85,'trim')
 title('JOSS HOUSE BAZAAR AND TEA GARDEN',0,6.8,14.81,22,.85,'trim')
 for(let i=-13;i<=13;i++){
  disk(i*1.06,4.9,13.36,.45,'gilt',6)
  disk(i*1.06,4.85,13.36,.22,'wine',6)
 }
 gable(0,14.5,26,29,21,8,'patina')
 block(0,14.5,33.83,30,1,.75,'bronze')
 for(const k of both){
  beam(k*14.85,14.5,34.15,k*17.1,14.5,35.25,.24,'gilt')
  post(k*12.92,5.92,16.6,.09,5.3,'bronze')
  post(k*12.92,5.92,15.34,.72,2.3,'rubyLamp',.72,10)
  post(k*12.92,5.92,15.12,.51,.24,'gilt')
 }
 // Inferred interior under a gabled hall. The two opposite photographs
 // document the patterned cloth, long plinth, raised side shelves and figures.
 block(0,114,0,111,104,21,'ivory')
 gable(0,113,21,114,103,14,'iron')
 block(0,54.25,19.9,46,20,1.1,'oak')
 block(0,52,0,32,29,.11,'planks')
 for(const k of both){
  block(k*18.6,53,0,6.7,19,20,'ivory')
  post(k*15.18,44.7,0,.56,20,'wine')
  post(k*15.18,44.7,0,.73,1.12,'stone')
 }
 block(0,60.22,0,31,4.2,3.58,'midnight')
 block(0,60.22,3.52,31.4,4.55,.28,'oak')
 rect(0,57.9,3.53,31.36,.09,'gilt')
 for(let i=-8;i<=8;i++)for(let j=0;j<2;j++){
  const x=i*1.8,z=.99+j*1.65
  for(const [r,key,d] of [[.865,'ivory',58.06],[.712,'wine',58.01],[.574,'gilt',57.97],[.45,'midnight',57.94],[.27,'ivory',57.90]]){
   face(d,key,[x-r,z],[x,z-r],[x+r,z],[x,z+r])
  }
 }
 for(let i=-4;i<=4;i++){
  const x=i*3.4
  rect(x,61.89,3.8,3.4,11.68,'umber')
  for(const k of both)rect(x+1.6*k,61.83,3.9,.1,11.43,'gilt')
  for(const h of [4,11.34,15.12])rect(x,61.78,h,3.2,.13,'gilt')
  for(let j=0;j<8;j++){
   const a=j*pi/4
   disk(x+.82*Math.cos(a),61.71,13.25+.82*Math.sin(a),.375,'gold',6)
  }
  disk(x,61.65,13.25,.41,'wine',8)
  // Original sculpted figures are represented schematically.
  const high=Math.abs(i)>1,base=high?5.05:3.81,r=high?.76:1.1
  if(high)block(x,60,3.8,3.37,2.8,1.25,'wine')
  post(x,59.95,base,r+.12,.32,'gilt')
  post(x,59.95,base+.32,r,r*2.76,i%2?'wine':'patina',r*.58)
  post(x,59.95,base+r*3,r*.89,r*1.25,'fabric',r*.56)
  for(const k of both)beam(x+k*.68*r,59.92,base+3.91*r,x+k*.32*r,59.27,base+3.03*r,.27*r,'wine')
  const y=base+4.54*r
  put(new T.SphereGeometry(r*.42,8,6).scale(.96,1.28,1),...at(x,59.94),y,'ivory',heading)
  post(x,59.94,y+.28*r,.56*r,r*.71,'midnight',r*.39)
  post(x,59.94,y+r,.21,.24,'gilt')
 }
 block(0,60.48,15.43,31,3.75,1.7,'wine')
 for(let i=-34;i<=34;i++)rect(i*.44,58.55,14.28,.115,1.19,'gilt')
 for(let i=-13;i<=13;i++)disk(1.1*i,58.52,16.22,.4,'gold',8)
}
