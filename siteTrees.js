// Reproducible landscape masses, not a planting survey. D1 lines 21914–15
// and 126597–606 describe garden beds, conifers and open views from the island.
// Palette names distinguish colors only. Individual species remain unverified.
function plantFair({T,put,box,drum},plan){
 const {land,water,islands,lots,routes,midway}=plan
 let seed=18930501
 function random(){
  seed=(Math.imul(1664525,seed)+1013904223)>>>0
  return seed/4294967296
 }
 const between=(a,b)=>a+(b-a)*random(), tau=Math.PI*2
 const {cos,sin}=Math
 function inside(x,y,ring){
  let result=false
  for(let i=0,j=ring.length-1;i<ring.length;j=i++){
   const a=ring[i],b=ring[j]
   if((a[1]>y)!==(b[1]>y) && x<a[0]+(y-a[1])*(b[0]-a[0])/(b[1]-a[1]))result=!result
  }
  return result
 }
 function segment([x,y],[u,v],padding){
  const dx=u-x,dy=v-y,length2=dx*dx+dy*dy||1
  return (a,b,r)=>{
   const h=padding+r
   if(a<Math.min(x,u)-h||a>Math.max(x,u)+h||b<Math.min(y,v)-h||b>Math.max(y,v)+h)return false
   const t=Math.max(0,Math.min(1,((a-x)*dx+(b-y)*dy)/length2))
   return (a-x-t*dx)**2+(b-y-t*dy)**2 < h*h
  }
 }
 const barriers=[]
 for(const {points,width} of routes)for(let i=1;i<points.length;i++)
  barriers.push(segment(points[i-1],points[i],width/2+10))
 for(const ring of [land,...water,...islands])for(let i=0;i<ring.length;i++)
  barriers.push(segment(ring[i],ring[(i+1)%ring.length],2))
 // Keep the center of each visitor's view clear, including future stops.
 if(typeof FAIR!=='undefined')for(const [,,x,y,,u,v] of FAIR.stops)
  barriers.push(segment([x,y],[u,v],26))
 const lotsWithMargins=lots.map(([,x,y,w,d,angle,kind])=>{
  const c=cos(angle),s=sin(angle),margin=kind==='state'||kind==='foreign'?12:20
  return (a,b,r)=>Math.abs((a-x)*c+(b-y)*s)<w/2+margin+r&&
                  Math.abs((b-y)*c-(a-x)*s)<d/2+margin+r
 })
 const c=cos(midway.angle),s=sin(midway.angle),[ox,oy]=midway.origin
 const trees=[]
 function add(x,y,h,style,requireIsland=false){
  const r=h*(style==='pine'?.26:.43)
  if(x>=-1270-r&&x<=920+r&&Math.abs(y)<360+r)return false
  const station=(x-ox)*c+(y-oy)*s
  if(station>=-r&&station<=midway.length+r&&Math.abs((y-oy)*c-(x-ox)*s)<300+r)return false
  if(!inside(x,y,land))return false
  const onIsland=islands.some(ring=>inside(x,y,ring))
  if(requireIsland&&!onIsland)return false
  if(!onIsland&&water.some(ring=>inside(x,y,ring)))return false
  if(lotsWithMargins.some(t=>t(x,y,r))||barriers.some(t=>t(x,y,r)))return false
  if(trees.some(t=>(x-t.x)**2+(y-t.y)**2<(6+(r+t.r)*.82)**2))return false
  trees.push({x,y,h,r,style})
  return true
 }

 // A few shaded walks with regular spacing interrupted at doors and crossings.
 const avenues=new Set(['Illinois avenue','Horticultural avenue','State avenue','South inlet',
  'South Canal','Agricultural avenue','International court','South pond','Golden Door','Foreign avenue'])
 for(const {name,width,points} of routes)if(avenues.has(name)){
  for(let i=1;i<points.length;i++){
   const [u,v]=points[i-1],dx=points[i][0]-u,dy=points[i][1]-v,d=Math.hypot(dx,dy)
   for(let t=30;t<d-20;t+=55){
    for(const side of [-1,1]){
     const offset=(width/2+32)*side
     add(u+(t*dx-offset*dy)/d,v+(t*dy+offset*dx)/d,between(21,32),'avenue')
    }
   }
  }
 }
 // Clumped groves preserve pockets of open terrain. Limit attempts in densely
 // allocated districts where the building envelopes overlap.
 function scatter(count,left,bottom,right,top,style,requireIsland=false){
  const limit=Math.min(945,trees.length+count)
  for(let i=0;i<count*30&&trees.length<limit;i++){
   const x=between(left,right),y=between(bottom,top)
   const kind=requireIsland&&random()<.13?'pine':style
   const h=between(18,requireIsland?43:34)
   if(!add(x,y,h,kind,requireIsland))continue
   for(let j=0;j<4&&trees.length<limit;j++){
    const a=random()*tau,d=between(27,56)
    add(x+d*cos(a),y+d*sin(a),between(12,28),kind,requireIsland)
   }
  }
 }
 scatter(314,-1380,1280,-315,2995,'wood',true)
 scatter(118,-1920,1300,-750,3390,'wood')
 scatter(133,-1200,3900,790,5400,'park')
 scatter(72,-995,2610,1215,3900,'park')
 scatter(70,-1800,-1820,1280,-440,'park')
 scatter(52,480,560,825,2430,'wood')

 // Batch indexed crown and trunk meshes by material, with no extra scene nodes.
 const parts={}
 function part(key){return parts[key]??={xyz:[],idx:[]}}
 function vertex(batch,x,y,z){
  batch.xyz.push(x,z,-y)
  return batch.xyz.length/3-1
 }
 function limb(x,y,z,u,v,w,r,R,a){
  const b=part('oak'),start=b.xyz.length/3
  for(let j=0;j<3;j++){
   const f=a+j*tau/3,c=cos(f),s=sin(f)
   vertex(b,x+r*c,y+r*s,z)
   vertex(b,u+R*c,v+R*s,w)
  }
  for(let j=0;j<3;j++){
   const i=start+2*j,k=start+2*((j+1)%3)
   b.idx.push(i,k,k+1,i,k+1,i+1)
  }
 }
 function crown(x,y,z,rx,ry,h,a,key,segments){
  const b=part(key)
  const base=vertex(b,x,y,z-.72*h)
  const tip=vertex(b,x+.14*rx*cos(a),y+.14*ry*sin(a),z+h)
  for(let j=0;j<segments;j++){
   const f=a+j*tau/segments,k=between(.81,1.07)
   vertex(b,x+k*rx*cos(f),y+k*ry*sin(f),z+between(-.17,.16)*h)
  }
  for(let j=0;j<segments;j++){
   const i=base+2+j,k=base+2+(j+1)%segments
   b.idx.push(tip,i,k,base,k,i)
  }
 }
 for(const {x,y,h,r,style} of trees){
  const a=random()*tau
  const X=x+.085*r*cos(a),Y=y+.085*r*sin(a)
  limb(x,y,-.35,X,Y,h*.57,h*.029,h*.014,a)
  if(style==='pine'){
   for(let i=0;i<3;i++){
    const radius=r*(.93-.20*i)
    crown(X,Y,h*(.35+i*.176),radius,radius,h*.31,a+i*1.6,i===1?'elm':'grove',7)
   }
  }else{
   const key=style==='avenue'?'linden':random()<.52?'elm':'grove'
   crown(X,Y,h*.67,r*.72,r*.72,h*.35,a,key,8)
   for(const dir of [-1,1]){
    const t=a+dir*between(1.12,1.8),d=r*.46
    const u=X+d*cos(t),v=Y+d*sin(t),z=h*between(.48,.66)
    limb(x+(X-x)*.46,y+(Y-y)*.46,.27*h,u,v,z,h*.018,h*.009,t)
    const color=random()<.32?'willow':key==='grove'?'elm':'grove'
    crown(u,v,z,r*.51,r*.50,h*between(.24,.35),t,color,7)
   }
  }
 }
 for(const [key,{xyz,idx}] of Object.entries(parts)){
  const g=new T.BufferGeometry()
  g.setAttribute('position',new T.Float32BufferAttribute(xyz,3))
  g.setAttribute('uv',new T.Float32BufferAttribute(new Float32Array(2*xyz.length/3),2))
  g.setIndex(idx)
  g.computeVertexNormals()
  put(g,0,0,0,key)
 }
 return trees.length
}
