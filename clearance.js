// Two cumulative layers of remains. The Tribune (Jan 9, July 6, 1894),
// photographs of Jan 8 and July 7, and Printer’s Ink (May 1895) reproduced
// at chicagology.com/columbiaexpo/fair096/ constrain the sequence, materials
// and silhouettes. The dispersal of individual fragments is conjectural.
function buildClearance({T,ft},plan){
 const root=new T.Group()
 root.name='Clearance_1894'
 let seed=18940108
 const rand=()=>((seed=Math.imul(1664525,seed)+1013904223>>>0)/4294967296)
 const noise=()=>rand()*2-1
 const {sin,cos,PI,hypot}=Math
 const timber=[0x352d29,0x4d3f35,0x312d2a,0x251f1d,0x685041]
 const iron=[0x383136,0x534741,0x342e2b,0x493d35]
 const rubble=[0xcfc2ae,0x9e8b76,0xdacbb2,0x897d75,0x776256,0xbba68d]
 const pick=a=>a[Math.floor(rand()*a.length)]
 const colors=new Map()
 // Seeded multiscale grit for the ash and the fractured faces. Fine chips
 // read at walking height without modeling them as thousands of meshes.
 function soot(){
  const size=256,pixels=new Uint8ClampedArray(size*size*4)
  const fields=[6,17,54].map(n=>{
   const grid=Float32Array.from({length:n*n},noise)
   return (i,j)=>{
    const x=i*n/size,y=j*n/size,u=Math.floor(x),v=Math.floor(y)
    const row=q=>grid[q*n+u]*(1+u-x)+grid[q*n+(u+1)%n]*(x-u)
    return row(v)*(1+v-y)+row((v+1)%n)*(y-v)
   }
  })
  for(let i=0;i<size;i++)for(let j=0;j<size;j++){
   const value=181+fields[0](i,j)*31+fields[1](i,j)*51+fields[2](i,j)*59+noise()*72
   pixels.set([value,value,value,255],4*(i+j*size))
  }
  for(let i=0;i<3000;i++){
   const start=Math.floor(rand()*size*size),d=rand()>.5?1:size+1
   const value=200+rand()*55,length=1+rand()*4
   for(let t=0;t<length;t++){
    const p=(start+t*d)%(size*size)
    pixels.set([value,value,value,255],4*p)
    pixels.set([71,65,54,255],4*((p+size)%(size*size)))
   }
  }
  const texture=new T.DataTexture(new Uint8Array(pixels.buffer),size,size)
  texture.name='1894 · ash and fragments'
  texture.wrapS=texture.wrapT=T.RepeatWrapping
  texture.generateMipmaps=true
  texture.minFilter=T.LinearMipmapLinearFilter
  texture.magFilter=T.LinearFilter
  texture.anisotropy=4
  texture.needsUpdate=true
  return texture
 }
 // A single draw per phase. Use faceted, vertex-tinted solids for rubble
 // and crossed strips for the distant web members of the fallen trusses.
 const material=new T.MeshStandardMaterial({name:'1894 · charred timber, staff and iron',
  roughness:.92,vertexColors:true,side:T.DoubleSide})
 function layer(name,lots){
  const group=new T.Group(),pos=[],col=[],tri=[],uv=[]
  group.name=name
  group.userData={lots,details:'Interpretive remains on 1893 footprints'}
  let x,y
  function face(k,...pts){
   const i=pos.length/3
   if(k&&!colors.has(k))colors.set(k,new T.Color(k).toArray())
   for(const [u,v,z,c] of pts){
    const [r,g,b]=k?colors.get(k):c
    pos.push((x+u)*ft,z*ft,-(y+v)*ft)
    uv.push((u+z*.48)/31,(v+z*.62)/31)
    const f=k?1.24+.15*noise():1.3
    col.push(r*f,g*f,b*f)
   }
   for(let j=2;j<pts.length;j++)tri.push(i,i+j-1,i+j)
  }
  function beam(a,b,w,k,h=w,web=false){
   const dx=b[0]-a[0],dy=b[1]-a[1],dz=b[2]-a[2]
   const q=hypot(dx,dy),l=hypot(q,dz)
   if(l<.01)return
   const c=q?dx/q:1,s=q?dy/q:0
   const pt=([u,v,z],i,j)=>[u-s*w*i/2-c*h*j*dz/(2*l),
    v+c*w*i/2-s*h*j*dz/(2*l),z+h*j*q/(2*l)]
   if(web){
    face(k,pt(a,-1,0),pt(a,1,0),pt(b,1,0),pt(b,-1,0))
    face(k,pt(a,0,-1),pt(a,0,1),pt(b,0,1),pt(b,0,-1))
    return
   }
   const ring=p=>[pt(p,1,1),pt(p,-1,1),pt(p,-1,-1),pt(p,1,-1)]
   const A=ring(a),B=ring(b)
   for(let i=0;i<4;i++){
    const j=(i+1)%4
    face(k,A[i],A[j],B[j],B[i])
   }
   face(k,...A.reverse())
   face(k,...B)
  }
  function lump(u,v,z,r,h,k,n=4){
   const a=PI*rand(),top=[],bottom=[]
   for(let i=0;i<n;i++){
    const f=a+i*2*PI/n,dx=r*cos(f),dy=r*sin(f)
    bottom.push([u+dx,v+dy,z])
    top.push([u+dx*(.86+.21*noise()),v+dy*(.84+.24*noise()),z+h*(1+.22*noise())])
   }
   for(let i=0;i<n;i++){
    const j=(i+1)%n
    face(k,bottom[i],bottom[j],top[j],top[i])
   }
   face(k,...top)
  }
  // January photographs show lines of short posts and blackened framing
  // between scattered planks, stacks of brick and pale fragments of staff.
  function platform(X,Y,peristyle){
   for(let j=-2;j<=2;j++){
    const u=j*(X-6)/2
    let prev
    for(let v=9-Y;v<Y;v+=14){
     const p=[u+noise()*.4,v,3.6+.55*noise()+.9*cos(v*.09)]
     if(rand()<.21||peristyle&&Math.abs(v)<16){prev=null;continue}
     beam([u,v,0],p,1.26,pick(timber))
     if(prev)beam(prev,p,1.34,pick(timber),1.58)
     if(j<2&&rand()<.27)beam(p,[u+(X-6)/2,v+noise()*7,.35],1.1,pick(timber))
     prev=p
    }
   }
   for(let i=0;i<9;i++){
    const u=noise()*(X-7),v=noise()*(Y-8),brick=pick([0x915e46,0x916853,0xa07a63])
    for(let row=0;row<4;row++)for(let b=0;b<6-row;b++){
     const a=u+b*1.2-3+.55*row,t=v+.14*noise(),h=.36+row*.65
     beam([a,t,h],[a+1.1,t+.12*noise(),h],1.9,brick,.62)
    }
   }
  }
  // The 27 transverse ribs of Manufactures failed inwards. Keep the 48 ft
  // stations from greatRoof.js, with bent chords sagging into the debris.
  function fallen(v,r,n){
   const a=rand()*PI,phase=rand()*4,k=pick(iron)
   let prev
   for(let i=0;i<=n;i++){
    const f=i/n,u=r*(2*f-1),s=sin(PI*f)
    const j=v+r*(s*.29*cos(a)+.044*noise())
    const z=1.2+r*s*(.064+.065*sin(f*11+phase)+.048*rand())
    const p=[u,j,z],q=[u+noise()*2,j+5*sin(a+i*.37),z+2+rand()*5]
    if(prev){
     const [l,m]=prev
     beam(l,p,2,k,2.5,true)
     beam(m,q,1.6,k,1.9,true)
     beam(i%2?l:m,i%2?q:p,1.1,k,1.1,true)
    }
    prev=[p,q]
   }
  }
  // Printer’s Ink identifies the standing arches behind the Republic as
  // Machinery Hall. Use the three 125 ft spans from industrialHalls.js.
  // Which bays stood and how far they buckled are unknown.
  function machinery(){
   for(const v of [-125,0,125])for(const side of [-1,1]){
    let last
    const count=side<0?5:v===-125?2:6
    for(let i=0;i<count;i++){
     const u=side*(62.5+i*50),lean=noise()*6,sag=rand()*8
     const k=pick(iron),points=[]
     for(let j=0;j<=12;j++){
      const a=j*PI/12,c=cos(a),s=sin(a),z=62+(35-sag)*s
      const p=[u+lean,v+62.5*c,z],q=[u+lean,v+57*c,z-5.5]
      if(j===0||j===12){
       const foot=[u,v+62.5*c,0]
       beam(foot,p,2.2,k)
       beam(foot,q,1.6,k,1.6,true)
      }
      if(j){
       const [b,d]=points[j-1]
       beam(b,p,1.7,k,1.7,true)
       beam(d,q,1.18,k,1.18,true)
       beam(j%2?d:b,j%2?p:q,.88,k,.88,true)
      }
      if(last&&j%6===0)beam(last[j][0],p,1.25,k,1.25,true)
      points.push([p,q])
     }
     last=points
    }
   }
  }
  for(const lot of lots){
   const [,e,n,w,d]=plan.lots.find(l=>l[0]===lot)
   x=e;y=n
   const january=name==='January_Losses',peristyle=lot==='Peristyle'
   const X=w/2,Y=d/2
   // Uneven ash field, with lighter bands of shattered cladding along
   // the former walls. Measurements and sites come from the 1893 plan.
   const step=january?10:28,nx=Math.ceil(w/step),ny=Math.ceil(d/step)
   const grade=(u,v)=>.34+(january?.62:1.42)*(1+sin(.07*u+.13*v)*cos(.11*v-.02*u))
   const edge=(u,v)=>Math.min(X-Math.abs(u),Y-Math.abs(v))
   const pale=new T.Color(0xb3a38c),dark=new T.Color(0x695c52)
   const points=Array.from({length:nx+1},(_,i)=>Array.from({length:ny+1},(_,j)=>{
    const u=i*w/nx-X+noise()*1.4,v=j*d/ny-Y+noise()*1.4
    const e=edge(u,v),color=pale.clone().lerp(dark,Math.min(1,Math.max(0,e/step)))
    return [u,v,e<3?.08:grade(u,v),color.multiplyScalar(1+noise()*.34).toArray()]
   }))
   for(let i=0;i<nx;i++)for(let j=0;j<ny;j++){
    const a=points[i],b=points[i+1]
    face(null,a[j],b[j],b[j+1])
    face(null,a[j],b[j+1],a[j+1])
   }
   // Broken cladding and aggregate accumulate near the former wall lines.
   for(let i=0;i<w*d/(january?127:1080);i++){
    let u=X*noise(),v=Y*noise()
    if(i%3===1)u=Math.sign(u)*(X-step*rand())
    if(i%3===2)v=Math.sign(v)*(Y-step*rand())
    const r=(january?1:3.1)*(.58+rand()),a=rand()*PI,k=pick(rubble)
    const p=[u,v,.5*grade(u,v)+r*(.66+rand()*.54)]
    const base=[0,2,4.2].map(t=>[u+r*cos(a+t)*1.8,v+r*sin(a+t),0])
    for(let j=0;j<3;j++)face(k,p,base[j],base[(j+1)%3])
   }
   for(let i=0;i<w*d/(january?490:5200);i++){
    const u=noise()*(X-6),v=noise()*(Y-6)
    const small=january||edge(u,v)<22,z=.5*grade(u,v)
    for(let j=0;j<2;j++){
     const r=small?1+rand()*2:2.5+rand()*6
     lump(u+r*noise(),v+r*noise(),0,r,z+rand()*r*.83+1,pick(rubble))
     const a=rand()*PI,t=(small?6:16)+rand()*(small?12:24)
     const l=Math.min(t,edge(u,v)-1)
     beam([u-l*cos(a),v-l*sin(a),.2],[u+l*cos(a),v+l*sin(a),z+rand()*l*.38],
      small?.82:1.77,pick(timber),small?.55:1.18)
    }
   }
   if(january)platform(X,Y,peristyle)
   else if(lot==='Manufactures'){
    for(let i=-13;i<=13;i++)fallen(i*48,190,14)
   }else if(lot==='Machinery')machinery()
   else if(lot==='Administration'){
    for(let i=0;i<24;i++){
     const a=i*PI/12
     lump(80*cos(a),80*sin(a),0,3.8,1.8+rand()*8,pick(rubble),8)
     beam([80*cos(a),80*sin(a),1],[53*cos(a+.27),53*sin(a+.27),1+rand()*8],3,pick(iron))
    }
   }else{
    for(let v=40-Y;v<Y-32;v+=58)fallen(v,Math.min(96,X*.74),7)
   }
   // Buckled sheeting and splinters among the larger remains. Isolate the
   // scatter seed so changing its density won't displace principal girders.
   const saved=seed
   for(let i=0;i<w*d/(january?158:2250);i++){
    const u=X*noise(),v=Y*noise(),a=PI*rand(),r=(january?1:3.2)*(.6+rand())
    const l=Math.min(r*6,edge(u,v)+4),dx=l*cos(a),dy=l*sin(a)
    const k=pick(i%3?timber:rubble),h=grade(u,v)+r*.85
    const p=[u-dx,v-dy,0],q=[u+dx,v+dy,0]
    const b=[u-dx*.28,v-dy*.28,h],c=[u+dx*.28,v+dy*.28,h*.79]
    for(const s of [-1,1]){
     const t=[u+s*r*sin(a),v-s*r*cos(a),0]
     face(k,p,t,b)
     face(k,b,t,c)
     face(k,c,t,q)
    }
   }
   seed=saved
  }
  const geometry=new T.BufferGeometry()
  geometry.setAttribute('position',new T.Float32BufferAttribute(pos,3))
  geometry.setAttribute('color',new T.Float32BufferAttribute(col,3))
  geometry.setAttribute('uv',new T.Float32BufferAttribute(uv,2))
  geometry.setIndex(tri)
  geometry.computeVertexNormals()
  const mesh=new T.Mesh(geometry,material)
  mesh.name=name+'_remains'
  mesh.castShadow=mesh.receiveShadow=true
  group.add(mesh)
  root.add(group)
 }
 layer('January_Losses',['Casino','Peristyle','Music Hall'])
 layer('July_Losses',['Terminal Station','Administration','Mines','Electricity','Manufactures','Agriculture','Machinery'])
 material.map=soot()
 return root
}
