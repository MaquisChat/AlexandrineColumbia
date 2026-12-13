// Manufactures and Liberal Arts. All dimensions here are in period feet.
// The installation is an interpretation of D1 and two published plans.
// See SOURCES.md for the distinction between measured and inferred detail.
function buildManufactures(kit,m){
 const {T,box,put,drum,rod,oval,figure,facade,mats,start}=kit
 const [x,y]=m.center,pi=Math.PI,sides=[-1,1],z=m.level

 // The inscription sheet is embedded on export. Every sign uses a local
 // elevation so the archive cameras and Blender see the same lettering.
 const sheet=document.createElement('canvas')
 sheet.width=1024
 sheet.height=2048
 const ink=sheet.getContext('2d'),words=new Map()
 function lettering(place,angle){
  return (text,u,v,h,width,height,pale=false)=>{
   const key=[text,pale].join('/')
   if(!words.has(key)){
    const slot=words.size
    if(slot>=64)throw new Error('Inscription sheet full')
    const a=(slot%2)*512,b=Math.floor(slot/2)*64
    words.set(key,[a,b])
    ink.fillStyle=pale?'#f4e7c8':'#3f2420'
    ink.fillRect(a,b,512,64)
    ink.strokeStyle=pale?'#896c47':'#be9151'
    ink.lineWidth=1.7
    ink.strokeRect(a+4,b+4,504,56)
    ink.fillStyle=pale?'#392d26':'#ffe5a2'
    ink.textBaseline='middle'
    ink.textAlign='center'
    ink.font='bold 47px Georgia,serif'
    ink.fillText(text.split('').join(' '),a+256,b+34,482)
   }
   const [a,b]=words.get(key),g=new T.PlaneGeometry(width,height),uv=g.attributes.uv
   for(let i=0;i<4;i++)uv.setXY(i,(a+2+508*uv.getX(i))/1024,1-(b+62-60*uv.getY(i))/2048)
   put(g,...place(u,v),h,'inscriptions',angle)
  }
 }
 const map=new T.CanvasTexture(sheet)
 map.colorSpace=T.SRGBColorSpace
 map.anisotropy=8
 mats.inscriptions=new T.MeshStandardMaterial({name:'inscriptions',map,roughness:.64})
 start('Columbia_Avenue',['RA-TOWER','WI-304','WI-305','BF-143','D1','D1-224','P2-010','P2-007','D1-228','D1-229','ML-GROUND','ML-AVENUE','P2-009'])
 // A soft occlusion pass holds the large hall together without relying
 // on a single hard sun shadow through eleven acres of roof glazing.
 const boards=new T.PlaneGeometry(787,1687,132,284).rotateX(-Math.PI/2)
 const points=boards.attributes.position,occlusion=[]
 for(let i=0;i<points.count;i++){
  const a=x+points.getX(i),b=y-points.getZ(i)
  let reach=14
  for(const [l,u,r,v] of m.obstacles){
   if(a<l-reach||a>r+reach||b<u-reach||b>v+reach)continue
   reach=Math.min(reach,Math.hypot(Math.max(l-a,0,a-r),Math.max(u-b,0,b-v)))
  }
  const shade=(.48+.52*Math.sqrt(reach/14))*(Math.abs(a-x)>207||Math.abs(b-y)>660?.78:1)
  occlusion.push(shade,shade,shade)
  boards.attributes.uv.setXY(i,a*.3048/4.5,-b*.3048/4.5)
 }
 boards.setAttribute('color',new T.Float32BufferAttribute(occlusion,3))
 mats.aisle=mats.planks.clone()
 mats.aisle.name='aisle'
 mats.aisle.vertexColors=true
 put(boards,x,y,.03,'aisle')
 // Short thresholds connect the four passages to the existing promenades.
 for(const s of sides){
  box(x+410*s,y,-.56,56,34,.5,'walk')
  for(const j of sides){
   box(x+22*s,y+416*j,.032,1.25,769,.036,'umber')
   box(x+21*s,y+416*j,.035,.21,769,.035,'gilt')
   box(x+203*s,y+22*j,.032,343,1.25,.036,'umber')
   box(x+203*s,y+21*j,.035,343,.21,.035,'gilt')
  }
 }
 box(x,2015,-.56,34,66,.5,'walk')
 box(511,y,-.56,40,34,.5,'walk')
 buildAvenue(kit,m)
 start('Roof_Elevators',['ML-GROUND','D1-238','D1-224','BF-143','RA-TOWER','SH-044'])
 buildLifts(kit,m,lettering)
 buildRoofWalk(kit,m,lettering)
 start('Meneely_Chime',['D1','D1-386','ML-TOWER','ML-GROUND','ML-AVENUE'])
 buildChime(kit,x,y)

 start('Manufactures_Galleries',['D1','D1-230','ML-GALLERY','ML-ASSEMBLY'])
 for(const [a,b,c,d] of m.decks){
  box((a+c)/2,(b+d)/2,z-1.47,c-a,d-b,1.47,'planks')
  if(c-a===12||d-b===12)box((a+c)/2,(b+d)/2,z-2.48,c-a-.25,d-b-.25,1.01,'iron')
 }
 for(const [a,b,c,d] of m.rails){
  const w=Math.abs(a-c),l=Math.abs(b-d)
  for(const h of [0,1.32,3.14])box((a+c)/2,(b+d)/2,z+h,w||.32,l||.32,h===3.14?.29:.18,h===3.14?'gilt':'iron')
  const count=Math.ceil((w+l)/10)
  for(let i=0;i<=count;i++)box(a+(c-a)*i/count,b+(d-b)*i/count,z,.33,.33,3.16,'iron')
 }
 for(const [e,n] of m.supports){
  box(e,n,0,1.98,1.98,2.1,'stone')
  drum(e,n,2.1,.72,z-6.1,'iron',.57,8)
  drum(e,n,z-4,.82,2.53,'iron',2.31,8)
  drum(e,n,z-4,.98,.51,'gilt',.98,8)
 }
 for(const [a,b,c,d] of m.stairs){
  const dx=c-a,dy=d-b
  for(let i=0;i<44;i++){
   const t=(i+.5)/44
   box(a+dx*t,b+dy*t,0,dx?1:12,dy?1:12,z*(i+1)/44,'planks')
  }
  for(const s of sides){
   const e=a+(dy?5.75*s:0),n=b+(dx?5.75*s:0)
   for(let j=0;j<=5;j++)box(e+dx*j/5,n+dy*j/5,z*j/5,.52,.52,3.56,'iron')
   rod(e,n,3.5,e+dx,n+dy,z+3.5,.23,.23,'gilt')
   rod(e,n,1.6,e+dx,n+dy,z+1.6,.14,.14,'iron')
  }
 }
 for(const {kind,position:[e,n],angle,ref} of m.fronts){
  const records=[ref,n<y?'D1-228':'D1-229','D1']
  if(kind==='norway')records.push('D1-329','D1-330','P2-011-XL')
  if(kind==='belgium')records.push('D1-267','D1-107')
  if(kind==='france')records.push('D1-117','D1-118')
  if(kind==='horology')records.push('D1-245')
  if(kind==='germany')records.push('ML-GERMAN','D1-121')
  start('Exhibit_'+kind,records)
  const {place}=facade(e,n,angle),sign=lettering(place,angle)
  const builder={horology:buildHorology,russia:buildRussianFront,france:buildCourtFront,belgium:buildCourtFront,
   jewelry:buildJewelryFront,norway:buildJewelryFront,germany:buildGermanFront,austria:buildGermanFront}[kind]
  builder(kit,e,n,angle,kind)
  if(kind==='belgium'){
   sign('BOCH FRÈRES · LA LOUVIÈRE',0,12.07,18.93,14.1,1.63)
   sign('BELGIQUE',0,-.54,33.8,16,2.6,true)
   sign('HABILLEMENT · CÉRAMIQUE · BRONZES',0,-.54,28.6,35,2.1,true)
  }
  if(kind==='france')for(const [i,word] of ['SOIERIES','DENTELLES','FRANCE','PARFUMERIE','BIJOUTERIE'].entries())
   sign(word,22*(i-2),-.55,25.6,13.5,2.35)
  if(kind==='austria'){
   sign('AUSTRIA',0,-.44,23.15,12,1.8,true)
   for(const u of [-40,-20,20,40])sign('AUSTRIA',u,.18,13.8,8,1.2,true)
  }
  if(kind==='germany'){
   sign('DEUTSCHLAND',0,31.88,36.7,13,2.3,true)
   // Sculptural massing and still streams in the German garden.
   for(const u of [-22,0,22]){
    const [a,b]=place(u,u?15:18),r=u?5:8
    drum(a,b,.08,r,1.45,'ivory')
    drum(a,b,1.53,r+.19,.37,'gilt')
    drum(a,b,1.9,r-.58,.14,'water')
    drum(a,b,2.04,r*.31,3.32,'stone',r*.2)
    drum(a,b,5.36,r*.24,1.18,'trim',r*.62)
    for(let j=0;j<8;j++){
     const t=j*pi/4
     rod(a+.58*r*Math.cos(t),b+.58*r*Math.sin(t),6.5,a+.72*r*Math.cos(t),b+.72*r*Math.sin(t),2.02,.095,.17,'glaze')
    }
    if(u)for(const s of sides){
     oval(a,b+s*.75,7.57,.93,.65,1.78,'patina')
     oval(a+.78,b+s*.75,8.36,1.04,.42,.38,'bronze')
    }
    else figure(a,b,6.53,10,.62)
   }
  }
 }
 // Patterns for hanging textiles. These are illustrative stock designs.
 const textiles=document.createElement('canvas')
 textiles.width=512;textiles.height=1024
 const art=textiles.getContext('2d')
 art.fillStyle='#ffefe4'
 art.fillRect(0,0,512,1024)
 for(let j=0;j<98;j++){
  const t=j/98
  art.fillStyle='rgba(35,13,23,'+(.09+.08*Math.cos(t*41)+.04*Math.sin(t*79))+')'
  art.fillRect(t*512,0,6,1024)
 }
 art.strokeStyle='#ad763b'
 for(const inset of [10,18,40,62,68]){
  art.lineWidth=inset===40?14:3
  art.strokeRect(inset,inset,512-2*inset,1024-2*inset)
 }
 for(let j=0;j<5;j++)for(let i=0;i<3;i++){
  art.save()
  art.translate(128+i*128,150+j*180)
  art.lineWidth=4
  for(let k=0;k<8;k++){
   art.rotate(pi/4)
   art.beginPath()
   art.ellipse(0,32,9,24,0,0,2*pi)
   art.stroke()
  }
  art.fillStyle='#704532'
  art.beginPath()
  art.arc(0,0,12,0,2*pi);art.fill()
  art.restore()
 }
 const brocade=new T.CanvasTexture(textiles)
 brocade.colorSpace=T.SRGBColorSpace
 brocade.anisotropy=4
 for(const [name,color] of [['madder',0xbd634b],['indigo',0x527283],['flax',0xe6ca84]]){
  mats[name]=new T.MeshStandardMaterial({name,map:brocade,color,roughness:.89})
 }
 start('Manufactures_Stands',['PH-072','PH-090','PH-092','PH-126','PH-128','D1','D1-228','D1-229','D1-230','ML-GROUND','ML-GALLERY'])
 for(const stand of m.stands)buildStand(...stand)
 // Shepp's photographs establish individual objects and sightlines, not
 // booth boundaries. Keep these sets inside the existing D1 stand lots.
 function photographedStand(place,block,angle,sign,title,w,d){
  const pottery=(u,v,h,q)=>{
   const curve=[[0,0],[.32,0],[.33,.1],[.17,.17],[.16,.33],[.38,.5],[.47,.85],[.39,1.04],[.18,1.17],[.18,1.43],[.27,1.49]]
   put(new T.LatheGeometry(curve.map(([r,t])=>new T.Vector2(q*r,q*t)),10),...place(u,v),h,'staff')
   for(const [r,t] of [[.45,.93],[.27,1.47]])drum(...place(u,v),h+t*q,r*q,.04*q,'gilt',r*q,10)
  }
  const arch=(u,v,h,r,key='gilt',arc=pi,thick=.09)=>{
   put(new T.TorusGeometry(r,thick,4,16,arc),...place(u,v),h,key,angle)
  }
  const line=(u,v,h,U,V,H,r,key)=>rod(...place(u,v),h,...place(U,V),H,r,r,key)
  const plate=(u,v,h,r,key='staff')=>{
   put(new T.CylinderGeometry(r,r,.1,16).rotateX(pi/2),...place(u,v),h,key,angle)
   arch(u,v-.06,h,r*.82,'gilt',pi*2,.04)
  }
  // Swags hang from the two higher corners of the fabric.
  function swag(u,v,h,width,drop){
   const g=new T.PlaneGeometry(width,1,24,1),p=g.attributes.position
   for(let i=0;i<p.count;i++){
    const t=p.getX(i)*2/width
    p.setY(i,(p.getY(i)-.5)*(.12+drop*(1-t*t)))
    p.setZ(i,.09*Math.cos(34*t))
   }
   g.computeVertexNormals()
   put(g,...place(u,v),h,'velvet',angle)
   put(new T.TorusGeometry(1,.021,4,24,pi).rotateZ(pi).scale(width/2,drop,4),...place(u,v-.14),h-.08,'gilt',angle)
  }
  function gable(u,v,h,width,rise,key){
   const face=new T.BufferGeometry()
   face.setAttribute('position',new T.Float32BufferAttribute([-width/2,0,0,width/2,0,0,0,rise,0],3))
   face.setIndex([0,1,2])
   face.setAttribute('uv',new T.Float32BufferAttribute([0,0,1,0,.5,1],2))
   face.computeVertexNormals()
   put(face,...place(u,v),h,key,angle)
  }
  const danish=title==='DANMARK',wool=title==='WOOLENS',papers=w===70
  const span=danish?39:wool?32:papers?20:24
  block(0,d/2,0,w,d,.2,'parquet')
  block(0,d-.5,.2,w,1,16,'ivory')
  // Recess the adjoining cases to preserve the photographed foreground.
  for(const side of sides){
   block(side*(w/2-.5),d/2,.2,1,d,16,'ivory')
   const width=(w-span)/2,count=Math.ceil(width/11),step=width/count
   for(let j=0;j<count;j++){
    const u=side*(span/2+(j+.5)*step)
    block(u,12,.2,step,4,3,'oak')
    block(u,13.6,3.2,step,.8,8,'umber')
    for(const t of sides)block(u+t*(step/2-.18),11.8,3.2,.32,3,8,'oak')
    block(u,11.8,11.2,step,4,.33,'gilt')
    put(new T.PlaneGeometry(step-.8,7.6),...place(u,13),7.2,['flax','indigo','madder'][j%3],angle)
    if(!wool&&!papers)for(const t of sides)pottery(u+t*step*.2,11.3,3.2,1.5)
   }
  }
  if(wool){
   // PH-072. Paneled base, three fluted pilasters, paired windows.
   block(0,3,.2,29,5,3.2,'oak')
   block(0,5.25,3.4,29,.5,8.6,'midnight')
   for(const h of [.2,3.2,11.6,12.4])block(0,3,h,29.6,5.5,.25,'umber')
   for(let j=-4;j<=4;j++){
    block(j*3.1,.45,.77,2.73,.18,1.98,'umber')
    block(j*3.1,.33,.89,2.5,.12,1.74,'oak')
   }
   for(const j of [-2,-1,0,1,2]){
    block(j*7,2.9,3.4,j%2?.24:.98,5,8.2,'oak')
    if(j%2===0){
     for(let i=-2;i<=2;i++)block(j*7+.17*i,.34,3.56,.08,.12,7.6,'umber')
     block(j*7,2.9,11.1,1.34,5.4,.48,'gilt')
    }
   }
   block(0,3,11.8,29,5,.8,'oak')
   for(const s of sides){
    line(0,.58,15.6,14.7*s,.58,12.6,.22,'oak')
    for(let i=0;i<5;i++){
     const h=4.05+1.23*i
     line(7.7*s,3,h,13.4*s,3,h,.61,['velvet','ivory','patina','wine','glaze'][i])
     for(const j of [9,12])line(j*s,3,h,(j+.34)*s,3,h,.63,'staff')
    }
    for(let j=0;j<3;j++){
     const cloth=new T.PlaneGeometry(2.15,6.7-j*.7).rotateZ(s*.13)
     put(cloth,...place(s*(1.56+j*1.84),3-j*.3),7.7+j*.36,['flax','madder','indigo'][j],angle)
    }
   }
   gable(0,.66,12.6,29,3,'umber')
   return
  }
  if(danish){
   // PH-090 and PH-092. A direct view under the valance to the bowl.
   block(0,3,16,18,4,5,'ivory')
   block(0,3,20.8,19,5,.45,'bronze')
   sign('DENMARK',0,.91,19.64,8,1.95)
   for(let j=0;j<6;j++)plate((j-2.5)*2.57,.9,17.25,1.02)
   for(const s of sides){
    const u=s*13
    block(u,3,.2,10.2,4,20.6,'ivory')
    block(u,3,.2,10.4,4.3,3,'oak')
    for(const t of sides){
     block(u+4.84*t,1,3,.6,1,18,'stone')
     line(u+5.1*t,.84,20.8,u,.84,27,.34,'bronze')
     for(let i=0;i<3;i++){
      const f=t*(i+1)
      const tilt=-Math.atan(f/6.3),v=.86-i*.17
      line(u,v,13.7,u+f,v,20.35,.064,'oak')
      const cloth=(W,H,key,depth)=>put(new T.BoxGeometry(W,H,.03).rotateZ(tilt),...place(u+f*.61,v-depth),17.54,key,angle)
      cloth(1.16,4.87,'velvet',.07)
      cloth(.18,4.87,'trim',.11)
      cloth(1.16,.26,'trim',.13)
     }
    }
    arch(u,.76,17,4.2,'bronze',pi,.16)
    plate(u,.19,14.8,1.11,'gilt')
    block(u,.18,14.6,2.22,.14,1.63,'gilt')
    for(let j=0;j<3;j++)block(u,.08,14.61+.52*j,1.52,.07,.18,'midnight')
    gable(u,.94,20.8,10.2,6.2,'ivory')
    plate(u,.7,22.6,1.7)
    for(let j=0;j<12;j++){
     const a=j*pi/6
     block(u+1.15*Math.cos(a),.6,22.51+1.15*Math.sin(a),.11,.06,.18,'iron')
    }
    line(u,.55,22.6,u-.9,.55,23,.07,'iron')
    line(u,.55,22.6,u+.45*s,.55,23.65,.07,'iron')
    // Ship silhouettes stand in for the two painted harbor scenes.
    block(u,.89,3.5,7.1,.32,8.6,'gilt')
    block(u,.63,3.8,6.6,.24,8,'glaze')
    block(u,.45,3.8,6.6,.18,2.7,'patina')
    block(u,.32,6.5,3.16,.08,.27,'umber')
    block(u,.31,6.77,.09,.07,3.9,'ivory')
    gable(u-.64,.32,6.96,1.14,3.35,'trim')
    gable(u+.74,.32,6.94,1.32,2.3,'trim')
    swag(s*4,1.7,16,8,3.2)
    block(7.36*s,2,1,1,1,15,'velvet')
    block(s*10,22,.2,6,4,2.6,'oak')
    block(s*10,23,2.8,6,.6,6,'umber')
    for(let j=-1;j<=1;j++)for(let i=0;i<3;i++)plate(s*10+j*1.8,22.54,4+1.84*i,.8)
    drum(...place(3*s,12),.2,.5,1.2,'clay',.8,8)
    for(let i=-2;i<=2;i++){
     const g=new T.SphereGeometry(1,6,4).scale(.36,1.6,.22).rotateZ(i*.5)
     put(g,...place(3*s-i*.6,12),2.35,'leaf',angle)
    }
   }
   block(0,16,.2,3,3,4.6,'stone')
   drum(...place(0,16),4.8,1,1,'bronze',.48,12)
   drum(...place(0,16),5.8,.58,.66,'bronze',2.6,18)
   drum(...place(0,16),6.46,2.6,.13,'gold',2.6,18)
   block(7,32,.2,4.4,4.4,2.7,'stone')
   drum(...place(7,32),2.9,2,9,'staff',1.14,4)
   drum(...place(7,32),11.9,1.14,1.5,'staff',0,4)
   return
  }
  if(papers){
   // PH-128. Shepp gives the booth footprint as ten by eighteen feet.
   block(0,5,.2,18,10,.38,'stone')
   block(0,5,11,18,10,.6,'ivory')
   block(0,5,11.6,17.7,9.7,.13,'gilt')
   for(const u of [-8.72,-3,3,8.72]){
    block(u,.46,.58,.29,.29,10.42,'trim')
    for(const t of sides){
     if(Math.abs(u+t)>9)continue
     line(u,.43,8.6,u+2*t,.43,10.9,.07,'trim')
     arch(u+t*.49,.43,10.32,.39,'trim',2*pi,.061)
     arch(u+t*1.44,.43,10.62,.26,'trim',2*pi,.052)
    }
   }
   sign('ART WALL PAPERS',-5.85,.24,9.1,5.08,1.04,true)
   for(const u of [-8,-6,-4,-2,2,4,6,8]){
    block(u,9.77,.58,2,.39,10.42,'ivory')
    for(const [h,H,key] of [[2.22,2.96,'flax'],[6.99,6.2,['madder','indigo','flax'][Math.abs(u/2)%3]]]){
     put(new T.PlaneGeometry(1.83,H),...place(u,9.51),h,key,angle)
    }
   }
   for(const u of [-7,-4,4,7]){
    put(new T.BoxGeometry(2.2,3.24,.12).rotateX(-.24),...place(u,6),2.14,'oak',angle)
    put(new T.PlaneGeometry(2.04,3.05).rotateX(-.24),...place(u,5.91),2.14,u%2?'indigo':'flax',angle)
   }
   block(0,6,3.2,3,2,.21,'ivory')
   for(const s of sides)for(const t of sides)block(1.32*s,6+t*.8,.58,.13,.13,2.62,'ivory')
   return
  }
  // PH-126. Stepped cases with two kinds of china, framed by silk.
  block(0,10,.2,22,1,14,'ivory')
  block(0,9,.2,22,.5,10,'velvet')
  block(0,7.5,.2,8,3,3.2,'oak')
  for(const s of sides){
   swag(s*3.4,8.6,11,6.8,2.8)
   swag(s*3.4,8.35,11,6.8,1.97)
   const u=6*s
   block(u,6.85,.2,4.5,.4,9.4,'oak')
   for(const t of sides)block(u+2.14*t,5.56,.2,.23,2.56,9.4,'umber')
   for(const h of [.2,1.7,3.2,5.33,7.44,9.6]){
    block(u,5.57,h,4.7,2.97,.2,'oak')
    block(u,4.08,h+.05,4.73,.09,.04,'gilt')
    if(h===9.6){pottery(u,5.7,h+.2,1.03);continue}
    for(let j=-1;j<=1;j++){
     if(s<0&&h>2)plate(u+j*1.31,5.89,h+1,.63)
     else pottery(u+j*1.25,5.59,h+.2,h>2?1.12:.78)
    }
   }
   pottery(s*2.8,7,3.4,1.39)
  }
  pottery(0,7.2,3.4,2.38)
  sign('ROYAL WORCESTER',0,9.38,12.45,11.5,1.61,true)
 }
 // Lower-cost section scenery behind the principal fronts. Distinct
 // timber, stucco, lacquer, glass, and shop counter kits share a scale.
 function buildStand(e,n,angle,title,d,w,k,base){
  const {place,block:slab}=facade(e,n,angle)
  const block=(u,v,h,W,D,H,key)=>slab(u,v,h+base,W,D,H,key)
  const sign=lettering(place,angle)
  if(d===62&&base===0&&['DANMARK','WOOLENS','GREAT BRITAIN'].includes(title)){
   return photographedStand(place,block,angle,sign,title,w,d)
  }
  const wall=['ivory','oak','wine','stone','velvet','umber','patina','ivory'][k]
  const trim=['trim','gilt','ivory','trim','gold','oak','gilt','bronze'][k]
  const cloth=['wine','midnight','umber','midnight','oak','wine','velvet','glass'][k]
  const belowGallery=Math.abs(n-y)>650
  const h=Math.min(belowGallery?19:40,[29,24,21,34,22,13,17,15][k])
  const bays=k<5?Math.max(3,Math.floor(w/18)):3,W=(w-2)/bays
  block(0,d/2,0,w,d,.4,wall)
  block(0,d-1,0,w,2,h,wall)
  block(0,d/2,h,w+1.1,d+1,1.4,trim)
  block(0,d/2,h+1.4,w,d,1.55,wall)
  block(0,1,h-3.5,w,2,3.5,cloth)
  block(0,.5,h-3.87,w+.5,2,.39,'gold')
  sign(title,0,-.12,base+h-1.74,Math.min(w-3,Math.max(title.length*1.95,17)),3.18)
  for(const s of sides)block(s*(w-1)/2,d/2,0,1,d,h,wall)
  for(let j=0;j<=bays;j++){
   const u=j*W-w/2+1
   block(u,1,0,1.59,1.94,h-3.6,wall)
   block(u,.42,1.17,.6,1.3,h-5.8,trim)
   if(k<5)block(u,1,h-5,2.9,3,1.26,trim)
   if(j===bays)continue
   const center=u+W*.5
   block(center,3,.43,W-2.1,3.5,2.28,wall)
   block(center,2,2.71,W-1.9,3.7,.23,'gilt')
   block(center,6,2.93,W-1.9,1.1,h-6.7,cloth)
   block(center,3.15,2.94,W-2.1,2.98,2.07,'glaze')
   block(center,3.15,5.02,W-1.95,3.02,.14,'gilt')
   for(const a of sides){
    const p=center+a*.22*W
    block(p,5.12,5.2,.39*W,.43,h-9.7,a>0?'fabric':'ivory')
    if(k<5){
     const pattern=['madder','indigo','flax'][(j+k+(a>0?1:0))%3]
     put(new T.PlaneGeometry(.38*W,h-10.1),...place(p,4.88),h*.5+.15,pattern,angle)
    }else block(p,4.8,5.2,.19*W,.41,h-10.2,j%2?'gilt':'glass')
   }
   if(k<5){
    put(new T.TorusGeometry(W/2-.82,.52,5,14,pi),...place(center,.15),h-4.6-W/2,trim,angle)
    for(let i=-2;i<=2;i++){
     const ornament=new T.LatheGeometry([[.35,0],[.32,.18],[.64,.82],[.58,1.23],[.25,1.51],[.34,1.79]].map(([r,t])=>new T.Vector2(r,t)),8)
     put(ornament.scale(1,1+(i%2)*.26,1),...place(center+i*W*.15,2.53),5.12,i%2?'gilt':'trim')
    }
    for(let i=-1;i<=1;i++)block(center+i*(W-2.1)/2,1.63,2.92,.12,.13,2.1,'gold')
    block(center,1.6,3.84,W-2.08,.14,.1,'bronze')
    for(let i=0;i<=8;i++){
     const a=i*pi/8
     block(center+(W/2-.82)*Math.cos(a),.09,h-4.8-W/2+(W/2-.82)*Math.sin(a),.45,1.28,.51,'gold')
    }
   }
  }
  if(k>=5||belowGallery)return
  for(const s of sides){
   const u=s*(w/2-5)
   block(u,5,h,9,10,7.1,wall)
   block(u,5,h+6.9,10,11,.87,trim)
   const H=[7,14,9,22,6][k]
   drum(...place(u,5),h+7.77,6.5,H,k===4?'iron':'patina',.52,8)
   oval(...place(u,5),h+H+8.65,.91,.91,1.24,'gold')
  }
  if(k===4){
   for(let j=0;j<3;j++){
    block(0,15,h+j*6,w+9-j*17,39-j*9,1.26,'iron')
    block(0,15,h+j*6+1.26,w-16-j*17,29-j*9,5,wall)
   }
  }else{
   drum(...place(0,19),h+2.95,10,5,wall,9.6,16)
   put(new T.SphereGeometry(1,16,7,0,pi*2,0,pi/2).scale(10,k===3?16:8,10),...place(0,19),h+7.95,'patina')
  }
 }
}
