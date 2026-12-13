// D1 pp.197, 200–01, 689–90. Exhibition scenery is built in local feet.
// The directory describes the halls. Furnishing, hues and most bay counts
// are interpretations. One shared sheet carries the lettering and ornament.
function buildCourtHall(kit,room){
 const {T,box,drum,put,mats}=kit,{kind,at,w,d,angle}=room
 const music=kind==='music',mines=kind==='mines',X=w/2,Y=d/2,pi=Math.PI,S=[-1,1]
 const slab=(u,v,z,a,b,h,k='staff',r=0)=>box(...at(u,v),z,a,b,h,k,angle+r)
 const mesh=(g,u,v,z,k,r=0)=>put(g,...at(u,v),z,k,angle+r)
 const post=(u,v,z,r,h,k,t=r,n=8)=>drum(...at(u,v),z,r,h,k,t,n)
 function globe(u,v,z,r,k='bulb'){mesh(new T.SphereGeometry(r,6,4),u,v,z,k)}
 function bar(u,v,z,U,V,Z,t,k){
  const diff=new T.Vector3(U-u,Z-z,v-V)
  const g=new T.BoxGeometry(t,diff.length(),t)
  g.applyQuaternion(new T.Quaternion().setFromUnitVectors(new T.Vector3(0,1,0),diff.normalize()))
  mesh(g,(U+u)/2,(V+v)/2,(Z+z)/2,k)
 }
 function arc(u,v,z,r,t,k,a=0,n=14){
  mesh(new T.TorusGeometry(r,t,4,n,pi),u,v,z,k,a)
 }
 // Arch spandrel with a curved soffit instead of a blind opening.
 function arch(u,v,z,r,width,rise,depth,k,a=0,n=14){
  const sh=new T.Shape()
  sh.moveTo(-width/2,0)
  for(let j=0;j<=n;j++)sh.lineTo(-r*Math.cos(pi*j/n),r*Math.sin(pi*j/n))
  sh.lineTo(width/2,0);sh.lineTo(width/2,rise);sh.lineTo(-width/2,rise);sh.closePath()
  const g=new T.ExtrudeGeometry(sh,{depth,bevelEnabled:false}).translate(0,0,-depth/2)
  g.setIndex(Array.from({length:g.attributes.position.count},(_,i)=>i))
  mesh(g,u,v,z,k,a)
 }
 function pediment(u,v,z,width,rise,depth,k,yaw){
  const tri=new T.Shape()
  tri.moveTo(-width/2,0);tri.lineTo(0,rise);tri.lineTo(width/2,0);tri.closePath()
  const g=new T.ExtrudeGeometry(tri,{depth,bevelEnabled:false}).translate(0,0,-depth/2)
  g.setIndex(Array.from({length:g.attributes.position.count},(_,j)=>j))
  mesh(g,u,v,z,k,yaw)
 }
 const names=['MINING','BULLION BOULEVARD','MEXICO','BRAZIL','CAPE COLONY','GREAT BRITAIN',
   'FRANCE','GERMANY','AUSTRIA','ITALY','COLORADO','MONTANA','IDAHO','WASHINGTON','MICHIGAN',
   'PENNSYLVANIA','NEW YORK','ILLINOIS','MUSIC HALL','CASINO','RESTAURANT','BUREAU OF PUBLIC COMFORT',
   'BACH','BEETHOVEN','MOZART','HAYDN','HANDEL','SCHUBERT','WAGNER','MENDELSSOHN',
   'NORTH CAROLINA','OHIO']
 if(!mats.courtPrint){
  const page=document.createElement('canvas')
  page.width=2048;page.height=1024
  const ctx=page.getContext('2d'),gold='#deb671',white='#ffffdf',navy='#253849',wine='#7a3330'
  function square(x,y,w,h,color){
   ctx.fillStyle=color;ctx.fillRect(x,y,w,h)
  }
  function frame(w,h,color){
   ctx.lineWidth=3;ctx.strokeStyle=color;ctx.strokeRect(7,7,w-14,h-14)
  }
  for(const [i,name] of names.entries()){
   ctx.save();ctx.translate(i%4*512,(i>>2)*64)
   const pale=i>=22&&i<30
   square(0,0,512,64,pale?'#ded2bc':i%2===0?wine:navy)
   frame(512,64,pale?'#c2aa83':gold)
   ctx.fillStyle=pale?'#574a34':white
   ctx.font='bold 46px Georgia,serif';ctx.textAlign='center'
   ctx.fillText(name.split('').join(' '),256,48,472)
   ctx.restore()
  }
  // Stylized lyres, gilt rosettes and a fretwork railing.
  for(let i=0;i<8;i++){
   ctx.save();ctx.translate(i%4*512,512+(i>>2)*256)
   const bg=[navy,wine,'#47685e','#ac8257',navy,'#594037','#cab588','#637987'][i]
   square(0,0,512,256,bg)
   frame(512,256,gold)
   if(i===7){
    for(let j=0;j<8;j++){
     square(6+j*62,16,8,224,'#e9dec8')
     square(6+j*62,98,62,8,'#e9dec8')
    }
   }else if(i===6){
    for(let j=0;j<10;j++){
     const q=26+j*51
     ctx.fillStyle=white;ctx.beginPath()
     ctx.moveTo(q-19,246);ctx.lineTo(q+19,246);ctx.lineTo(q+10,207)
     ctx.quadraticCurveTo(q+34,170,q+6,112);ctx.lineTo(q+16,11);ctx.lineTo(q-16,11)
     ctx.lineTo(q-6,112);ctx.quadraticCurveTo(q-34,170,q-10,207);ctx.fill()
    }
   }else{
    ctx.translate(256,128)
    for(const s of S){
     ctx.save();ctx.scale(s,1)
     ctx.strokeStyle=gold;ctx.lineWidth=6
     ctx.stroke(new Path2D('M80 28 C160 114 250 34 203 -16 C173 -50 126 7 161 16 C-16 -104 232 -136 215 -57'))
     ctx.restore()
    }
    if(i===0||i===1){
     ctx.strokeStyle=gold;ctx.lineWidth=15
     ctx.stroke(new Path2D('M-51 -68 C-102 -117 -99 74 0 74 C99 74 102 -117 51 -68 M-61 87 H61 M-90 -51 H90'))
     for(let j=-3;j<=3;j++)square(j*13,-49,3,112,white)
    }else for(let j=0;j<12;j++){
     ctx.rotate(pi/6);ctx.fillStyle=j%2===0?gold:white
     ctx.fill(new Path2D('M0 -4 Q-30 -58 0 -100 Q30 -58 0 -4'))
    }
   }
   ctx.restore()
  }
  const map=new T.CanvasTexture(page)
  map.name='Court halls painted panels';map.colorSpace=T.SRGBColorSpace;map.anisotropy=8
  mats.courtPrint=new T.MeshStandardMaterial({name:'courtPrint',map,roughness:.77,side:T.DoubleSide})
 }
 function art(index,x,y,z,width,height,yaw=0,down=false){
  const g=new T.PlaneGeometry(width,height),uv=g.attributes.uv
  const h=index<32?64:256,top=index<32?(index>>2)*64:512+((index-32)>>2)*256
  for(let i=0;i<4;i++)uv.setXY(i,((index%4)*512+3+506*uv.getX(i))/2048,
   1-(top+3+(h-6)*(1-uv.getY(i)))/1024)
  if(down)g.rotateX(pi/2)
  mesh(g,x,y,z,'courtPrint',yaw)
 }
 function col(u,v,z,h,r,key='trim'){
  post(u,v,z,r*1.37,h*.074,'stone')
  post(u,v,z+h*.074,r,h*.842,key,r*.84,10)
  post(u,v,z+h*.916,r*.89,h*.065,'ivory',r*1.4)
  slab(u,v,z+h*.98,2.83*r,2.83*r,.02*h,'trim')
 }
 function lamp(u,v,z,h,size){
  post(u,v,z-h,.11,h,'bronze')
  post(u,v,z-h-.48,size,.51,'gilt',size*.47)
  globe(u,v,z-h-.31-size,size,'bulb')
 }
 // Local elevation. Along-wall coordinate increases toward the viewer's
 // right. Depth is measured inwards from the footprint.
 function side(a){
  const c=Math.cos(a),s=Math.sin(a),half=Math.abs(c)>.5?X:Y,reach=Math.abs(c)>.5?Y:X
  const p=(t,q)=>[c*t+s*(reach-q),s*t-c*(reach-q)]
  const b=(t,q,z,l,depth,h,k)=>slab(...p(t,q),z,l,depth,h,k,a)
  const f=(i,t,q,z,l,h)=>art(i,...p(t,q),z,l,h,a)
  return {p,b,f,half}
 }
 if(!mines){
  // Paired Corinthian elevations at the ends of the Peristyle. P2-012,
  // P2-016. The directory's specific music dimensions take precedence.
  const entry=music?0:pi
  for(const a of [0,pi,pi/2,-pi/2]){
   const {p,b,f,half}=side(a),front=a===entry,end=half===Y
   const span=end?74:half*2-68,count=end?4:8,step=span/(count-1)
   b(0,4.8,49,half*2,8,9,'staff')
   for(const [z,h,d,k] of [[48.9,1.4,8.8,'stone'],[50.3,.91,9.4,'trim'],
     [55.94,1.06,9.52,'ivory'],[57,1.39,9.6,'trim'],[62.26,.97,8,'trim']])
    b(0,4.8,z,half*2,d,h,k)
   for(let j=0;j<count;j++){
    const t=j*step-span/2
    col(...p(t+(front&&Math.abs(t)<14?Math.sign(t)*1.45:0),4.41),-.15,49.1,2.75)
    b(t,3.4,58.3,5.4,6.67,5.9,'stone')
    if(front||a===-pi/2){
     // Twelve-foot sculpture silhouettes after D1.
     const [x,y]=p(t,3.6)
     post(x,y,64.18,1.92,7,'staff',1.16)
     post(x,y,71.18,1.43,3,'staff',1.77)
     globe(x,y,75.12,1.11,'trim')
     for(const s of S)bar(x+1.32*s,y,73.6,x+2.31*s,y,70.42+s,.7,'trim')
    }
    if(j===0)continue
    const q=t-step/2
    f(38,q,1.09,60.26,step-4.2,3.95)
    b(q,2.55,58.4,step-4.33,1.36,4.15,'ivory')
    if(front||a===-pi/2)f(music&&Math.abs(q)>2?22+(j+1)%8:music?18:19,q,.62,53.48,step-3,3.42)
    const door=front&&Math.abs(q)<1
    // Pier and window rhythm on two storeys behind the colonnade.
    b(q,9.5,19.2,step,2.31,30,'ivory')
    if(!door)b(q,9.5,-.15,step,2.31,19.36,'ivory')
    for(const h of [1.04,24.58]){
     if(door&&h<5)continue
     b(q,8.14,h,step*.61,.65,16.87,'glass')
     f(39,q,7.71,h+8.61,step*.56,16.42)
     b(q,7.85,h+16.9,step*.71,1.36,.9,'trim')
     if(!music||!end||a===-pi/2){
      b(q,10.87,h+.24,step*.61,.61,16.89,'dayGlass')
      art(39,...p(q,11.23),h+8.69,step*.57,16.44,a+pi)
     }
     // West vestibule doorways are represented closed. The route
     // uses a secondary basin entrance to meet the cross-aisle.
     if(music&&a===-pi/2&&h<5){
      const r=step*.31
      mesh(new T.CircleGeometry(r,14,0,pi),...p(q,7.5),13.62,'glass',a)
      arc(...p(q,7.38),13.62,r,.52,'trim',a)
      for(const s of S)b(q+s*r,7.4,-.15,1.11,1.16,13.76,'trim')
      for(let j=1;j<8;j++){
       const t=pi*j/8
       bar(...p(q,7.2),13.61,...p(q+r*Math.cos(t),7.2),13.61+r*Math.sin(t),.23,'gold')
      }
     }
    }
    if(front||a===-pi/2){
     b(q,7,21.26,step,4.1,.79,'stone')
     for(const k of S)b(q+k*step*.27,7.72,25.1,.55,.56,15.86,'trim')
     arc(...p(q,7.74),41.2,step*.245,.46,'trim',a,10)
    }
   }
   for(const s of S){
    const l=half-span/2,t=s*(half-l/2)
    b(t,5.41,-.15,l,10,49.24,'stone')
    for(const h of [1.04,24.3]){
     b(t,.24,h,10.25,.4,14,'glass')
     f(39,t,-.01,h+6.99,9.92,13.58)
     mesh(new T.CircleGeometry(5.12,12,0,pi),...p(t,.01),h+13.99,'glass',a)
     arc(...p(t,.02),h+14,5.26,.52,'trim',a,10)
     b(t,.17,h+19.43,15,1.23,.93,'trim')
    }
    // Shallow pediment over the upper window.
    for(const k of S){
     bar(...p(t,.14),47.63,...p(t+k*8.3,.14),44.69,.89,'trim')
     b(t+l*.39*k,.21,1.17,2.82,.62,47.79,'staff')
    }
    b(t,4.66,58.13,l,7.11,4.28,'stone')
   }
  }
  // Light well and flat roof behind the balustrade.
  for(const s of S){
   slab(s*(X+44)/2,0,56.72,X-44,d-12,2,'stone')
   slab(0,s*51.5,56.72,88,25,2,'stone')
  }
  slab(0,0,61.51,88,78,.46,'dayGlass')
  for(const s of S){
   slab(44*s,0,56.45,1,79,5.52,'roof')
   slab(0,39*s,56.45,88,1,5.52,'roof')
  }
  for(let j=-4;j<=4;j++){
   slab(j*9.5,0,61.05,.48,78,1.14,'bronze')
   slab(0,j*8.5,61.05,88,.48,1.14,'bronze')
  }
  room.enter()
  for(const s of S){
   for(let j=-3;j<=3;j++){
    const x=17.8*j
    slab(x,46*s,55.86,17.4,12,.89,'gilt')
    art(music?32+(j+3)%2:34+(j+3)%2,x,46*s,55.8,16.46,11.24,0,true)
   }
  }
  if(music)musicRoom()
  else casinoRoom()
 }else mineHall()
 function musicRoom(){
  // The 126 ft audience chamber between the west vestibule and east arch.
  // Allow a wide transverse break in the parquette for level access.
  slab(-92,0,19.8,59,119,2.35,'oak')
  slab(-92,0,22.15,59,119,33.92,'ivory')
  for(const s of S){
   slab(-91,50*s,-.15,57,19.1,19.96,'ivory')
   for(let j=0;j<14;j++)slab(-88+j*1.55,s*35,-.15,1.55,9,1.42*(j+1),'umber')
   for(const t of [-1,1])bar(-98,s*35+t*4.5,3,-67,s*35+t*4.5,22,.24,'gilt')
   for(const y of [12.7,36]){
    col(-63,s*y,-.15,20,1.17)
    col(-105,s*y,-.15,20,1.17)
   }
   for(const u of [-41,-20,20,41]){
    col(u,s*44,-.15,16.36,1.1,'stone')
    col(u,s*44,16.2,38.96,1.6)
    lamp(u,s*38,56.2,15,1.05)
   }
   slab(0,s*51,16.2,126,19,.94,'oak')
   for(let j=0;j<4;j++){
    slab(0,s*(43.3+4.2*j),17.14,121,4.2,.8+j,'umber')
    slab(0,s*(44+4.2*j),17.94+j,119,1.71,2.23,'velvet')
   }
   slab(0,s*41.61,16.13,126,.81,4.85,'ivory')
   for(const z of [16,20.28])slab(0,s*41.47,z,126,1.22,.59,'gilt')
   for(let j=-3;j<=3;j++){
    art(32,j*17.8,s*41.13,18.34,16.4,3.26,s>0?0:pi)
    slab(j*17.8,s*47.22,45.1,17.85,1.8,10.97,'ivory')
    art(39,j*17.8,s*46.18,49.68,11.66,8.37,s>0?0:pi)
    arc(j*17.8,s*46.13,49.13,5.91,.45,'gilt',0,10)
   }
   // Curved joining bays beneath the great west balcony.
   for(let j=0;j<7;j++){
    const t=(j+.5)*pi/14
    const x=-18-41.5*Math.sin(t),y=s*41.5*Math.cos(t)
    slab(x,y,16.17,9.57,1.31,4.65,'velvet',s*t)
    slab(x,y,20.82,9.67,1.52,.43,'gilt',s*t)
    slab(x-3.1*Math.sin(t),y+s*3.1*Math.cos(t),16.43,11.7,6.9,1.13,'oak',s*t)
   }
   for(let j=0;j<18;j++){
    const x=j<10?-49+j*3.93:13+(j-10)*3.91,z=.115*(17-j)
    const y=26.4*s,width=j<4?21+j:26.6
    slab(x,y,-.15,3.92,width,.17+z,'planks')
    slab(x,y,z+.16,1.8,width-.47,1.41,'oak')
    slab(x+.13,y,z+1.55,1.85,width,.44,'velvet')
    slab(x-.93,y,z+.78,.46,width,2.73,'velvet')
    slab(x-.93,y,z+3.51,.51,width,.16,'oak')
    for(let k=-5;k<=5;k++){
     const r=y+k*width/11
     slab(x,r,z+1.89,1.9,.145,.63,'umber')
     slab(x-.92,r,z+2.51,.53,.16,1.13,'gold')
    }
   }
  }
  for(const y of [-24,0,24]){
   lamp(-85,y,19.7,2.21,.9)
   arc(-63,y,y?9.82:15.65,y?11:11.6,.39,'gilt',pi/2)
  }
  // Return the composition of the painted ceiling onto the gallery.
  slab(-61,0,20.8,7,114,1.38,"ivory")
  slab(-61,0,20.56,7.33,114,.25,"gilt")
  for(let j=-3;j<=3;j++){
   const y=j*15
   col(-60,y+7.5,22.15,33.96,1.16)
   art(j%2?33:32,-62.39,y,34.4,13.51,19.7,pi/2)
   art(39,-62.4,y,48.56,11.9,7.4,pi/2)
   arc(-62.35,y,48.51,6.32,.47,'gilt',pi/2)
  }
  col(-60,-52.5,22.15,33.96,1.16)
  // East hemicycle, opening 66 × 54, straight returns then quarter-sphere.
  const yaw=-pi/2
  arch(63,0,21,33,119,36,2.66,'ivory',yaw,30)
  for(const s of S){
   slab(63,46.25*s,-.15,2.66,26.5,21.16,'ivory')
   slab(71.5,33.38*s,-.15,17,1.02,21.16,'velvet')
   col(60.48,35.43*s,-.15,21.15,1.78)
   art(32,61.51,46*s,33.8,22.1,17.6,yaw)
   art(33,61.51,45*s,10.1,15,16,yaw)
   lamp(54,42*s,56.34,12,1.4)
  }
  for(const [r,k] of [[33.35,'gilt'],[34.59,'stone'],[35.74,'gold']])arc(61.48,0,21,r,.69,k,yaw,28)
  for(let j=1;j<22;j++)globe(60.72,34.61*Math.cos(pi*j/22),21+34.61*Math.sin(pi*j/22),.45)
  mesh(new T.SphereGeometry(33,28,12,pi/2,pi,0,pi/2),80,0,21,'vault')
  mesh(new T.CylinderGeometry(33,33,17,28,1,true,0,pi).rotateZ(pi/2),71.5,0,21,'vault')
  for(let i=0;i<18;i++){
   const q=(i+.5)*pi/18
   slab(80+33*Math.sin(q),33*Math.cos(q),-.15,5.92,1.14,21.16,'velvet',-q)
  }
  slab(63,0,-.15,34,65,3.25,'planks')
  slab(46.2,0,.52,.84,65,2.17,'oak')
  for(let j=0;j<8;j++){
   const a=67+j*3.74
   slab(a,0,3.1,3.79,62-j*.67,.92+1.33*j,'umber')
   slab(a,0,4.01+1.33*j,3.8,62-j*.67,.13,'gold')
  }
  // Chorus risers, ranks of organ pipes, lectern and music desks.
  slab(98,0,-.15,20,35,15.1,'oak')
  for(let j=-15;j<=15;j++){
   const h=16+6.51*Math.cos(.58*j)+6.32*(1-Math.abs(j)/16)
   post(94.8,j,14.93,.47,h,'gilt')
   post(94.8,j,14.93+h,.52,.37,'ivory')
   slab(94.31,j,16.52,.14,.57,.51,'bronze')
  }
  for(const j of [-17,-6,6,17])slab(93.67,j,12.36,.95,.73,17.26,'oak')
  slab(52,0,3.1,6,7,.7,'velvet')
  for(const s of S)for(let j=0;j<3;j++)for(let i=0;i<4;i++){
   const y=s*(6.5+i*6.19),x=49.5+j*6.25
   slab(x,y,3.1,1.51,1.5,.23,'iron')
   post(x,y,3.33,.087,3.21,'bronze')
   mesh(new T.BoxGeometry(.22,1.42,2.52).rotateZ(.25),x,y,6.57,'oak')
   slab(x+1.52,y,3.1,1.59,1.94,1.65,'velvet')
  }
 }
 function casinoRoom(){
  // Restaurant, service counters and public comfort lounge. D1 p.197
  // gives their uses. The layout and furnishings here are conjectural.
  for(const s of S){
   slab(0,s*49.64,20,238,20,1.55,'ivory')
   slab(s*108,0,20,21,79.3,1.55,'ivory')
   for(let j=-4;j<=4;j++){
    const x=j*23.8
    art(38,x,39.56*s,23.71,23.81,4.76,s===1?0:pi)
    slab(x,s*39.7,26.01,23.84,1.22,.39,'gilt')
    if(j!==0)col(x,s*40.4,-.15,20.16,1.12,'patina')
    col(x,s*40.4,21.55,34.66,1.42,'ivory')
    art(34,x,s*42.16,51,21.55,8.6,s>0?0:pi)
   }
   for(const y of [-26,26])col(s*97,y,-.15,20.17,1.15,'patina')
   for(let i=0;i<4;i++){
    const x=s*(15+i*22.4)
    for(const t of S){
     const y=t*29
     lamp(x,y,56,29,1.4)
     post(x,y,26.62,2.59,.69,'gold',.91)
     for(let j=0;j<4;j++)globe(x+2*Math.cos(pi*j/2),y+2*Math.sin(pi*j/2),26.07,.65)
    }
   }
   // Dining room service and crockery on the sideboards.
   for(const t of S){
    const y=s*51.3,x=t*45
    slab(x,y,-.15,57,6.7,4.4,'oak')
    slab(x,y,4.25,57.86,7.21,.44,'stone')
    slab(x,y+3.11*s,4.69,57,1.43,9.27,'umber')
    art(20,x,y+2.09*s,12.07,25.41,3.26,s>0?0:pi)
    for(let i=-3;i<=3;i++){
     const u=x+i*7.86
     art(35,u,y-s*3.44,2,7.22,3.14,s>0?0:pi)
     post(u,y,4.69,1.35,.44,'ivory')
     post(u,y,5.13,1.34,1.04,'gilt',.34)
     globe(u,y,6.36,.24,'bronze')
     for(const m of S)post(u+2.64*m,y,4.69,.83,.66,'trim')
    }
   }
   // The comfortable end rooms are set apart by a run of tall screens.
   const x=s*111
   for(let j=-2;j<=2;j++){
    const y=j*15
    slab(x,y,0,7.12,13,1.91,'oak')
    slab(x,y,1.91,7.28,13,.7,'velvet')
    slab(x+2.84*s,y,2.61,1.38,13,3.88,'velvet')
    for(const a of S)slab(x,y+6.14*a,1.91,7.17,1.14,2.48,'wine')
   }
   art(21,x+6.41*s,0,13.33,36,5,-pi*s/2)
  }
  // Tablecloths, place settings, stemware, bent backs and floral centers.
  for(const s of S)for(const t of S)for(let i=0;i<5;i++)for(const j of [0,1]){
   const x=s*(19+16*i),y=t*(17.3+j*14.3)
   post(x,y,-.15,1.34,2.48,'umber',.52)
   post(x,y,2.31,3.46,.62,'trim',3.16,14)
   post(x,y,2.93,.44,.98,'patina',.28)
   globe(x,y,4.11,.48,(i+j)%2?'wine':'fabric')
   for(let q=0;q<4;q++){
    const a=q*pi/2,c=Math.cos(a),v=Math.sin(a)
    for(const r of [3.65,5.08])for(const t of S)
     slab(x+r*c-.79*t*v,y+r*v+.79*t*c,-.15,.19,.19,1.86,'oak',a)
    slab(x+4.34*c,y+4.34*v,1.66,1.86,2.03,.39,'patina',a)
    slab(x+5.09*c,y+5.09*v,2.05,.26,1.96,1.79,'umber',a)
    post(x+2.26*c,y+2.26*v,2.94,.71,.09,'staff',.81,7)
    post(x+1.51*c-.83*v,y+1.51*v+.83*c,2.94,.14,.74,'glaze',.31,5)
   }
  }
 }
 function mineHall(){
  // Seven openings on the lagoon front, with low domes over the end bays.
  // The opposite entrance and the long arcades are extrapolated.
  for(const a of [0,pi,pi/2,-pi/2]){
   const {p,b,f,half}=side(a),short=half===X,n=short?3:7
   const center=short?31:28
   for(const s of S){
    b(s*(half+12.5)/2,16.6,-.15,half-12.5,2,62.18,'stone')
    b(s*(half+12.5)/2,7.7,61.96,half-12.5,15.9,2.09,'ivory')
    b(s*(half+12.5)/2,8.4,-.15,half-12.5,16.45,.72,'stone')
   }
   const field=(half-center)/n
   for(const s of S)for(let j=0;j<n;j++){
    const q=s*(center+field*(j+.5)),r=Math.min(15,field*.333)
    arch(...p(q,6.5),36,r,field,26.17,10,'staff',a,10)
    arc(...p(q,1.2),36,r+.58,.67,'trim',a,10)
    for(const k of S){
     b(q+k*(field/2+r)/2,6.48,0,field/2-r,10.14,36.1,'staff')
     b(q+k*(r+1.1),6.44,34.76,3.17,10.95,1.28,'ivory')
    }
    f(39,q,15.48,23,2*r,43)
    b(q,17.89,2,r*2,1.06,44.12,'dayGlass')
    if(j===n-1){
     b(q,6.42,1,r*2,10,6.12,'stone')
     f(39,q,2.3,24.11,r*2,34.06)
    }else{
     b(q,7.65,21.42,2*r,14.1,2.53,'ivory')
     b(q,1,23.9,2*r,1.09,1.23,'trim')
     f(38,q,1,26.37,2*r,3.24)
     for(const k of S)post(...p(q+k*4.7,4.9),.54,1.28,20.92,'stone',1.16)
    }
    if(short)f(35,q,1.33,56.25,field-.23,5.66)
   }
   // The 25 × 56 ft central arch and the raised pediment in P2-035.
   arch(...p(0,8),43.5,12.5,2*center,26.62,15.58,'stone',a,16)
   for(const r of [13.03,14.67])arc(...p(0,.34),43.49,r,.73,'trim',a)
   b(0,16.5,55.83,25.04,3.5,12.52,'ivory')
   b(0,8.34,69.94,center*2+2,17.42,2.64,'trim')
   f(0,0,.03,64,31.12,6.84)
   for(const s of S){
    const q=(center+12.5)/2
    b(q*s,8.1,-.15,center-12.5,15.82,43.72,'staff')
    b(s*(center-5.17),7.33,-.15,10.34,14.71,70.34,'stone')
    for(let j=0;j<9;j++)b(q*s,.33,1.02+j*5.04,center-12.5,.94,.36,'ivory')
    f(35,s*(center-5.17),-.13,58.82,9.43,13.4)
    bar(...p(s*(center-3),2),72.76,...p(0,2),82.56,1.36,'trim')
    b(s*(center-5.17),6.23,72.48,11,11.6,4.81,'ivory')
    if(short)kit.pennant(...p(s*(center-5.17),6.23),77.25)
   }
   pediment(...p(0,7.11),72.48,(center-3)*2,10.02,10.06,'staff',a)
   f(35,0,1.82,76.18,16.42,6.8)
   for(let i=0;i<18;i++){
    const t=i*pi/18
    for(const q of [4,9.2])b(12.5*Math.cos(t),q,43.5+12.5*Math.sin(t),.43,1,1.04,'ivory')
   }
  }
  for(const i of S)for(const j of S){
   const x=i*(X-24.7),y=j*(Y-24.7)
   slab(x,y,62,49.27,49.27,6.13,'ivory')
   slab(x,y,68.13,51,51,.97,'trim')
   mesh(new T.SphereGeometry(1,16,6,0,pi*2,0,pi/2).scale(21,12.13,21),x,y,69.08,'bronze')
   post(x,y,80.61,5.14,4.37,'staff')
   post(x,y,84.98,5.49,4.32,'bronze',.93)
   kit.pennant(x,y,89.11)
  }
  for(const s of S){
   slab(s*146,0,61.7,58,666,1.21,'stone')
   slab(s*116,0,61.63,2,664,16.43,'dayGlass')
   for(let j=-15;j<=15;j++)slab(s*115.2,j*21.8,61.6,2.52,1,16.51,'iron')
   slab(0,s*327,62.71,234,17,15.43,'stone')
   mesh(new T.BoxGeometry(66,1.12,664).rotateZ(-s*.176),s*83.5,0,83.45,'roof')
   mesh(new T.BoxGeometry(51.85,.63,664).rotateZ(-s*.176),s*25.5,0,93.71,'dayGlass')
   for(let j=0;j<=5;j++)slab(s*j*10,0,97.01-1.77*j,1.13,664,1.43,'iron')
  }
  for(const s of S)pediment(0,s*331,77.91,232,20.34,1.93,'roof',0)
  room.enter()
  // 60-foot gallery at 25 feet. Ten lattice cantilevers leave an open nave.
  for(const s of S){
   slab(138.6*s,0,23.21,60,666,1.79,'ivory')
   for(const t of S)slab(60*s,303*t,23.21,95.51,60,1.79,'ivory')
   slab(s*109,0,25,1,667,3.54,'iron')
   for(let j=-8;j<=8;j++)art(38,s*108.32,j*39.04,26.81,38.81,3.59,-s*pi/2)
   slab(s*109,0,28.61,1.56,667,.56,'gilt')
   for(let j=0;j<10;j++){
    const y=(j-4.5)*65
    for(const q of [111,152]){
     post(q*s,y,-.15,1.23,23.44,'bronze')
     post(q*s,y,25,.94,q===111?52.8:36.7,'iron')
     post(q*s,y,-.15,1.93,2.35,'stone')
    }
    const top=x=>97.82-.177*x,low=x=>94-.274*x
    bar(0,y,top(0),115*s,y,top(115),1.23,'iron')
    bar(0,y,low(0),115*s,y,low(115),1.11,'iron')
    for(let i=0;i<10;i++){
     const x=i*11.5
     bar(x*s,y,(i%2?low:top)(x),(x+11.5)*s,y,(i%2?top:low)(x+11.5),.73,'iron')
    }
    bar(69*s,y,low(69),111*s,y,44,1.3,'iron')
    bar(111*s,y,44,152*s,y,61,1.18,'iron')
    lamp(44*s,y,low(44),14,1.45)
   }
  }
  for(const s of S){
   slab(0,s*307.5,59,92,2.52,8.2,'oak')
   art(1,0,s*306.12,63,88,7.25,s>0?0:pi)
   for(const a of S)bar(37*a,s*307.5,67,37*a,s*307.5,90,.49,'iron')
  }
  // The photographs establish the arrangements within these courts.
  // Exact bay sizes and positions along Bullion Boulevard are inferred.
  function specimen(x,y,z,r,k){
   const g=new T.IcosahedronGeometry(r,0).scale(1,.84,1.12).rotateY(x+z)
   g.setIndex(Array.from({length:g.attributes.position.count},(_,i)=>i))
   mesh(g,x,y,z,k)
  }
  // PH-MINES-SILVER, Rand McNally. Six-foot Justice, eagle, scales
  // and round guard rail. Keep the sculpture when people are hidden.
  function justice(y){
   const x=24,k='montanaSilver'
   mats[k]??=new T.MeshStandardMaterial({name:k,color:0xe1e8eb,metalness:.37,roughness:.35})
   slab(x,y,0,5,5,.64,'oak')
   slab(x,y,.64,4.7,4.7,.24,'gilt')
   slab(x,y,.88,4.4,4.4,.96,'gold')
   post(x,y,1.84,2.1,.68,k,1.4)
   globe(x,y,2.87,1.31,k)
   globe(x-1.34,y,2.42,.46,k)
   globe(x-1.63,y,2.78,.24,k)
   bar(x-1.79,y,2.79,x-2.04,y,2.68,.12,'gold')
   for(const s of S)for(let j=0;j<4;j++)
    bar(x-1.33,y,2.32,x-1.05,y+s*(2.61-.23*j),3.46-.37*j,.27,k)
   post(x,y,4.06,.83,3.5,k,.49,12)
   post(x,y,7.56,.49,1.32,k,.73)
   post(x,y,7.54,.57,.15,'gilt')
   post(x,y,8.88,.23,.36,k)
   mesh(new T.SphereGeometry(.48,10,6).scale(.91,1.14,.84),x,y,9.54,k)
   globe(x+.29,y,9.56,.39,k)
   post(x,y,9.81,.46,.21,k,.42)
   for(const s of S)bar(x-.36,y+s*.37,9.89,x-.39,y,10.17,.1,k)
   bar(x-.47,y+.69,8.74,x-.66,y-.58,8.32,.16,k)
   bar(x-.49,y+.67,8.54,x-.66,y-.53,8.13,.14,k)
   for(let j=-2;j<=2;j++)
    bar(x-.52+.026*j*j,y+j*.19,7.55,x-.79+.05*j*j,y+j*.28,4.1,.104,k)
   bar(x,y+.55,8.74,x-.32,y+1.32,7,.32,k)
   bar(x,y-.55,8.74,x,y-1.32,8.8,.31,k)
   bar(x,y-1.32,8.8,x-.26,y-2,9.65,.26,k)
   bar(x-.26,y-2,9.65,x-.26,y-2,9.31,.06,'bronze')
   bar(x-.26,y-1.39,9.31,x-.26,y-2.61,9.31,.055,'bronze')
   for(const s of S){
    const v=y-2+s*.61
    bar(x-.26,v,9.31,x-.26,v,8.32,.04,'bronze')
    post(x-.26,v,8.24,.17,.12,k,.34)
   }
   slab(40,y,0,1,17,19.6,'midnight')
   for(const s of S){
    slab(38,y+s*9,0,4,2,19.6,'wine')
    bar(38,y+s*8,17,38,y,15.5,.25,'gilt')
   }
   mesh(new T.TorusGeometry(3.52,.084,5,24).rotateX(pi/2),x,y,2.55,'bronze')
   for(let j=0;j<8;j++){
    const a=(j+.5)*pi/4
    post(x+3.52*Math.cos(a),y+3.52*Math.sin(a),0,.075,2.55,'bronze')
   }
  }
  // PH-MINES-IDAHO. Low center vitrine, wall cases, mounted elk
  // and the ore display against the open colonnade on the right.
  function idaho(y){
   slab(48,y+16,0,54,1,16,'ivory')
   slab(48,y-16,13,54,2,3,'staff')
   slab(74,y,0,1.2,32,16,'stone')
   art(12,73.31,y,13,16,2.9,-pi/2)
   for(let j=0;j<6;j++){
    const x=23+9.7*j
    col(x,y-16,0,13,1.03)
    slab(x,y+13,0,8,4,3.16,'oak')
    slab(x,y+13,3.16,8,4,.17,'glaze')
    if(j!==2)for(const z of [5,9]){
     slab(x,y+15.21,z,6,.44,3.55,'planks')
     slab(x,y+14.95,z+.36,5.4,.14,2.83,'shade')
    }
    for(let i=-1;i<=1;i++)
     specimen(x+2.5*i,y-13,1.3,1.96-.4*i,j%2?'patina':'bronze')
   }
   const u=42.4
   bar(u,y+15.4,7.9,u,y+12,9.41,1.15,'umber')
   globe(u,y+12,9.45,1,'oak')
   bar(u,y+12,9.45,u,y+10.32,8.87,.79,'umber')
   for(const s of S){
    bar(u,y+12,9.82,u+s*2.73,y+12-s*1.06,12.87,.16,'oak')
    for(let j=1;j<=3;j++)
     bar(u+s*.73*j,y+12-s*.28*j,9.82+.82*j,u+s*.68*j,y+11.51-s*.28*j,11.27+.82*j,.12,'oak')
   }
   for(const z of [0,5,10])slab(66,y,z,4.6,8,.43,'oak')
   for(const s of S)slab(66,y+s*3.64,0,4,.54,10,'oak')
   for(let j=-1;j<=1;j++)specimen(66,y+j*2.14,6.49,1.39,j?'stone':'patina')
   for(const z of [0,2.83,4.7])slab(48,y,z,32,9,z===0?.68:.16,'oak')
   for(const s of S){
    for(const x of [32.25,48,63.75])slab(x,y+s*4.26,0,.46,.46,4.81,'oak')
    for(let j=0;j<8;j++)specimen(34+j*4,y+s*2,1.66,1.21,j%2?'stone':'iron')
   }
   slab(48,y,4.86,32,9,.09,'glaze')
   for(let j=-2;j<=2;j++)for(let i=-1;i<=1;i++)
    specimen(26+j*1.85,y+i*1.91,1.08,1.64+.18*i,i?'shade':'stone')
   for(let j=-1;j<=1;j++)specimen(26+j*1.67,y,2.51,1.42,'stone')
  }
  // PH-MINES-WASHINGTON. Dark cabinets at left, stepped specimen
  // tables opposite, with a tall pale spire at the end of the aisle.
  function washington(y){
   slab(73,y,0,1,36,15,'umber')
   slab(44.5,y+14,13.32,51,4.48,2.88,'umber')
   art(13,44.5,y+11.69,14.76,19,2.8)
   slab(45,y+16,0,51,1,13,'glass')
   for(let j=0;j<=7;j++)slab(20+7*j,y+14,0,.42,4,13,'oak')
   for(let j=0;j<3;j++){
    const z=1.16+3.76*j
    slab(44.5,y+14,z,50,4,.34,'oak')
    slab(33,y-13,j*1.92,23,11-3*j,1.92,'umber')
    for(let i=0;i<7;i++){
     specimen(23.5+i*7,y+14,z+1.41,1.36,['gold','patina','stone'][(i+j)%3])
     specimen(23+i*3.28,y-8.42-1.5*j,j*1.92+2.84,1.53,i%2?'iron':'shade')
     slab(23+i*3.28,y-7.44-1.5*j,j*1.92+1.18,.93,.07,.53,'ivory')
    }
   }
   slab(44.5,y+14,12.45,51,4.48,.87,'oak')
   slab(49,y,0,16,16,1.8,'oak')
   post(49,y,1.8,5.51,22,'stone',.47)
   for(let j=0;j<11;j++){
    const n=12-Math.floor(.8*j),r=5.4-.49*j
    for(let i=0;i<n;i++){
     const a=i*2*pi/n+j*.83
     specimen(49+r*Math.cos(a),y+r*Math.sin(a),2.95+j*1.94,1.82-.093*j,i%3?'stone':'ivory')
    }
   }
   slab(42.93,y,6.61,1.09,5.7,2.32,'ivory')
   art(13,42.32,y,7.76,5.58,1.22,-pi/2)
  }
  // PH-MINES-MICHIGAN. Diagonal portal at the northeast corner of
  // the crossing. The crowning group is a simplified silhouette.
  function michigan(){
   const a=-pi/4,p=(u,v=0)=>[25+(v+u)*Math.SQRT1_2,25+(v-u)*Math.SQRT1_2]
   const block=(u,v,z,w,d,h,k)=>slab(...p(u,v),z,w,d,h,k,a)
   arch(25,25,11,6,23,13,6,'stone',a)
   for(const r of [6.36,7.35])arc(...p(0,-3.1),11,r,.47,'ivory',a)
   for(let j=1;j<10;j++){
    const t=j*pi/10
    bar(...p(6*Math.cos(t),-3.34),11+6*Math.sin(t),...p(7.8*Math.cos(t),-3.34),11+7.8*Math.sin(t),.25,'trim')
   }
   block(0,0,24,24.73,7.34,1.45,'ivory')
   art(14,...p(0,-3.12),20.89,11.7,2.41,a)
   for(const s of S){
    block(s*8.75,0,0,5.5,6,11,'stone')
    for(const z of [0,4,7.51,10.61])block(s*8.75,0,z,5.9,6.33,z===0?1.82:.42,'shade')
    for(const z of [5.09,8.66])for(const d of [-1,1])
     block(s*8.75+d*1.08,-3.13,z,1.09,.35,1.58,'bronze')
    mesh(new T.CylinderGeometry(1.65,1.65,.5,12).rotateX(pi/2),...p(8.14*s,-3.14),19.87,'shade',a)
    mesh(new T.TorusGeometry(1.68,.22,4,14),...p(8.14*s,-3.41),19.87,'ivory',a)
    specimen(...p(4*s),26.19,1.91,'shade')
    post(...p(4*s),27.44,.97,2.39,'bronze',1.16)
    globe(...p(4*s),30.42,.72,'bronze')
    post(...p(4*s),30.63,1.07,.3,'bronze',.66)
    bar(...p(4*s),27.66,...p(7*s),25.87,.83,'bronze')
    bar(...p(4*s,-.62),29.37,...p(5.43*s,-.72),27.37,.51,'bronze')
    bar(...p(5.43*s,-.72),27.37,...p(6.75*s,-.64),29.68,.24,'bronze')
    bar(...p(0),32.34,...p(s*2.43),31.66,.57,'bronze')
    bar(...p(s*2.43),31.66,...p(s*3.66),31.86,.39,'bronze')
    const x=s>0?37:17,v=s>0?17:37
    post(x,v,4,1.78,1.34,'ivory',1.12,4)
    post(x,v,5.34,1.44,5.79,'stone',.17,4)
   }
   post(25,25,25.45,1.88,7.15,'bronze',.95)
   globe(25,25,33.49,.91,'bronze')
   slab(17,49,0,2,34,4,'shade')
   slab(54,17,0,44,2,4,'shade')
   for(const x of [41,55,69])for(const y of [32,55]){
    slab(x,y,0,8,9,2.69,'oak')
    specimen(x,y,4.65,3.19,x===55?'clay':'bronze')
   }
  }
  // Retain the North Carolina gems and Ohio salt (D1 pp. 690, 739)
  // as small interpretive displays beside the crossing.
  for(const s of S){
   slab(90,23*s,0,17,6,3.4,'oak')
   slab(90,25.81*s,3.4,17,.42,4.6,'planks')
   art(s<0?30:31,90,19.93*s,1.67,15.6,2.25,s<0?pi:0)
   for(let j=-2;j<=2;j++)specimen(90+j*3.2,23*s,4.51,1.52,s>0?'opal':['glaze','gold','patina','bronze','wine'][j+2])
   slab(90,23*s,8,17.4,6.37,.16,'glaze')
   for(const t of S)slab(90+8.11*t,20.34*s,3.4,.25,.25,4.6,'gilt')
  }
  // Bullion Boulevard. Foreign showcases to the west and state displays
  // to the east, with a working clearance at the central crossing.
  for(const s of S)for(let i=0;i<8;i++){
   const y=(i-3.5)*64+(i<4?-7:7)
   const tone=['patina','wine','midnight','bronze'][(i+(s>0?2:0))%4]
   const yaw=-s*pi/2
   slab(121*s,y,-.15,14,25,3.34,'umber')
   mesh(new T.TorusGeometry(7.2,.75,5,16),s*119,y,10,'iron',yaw)
   for(let j=0;j<4;j++){
    const t=pi*j/4
    bar(s*119,y+7*Math.cos(t),10+7*Math.sin(t),s*119,y-7*Math.cos(t),10-7*Math.sin(t),.63,'bronze')
   }
   if(s===1&&i===2){idaho(y);continue}
   if(s===1&&i===3){washington(y);continue}
   if(s===1&&i===4){michigan();continue}
   slab(s*75,y,-.15,2.2,54,20.25,tone)
   slab(s*50,y,19.56,52,55,1.43,'soffit')
   slab(s*23,y,16.32,4.8,56,4.67,'ivory')
   art((s<0?2:10)+i,s*20.47,y,18.68,38.24,4.04,yaw)
   for(const m of [-24,-10,10,24]){
    const x=23*s
    post(x,y+m,-.15,1.82,1.93,'stone')
    post(x,y+m,1.78,1.37,13.56,i%2?'trim':'planks',1.04)
    post(x,y+m,15.34,1.18,1,'gilt',1.82)
   }
   if(i%2){
    for(const t of S)bar(s*22.5,y+t*27.3,21.68,s*22.5,y,29.43,1.43,'trim')
    pediment(s*22.5,y,20.97,54.6,8.5,3.45,tone,yaw)
    art(35,s*20.69,y,23.55,20,4,yaw)
   }else{
    post(s*47,y,20.87,16.19,3.74,'ivory')
    post(s*47,y,24.61,16.94,9.76,tone,3)
    globe(s*47,y,34.79,1.8,'gold')
   }
   for(const t of S){
    const v=y+t*16.7
    slab(s*28,v,0,7,10.78,3.38,'oak')
    slab(s*28,v,3.38,7.32,11.27,.38,'gilt')
    art(35,s*24.39,v,1.68,10.11,2.69,yaw)
    for(let j=-1;j<=1;j++){
     const rock=new T.IcosahedronGeometry(1,0).scale(1.71,1.48+.65*Math.cos(i+j),1.6)
     rock.setIndex(Array.from({length:rock.attributes.position.count},(_,k)=>k))
     mesh(rock,s*28,v+3.2*j,4.91,
       i>4?['iron','stone','bronze'][j+1]:['glaze','gold','patina'][j+1])
    }
    for(const l of S)slab(s*24.52,v+l*5.22,3.76,.22,.23,4.12,'gilt')
    slab(s*28,v,7.88,7.3,11.18,.18,'glaze')
   }
   if(s===1&&i===6){
    for(let j=0;j<10;j++)post(38,y,j*1.68,4.37-.25*j,1.68,j%2?'stone':'bronze',4.12-.25*j,4)
    post(38,y,16.8,1.87,2,'gilt',0,4)
   }else if(s===1&&i===1){
    justice(y)
   }else{
    for(let j=0;j<5;j++)slab(s*44,y,.04+j*2.13,16-2.3*j,16-2.3*j,2.14,j%2?tone:'stone')
   }
  }
 }
}
