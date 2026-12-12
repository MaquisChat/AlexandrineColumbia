// Study 13. Court grades are in exposition feet. P2-018 and OV-027 show
// coursed piers against a much rougher quay, with a dark tide line. Separate
// the Court materials from the rest of the park to preserve its other floors.
function buildCourtSurfaces({T,box,put,rod,drum,ft,mats}){
 const {PI,sin,cos,sqrt,atan2,hypot}=Math
 const sides=[-1,1],wall='courtQuay',rail='courtRail'
 let seed=189305
 const rand=()=>((seed=Math.imul(1664525,seed)+1013904223>>>0)/4294967296)
 // Periodic multiscale noise with sparse larger chips. The photographs
 // constrain texture and contrast. No sepia tint or figures are baked in.
 function surface(name,size,quay){
  const canvas=document.createElement('canvas')
  canvas.width=canvas.height=size
  const ctx=canvas.getContext('2d'),im=ctx.createImageData(size,size)
  const layers=[4,16,64].map(n=>{
   const grid=Float32Array.from({length:n*n},()=>rand()-.5)
   return (x,y)=>{
    const u=x*n/size,v=y*n/size,a=Math.floor(u),b=Math.floor(v),f=u-a,g=v-b
    const i=(a+1)%n,j=(b+1)%n
    return (1-g)*(grid[a+b*n]*(1-f)+grid[i+b*n]*f)+g*(grid[a+j*n]*(1-f)+grid[i+j*n]*f)
   }
  })
  for(let y=0;y<size;y++)for(let x=0;x<size;x++){
   const v=235+(rand()-.5)*(quay?47:57)+layers[0](x,y)*14+layers[1](x,y)*23+layers[2](x,y)*33
   im.data.set([v,v,v,255],4*(y*size+x))
  }
  ctx.putImageData(im,0,0)
  for(let i=0;i<size*size/17;i++){
   const x=rand()*size,y=rand()*size,w=.5+2*rand()**3
   ctx.fillStyle=quay?'#60523e5a':'#57463472'
   ctx.fillRect(x,y,w,1.02)
   ctx.fillStyle='#ffffffab'
   ctx.fillRect(x+.25,y+1,w*.87,.94)
  }
  const map=new T.CanvasTexture(canvas)
  map.wrapS=map.wrapT=T.RepeatWrapping
  map.name=name
  map.colorSpace=T.SRGBColorSpace
  map.anisotropy=4
  return map
 }
 function material(name,base,tile,color,repeatFeet,depth,refs){
  const mat=mats[name]=mats[base].clone()
  mat.color.setHex(color)
  mat.name=name
  mat.vertexColors=true
  if(tile)mat.map=mat.bumpMap=tile
  mat.bumpScale=depth
  mat.userData={repeatMeters:repeatFeet*ft,interpretation:'Study 13',surface:mat.map.name,refs}
  return mat
 }
 const walk=material('courtWalk','paving',surface('Court • compacted promenade',512,false),0xd9c9b1,13,.018,['P2-016','P2-115','OV-017'])
 walk.onBeforeCompile=(shader,renderer)=>mats.paving.onBeforeCompile(shader,renderer)
 material('courtDeck','courtWalk',null,0xdacdbc,13,.013,['OV-027'])
 material(wall,'trim',surface('Basin • stippled facing',256,true),0xf3eee2,4,.026,['P2-018','P2-025'])
 material(rail,'trim',null,0xfffcf3,6,.007,['OV-017','OV-027'])
 material('courtTurf','lawn',null,0x70884a,8,.025,['P2-115','P2-015'])
 // A tessellated version of the original M1 terraces. Vertices receive
 // long, soft variations in wear and edge shade in finishCourtSurface.
 function grid(w,d,n,m){
  return new T.PlaneGeometry(w,d,n,m).rotateX(-PI/2)
 }
 for(const s of sides){
  function bank(left,right,inner,steps,along=u=>u){
   const n=14,g=grid(right-left,345,steps,n),p=g.attributes.position
   for(let i=0;i<=steps;i++){
    const t=along(i/steps),x=left+(right-left)*t,v=inner(t)
    for(let j=0;j<=n;j++)p.setXYZ(i+j*(steps+1),x,0,-s*(v+(345-v)*(s>0?1-j/n:j/n)))
   }
   put(g,0,0,0,'paving')
  }
  bank(-1225,-700,()=>0,33)
  bank(-700,-560,u=>150*sqrt(Math.max(0,1-(1-u*140/150)**2)),24,u=>1-cos(PI*u/2))
  bank(-420,530,()=>150,64)
  bank(530,680,u=>150*sqrt(Math.max(0,1-u*u)),24,u=>sin(PI*u/2))
  bank(680,865,()=>0,12)
  // Water returns along both canal walls beyond the occupied bridge.
  for(const x of [-560,-420])box(x+(x===-420?.5:-.5),s*269,-10,1,152,9.93,wall)
  for(const x of [-145,295]){
   for(const u of sides){
    put(new T.PlaneGeometry(390,.36),x,s*218+u*29,.12,'lawn',u<0?0:PI)
    put(new T.PlaneGeometry(58,.36),x+u*195,s*218,.12,'lawn',u*PI/2)
   }
   put(grid(390,58,36,7),x,s*218,.3,'courtTurf')
   for(const t of sides){
    box(x,s*218+28*t,.245,388,1,.38,rail)
    box(x+t*194.5,s*218,.25,1,56.5,.36,rail)
    // Retain the approach and seat heights. OV-017 shows open slats.
    const a=x+t*157
    for(let j=0;j<3;j++){
     box(a,s*(191+j*.9),1.4,10,.76,.24,'bronze')
     box(a,s*(193.25+.09*j),1.96+j*.44,10,.17,.32,'bronze')
    }
    for(const u of sides){
     box(a+4*u,s*192,.31,.28,2.65,1.12,'bronze')
     box(a+4*u,s*193.34,1.58,.25,.36,1.78,'bronze')
    }
   }
  }
 }
 box(-10,0,-10,1400,308,2,'water')
 box(-490,0,-10,140,1820,1.96,'water')

 // One indexed surface of revolution per turned spindle, with the ends
 // embedded in the rails. Limit radial subdivisions for interactive views.
 function turn(x,y,z,section,n=7){
  const points=section.map(([level,r])=>new T.Vector2(r,level))
  put(new T.LatheGeometry(points,n),x,y,z,rail)
 }
 function parapet(a,b,height,count){
  const dx=b[0]-a[0],dy=b[1]-a[1],angle=atan2(dy,dx),span=hypot(dx,dy)
  for(const [z,d,h] of [[0,1.72,.46],[.46,1.48,.21],[2.92,1.31,.25],[3.17,1.76,.38]]){
   box((a[0]+b[0])/2,(a[1]+b[1])/2,height+z,span,d,h,rail,angle)
  }
  const profile=[[.65,.33],[1.31,.19],[1.92,.48],[2.48,.21],[2.94,.34]]
  for(let i=0;i<count;i++){
   const t=(i+.5)/count
   turn(a[0]+dx*t,a[1]+dy*t,height,profile,5)
  }
 }
 function pier(x,y,z,angle=0,w=2.6){
  for(const [h,d,b] of [[0,1,.56],[.56,.87,2.48],[3.04,1,.26],[3.3,1.04,.46]]){
   box(x,y,z+h,d*w,d*w,b,rail,angle)
  }
 }
 function guard(x,y,X,Y,n,z=0,omitFirst=false,omitLast=false){
  // Two fine dark horizontal bars between capped posts in P2-018.
  for(let i=omitFirst?1:0;i<=(omitLast?n-1:n);i++){
   const u=i/n
   turn(x+u*(X-x),y+u*(Y-y),z,[[-.14,.91],[2.72,.87],[2.78,1],[3.08,1],[3.45,0]],7)
  }
  for(const h of [1.14,2.66])rod(x,y,z+h,X,Y,z+h,.105,.105,'bronze')
 }
 // The two photographs show a three-arch bridge, with the middle span
 // broader than its neighbors. Preserve the earlier flat walking deck.
 function bridge(s){
  put(new T.BoxGeometry(180,1.33,104,16,1,9),-490,239*s,-.305,'stone')
  const spans=[[-539,17.5],[-490,24.5],[-441,17.5]]
  for(const [x,r] of spans){
   const verts=[],uv=[],ix=[]
   for(let j=0;j<=32;j++){
    const u=j/16-1,z=-1.56-3.53*u*u
    for(const [h,v] of [[-.92,187],[z,187],[z,291],[-.92,291]]){
     verts.push(x+u*r,h,-v*s)
     uv.push(0,0)
    }
    if(!j)continue
    for(let k=0;k<3;k++){
     const a=4*j+k
     const f=[a-4,a,a+1,a-4,a+1,a-3]
     ix.push(...(s<0?f:f.reverse()))
    }
   }
   const arch=new T.BufferGeometry()
   arch.setAttribute('position',new T.Float32BufferAttribute(verts,3))
   arch.setAttribute('uv',new T.Float32BufferAttribute(uv,2))
   arch.setIndex(ix)
   arch.computeVertexNormals()
   put(arch,0,0,0,wall)
   for(const side of sides){
    const y=s*(239+52*side)
    const n=r>20?25:19
    for(let i=0;i<n;i++){
     const u=(i+.5)*2/n-1,z=-1.56-3.53*u*u
     const angle=Math.atan(-7.06*u/r),thickness=.98+.74*u*u
     const block=new T.BoxGeometry(2*r/n/cos(angle)-.058,thickness,.38)
     block.rotateZ(angle)
     put(block,x+u*r-sin(angle)*thickness/2,y,z+cos(angle)*thickness/2,rail)
    }
   }
  }
  for(const [x,width] of [[-562,11],[-518.5,8],[-461.5,8],[-418,11]]){
   const abut=width===11
   box(x,239*s,-10,width,103.9,9.05,wall)
   for(const sign of sides){
    const y=s*(239+51.41*sign)
    box(x,y,-9,width+.92,7,3.47,wall)
    for(let j=0;j<6;j++)box(x,y,-5.53+.954*j,width+.67-j*.113,4.9-j*.17,.893,rail)
    if(!abut){
     drum(x,s*(239+52*sign),-9,4.66,2.39,wall,4.53,14)
     drum(x,s*(239+52*sign),-6.61,4.62,1.15,rail,2.36,14)
    }
   }
  }
  for(const side of sides){
   const y=s*(239+50.74*side)
   box(-490,y,-.39,172,4.26,.42,rail)
   for(let i=0;i<16;i++){
    const x=-570+10*i
    parapet([x+1.24,y],[x+8.76,y],.36,5)
    pier(x,y,.36,0,(i%5===0||i===11)?3.16:2.45)
   }
   pier(-410,y,.36,0,3.16)
  }
 }
 // Explicit horizontal profiles preserve the waterline in a glTF render
 // even without reflection or the viewer's procedural lighting.
 function quay(p,q,top=0){
  const dx=q[0]-p[0],dy=q[1]-p[1],l=hypot(dx,dy),a=atan2(dy,dx)
  for(const [z,h,d,key] of [[-9.55,1.96,2.86,wall],[-7.59,1.12,2.64,wall],
    [-6.47,top+5.79,2.6,wall],[top-.68,.18,2.84,rail],[top-.5,.48,3.06,rail]]){
   box((p[0]+q[0])/2,(p[1]+q[1])/2,z,l,d,h,key,a)
  }
 }
 function quoins(x,y,a=0){
  box(x,y,-8.9,4.78,3.28,8.58,wall,a)
  for(let j=0;j<4;j++)box(x,y,-7.52+1.79*j,5.26,3.73,1.32,rail,a)
 }
 function curve(e,a,b,n,east){
  // Make a continuous swept facing instead of intersecting rectangular
  // blocks. OV-017 records the balustraded return toward the Peristyle.
  const at=(i,r)=>[e+r*cos(a+(b-a)*i/n),r*sin(a+(b-a)*i/n)]
  const xyz=[],uv=[],ix=[]
  const profile=[[148.12,-9.6],[148.12,-7.59],[148.22,-6.48],[148.32,-.76],
   [148.14,-.61],[147.91,-.57],[147.89,-.12],[150.36,-.045],[150.36,-9.6]]
  const h=profile.length
  for(let i=0;i<=n;i++){
   for(let j=0;j<h;j++){
    const [r,z]=profile[j],[x,y]=at(i,r)
    xyz.push(x,z,-y)
    uv.push(0,0)
    if(i&&j){
     const k=i*h+j
     ix.push(k-h-1,k-h,k,k-h-1,k,k-1)
    }
   }
   if(i===n)continue
   const mid=a+(b-a)*(i+.5)/n
   if(east){
    const [x,y]=at(i,151)
    const end=at(i+1,151),span=hypot(end[0]-x,end[1]-y)
    parapet([x-1.27*sin(mid),y+1.27*cos(mid)],[end[0]+1.27*sin(mid),end[1]-1.27*cos(mid)],0,Math.round((span-2.54)/1.72))
    pier(x,y,0,mid,3.04)
    if(i%3===1){
     turn(x,y,3.76,[[0,.95],[.22,1.02],[.68,.81],[1.84,1.54],[2.02,1.65],[2.28,1.47]],10)
     drum(x,y,6.01,1.45,.04,'shade',1.45,10)
     for(let j=0;j<13;j++){
      const t=j*2.4,u=j*.12+.04,r=2.44-u
      rod(x,y,6,x+r*cos(t),y+r*sin(t),7+1.73*u,.32,.028,j%3?'leaf':'frond')
     }
    }
   }else{
    guard(...at(i,149),...at(i+1,149),1,0,i>0)
    quoins(...at(i,149),mid+PI/2)
   }
  }
  const g=new T.BufferGeometry()
  g.setAttribute('position',new T.Float32BufferAttribute(xyz,3))
  g.setAttribute('uv',new T.Float32BufferAttribute(uv,2))
  g.setIndex(ix)
  g.computeVertexNormals()
  put(g,0,0,0,wall)
 }
 curve(530,-PI/2,PI/2,28,true)
 pier(530,151,0,0,3.04)
 for(const s of sides){
  bridge(s)
  curve(-550,s*Math.acos(-10/150),s*2.58,7,false)
  // OV-027. Landings and flights descend beside the crossing, on
  // the basin side of the route. They are scenery, outside the walk mesh.
  for(const sign of sides){
   const x=-490+sign*70
   quay([x,179*s],[x,187*s])
   const end=x-sign*18.36
   box((x+end)/2,166*s,-8.99,18.36,38,3.53,wall)
   box(x-sign*9.18,179.8*s,-5.52,18.36,1.94,5.82,wall)
   guard(x-sign*.5,179.8*s,end,179.8*s,1,.3)
   for(let j=0;j<10;j++){
    box(x-sign*(.92+1.84*j),164.13*s,-5.46,1.84,29.66,4.93-.51*j,rail)
   }
   box(end-sign*3,166*s,-8.99,6.14,38,3.69,rail)
   quay([x,148*s],[end-sign*6,148*s],-4.9)
   guard(x-sign*18,148*s,end-sign*5.4,148*s,1,-4.9)
  }
  // Straight banks with broad coping and projecting rusticated courses.
  // Keep the central opening for the landing seen in P2-017 and 115.
  for(const [l,r,n] of [[-420,29,24],[101,530,23]]){
   quay([l,149*s],[r,149*s])
   guard(l,150.8*s,r,150.8*s,n,0,false,r===530)
   for(let j=0;j<=n;j++)quoins(l+(r-l)*j/n,148.83*s)
  }
  for(let i=0;i<11;i++){
   const lip=149.39-1.31*i
   box(65,s*lip,-9.37,69.7,1.31,9.27-i*.53,rail)
  }
  box(65,132.5*s,-9.37,77,7.83,3.84,wall)
  for(const t of sides){
   const x=65+36.52*t
   box(x,139.69*s,-9.4,3.37,21.1,9.9,wall)
   box(x,139.69*s,.5,3.79,21.58,.52,rail)
   pier(x,131*s,1.02,0,4.41)
  }

 }
}

// Preserve Ground_paving and Ground_stone for the existing game checks.
// All Court color variation lives in embedded maps or glTF COLOR_0.
function finishCourtSurface(T,mesh,key,mats,ft){
 const mat=key==='paving'?mats.courtWalk:key==='stone'?mats.courtDeck:
  key.startsWith('court')?mats[key]:null
 if(!mat)return
 mesh.material=mat
 const g=mesh.geometry,{position:p,normal,uv}=g.attributes,k=mat.userData.repeatMeters
 const colors=new Float32Array(p.count*3)
 for(let i=0;i<p.count;i++){
  const x=p.getX(i)/ft,y=Math.abs(p.getZ(i)/ft),z=p.getY(i)/ft
  const a=Math.abs(normal.getX(i)),b=Math.abs(normal.getY(i)),c=Math.abs(normal.getZ(i))
  uv.setXY(i,(a>b&&a>c?p.getZ(i):p.getX(i))/k,(b>a&&b>c?p.getZ(i):p.getY(i))/k)
  let shade=1,wet=0
  if(key==='paving'||key==='stone'){
   // Pale traffic lanes surrounded by slightly darker margins.
   const near=x<-560?Math.hypot(x+550,y)-150:x>530?Math.hypot(x-530,y)-150:y-150
   shade=.91+.043*Math.sin(x*.067+y*.14)+.038*Math.sin(y*.056-x*.112)
   shade-=.21*Math.exp(-Math.abs(near)*.15)
   if(x>-340&&x<490)shade-=.11*Math.exp(-Math.abs(Math.abs(y-218)-29)*.19)
   if(key==='stone')shade-=.21*Math.exp(-Math.abs(Math.abs(y-239)-51)*.18)
   if(x<-560)shade-=.27*Math.exp(-Math.abs(Math.hypot(x+680,y)-82)*.118)
  }else if(key==='courtTurf'){
   shade=.88+.084*Math.sin(x*.22+y*.61)+.048*Math.sin(x*.38-y*.1)
  }else{
   wet=Math.max(0,Math.min(1,(-z-6.46)/1.24))
   shade=1-.61*wet-.09*Math.min(1,Math.max(0,-z/4))
   if(z>=0&&key==='courtRail'){
    const h=y>185&&x>-580&&x<-400?z-.36:z
    shade*=.98-.17*Math.exp(-Math.abs(h)*1.85)-.32*Math.exp(-Math.abs(h-2.92)*4)
    shade*=.92+.08*normal.getY(i)
   }
   if(normal.getY(i)<-.65)shade*=.63
   if(y>=187&&y<=291&&x>-560&&x<-420&&z<-.92)shade*=.72
  }
  colors.set([shade*(1-.21*wet),shade,shade*(1+.04*wet)],i*3)
 }
 g.setAttribute('color',new T.BufferAttribute(colors,3))
}
