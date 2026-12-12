// The arena, stage flats and fences share the dated plan in showPlan.js.
function buildWildWest(kit,plan){
 const show=showFrame(plan),{at,angle,arena,curve}=show
 const {T,put,mats,box,start,current}=kit
 const {radius,spring,end}=arena
 const block=(x,y,z,w,d,h,k)=>box(...at(x,y),z,w,d,h,k,angle)
 function entity(name,refs,details){
  start('Wild_West_'+name,refs)
  Object.assign(current().userData,{placement:'Estimated from M1, advertisement and April 27 report',details})
 }
 entity('Grounds',['M1','WW-MAP','WW-GATE','WW-OPEN'],'Approximate perimeter and public approaches')
 const [north,west,south,east]=plan.bounds
 block((north+south)/2,(west+east)/2,-.9,south-north,east-west,.75,'walk')
 block(-720,520,-.98,2360,75,.8,'shade')
 block(420,27,-.9,121,1090,.735,'shade')
 block(-460,14,-.9,64,1050,.735,'shade')
 // Board hoarding, stringers and a break for the camp. The street
 // facades turn at the edge of the independent ticket offices.
 function span(p,q,bottom,depth,height,key){
  const dx=q[0]-p[0],dy=q[1]-p[1]
  box((p[0]+q[0])/2,(p[1]+q[1])/2,bottom,Math.hypot(dx,dy)+.06,depth,height,key,Math.atan2(dy,dx))
 }
 function fence(x,y,u,v){
  const a=at(x,y),b=at(u,v),count=Math.ceil(Math.hypot(u-x,v-y)/13)
  span(a,b,-.55,.36,10,'soffit')
  for(const z of [.8,7.6,9.45])span(a,b,z,.65,.37,'umber')
  for(let i=0;i<=count;i++)block(x+(u-x)*i/count,y+(v-y)*i/count,-.4,.72,.72,10.4,'oak')
 }
 fence(north,west,north,east)
 fence(north,west,south,west)
 fence(north,east,-384,east)
 fence(-352,east,south,east)
 fence(south,west,south,-79)
 fence(south,79,south,east)
 // Elevated railroad on the M1 63rd Street alignment. Run the trestle
 // south of the walk so the entrance remains visible from the approach.
 for(const x of [452,465]){
  block(x,-62,18,1,1108,2.1,'iron')
  for(const s of [-1,1])block(x+2.35*s,-62,20.65,.26,1108,.44,'bronze')
  for(let i=0;i<22;i++){
   const y=-596+50*i
   block(x,y,-.62,2.4,2.4,2.25,'stone')
   block(x,y,1.6,1.05,1.05,16.5,'iron')
   for(const s of [-1,1])kit.rod(...at(x,y),11,...at(x,y+s*7),18,.39,.39,'iron')
  }
 }
 for(let i=0;i<=368;i++)block(458.5,-614+3*i,20,24,.86,.68,'oak')
 entity('Arena',['WW-MAP','WW-OPEN','WW-STAND'],'Estimated 7½-acre ring, rail and original painted mountain scenery')
 let seed=18930426
 const random=()=>((seed=Math.imul(1664525,seed)+1013904223>>>0)/4294967296)
 function painted(name,w,h,draw){
  const canvas=document.createElement('canvas')
  canvas.width=w;canvas.height=h
  draw(canvas.getContext('2d'),w,h)
  const map=new T.CanvasTexture(canvas)
  map.name=name;map.colorSpace=T.SRGBColorSpace;map.anisotropy=4
  mats[name]=new T.MeshStandardMaterial({name,map,roughness:1})
 }
 // An oval wear pattern runs beneath the two files. Add interrupted
 // tracks and rake marks with a reproducible seed, even in still frames.
 painted('showSand',1024,1536,(g,w,h)=>{
  g.fillStyle='#c29b70';g.fillRect(0,0,w,h)
  for(let i=0;i<6400;i++){
   g.fillStyle=i%2?'#66442b0c':'#ffe4ba14'
   g.fillRect(w*random(),h*random(),random()*33+1,random()*6)
  }
  g.save()
  g.scale(w/(2*radius),h/(end-spring+radius))
  g.translate(radius,end)
  for(const r of plan.review.lanes){
   for(let j=0;j<75;j++){
    const R=r+9*(random()+random()-1)
    g.beginPath()
    g.arc(0,-spring,R,0,Math.PI)
    g.arc(0,-plan.review.turn,R,Math.PI,Math.PI*2)
    g.closePath()
    g.strokeStyle=j%3?'#73442012':'#f8dcab1a'
    g.setLineDash([1+random()*24,random()*16])
    g.lineWidth=random()*1.2+.3
    g.stroke()
   }
  }
  g.restore()
  for(let i=0;i<68000;i++){
   g.fillStyle=i%2?'#63341928':'#ffeac332'
   g.fillRect(w*random(),h*random(),random()*3,1)
  }
 })
 const sand=new T.Shape()
 sand.moveTo(-radius,end);sand.lineTo(-radius,spring)
 sand.absarc(0,spring,radius,Math.PI,2*Math.PI,false)
 sand.lineTo(radius,end);sand.closePath()
 const floor=new T.ShapeGeometry(sand,48)
 const {position,uv}=floor.attributes
 for(let i=0;i<uv.count;i++)uv.setXY(i,.5+position.getX(i)/(2*radius),(position.getY(i)-spring+radius)/(end-spring+radius))
 put(floor.rotateX(-Math.PI/2),...at(0,0),0,'showSand',angle)
 const edge=[at(radius,end),...curve(radius,72),at(-radius,end)]
 for(let i=1;i<edge.length;i++){
  const a=edge[i-1],b=edge[i]
  const count=Math.ceil(Math.hypot(b[0]-a[0],b[1]-a[1])/11)
  span(a,b,-.2,.49,.92,'wine')
  for(const z of [1.55,2.92])span(a,b,z,.34,.37,'ivory')
  for(let j=0;j<count;j++){
   const x=a[0]+(b[0]-a[0])*j/count,y=a[1]+(b[1]-a[1])*j/count
   box(x,y,-.22,.53,.53,3.8,'umber',angle)
   box(x,y,3.48,.67,.67,.25,'ivory',angle)
  }
 }
 // April 27 Tribune, p. 2. Only the subject and end of the ring are
 // reported. The painterly ridges, scale and scene doors are original.
 painted('mountainCloth',2048,256,(g,w,h)=>{
  const sky=g.createLinearGradient(0,0,0,208)
  sky.addColorStop(0,'#7296a6');sky.addColorStop(1,'#ffebc3')
  g.fillStyle=sky;g.fillRect(0,0,w,h)
  for(let i=0;i<160;i++){
   g.fillStyle='#fff0d832';g.beginPath()
   g.ellipse(w*random(),80*random()+15,random()*128,random()*5,0,0,Math.PI*2);g.fill()
  }
  for(const [base,amplitude,color,light] of [[171,117,'#657782','#e5e1d4'],[193,99,'#505f69','#ab9786'],[216,75,'#534f46','#a37850'],[239,44,'#38473d','#848050']]){
   const offsets=[random()*6,random()*6,random()*6]
   const ridge=x=>base-amplitude*(.54+.24*Math.sin(x/86+offsets[0])+.15*Math.sin(x/35+offsets[1])+.07*Math.cos(x/13+offsets[2])+.07*random())
   let y=ridge(0)
   for(let x=0;x<w;x+=5){
    const b=ridge(x+5)
    g.fillStyle=color;g.fillRect(x,b,5,h-b)
    if(y>b){
     g.fillStyle=light;g.beginPath()
     g.moveTo(x+5,b);g.lineTo(x,y);g.lineTo(x-33,y+34*random());g.fill()
    }
    y=b
   }
  }
  for(let i=0;i<630;i++){
   const x=w*random(),y=226+29*random(),r=9+random()*44
   g.fillStyle=i%2?'#2d403a':'#374c40';g.beginPath()
   g.moveTo(x,y-r);g.lineTo(x+r*.24,y);g.lineTo(x-r*.24,y);g.fill()
  }
  g.fillStyle='#a78055';g.fillRect(0,239,w,17)
  for(let x=0;x<w;x+=16){g.fillStyle='#f2d8b810';g.fillRect(x,0,1,h)}
 })
 const height=57
 block(0,end+1,-.3,520,1.6,height,'umber')
 put(new T.PlaneGeometry(520,height),...at(0,end),height/2,'mountainCloth',angle)
 for(let i=-13;i<=13;i++){
  const x=i*20
  block(x,end+2,0,1.15,1.4,height+1,'oak')
  kit.rod(...at(x,end+2),49,...at(x,410),0,.65,.65,'umber')
 }
 block(0,end,height-.2,524,2.4,.8,'oak')
 for(const x of [-180,0,180]){
  for(const s of [-1,1]){
   block(x+s*8,end-1,0,16,1,19,'velvet')
   block(x+s*16,end-1.4,0,1,1,21,'oak')
   for(let i=0;i<4;i++)block(x+s*(1+i*4),end-1.5,1,.6,.24,18,'wine')
  }
  block(x,end-1,18,34,2,1.9,'wine')
  block(x,end-1,19.9,35,2.2,.55,'gilt')
 }
 entity('Gate',['WW-GATE','WW-COVER','WW-MAP'],'May 21 prices and hours, conjectural signwriting and entrance')
 buildShowGate(kit,show)
 entity('Grandstand',['WW-STAND','WW-OPEN','WW-MAP'],'Inferred bay counts, boxes, seating rake and audience')
 buildShowStand(kit,show)
 entity('Camp',['WW-MAP','WW-PROGRAM'],'Illustrative tents, picket lines, supplies and emigrant wagons')
 buildShowCamp(kit,show)
 entity('Review',['WW-PROGRAM','WW-OPEN','WW-LOC','WW-BLAKELEY','WW-MAY','WW-COACH','WW-TEAM'],'Selections from the 1893 programme, staged with anonymous performers')
 return buildShowReview(kit,show)
}
