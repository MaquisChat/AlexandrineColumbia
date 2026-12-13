// D1 and P2 describe collections and sight lines. PH references identify
// the photographs used to refine particular displays and their contents.
function buildCivicInterior({T,box,put,drum,rod,mats},room){
 const {kind,at,angle,w,d}=room,pi=Math.PI,pair=[-1,1],tau=2*pi
 const B=(u,v,z,a,b,h,m='staff',q=0)=>box(...at(u,v),z,a,b,h,m,angle+q)
 const set=(g,u,v,z,m,q=0)=>put(g,...at(u,v),z,m,angle+q)
 const D=(u,v,z,r,h,m,t=r,n=8)=>drum(...at(u,v),z,r,h,m,t,n)
 const ball=(u,v,z,a,b,h,m)=>set(new T.SphereGeometry(1,7,5).scale(a,h,b),u,v,z,m)
 const turn=(u,v,z,p,m,n=10)=>set(new T.LatheGeometry(p.map(t=>new T.Vector2(...t)),n),u,v,z,m)
 function bar(x,y,z,u,v,h,b,k){
  const t=new T.Vector3(u-x,h-z,y-v)
  const g=new T.BoxGeometry(b,t.length(),b)
  g.applyQuaternion(new T.Quaternion().setFromUnitVectors(new T.Vector3(0,1,0),t.normalize()))
  set(g,(u+x)/2,(v+y)/2,(z+h)/2,k)
 }
 // A local ink atlas keeps all new prints, trim and legends in the GLB.
 const material='display_'+kind,canvas=document.createElement('canvas')
 canvas.width=1024;canvas.height=1024
 const ctx=canvas.getContext('2d')
 const fill=(x,y,a,b,k)=>{ctx.fillStyle=k;ctx.fillRect(x,y,a,b)}
 function shape(p,k){
  ctx.fillStyle=k;ctx.beginPath()
  for(const [x,y] of p)ctx.lineTo(x,y)
  ctx.closePath();ctx.fill()
 }
 for(let j=0;j<8;j++){
  ctx.save()
  ctx.translate(256*(j%4),256*Math.floor(j/4))
  fill(0,0,256,256,'#352720')
  for(const [a,k] of [[6,'#a47d47'],[10,'#f4ce8d'],[14,'#634325'],[17,'#ece0c1']])
   fill(a,a,256-2*a,256-2*a,k)
  if(j%2===0){
   const stone=j===0?'#b59574':'#bbab8e',ink='#584239',high='#ead5ae'
   const t=86-j*6
   fill(29,194,198,4,ink)
   for(const x of [38,174]){
    fill(x,t,44,194-t,stone)
    shape([[x-3,t],[x+22,t-25],[x+47,t]],ink)
    for(let y=t+10;y<184;y+=19)for(let i=0;i<3;i++)fill(x+5+i*12,y,7,12,ink)
   }
   fill(83,115,90,79,stone)
   for(let x=86;x<170;x+=14){
    fill(x,112,8,82,high)
    fill(x+8,111,3,82,ink)
    fill(x-2,112,12,5,ink)
   }
   shape([[68,111],[128,78-j*4],[188,111]],ink)
   shape([[82,107],[128,84-j*4],[174,107]],high)
   fill(75,208,106,2,ink);fill(98,219,60,1,ink)
  }else{
   ctx.save();ctx.beginPath();ctx.rect(23,24,210,207);ctx.clip()
   const sky=ctx.createLinearGradient(0,22,0,210)
   sky.addColorStop(0,j===3?'#61778d':'#889f9f');sky.addColorStop(.73,'#f4d5ac');sky.addColorStop(1,'#adc6c8')
   fill(20,22,217,214,sky)
   for(let i=0;i<3;i++){
    const hill=[[16,243]]
    for(let x=16;x<258;x+=12)hill.push([x,110+i*27+18*Math.cos(x*.038+j+i)+6*Math.sin(x*.11+i)])
    shape([...hill,[259,243]],['#98a397','#6b7968','#455945'][i])
   }
   shape([[14,172],[246,169],[253,242],[0,248]],'#87a39d')
   for(let i=0;i<50;i++)fill(23+(i*67)%192,173+(i*17)%55,10+(i%4)*8,1,i%2?'#d1caa4':'#708e92')
   for(const x of [34,61,74,218,196]){
    const y=44+((x+j*5)%42)
    fill(x,y,4,195-y,'#3c3526')
    for(let i=0;i<6;i++)shape([[x+2,y-17+15*i],[x+18+i*2,y+20+16*i],[x-15-i*2,y+18+16*i]],i%2?'#384b3d':'#535b3d')
   }
   ctx.restore()
  }
  ctx.restore()
 }
 const map=new T.CanvasTexture(canvas)
 map.colorSpace=T.SRGBColorSpace;map.anisotropy=4
 mats[material]=new T.MeshStandardMaterial({name:material,map,roughness:.81})
 function print(u,v,z,b,h,q,x,y,W,H){
  const g=new T.PlaneGeometry(b,h),uv=g.attributes.uv
  for(let i=0;i<4;i++)uv.setXY(i,(x+1+(W-2)*uv.getX(i))/1024,1-(y+H-1-(H-2)*uv.getY(i))/1024)
  set(g,u,v,z,material,q)
 }
 const picture=(u,v,z,b,h,j,q=0)=>print(u,v,z,b,h,q,j%4*256,Math.floor(j%8/4)*256,256,256)
 const names=new Map()
 function title(text,u,v,z,b,h,q=0){
  if(!names.has(text)){
   const i=names.size
   if(i>=16)throw Error('Civic inscription overflow')
   const x=512*(i%2),y=512+64*Math.floor(i/2)
   names.set(text,[x,y])
   fill(x,y,512,64,'#38271d');fill(x+4,y+4,504,56,'#d0ae63');fill(x+6,y+6,500,52,'#293b41')
   ctx.fillStyle='#ffe6af';ctx.textBaseline='middle';ctx.textAlign='center'
   ctx.font='bold 37px Georgia,serif'
   ctx.fillText(text.split('').join(' '),x+256,y+34,478)
   map.needsUpdate=true
  }
  print(u,v,z,b,h,q,...names.get(text),512,64)
 }
 function pier(u,v,z,h,r){
  turn(u,v,z,[[1.43,0],[1.43,1],[1,1.6],[.86,h-2.78],[1.27,h-1.15],[1.34,h]].map(([a,b])=>[a*r,b]),'staff')
  D(u,v,z+h-2.59,r*1.04,.34,'gilt',r*1.19)
  B(u,v,z+h-1,3*r,3*r,1,'ivory')
 }
 function light(u,v,ceiling,height,r){
  D(u,v,height,.17,ceiling-height,'bronze')
  D(u,v,height-.43,.51,3,'gold',.27)
  for(let j=0;j<8;j++){
   const a=j*pi/4,x=u+r*Math.cos(a),y=v+r*Math.sin(a)
   bar(u,v,height,x,y,height+.33,.18,'bronze')
   bar(x,y,height+.33,x,y,height+1.31,.27,'gilt')
   ball(x,y,height+1.72,.48,.48,.75,'bulb')
  }
 }
 // Lit laylights above the aisles with pane divisions and iron ties.
 function canopy(u,v,z,width,length,pitch,bays,q=0){
  const p=(a,b)=>[u+a*Math.cos(q)-b*Math.sin(q),v+a*Math.sin(q)+b*Math.cos(q)]
  B(u,v,z,width,length,.44,'skylight',q)
  for(let i=-4;i<=4;i++)B(...p(i*width/8,0),z-.45,.41,length,.5,'iron',q)
  for(let i=0;i<=bays;i++){
   const t=length*(i/bays-.5)
   B(...p(0,t),z-pitch,width,.47,.39,'bronze',q)
   for(const k of pair)bar(...p(0,t),z,...p(k*width/2,t),z-pitch,.53,'iron')
   B(...p(0,t),z-.42,width,.56,.46,'iron',q)
  }
 }
 function screen(u,v,b,h,k,z=0,q=0){
  const p=(x,y)=>[u+x*Math.cos(q)-y*Math.sin(q),v+x*Math.sin(q)+y*Math.cos(q)]
  B(u,v,z,b,1.17,h,'velvet',q)
  for(const y of [z,z+h-.5])B(u,v,y,b+.46,1.46,.52,'oak',q)
  for(const t of pair)for(let i=-1;i<=1;i++)for(const j of [0,1]){
   const P=p(i*b*.313,t*.62)
   picture(...P,z+h*(.27+.46*j),b*(i?.266:.318),h*(i?.34:.4),k+i+2*j+1,q+(t>0?pi:0))
  }
 }
 // Cloth spans drawn as two nested parabolas. Keep both faces visible
 // from the public aisles and the reverse camera angle.
 function swag(u,v,z,span,drop,m){
  const cloth=new T.Shape()
  cloth.moveTo(span/2,0)
  for(const t of pair)for(let i=-6;i<=6;i++){
   const x=t*i/6
   cloth.lineTo(x*span/2,-(1-x*x)*drop*(t===1?.38:1))
  }
  set(new T.ShapeGeometry(cloth),u,v,z,m)
 }
 if(kind==='fineArts'){
  // P2-061. Screens continue above the balustrade. Each arm leaves 60 ft
  // between the gallery edges. The original sculptures remain unidentified.
  function statue(u,v,h,pose){
   const m=pose%3===0?'bronze':'trim',r=h/10
   B(u,v,0,4.9,4.9,.66,'stone')
   B(u,v,.66,3.8,3.8,2.4,pose%2?'umber':'ivory')
   B(u,v,3.06,4.45,4.45,.38,'trim')
   const z=3.44
   turn(u,v,z,[[1.68,0],[1.36,1.2],[1.13,3.2],[1.44,4.6],[1.04,5.42],[1.49,7.06],[.64,7.78],[.51,8.44]].map(([a,b])=>[a*r,b*r]),m)
   ball(u-.16*r,v,z+8.88*r,.86*r,.96*r,1.18*r,m)
   ball(u-.17*r,v+.29*r,z+9.45*r,.91*r,.96*r,.75*r,m)
   for(const k of pair){
    const rise=(pose+(k===1?1:0))%4
    const x=u+k*1.83*r,y=v-.15*r,Z=z+(5.1+rise*.8)*r
    rod(...at(u+k*r,v),z+7.19*r,...at(x,y),Z,.49*r,.34*r,m)
    rod(...at(x,y),Z,...at(x+r*k*(rise-.8),y-r),Z+r*(rise-.87),.35*r,.24*r,m)
   }
  }
  let portalCenter
  for(const q of [0,pi/2,pi,1.5*pi]){
   const half=q%pi===0?d/2:w/2,L=half-83
   const p=(a,b)=>[a*Math.cos(q)-b*Math.sin(q),a*Math.sin(q)+b*Math.cos(q)]
   canopy(...p(0,L/2+29),64.95,60,L+5,5,Math.ceil(L/20),q)
   light(...p(0,half*.53),65,43,5.6)
   const count=Math.round(L/26),pitch=L/count
   for(const k of pair){
    const mid=L/2+30
    B(...p(k*40,mid),22.53,20,L,1.47,'stone',q)
    for(const h of [24.14,27.5])B(...p(k*30,mid),h,.28,L,.24,'bronze',q)
    for(let i=0;i<=count;i++){
     const t=30+pitch*i,P=p(k*30,t)
     if(i||k>0)pier(...P,-.12,63.31,1.43)
     if(i===count)continue
     const a=t+pitch/2
     // Reserve one east bay for the cast below.
     if(q===1.5*pi&&k===-1&&i===3)portalCenter=a
     else screen(...p(k*52,a),a<51?pitch*.66:pitch*.91,17.3,i+1,0,q+pi/2)
     screen(...p(k*46,a),pitch*.88,14,i+2,24,q+pi/2)
     for(let j=0;j<4;j++){
      const s=t+j*pitch/4
      B(...p(k*30,s),24,.24,.23,3.6,'bronze',q)
      for(const z of pair)bar(...p(k*30,s),25.9+z*1.63,...p(k*30,s+pitch/4),25.9-z*1.63,.15,'bronze')
     }
    }
   }
  }
  // Daylight over the center and a coffered ring seen from below.
  B(0,0,65.43,60,60,.46,'skylight')
  for(const r of [21,28])set(new T.TorusGeometry(r,.86,5,32).rotateX(pi/2),0,0,64.49,'gilt')
  for(let i=0;i<16;i++)bar(0,0,65,29*Math.cos(i*pi/8),29*Math.sin(i*pi/8),65,.38,'bronze')
  for(const k of pair){
   for(let i=-2;i<=2;i++)statue(k*20,i*38+(i<0?-16:16),7+(i+3)%3,(i+2)*2+(k+1)/2)
   for(const j of pair){
    for(let i=0;i<4;i++)statue(k*(69+i*34),j*18,7+i,i+1)
    if(k===1){
     B(0,j*110,23.41,60,13,1.6,'ivory')
     for(const edge of pair){
      B(0,j*110+edge*6.18,27.84,60,.44,.45,'bronze')
      for(let i=-9;i<=9;i++)B(3*i,j*110+edge*6.18,25,.18,.19,3,'bronze')
     }
    }
    screen(k*139,j*86,71,20,j+2)
    screen(k*206,j*86,53,20,k+3)
   }
   // Small architectural models stand beside the clear visitor axis.
   const u=k*47,v=k*18
   B(u,v,0,18,10,4,'velvet')
   for(let i=-2;i<=2;i++)picture(u+3.45*i,v-5.07,2,2.98,3,2*(i+2))
   B(u,v,4,18.4,10.4,.32,'gilt')
   B(u,v,4.32,15,8,4.38,'ivory')
   for(let j=-4;j<=4;j++)B(u+1.54*j,v-4.07,5.3,.76,.27,2.46,'glass')
   B(u,v,8.7,15.7,8.8,.56,'trim')
   for(const j of pair){
    B(u+6*j,v-2,8.89,2.6,2.6,2.4,'stone')
    D(u+6*j,v-2,11.29,1.69,3.81,'patina',.04,4)
   }
  }
  // PH-BORDEAUX. The Dream City places this Trocadéro cast in alcove
  // 83, east court. Fit the portal under one of the gallery bays.
  const cx=portalCenter
  B(cx,52,0,26,1.2,22.34,'stone')
  B(cx,51.24,.23,11,.58,10.89,'umber')
  B(cx,48,0,26.9,9,.44,'ivory')
  B(cx,50,.44,1.1,2.25,10,'ivory')
  // Figures on the jambs, the trumeau and in three relief registers.
  function effigy(x,y,z,h){
   D(x,y,z,h*.15,h*.75,'trim',h*.1)
   ball(x,y,z+h*.83,h*.103,h*.11,h*.16,'ivory')
   D(x,y,z+h*.55,h*.11,h*.17,'ivory',h*.165)
   if(h>3)for(const k of pair)bar(x+k*h*.13,y,z+h*.69,x+k*h*.07,y-h*.14,z+h*.44,h*.078,'trim')
  }
  effigy(cx,48.7,2.37,6.32)
  for(let row=0;row<3;row++){
   const z=11+row*1.65,b=5.74-row*1.7
   B(cx,50.7,z,b*2,.81,.29,'trim')
   for(let i=row-3;i<=3-row;i++)effigy(cx+i*1.5,50.81,z+.29,1.36)
  }
  for(const k of pair){
   B(cx+k*11.12,49,.44,3.4,4.76,21.75,'ivory')
   for(let i=0;i<4;i++){
    const r=5.72+i*1.14,y=50-i*1.01,x=cx+k*r
    D(x,y,.44,.69,10.56,'stone')
    for(const z of [.57,3.05,9.54,10.65])D(x,y,z,.88,.35,'trim')
    if(i)effigy(x,y-.73,3.4,5.92)
    // Two circular segments meet in a point above each pair of jambs.
    let last=[x,y,11]
    for(let j=1;j<=10;j++){
     const a=j*Math.acos(.2)/10
     const p=[cx+k*r*(1.25*Math.cos(a)-.25),y,11+r*1.25*Math.sin(a)]
     bar(...last,...p,1.16,i%2?'ivory':'stone')
     if(j%2)effigy(p[0],y-.62,p[2]-.47,1)
     last=p
    }
   }
  }
  // A freestanding relief screen like the one in the left foreground.
  B(cx-22,29,0,10,1.9,15,'velvet',.32)
  for(const z of [4,11]){
   set(new T.TorusGeometry(2.78,.21,5,18),cx-21.62,27.87,z,'ivory',.32)
   effigy(cx-21.5,27.5,z-2.1,4.12)
  }
  B(0,126.82,38.52,25,1.41,5,'gilt')
  title('FINE ARTS',0,126,41,24,3.5)
  return
 }
 function casework(u,v,b,theme){
  B(u,v,0,b,6,2.85,'oak')
  for(let j=-2;j<=2;j++){
   B(u+j*b*.19,v-3.03,.39,b*.163,.16,2.1,'gilt')
   B(u+j*b*.19,v-3.17,.53,b*.15,.16,1.83,'umber')
  }
  for(const h of [2.85,9.68])B(u,v,h,b+.62,6.4,.39,'gilt')
  B(u,v+2.82,3.24,b,.37,6.44,'midnight')
  for(let j=-2;j<=2;j++){
   const X=u+j*(b-.36)/4
   B(X,v-2.71,3.22,.3,.27,6.52,'bronze')
  }
  B(u,v,10.07,b+.84,6.55,.33,'oak')
  for(let j=-3;j<=3;j++){
   const X=u+b*j*.133
   if(theme==='minerals'){
    const g=new T.DodecahedronGeometry(1,0)
    g.setIndex(Array.from({length:g.attributes.position.count},(_,i)=>i))
    set(g.scale(1.23,1.51+Math.abs(j%2),1.6),X,v,4.51+Math.abs(j%2),['glaze','clay','ivory','patina'][Math.abs(j)])
   }else if(theme==='fish'){
    const z=5.94+1.26*Math.sin(4*j)
    ball(X,v,z,1.29,.46,.79,j%2?'glaze':'patina')
    set(new T.ConeGeometry(.71,1.14,5).rotateZ(-pi/2),X-1.38,v,z,'gilt')
    ball(X+.71,v-.39,z+.17,.12,.1,.14,'iron')
   }else{
    D(X,v,3.24,.83,4.4+.4*(j%3),['gilt','fabric','ivory','umber'][Math.abs(j)])
    D(X,v,7.64+.4*(j%3),.88,.32,'bronze')
    B(X,v-.83,4.63,1,.18,.65,'trim')
   }
  }
 }
 if(kind==='government'){
  canopy(0,0,45.12,75,330,4.07,17)
  for(const k of pair){
   canopy(k*101,0,45.17,67,269,4.54,13)
   for(let j=-4;j<=4;j++){
    const v=37*j
    if(j===0)continue
    for(const u of [44,123]){
     pier(k*u,v,-.12,43.85,1.65)
     B(k*u,v,43.73,3.61,37,2.27,'ivory')
    }
   }
   for(let j=-2;j<=2;j++)light(91*k,j*58,45,31,4.07)
   for(const j of pair)screen(k*136,j*77,68,17,1,0,pi/2)
  }
  // Overhead octagon. The sequoia section stands off the two clear axes.
  D(0,0,44,54,1.1,'glaze',54,8)
  for(let j=0;j<8;j++){
   const t=j*pi/4,X=53*Math.cos(t),Y=53*Math.sin(t)
   bar(X,Y,41,53*Math.cos(t+pi/4),53*Math.sin(t+pi/4),41,2,'gilt')
   bar(X,Y,41,0,0,44,.77,'bronze')
  }
  light(0,0,43,29,7)
  const sx=25,sy=27
  D(sx,sy,0,12.8,1.61,'umber',12.8,24)
  D(sx,sy,1.61,11.9,25.6,'oak',9.7,23)
  for(let i=0;i<37;i++){
   const t=i*tau/37,x=Math.cos(t),y=Math.sin(t)
   rod(...at(sx+11.38*x,sy+11.38*y),1.63,...at(sx+9.42*x,sy+9.42*y),27.1,
    1.16,.64,['umber','oak','wine'][i%3])
  }
  D(sx,sy,27.21,9.45,.2,'planks',9.45,24)
  for(let i=1;i<13;i++)set(new T.RingGeometry(.71*i-.085,.71*i,24).rotateX(-pi/2),sx,sy,27.45,'umber')
  B(sx,14.81,3,14,.57,2.47,'oak')
  title('SEQUOIA PARK',sx,14.46,4.28,13.74,2.1)
  // D1 16341–81. Glass-fronted oak counter, bronze grilles and sorting cases.
  const x=-31,v=-134
  B(x,v,0,39,21,3.15,'oak')
  B(x,v+2,18,39,20,1.5,'umber')
  B(x,v-8.4,14.54,39,2.27,3.59,'oak')
  title('POST OFFICE',x,v-9.64,16.28,29,3.33)
  for(const h of [3.15,11.51,14.42,18.09])B(x,v-8.8,h,39,2.48,.39,'gilt')
  for(let i=-3;i<=3;i++){
   const X=x+i*5.48
   B(X,v-10.51,.27,4.83,.24,2.48,'gilt')
   B(X,v-10.65,.43,4.52,.21,2.21,'umber')
   B(X,v+6,3.15,5.45,1.45,9.16,'oak')
   for(let j=0;j<7;j++)for(const k of pair){
    B(X+k*1.3,v+5.18,3.53+j*1.21,2.2,.21,.99,'midnight')
    if((j+i+k)%3)B(X+k*1.3,v+5.03,3.53+j*1.21,1.89,.16,.23,'ivory')
   }
   B(X,v-8.99,11.91,5.15,.32,2.51,'bronze')
   title(['INQUIRY','STAMPS','REGISTRY'][Math.abs(i)%3],X,v-9.25,13.22,5.07,1.14)
   for(const k of pair)B(X+k*2.58,v-8.85,3.15,.42,1.42,11.59,'oak')
   for(let j=-3;j<=3;j++)B(X+j*.63,v-9.16,6.66,.075,.17,4.9,'bronze')
   for(let j=0;j<6;j++)B(X,v-9.09,6.66+.8*j,5.1,.19,.096,'bronze')
  }
  // The 70 ft Benjamin Harrison, orienting its glazed side to the east.
  const rx=-23,ry=-82
  B(rx,ry,0,15,74,1,'stone')
  for(const k of pair){
   B(rx+3*k,ry,1,.41,72,.34,'iron')
   for(const j of [-26,-21,21,26]){
    set(new T.CylinderGeometry(1.59,1.59,.57,14).rotateZ(pi/2),rx+k*3,ry+j,2.93,'iron')
    set(new T.TorusGeometry(1.18,.14,4,14).rotateY(pi/2),rx+k*3.31,ry+j,2.93,'gilt')
   }
   B(rx,ry+34.5*k,4.8,10,.71,10,'patina')
   B(rx,ry+34.96*k,4.8,3.5,.26,8.41,'umber')
   B(rx,ry+35.12*k,8.63,2.7,.2,3.86,'glaze')
   B(rx+4.76*k,ry,5.16,.56,69,3.03,'patina')
   B(rx+4.76*k,ry,12.35,.56,69,1.92,'patina')
   for(const z of [5.55,7.88,12.41,14.04])B(rx+5.08*k,ry,z,.15,68,.17,'gold')
   for(let i=-6;i<=6;i++)B(rx+k*4.78,ry+i*5.45,8,.53,.63,4.47,'umber')
  }
  B(rx,ry,4.23,10.53,70,1.03,'oak')
  B(rx,ry,14.18,10.91,70,.87,'iron')
  B(rx,ry,15.03,6.1,68,1.55,'umber')
  B(rx,ry,16.58,6.87,69,.53,'roof')
  B(rx-4.76,ry,8.09,.33,68,4.26,'glaze')
  B(rx-1,ry,7.85,4.57,67,.44,'planks')
  for(let j=0;j<6;j++)B(rx-2.1,ry,8.18+j*.78,2.87,66,.14,'ivory')
  for(let j=-15;j<=15;j++)B(rx-2.08,ry+j*2.18,8,2.84,.19,4.4,'oak')
  title('BENJAMIN HARRISON',rx+5.16,ry,6.82,18,1.79,pi/2)
  for(const k of pair){
   for(const u of [61,95]){
    casework(u,k*65,27,k>0?'fish':'grain')
    if(k<0)casework(-u,k*65,27,'grain')
    casework(u,k*133,27,k>0?'minerals':'grain')
    casework(-u,k*133,27,k<0?'grain':'minerals')
   }
   screen(k*71,165,83,20,k+4)
   const row=k*75
   B(row,97,0,54,2,22,'umber')
   title(k>0?'FISH COMMISSION':'NATIONAL MUSEUM',row,95.88,18.74,41,4.34)
   for(let i=-2;i<=2;i++)picture(row+i*10,95.84,8.85,9.6,13.37,i+5)
  }
  // D1, Government Building. Treasury occupied the south half, Interior
  // and the Smithsonian the north. Each bay below is an estimated fit.
  // PH-MINT. Reserve the last 128 pixels for both sloping coin trays.
  if(names.size+3>12)throw Error('No space for the Mint trays')
  fill(0,896,192,128,'#352319')
  fill(4,900,184,120,'#161c26')
  for(let j=0;j<7;j++)for(let i=0;i<11;i++){
   const x=16+i*16,y=910+j*16
   ctx.beginPath();ctx.arc(x,y,4+j*.35,0,tau)
   ctx.fillStyle=(i+j)%4?'#ddd1ac':'#d7a548';ctx.fill()
   fill(x-2,y-2,4,5,'#a17e59')
  }
  const mx=77,my=-20
  B(mx,my,0,28,11,.48,'stone')
  B(mx,my,.48,26,9,2.25,'oak')
  B(mx,my,2.73,26.4,9.42,.24,'gilt')
  B(mx,my,2.97,25.4,3.28,3.42,'umber')
  for(let i=-2;i<=2;i++){
   const x=mx+5*i
   B(x,my+4.52,.68,4.7,.18,1.81,'gilt')
   B(x,my+4.65,.8,4.46,.18,1.57,'umber')
   // Nearly horizontal lower tray, raked upper tray and a label above.
   for(const [y,z,h,a] of [[3.52,3.19,2.14,1.35],[2.18,5,3.22,.24]]){
    const g=new T.PlaneGeometry(4.9,h).rotateX(-a),uv=g.attributes.uv
    for(let k=0;k<4;k++)uv.setXY(k,uv.getX(k)*192/1024,uv.getY(k)*128/1024)
    set(g,x,my+y,z,material,pi)
   }
   B(x,my+2.67,6.46,1.68,.17,.56,'ivory')
  }
  B(mx,my,6.39,26,5.32,.51,'oak')
  for(const j of pair){
   bar(mx+7.5*j,my-3,15.68,mx+7.5*j,my-3,16.97,.14,'gilt')
   B(mx+j*16,my-3,0,.58,.58,17,'oak')
   swag(mx+j*8,my-3,17,16,4,'wine')
  }
  B(mx,my-3,13,16,.41,2.68,'oak')
  title('UNITED STATES MINT',mx,my-2.75,14.34,15.8,2.56,pi)

  // PH-INTERIOR. Radial print stands in front of the model library.
  for(const x of [66,86]){
   B(x,46,0,18,2.25,14.8,'oak')
   for(let j=0;j<8;j++){
    B(x,44.87,j*1.74+.34,18,.69,.18,'planks')
    for(let i=0;i<16;i++)
     B(x-8+i*1.06,44.76,j*1.74+.52,.92,.71,1.12+((j+i)%3)*.17,['wine','grove','midnight','umber'][(j*3+i)%4])
   }
  }
  B(76,46,14.8,39,2.5,2.46,'umber')
  title('DEPARTMENT OF THE INTERIOR',76,44.65,16,26,2.31)
  for(const [x,y] of [[67,31],[71,18],[88,28]]){
   D(x,y,0,2.14,.31,'gilt')
   D(x,y,.31,1.87,1.64,'oak')
   D(x,y,1.95,.33,7.53,'bronze')
   for(let i=0;i<8;i++){
    const q=i*pi/4,u=x+2.03*Math.cos(q),v=y+2.03*Math.sin(q)
    for(let j=0;j<2;j++){
     B(u,v,2+3.64*j,3.48,.18,3.56,'oak',q)
     for(const s of pair)picture(u+s*.11*Math.sin(q),v-s*.11*Math.cos(q),3.78+j*3.64,3.36,3.44,i+j,q+(s<0?pi:0))
    }
   }
  }

  // PH-SMITHSONIAN. The dark rectangular cases flank low specimen groups.
  // Bird forms are representative of the ornithology collection (D1).
  function bird(x,y,z,k,m){
   ball(x,y,z,.84,.46,.54,m)
   ball(x+k*.57,y,z+.51,.35,.34,.38,m)
   ball(x,y-.34,z,.66,.19,.34,'umber')
   bar(x+.72*k,y,z+.51,x+1.21*k,y,z+.4,.16,'gilt')
   bar(x-.51*k,y,z,x-1.45*k,y,z+.31,.31,m)
  }
  for(const k of pair){
   const x=-75+13*k
   for(let i=0;i<4;i++){
    const y=19+11*i
    B(x,y,0,12,8,.93,'oak')
    B(x,y,6.78,12,8,.3,'ivory')
    for(const a of pair)for(const b of pair)B(x+a*5.8,y+3.8*b,.93,.27,.27,5.85,'bronze')
    bar(x-4,y,1,x+3,y,4,.34,'oak')
    for(let j=-1;j<=1;j++)bird(x+2.82*j,y,3.61+j*1.2,k,['patina','stone','wine'][(i+j+1)%3])
   }
   for(const y of [14,36,58])B(-75+k*21,y,0,.58,.58,21,'oak')
  }
  for(let i=0;i<6;i++){
   const y=20+i*6
   ball(-75,y,.42,2.45,2.71,.8,'shade')
   bird(-75,y,1.69,i%2?1:-1,'ivory')
  }
  for(const y of [14,36,58]){
   swag(-75,y,21,42,8,'wine')
   swag(-75,y-.1,21,42,5,'trim')
  }
  B(-89,30,8.58,15,.55,1.89,'oak')
  title('SMITHSONIAN INSTITUTION',-89,29.66,9.52,14.82,1.79)
  for(const x of [-95,-83])B(x,30,7.08,.22,.22,1.5,'bronze')
  return
 }
 // Illinois. D1 describes ridge and aisle skylights, high windows and
 // galleries. The north and south wings share the existing compressed plan.
 canopy(0,0,43.35,35,392,4.6,21,pi/2)
 for(const k of pair){
  canopy(0,k*40,43.27,21,391,2.7,21,pi/2)
  B(0,42*k,22.68,397,22,1.4,'ivory')
  B(0,31.25*k,27.23,397,.38,.37,'bronze')
  B(0,31.25*k,24.23,397,.5,.24,'gilt')
  for(let i=-32;i<=32;i++)B(i*6.16,k*31.25,24,.23,.23,3.49,'bronze')
  for(let i=0;i<7;i++){
   const u=76+i*19
   for(const j of pair){
    B(j*u,53.4*k,14,15,.33,21,'glaze')
    B(j*u,53*k,14,.39,.47,21,'bronze')
    B(j*u,53*k,27,15,.47,.33,'bronze')
   }
  }
  for(let i=0;i<6;i++){
   const u=(30+i*30)*k
   for(const j of pair)pier(u,j*30,-.12,42.93,1.47)
   B(u,0,42.81,3.7,104,1.1,'ivory')
   if(i%2===0)light(u,0,42.8,29,4.19)
  }
 }
 // A closed north threshold signals Memorial Hall beyond the exhibit gallery.
 B(0,49.13,0,42,2,20.5,'stone')
 B(0,48.4,17,42,2.5,4.65,'oak')
 title('MEMORIAL HALL',0,47.07,19.32,31,3.53)
 for(const u of [-20,-6.67,6.67,20])pier(u,47.4,-.12,17.12,1.09)
 for(const u of [-13.33,0,13.33])for(const j of pair){
  const x=u+2.22*j
  B(x,47.73,0,4.37,1,15.8,'oak')
  for(const [z,h] of [[.76,4.07],[5.64,9.47]]){
   B(x,47.24,z,3.58,.22,h,'gilt')
   B(x,47.08,z+.16,3.26,.21,h-.34,z>5?'glaze':'umber')
  }
  B(x-j*1.76,46.85,4.2,.2,.38,1.94,'gold')
 }
 // A 17 by 9 ft plaster state relief. Offset to keep the crossing accessible.
 B(19,21,0,11,19,2.83,'oak')
 B(19,21,2.83,11.43,19.53,.43,'gilt')
 B(19,21,3.26,10.6,18.74,.26,'glass')
 const outline=[[-3.1,8.5],[2.53,8.5],[3.4,7],[3.6,2.1],[4.5,1],[4.05,-2.6],[3,-3.8],[3.2,-5.8],
  [2.02,-6.4],[1.22,-7.05],[.14,-8.5],[-.92,-7.6],[-.96,-6.25],[-2.58,-4.7],[-1.85,-3.58],
  [-3.66,-2.43],[-4.5,-.52],[-4.01,1.89],[-4.5,3.01],[-2.87,4.66],[-3.31,6.53]]
 const g=new T.ExtrudeGeometry(new T.Shape(outline.map(p=>new T.Vector2(...p))),{depth:.32,bevelEnabled:false})
 g.setIndex(Array.from({length:g.attributes.position.count},(_,i)=>i))
 set(g.rotateX(-pi/2),19,21,3.51,'trim')
 title('ILLINOIS',19,11.42,1.53,9.68,1.82)
 for(const u of [59,95,131,167]){
  if(u!==131)casework(u,43,27,'fish')
  casework(-u,-39,27,'minerals')
  casework(u,-41,27,'grain')
 }
 title('FISH COMMISSION',95,39.62,1.49,23,2.57)
 title('STATE GEOLOGY',-95,-42.4,1.49,22,2.54)
 title('GRAIN INSPECTION',95,-44.4,1.49,22,2.54)
 for(const k of pair){
  for(let i=0;i<4;i++)screen(k*(52+38*i),44,31,13,i+1,24.08)
 }
 // D1 10934: one model schoolroom furnished for a lesson.
 B(-70,48,0,41,1,14,'oak')
 B(-70,47.4,6,27,.31,6.2,'bronze')
 title('PUBLIC INSTRUCTION',-70,47.17,10.23,25,2.82)
 B(-70,42,0,13,4,3.14,'umber')
 D(-66,42,3.14,.88,1.71,'gilt',.18)
 ball(-66,42,5.88,1.47,1.47,1.47,'glaze')
 for(let i=0;i<4;i++)for(let j=-3;j<=3;j++){
  const u=-70+j*4.67,y=16+5.71*i
  B(u,y,2.4,3.86,1.79,.23,'planks')
  B(u,y-1.62,1.26,3.8,1.16,.24,'umber')
  B(u,y-2.23,1.36,3.8,.18,1.6,'oak')
  for(const k of pair){
   B(u+k*1.38,y-.82,0,.27,2.81,.25,'iron')
   B(u+k*1.38,y,0,.27,.32,2.4,'iron')
   B(u+k*1.38,y-1.74,0,.27,.32,1.28,'iron')
  }
  B(u,y,2.63,1.83,1.32,.16,'midnight')
  B(u,y,2.79,1.68,1.24,.035,'trim')
 }
 // PH-GRAIN. Sketch the farm in the free lower quarter of the ink atlas.
 // The Shepps identify corn and wheat, including the border of cobs.
 if(names.size+1>8)throw Error('No space for Illinois pictures')
 ctx.save();ctx.translate(256,768)
 fill(0,0,512,256,'#efd599')
 for(let j=0;j<4;j++){
  const hill=[[0,256]]
  for(let x=0;x<=512;x+=8)hill.push([x,61+42*j+24*Math.cos(x*.015+j)+5*Math.sin(x*.053+j)])
  shape([...hill,[512,256]],['#ba873e','#c9a24b','#987137','#ad8a50'][j])
 }
 for(const x of [82,147,244]){
  const y=x===147?110:128,b=x===147?80:54
  fill(x,y,b,38,'#f7dea7')
  shape([[x-5,y],[x+13,y-19],[x+b-14,y-19],[x+b+5,y]],'#78522d')
  for(let i=7;i<b-4;i+=16)fill(x+i,y+7,7,14,'#6f492a')
 }
 // Oblique sails of the windmill against the distant field.
 shape([[318,194],[330,108],[344,108],[356,194]],'#e0be73')
 shape([[319,108],[337,86],[354,108]],'#5c3e23')
 for(let i=0;i<4;i++){
  ctx.save();ctx.translate(337,111);ctx.rotate(.62+i*pi/2)
  fill(-2,0,4,74,'#533518');fill(0,29,13,45,'#835733')
  ctx.restore()
 }
 for(let i=0;i<4200;i++)fill((i*113)%512,3+(131*i+8*(i%13))%247,3,2,i%2?'#f3ce703b':'#532c1340')
 ctx.restore()
 const farm=-135
 B(farm,44,0,34,1.3,21.75,'oak')
 B(farm,43.23,7.1,32,.44,14.15,'gilt')
 print(farm,42.97,14.12,30,12.64,0,256,768,512,256)
 for(const z of [1,6.83,20.75])B(farm,43,z,34,.73,.47,'planks')
 B(farm+3,42.91,0,5,.23,5,'midnight')
 set(new T.CircleGeometry(2.5,14),farm+3,42.77,4.31,'midnight')
 for(let i=-4;i<=4;i++){
  const x=farm+i*3.6
  if(i===0||i===1)continue
  for(const k of pair){
   bar(x,42.8,1.52,x+k*1.47,42.8,3.72,.22,'gold')
   bar(x,42.8,5.92,x+k*1.47,42.8,3.72,.22,'gold')
  }
  set(new T.CircleGeometry(.61,8),x,42.67,3.72,'ivory')
 }
 // Stepped octagonal stand of glass seed globes, left of the mural.
 for(let j=0;j<4;j++){
  const r=5-j,z=.24+j*.94
  D(-147,19,z-.24,r,1,'oak')
  D(-147,19,z+.76,r+.08,.16,'gilt')
  for(let i=0;i<14-2*j;i++){
   const a=tau*i/(14-2*j),x=-147+r*Math.cos(a),y=19+r*Math.sin(a)
   ball(x,y,z+1.44,.54,.54,.54,i%2?'patina':'glaze')
   D(x,y,z+1.92,.18,.18,'gilt')
  }
 }
 // Thatched booth with roundels in the rail and a scalloped valance.
 for(const k of pair){
  for(const j of pair){
   const x=-117+k*8,y=19+j*5
   for(let i=-2;i<=2;i++)D(x+i*.42,y,0,.32,12.5,i%2?'gilt':'clay',.2,6)
   for(const z of [1.5,5,11.8])B(x,y,z,2.7,1.26,.59,'umber')
  }
  for(let j=-15;j<=15;j++)bar(-117+j*.68,19,16,-117+j*.68,19+k*7,12,.78,j%3?'gilt':'planks')
  swag(-117,13.61,12,16,k>0?3:1.7,k>0?'soffit':'wine')
 }
 B(-117,14,0,16,2,3.56,'umber')
 for(let j=-2;j<=2;j++){
  const x=-117+j*3
  set(new T.TorusGeometry(1,.13,4,12),x,12.91,1.83,'gilt')
  set(new T.CircleGeometry(.78,10),x,12.81,1.83,'ivory')
 }
 B(-117,12.38,12.38,16.25,.53,2.13,'umber')
 title('CORN OF ILLINOIS',-117,12,13.44,16,1.95)

 // PH-LOGAN. The large equestrian study, a standing portrait on the
 // left, and a small bust at right. These are drawn approximations.
 function oval(x,y,a,b,k){
  ctx.fillStyle=k;ctx.beginPath();ctx.ellipse(x,y,a,b,0,0,tau);ctx.fill()
 }
 for(let j=0;j<3;j++){
  ctx.save();ctx.translate(j?640+j*128:0,768)
  const b=j?128:256,c=b/2,y=j?60:73
  const wash=ctx.createLinearGradient(0,0,0,256)
  wash.addColorStop(0,'#3a3b3c');wash.addColorStop(1,j?'#967758':'#c8aa83')
  fill(0,0,b,256,wash)
  if(!j){
   for(let i=0;i<16;i++)oval(13+i*16,158+26*Math.sin(i),29,14,'#eaca9f39')
   shape([[72,81],[22,63],[30,108],[64,122]],'#853d35')
   for(let i=0;i<4;i++)fill(30,83+i*7,34,3,'#dfc197')
   shape([[141,109],[99,86],[64,43],[55,51],[92,98],[128,120]],'#242636')
   oval(54,43,20,8,'#242329');oval(53,37,12,9,'#262328')
   oval(133,154,71,31,'#42302b')
   shape([[109,142],[80,104],[54,97],[68,117],[51,148],[62,156],[92,136],[113,169]],'#553d32')
   for(const p of [[[92,159],[112,196],[90,227],[116,235],[103,226],[126,196],[114,159]],
    [[149,167],[177,202],[166,231],[150,234],[161,225],[163,208],[132,169]],
    [[175,169],[203,223],[234,231],[214,218],[199,164]],
    [[113,162],[65,176],[59,205],[73,202],[75,184],[114,177]]])shape(p,'#48322d')
   oval(70,123,2,2,'#d4a16d')
  }
  oval(c,y+4,18,21,'#292328');oval(c+2,y+3,12,16,'#cb9972')
  oval(c+2,y+14,11,6,'#4c3429')
  shape([[c-27,y+26],[c-11,y+19],[c+11,y+19],[c+26,y+31],[c+17,y+75],[c-21,y+75]],'#1e2531')
  if(j){
   fill(c-21,y+69,17,91,'#27242a');fill(c+2,y+69,16,91,'#27242a')
   shape([[c-11,y+19],[c,y+43],[c+9,y+19]],'#e8d3b2')
  }else shape([[112,133],[146,136],[189,190],[165,191]],'#253343')
  for(let i=0;i<5;i++)fill(c,y+33+i*8,3,3,'#cea36a')
  ctx.restore()
 }
 const roomX=135
 B(roomX,26.5,0,26,.54,16.4,'ivory')
 B(roomX,19,.04,26,14,.09,'velvet')
 for(const k of pair){
  B(roomX+13*k,19,0,.53,15,16.4,'ivory')
  B(roomX+11.74*k,19,.13,.31,13,.04,'gilt')
 }
 for(let i=-2;i<=2;i++)swag(roomX+i*5,26.1,15.71,5,2.41,'wine')
 for(const [j,x,z,b,h] of [[0,135,8.24,9.5,13.7],[1,126.52,9.12,5.5,7.57],[2,144,9.84,4.42,4.95]]){
  B(x,25.76,z-h/2-.42,b+.76,.63,h+.84,'oak')
  B(x,25.41,z-h/2-.23,b+.41,.19,h+.46,'gilt')
  print(x,25.28,z,b,h,0,j?640+128*j:0,768,j?128:256,j===2?132:256)
 }
 for(let i=-1;i<=1;i++)swag(roomX+3.2*i,25.16,1.58,3.2,1.3,'soffit')
 // Pigeonhole desk, chair and small cabinet on its own table.
 B(126,23,3.14,9,3,.24,'planks')
 B(126,24.28,3.38,9,.96,1.6,'oak')
 for(let j=0;j<2;j++)for(let i=-3;i<=3;i++)B(126+1.21*i,23.76,3.54+.72*j,1.11,.2,.54,'midnight')
 for(const k of pair){
  B(126+k*3,23,.13,2.4,2.86,3.01,'oak')
  for(let j=0;j<4;j++)B(126+k*3,21.52,.36+.68*j,.75,.12,.12,'gilt')
  for(const j of pair){
   D(127+k*.86,19+j*.86,.13,.14,1.51,'oak')
   D(144+k*2,22+j,0,.18,3.01,'oak')
  }
 }
 B(127,19,1.64,2.12,2.12,.36,'oak')
 B(127,18,2,2.04,.32,2.48,'oak')
 B(144,22,3,4.8,2.72,.34,'planks')
 B(144,22.5,3.34,3.6,1.23,3.21,'umber')
 B(144,21.83,3.62,3,.21,2.61,'gilt')
 B(144,21.7,3.78,2.71,.13,2.31,'ivory')
 map.needsUpdate=true
}
