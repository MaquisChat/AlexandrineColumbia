// Independent Wild West grounds, 1893. Billing follows the locator ad.
// Times and prices follow the Chicago Inter Ocean, May 21, 1893. The
// red scrolls draw on the programme cover. The
// timber elevations, ticket windows, lighting and ornament are conjectural.
function buildShowGate(kit,show){
 const {T,mats,put,box,rod,drum}=kit,{at,angle}=show
 const pi=Math.PI,sides=[-1,1],east=angle+pi/2
 const block=(x,y,z,d,w,h,key)=>box(...at(x,y),z,d,w,h,key,angle)
 const place=(g,x,y,z,key,yaw=angle)=>put(g,...at(x,y),z,key,yaw)
 const pole=(x,y,z,r,h,key,top=r)=>drum(...at(x,y),z,r,h,key,top,9)
 const brace=(x,y,z,X,Y,Z,r,key)=>rod(...at(x,y),z,...at(X,Y),Z,r,r,key)
 function ball(x,y,z,r,key){
  place(new T.SphereGeometry(r,7,4),x,y,z,key)
 }
 // A single embeddable print sheet for the marquee, tickets, bills and flags.
 const sheet=document.createElement('canvas')
 sheet.width=sheet.height=2048
 const c=sheet.getContext('2d'),tiles={}
 const gold='#d79a42',paper='#fff0c8',red='#ad3023',ink='#192d43',black='#301f26'
 function tile(name,x,y,w,h,color,draw){
  tiles[name]=[x,y,w,h]
  c.save()
  c.translate(x,y)
  c.beginPath();c.rect(0,0,w,h);c.clip()
  c.fillStyle=color;c.fillRect(0,0,w,h)
  draw(w,h)
  c.restore()
 }
 function frame(w,h,r,key,weight){
  c.lineWidth=weight;c.strokeStyle=key;c.strokeRect(r,r,w-2*r,h-2*r)
 }
 function star(x,y,r,color){
  c.fillStyle=color;c.beginPath()
  for(let j=0;j<10;j++){
   const q=j*pi/5,t=j%2?r*.425:r
   c.lineTo(x+t*Math.sin(q),y-t*Math.cos(q))
  }
  c.closePath();c.fill()
 }
 function lettering(line,x,y,width,height,color,shade,serif=true){
  c.save()
  c.font='bold 140px '+(serif?'Georgia,serif':'sans-serif')
  c.textAlign='center';c.textBaseline='alphabetic'
  const m=c.measureText(line)
  c.translate(x,y+height/2)
  c.scale(width/m.width,height/m.actualBoundingBoxAscent)
  if(shade){c.fillStyle=shade;c.fillText(line,5,6)}
  c.fillStyle=color;c.fillText(line,0,0)
  c.restore()
 }
 // Original signwriter-style outlines. Each glyph includes its serifs.
 const letters={
  W:[126,'M0 0H46V9L37 13L47 65L59 13L51 9V0H87V9L80 13L89 65L101 13L92 9V0H126V9L117 13L96 101H77L63 48L48 101H29L9 13L0 9Z'],
  I:[47,'M0 0H47V10L36 14V86L47 90V100H0V90L11 86V14L0 10Z'],
  L:[78,'M0 0H49V10L35 14V87H51L66 61H78V100H0V90L10 86V14L0 10Z'],
  D:[90,'M0 0H45Q89 0 89 50Q89 100 45 100H0V90L10 86V14L0 10Z M36 13V87H43Q61 87 61 50Q61 13 43 13Z'],
  E:[83,'M0 0H80V32H69L55 13H36V43H45L51 32H60V69H51L45 57H36V87H57L72 63H83V100H0V90L10 86V14L0 10Z'],
  S:[77,'M74 0V34H62Q53 12 35 12Q19 14 29 26C40 37 76 41 76 70Q76 102 42 102Q27 102 17 95L11 100H1V64H14Q24 90 44 88Q63 85 47 72C30 62 1 59 1 29Q2 -2 36 -2Q51 -2 59 6L64 0Z'],
  T:[87,'M0 0H87V37H77L61 13H56V86L68 90V100H19V90L31 86V13H26L10 37H0Z']
 }
 function title(x,y,w,h){
  const glyphs=Array.from('WILD WEST',ch=>letters[ch]||[29])
  const width=glyphs.reduce((s,g)=>s+g[0]+7,-7)
  c.save();c.translate(x,y);c.scale(w/width,h/100)
  c.transform(1,0,-.055,1,3,0)
  for(const [span,path] of glyphs){
   if(path){
    const glyph=new Path2D(path)
    c.save();c.translate(3.4,4.6)
    c.lineJoin='round';c.lineWidth=4.4;c.strokeStyle=black;c.stroke(glyph)
    c.fillStyle=black;c.fill(glyph,'evenodd');c.restore()
    c.lineJoin='round';c.lineWidth=2.4;c.strokeStyle='#572317';c.stroke(glyph)
    c.fillStyle=paper;c.fill(glyph,'evenodd')
    c.lineWidth=1.1;c.strokeStyle=gold;c.stroke(glyph)
   }
   c.translate(span+7,0)
  }
  c.restore()
 }
 tile('show',0,0,2048,336,red,(w,h)=>{
  frame(w,h,12,gold,7);frame(w,h,25,paper,2)
  title(141,49,1766,228)
  for(const x of [83,w-83])star(x,167,48,paper)
 })
 tile('bill',0,336,2048,320,paper,(w,h)=>{
  frame(w,h,15,red,9);frame(w,h,28,ink,3)
  lettering('BUFFALO BILL’S',1024,155,1740,200,ink,gold)
  for(const x of [88,w-88])star(x,159,46,red)
 })
 tile('congress',0,656,2048,160,ink,(w,h)=>{
  frame(w,h,9,gold,4)
  lettering('AND CONGRESS OF ROUGH RIDERS OF THE WORLD',1024,79,1944,98,paper)
 })
 tile('tickets',0,816,1024,192,ink,(w,h)=>{
  frame(w,h,11,gold,5)
  lettering('TICKETS',512,92,719,122,paper,red)
  for(const x of [79,945])star(x,98,43,gold)
 })
 tile('hour',1024,816,1024,192,paper,(w,h)=>{
  frame(w,h,10,ink,4)
  lettering('3 & 8.30 P.M.',512,91,735,118,red,gold)
  for(const x of [79,945])star(x,98,43,ink)
 })
 tile('poster',0,1008,896,1040,paper,(w,h)=>{
  frame(w,h,18,ink,11);frame(w,h,39,red,4)
  lettering('BUFFALO BILL’S',448,114,725,82,ink,gold)
  c.fillStyle=red;c.fillRect(54,181,788,161)
  title(84,201,722,108)
  lettering('TWO PERFORMANCES DAILY',448,395,753,59,ink)
  // Illustrated handbill. A galloping horse in silhouette.
  c.fillStyle='#dfb164';c.beginPath();c.arc(432,592,143,0,2*pi);c.fill()
  c.fillStyle='#b48754'
  c.fill(new Path2D('M55 620L180 672L245 619L335 665L510 623L603 644L731 581L842 609V733H55Z'))
  c.fillStyle=ink
  c.fill(new Path2D('M129 569Q174 502 263 538 Q288 508 357 534 Q421 553 475 523 Q542 467 587 495 L606 464 L610 501 L633 474 L630 512 L697 553 Q706 591 671 579 L626 561 L594 559 L527 602 L633 589 L740 666 L712 661 L621 617 L499 643 L580 688 L565 709 L472 660 L449 620 Q384 633 331 611 L288 640 L171 696 L140 692 L245 625 L289 587 L236 620 L99 610 L95 594 L225 595 L258 556 Q212 533 129 569Z'))
  c.fillStyle=paper;c.beginPath();c.arc(622,529,4,0,2*pi);c.fill()
  lettering('3 & 8.30 P.M.',448,820,713,111,red,gold)
  lettering('RAIN OR SHINE',448,947,617,55,ink)
 })
 tile('flag',896,1008,1152,620,paper,()=>{
  c.fillStyle=red
  for(let j=0;j<13;j+=2)c.fillRect(0,620*j/13,1152,620/13+.5)
  c.fillStyle=ink;c.fillRect(0,0,474,620*7/13)
  for(let j=0;j<6;j++){
   const n=j===0||j===5?8:7
   for(let i=0;i<n;i++)star((i+.5)*474/n,(j+.5)*55.5,20,paper)
  }
 })
 tile('seal',896,1628,420,420,ink,()=>{
  for(const [r,key] of [[203,gold],[189,red],[165,paper],[150,ink]]){
   c.fillStyle=key;c.beginPath();c.arc(210,210,r,0,2*pi);c.fill()
  }
  star(210,210,139,gold);star(210,210,99,paper)
 })
 tile('price',1316,1628,732,420,paper,(w,h)=>{
  frame(w,h,13,red,5)
  lettering('ADMISSION',365,68,556,66,ink)
  lettering('50¢',365,173,263,100,red,gold)
  for(const x of [169,564])star(x,177,36,ink)
  lettering('CHILDREN UNDER 10',365,279,614,53,ink)
  lettering('25¢',365,354,208,71,red)
 })
 const map=new T.CanvasTexture(sheet)
 map.colorSpace=T.SRGBColorSpace;map.anisotropy=8
 map.name='Wild West painted signs and handbills'
 mats.showPrint=new T.MeshStandardMaterial({name:'showPrint',map,roughness:.73,side:T.DoubleSide})
 function print(name,g,x,y,z,rotation=east){
  const [u,v,w,h]=tiles[name],uv=g.attributes.uv
  for(let i=0;i<uv.count;i++)uv.setXY(i,
    (u+3+(w-6)*uv.getX(i))/2048,1-(v+3+(h-6)*(1-uv.getY(i)))/2048)
  place(g,x,y,z,'showPrint',rotation)
 }
 const sign=(name,x,y,z,w,h)=>print(name,new T.PlaneGeometry(w,h),x,y,z)
 // Marquee bands follow shallow cambers. Their faces are printed on
 // both sides so the reverse elevation reads correctly leaving the arena.
 function band(name,width,height,z,lift,front,key){
  function bend(g){
   const p=g.attributes.position
   for(let i=0;i<p.count;i++){
    const t=2*p.getX(i)/width
    p.setY(i,p.getY(i)+lift*(1-t*t))
   }
   g.computeVertexNormals()
   return g
  }
  for(const [x,side] of [[front,1],[name==='show'?330.45:331.6,-1]]){
   place(bend(new T.BoxGeometry(width,height,.91,24)),x,0,z,key,east)
   print(name,bend(new T.PlaneGeometry(width-.44,height-.44,24)),
     x+.49*side,0,z,east+(side===1?0:pi))
  }
 }
 band('congress',59,4.75,20.26,0,350.51,'gilt')
 band('show',63,10.21,27.45,2.04,351.76,'velvet')
 band('bill',42,7.3,36.87,3.66,350.58,'gold')
 block(341,0,17.25,18.39,41,.81,'oak')
 block(341,0,18.05,17.91,41,14.54,'planks')
 for(let i=-4;i<=4;i++){
  const y=i*3.84,h=8.34-3.72*(y/20)**2
  block(341,y,32.59,17.88,3.84,h,'oak')
  block(341,y,16.91,18.32,.44,.42,'umber')
  for(const [x,q] of [[330.84,331.68],[351.61,350.31]]){
   block(q,y,17.59,2.02,.24,.24,'iron')
   ball(x,y,17.7,.33,'bulb')
  }
 }
 // Timber packing behind the projecting scrolls, with lamp sockets.
 for(const x of [331.36,350.56])for(let j=-5;j<=5;j++)
  block(x,j*5.8,23.34,1.78,.63,8.2,'oak')
 for(let i=-12;i<=12;i++){
  const y=i*2.46
  ball(352.29,y,32.49+2.04*(1-(y/31.5)**2),.228,'bulb')
 }
 function hip(x,y,z,d,w,h,ratio,key){
  const g=new T.BoxGeometry(d,h,w),p=g.attributes.position
  for(let i=0;i<p.count;i++)if(p.getY(i)>0){
   p.setX(i,p.getX(i)*ratio);p.setZ(i,p.getZ(i)*ratio)
  }
  g.computeVertexNormals()
  place(g,x,y,z+h/2,key)
  for(const a of sides)for(const b of sides)
   brace(x+a*d/2,y+b*w/2,z,x+a*ratio*d/2,y+b*ratio*w/2,z+h,.14,'gilt')
 }
 // Pleated three-color bunting. Each band shares edges with its neighbors.
 function swag(x,y,z,w,h){
  const bands=['velvet','ivory','midnight','ivory','velvet']
  for(let j=0;j<bands.length;j++){
   const g=new T.PlaneGeometry(1,1,22,1),p=g.attributes.position
   for(let i=0;i<p.count;i++){
    const t=p.getX(i)*pi,r=(j+.5-p.getY(i))/bands.length,k=Math.cos(t)
    p.setXYZ(i,w*.5*Math.sin(t),-(.21+.79*r)*k*h,.11+.29*k+.12*Math.cos(14*t)*k)
   }
   g.computeVertexNormals()
   place(g,x,y,z,bands[j],east)
  }
 }
 for(const a of sides){
  const y=a*24
  // Timber gate towers. Low casing and all lamps stay off the passage.
  block(341,y,0,17.8,13.51,38.32,'planks')
  for(let j=-5;j<=5;j++){
   block(350.02,y+j*1.23,1.12,.19,.085,16,'umber')
   block(332,y+j*1.23,.7,.24,.09,16.33,'umber')
  }
  for(const s of sides){
   for(const x of [332,350]){
    block(x,y+s*6.21,0,1.22,1.38,38.17,'oak')
    block(x,y+s*6.21,.07,1.53,1.71,1.73,'umber')
    block(x,y+s*6.21,1.8,1.58,1.73,.33,'gold')
    block(x+.55,y+s*6.21,2.14,.23,.87,14.45,'wine')
    block(x,y+s*6.21,16.61,1.61,1.8,.68,'gilt')
   }
   for(const x of [334.46,341,347.54])block(x,y+s*6.83,.68,.49,.24,16.62,'oak')
  }
  // Notices on both reveals of the through passage.
  for(const x of [337.72,344.28]){
   block(x,16.97*a,5.18,5.53,.38,6.42,'oak')
   block(x,16.77*a,5.28,5.32,.15,6.23,'gilt')
   print('poster',new T.PlaneGeometry(5,5.87),x,16.66*a,8.38,angle+(a===1?0:pi))
  }
  block(341,16.91*a,14.14,15.35,.56,.42,'oak')
  for(let j=-2;j<=2;j++){
   const x=341+j*3.47
   block(x,16.52*a,14.21,.43,1.53,.21,'iron')
   pole(x,15.96*a,13.72,.23,.52,'bronze')
   ball(x,15.96*a,13.41,.42,'bulb')
  }
  for(const [z,h,key] of [[0,.8,'oak'],[3.2,.59,'umber'],[15.78,.68,'wine'],
    [16.44,.31,'gilt'],[17.1,.68,'oak'],[37.08,.64,'gilt'],[37.72,.72,'oak']])
   block(341,y,z,18.63,14.16,h,key)
  block(350.34,y,3.81,.66,10.64,11.97,'velvet')
  block(350.73,y,4.21,.19,9.71,11.14,'ivory')
  block(350.87,y,4.53,.15,9.03,10.52,'midnight')
  print('seal',new T.CircleGeometry(3.55,32),351.05,y,11,east)
  sign('hour',351.04,y,6.21,8.72,1.78)
  for(const s of sides){
   const v=y+s*5.87
   brace(350.48,v,8.74,352.49,v,10.42,.18,'iron')
   block(351.51,v,10.37,2.74,.51,.26,'iron')
   pole(352.6,v,10.62,.53,.44,'gold',.31)
   ball(352.6,v,11.59,.68,'bulb')
  }
  block(341,y,38.44,15.85,12.97,3.81,'midnight')
  for(const x of [333.1,348.9])for(let j=0;j<5;j++)
   block(x,y,38.66+.7*j,.51,12.69,.27,'planks')
  for(const x of [333,349])for(const s of sides)
   block(x,y+s*6.07,38.27,.75,.77,4.09,'oak')
  block(341,y,42.25,19.54,15.37,.52,'wine')
  hip(341,y,42.77,19.55,15.36,7.72,.22,'midnight')
  block(341,y,50.49,4.86,3.95,.76,'gold')
  pole(341,y,51.25,.17,13.06,'oak')
  ball(341,y,64.49,.35,'gold')
  // A 44-star canton, with both flags blowing in the same direction.
  const flag=new T.PlaneGeometry(1,1,20,6),p=flag.attributes.position
  for(let i=0;i<p.count;i++){
   const t=p.getX(i)+.5,v=p.getY(i)
   p.setXYZ(i,11.3*t,6.08*v-t*.79+.38*t*Math.cos(9*t+v),1.27*t*Math.sin(9*t+1.7*v))
  }
  flag.computeVertexNormals()
  print('flag',flag,341,y,60.75,east)
  // Two separate ticket offices. Three inset sales windows per office.
  const b=45.65*a
  block(337.18,b,0,10.48,29.81,16.27,'planks')
  block(346.24,b,0,7.64,29.81,3.16,'planks')
  block(346.24,b,8.17,7.64,29.81,8.1,'planks')
  for(let i=-14;i<=14;i++){
   block(350.12,b+i,.35,.2,.089,2.74,'umber')
   block(350.12,b+i,8.17,.2,.089,7.89,'umber')
  }
  // Planked staff doors and trim on the arena elevation.
  block(331.68,b,0,.63,5.09,9.14,'oak')
  for(let i=-2;i<=2;i++)block(331.26,b+i*.83,.19,.24,.79,8.47,'umber')
  for(const h of [.54,7.81])block(331.03,b,h,.18,4.14,.49,'oak')
  ball(330.93,b-1.49,3.81,.168,'gold')
  for(const s of sides){
   block(331.92,b+s*9.35,4.73,.46,6.44,4.72,'oak')
   block(331.52,b+s*9.35,5.01,.41,5.76,4.17,'glass')
   for(const j of [-1,0,1])block(331.23,b+s*9.35+j*1.46,4.94,.21,.16,4.33,'gilt')
   block(331.21,b+s*9.35,7.01,.21,5.87,.18,'gilt')
  }
  for(const [z,h,k] of [[0,.65,'oak'],[2.63,.41,'umber'],[9.54,.41,'gilt'],
    [10.39,.67,'oak'],[15.32,.31,'ivory'],[15.91,.64,'umber']])
   block(341,b,z,19.27,30.1,h,k)
  for(const s of sides){
   block(341,b+14.5*s,.42,18.46,.86,15.52,'oak')
   for(const x of [334.1,346.3])block(x,b+14.84*s,.31,.66,.61,15.44,'umber')
  }
  for(let j=0;j<4;j++){
   const v=b+(j-1.5)*9.38
   block(346.36,v,3.14,8.09,1.73,5.04,'umber')
   block(350.56,v,.22,.97,.91,15.85,'oak')
   block(350.96,v,.99,.36,.72,8.71,'wine')
   block(350.92,v,8.79,.64,1.21,.58,'gilt')
   block(332,v,.61,.67,.69,15.44,'umber')
  }
  for(const j of [-1,0,1]){
   const v=b+j*9.38
   block(343.01,v,3.16,.84,7.68,5.01,'midnight')
   block(347.01,v,3.16,7.55,7.75,.18,'oak')
   block(343.63,v,4.98,1.04,7.56,.24,'oak')
   block(343.63,v,6.42,1.04,7.56,.19,'oak')
   for(let n=-3;n<=3;n++){
    const t=v+n*1.05
    block(343.72,t,5.22,.75,.81,1.03,'umber')
    block(344.12,t,5.59,.12,.36,.16,'gilt')
    block(343.86,t,6.61,.54,.75,.46+.19*Math.cos(n*3),'ivory')
   }
   block(347.5,v,8.01,.65,.65,.18,'gilt')
   ball(347.5,v,7.73,.31,'bulb')
   block(351.02,v,6.63,.21,6.81,1.39,'glaze')
   for(let n=-3;n<=3;n++){
    block(351.16,v+n*.95,6.5,.18,.13,1.71,'gilt')
    if(Math.abs(n)>1)block(351.17,v+n*.95,3.31,.14,.09,3.32,'iron')
   }
   for(const s of sides){
    block(351.17,v+3.48*s,3.31,.32,.31,4.93,'ivory')
    block(351.13,v+2.54*s,3.36,.36,1.29,.82,'planks')
   }
   block(351.21,v,6.35,.42,7.17,.25,'gilt')
   block(351.12,v,7.99,.36,7.61,.31,'oak')
   for(const s of sides)block(350.63,v+3.75*s,3.21,1.31,.34,4.99,'oak')
   block(351.48,v,3.09,2.26,8.14,.26,'oak')
   block(351.51,v,3.36,2.38,8.47,.16,'gilt')
   block(350.37,v,.78,.27,7.91,1.71,'umber')
   block(350.51,v,1.01,.24,7.48,1.25,'wine')
   block(350.73,v,.41,.47,4.43,2.62,'oak')
   sign('price',351.01,v,1.73,4.21,2.39)
   // Shallow striped canvas porch with a pleated valance.
   for(let n=-3;n<=3;n++)
    place(new T.BoxGeometry(4.35,.17,1.34).rotateZ(-.28),352.35,v+n*1.34,9.47,n%2?'wine':'ivory')
   swag(354.54,v,8.93,9.38,1.24)
   for(const s of sides){
    const t=v+s*4.48
    brace(350.95,t,6.74,354.38,t,8.85,.085,'gilt')
    if(s===1||j===-1)ball(354.59,t,8.73,.19,'bulb')
   }
  }
  block(350.76,b,11.11,.87,25.61,4.24,'gold')
  sign('tickets',351.23,b,13.23,25.12,3.86)
  hip(341,b,16.55,21.38,31.05,5.03,.52,'wine')
  block(341,b,21.58,11.57,16.6,.55,'oak')
  for(const s of sides){
   pole(341,b+6.6*s,22.1,.37,1.13,'gilt',.25)
   ball(341,b+6.6*s,23.34,.52,'gold')
  }
  block(341,b,22.07,8.15,9.74,2.54,'ivory')
  for(let j=-3;j<=3;j++)block(345.16,b+1.33*j,22.27,.24,.42,2.19,'oak')
  hip(341,b,24.61,9.01,11,3.84,.11,'midnight')
  ball(341,b,28.57,.59,'gold')
  // Handbills on boarded wings meet the perimeter at y = ±80 feet.
  const wall=70*a
  block(340,wall,0,.58,20,11.14,'planks')
  for(let j=-9;j<=9;j++)block(340.34,wall+j,0,.18,.07,10.91,'umber')
  for(const z of [.25,10.83])block(340,wall,z,.99,20,.48,'oak')
  for(const s of sides){
   block(340,wall+s*9.29,0,1.17,1.2,12,'umber')
   pole(340,wall+s*9.29,12,.68,.92,'gilt',.1)
  }
  block(340.5,wall,1.13,1.13,13.67,15.4,'oak')
  block(341.04,wall,1.49,.42,13.06,14.68,'gilt')
  sign('poster',341.31,wall,8.83,12.43,14.19)
  swag(341.07,wall,18.91,13.89,2.55)
  for(const s of sides){
   block(340.78,wall+6.74*s,11.32,.58,.54,7.66,'umber')
   ball(340.78,wall+6.74*s,19.04,.43,'gold')
  }
 }
}
