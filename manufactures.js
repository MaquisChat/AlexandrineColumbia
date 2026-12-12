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
 start('Columbia_Avenue',['D1','D1-228','D1-229','ML-GROUND','ML-AVENUE','P2-009'])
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
 // Back-to-back bentwood benches with shielded arc lamps, after ML-AVENUE.
 for(const [e,n] of m.benches){
  for(const s of sides){
   box(e+1.28*s,n,1.37,1.67,15,.28,'oak')
   box(e+.42*s,n,1.67,.21,15,.57,'umber')
   for(let i=0;i<8;i++){
    const v=n+(i-3.5)*1.85
    for(const j of sides)box(e+.42*s,v+j*.78,1.75,.15,.14,1.48,'oak')
    put(new T.TorusGeometry(.78,.088,4,9,pi),e+.42*s,v,3.2,'oak',pi/2)
    box(e+.42*s,v,2.1,.16,.19,1.61,'oak')
    if(i%2===0)for(const j of sides)box(e+s*(1.2+j*.74),v,0,.21,.25,1.4,'iron')
   }
  }
  for(const [a,r,h,t,k] of [[0,.76,.71,.76,'iron'],[.71,.55,3,.34,'bronze'],[3.71,.32,12,.19,'iron'],[15.71,.42,.65,.61,'gold'],[16.36,.55,1.87,.99,'bulb'],[18.23,1.45,.83,.28,'iron']])
   drum(e,n,a,r,h,k,t,10)
  oval(e,n,19.4,.32,.32,.51,'gilt')
 }
 // The striped festoons and 44-star banners are a reading of ML-AVENUE.
 // Tessellate the hanging fabric for a shallow sag and a folded silhouette.
 const flag=document.createElement('canvas')
 flag.width=704;flag.height=416
 const ctx=flag.getContext('2d')
 for(let i=0;i<13;i++){ctx.fillStyle=i%2?'#fff0d4':'#a22d32';ctx.fillRect(0,i*32,704,32)}
 ctx.fillStyle='#253759';ctx.fillRect(0,0,306,224)
 ctx.fillStyle='#fff8de'
 for(let r=0;r<6;r++){
  const count=r===0||r===5?8:7
  for(let j=0;j<count;j++){
   ctx.beginPath()
   for(let k=0;k<10;k++){
    const a=pi*k/5,radius=k%2?4.3:10
    ctx.lineTo((j+.5)*306/count+Math.sin(a)*radius,(r+.5)*224/6-Math.cos(a)*radius)
   }
   ctx.fill()
  }
 }
 const colors=new T.CanvasTexture(flag)
 colors.colorSpace=T.SRGBColorSpace
 mats.union=new T.MeshStandardMaterial({name:'union',map:colors,side:T.DoubleSide,roughness:.86})
 for(const s of sides)for(let i=0;i<4;i++){
  const v=y+s*(144+i*144)
  const g=new T.PlaneGeometry(25,42,26,8),p=g.attributes.position,uv=g.attributes.uv
  for(let j=0;j<p.count;j++){
   const u=uv.getX(j),f=uv.getY(j)
   p.setZ(j,Math.sin(u*8*pi+f)*(.56+1.1*(1-f)))
   uv.setXY(j,1-f,1-u)
  }
  g.computeVertexNormals()
  put(g,x,v,105,'union')
  box(x,v,126,29,.6,.57,'gold')
  for(const a of sides)box(x+12.5*a,v,126,.09,.09,79,'iron')
  // Narrow striped swags leave the top glazing and radial ironwork visible.
  for(const a of sides){
   const ribbon=new T.PlaneGeometry(139,9,24,2)
   const rp=ribbon.attributes.position,rt=ribbon.attributes.uv
   for(let j=0;j<rp.count;j++){
    const u=rt.getX(j)
    rp.setX(j,a*(15+139*u))
    rp.setY(j,rp.getY(j)-11*Math.sin(3*pi*u)**2-13*u)
    rt.setXY(j,.45+.53*u,rt.getY(j))
   }
   ribbon.computeVertexNormals()
   put(ribbon,x,v,130,'union')
  }
 }
 start('Meneely_Chime',['D1','ML-TOWER','ML-GROUND','ML-AVENUE'])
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
  if(kind==='germany')records.push('ML-GERMAN')
  start('Exhibit_'+kind,records)
  const {place}=facade(e,n,angle),sign=lettering(place,angle)
  const builder={russia:buildRussianFront,france:buildCourtFront,belgium:buildCourtFront,
   jewelry:buildJewelryFront,norway:buildJewelryFront,germany:buildGermanFront,austria:buildGermanFront}[kind]
  builder(kit,e,n,angle,kind)
  if(kind==='belgium'){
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
 start('Manufactures_Stands',['D1','D1-228','D1-229','D1-230','ML-GROUND','ML-GALLERY'])
 for(const stand of m.stands)buildStand(...stand)
 // Lower-cost section scenery behind the principal fronts. Distinct
 // timber, stucco, lacquer, glass, and shop counter kits share a scale.
 function buildStand(e,n,angle,title,d,w,k,base){
  const {place,block:slab}=facade(e,n,angle)
  const block=(u,v,h,W,D,H,key)=>slab(u,v,h+base,W,D,H,key)
  const sign=lettering(place,angle)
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
