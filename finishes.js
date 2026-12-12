// Reproducible, tileable surfaces. The color maps and UVs travel with the GLB.
function makeFinishes(T, mats) {
 const size=256
 let seed=1893
 function rnd(){seed=(1664525*seed+1013904223)>>>0;return seed/4294967296}
 function pattern(name,grain,variation){
  const canvas=document.createElement('canvas')
  canvas.width=canvas.height=size
  const ctx=canvas.getContext('2d'), pixels=ctx.createImageData(size,size)
  const layers=[4,16,64].map(n=>{
   const data=Float32Array.from({length:n*n},()=>rnd()-.5)
   const at=(x,y)=>data[x%n+(y%n)*n]
   return (u,v)=>{
    const x=u*n/size,y=v*n/size,i=Math.floor(x),j=Math.floor(y),f=x-i,g=y-j
    return (1-g)*((1-f)*at(i,j)+f*at(i+1,j))+g*((1-f)*at(i,j+1)+f*at(i+1,j+1))
   }
  })
  for(let y=0;y<size;y++)for(let x=0;x<size;x++){
   const i=(y*size+x)*4
   let v=239+(rnd()-.5)*grain+variation*(layers[0](x,y)+layers[1](x,y)*.65+layers[2](x,y)*.4)
   const tau=2*Math.PI/size
   if(name==='joinery'){
    const curl=x+6*layers[0](x,y)+1.2*Math.sin(tau*(2*y+x))
    const fibre=layers[1](x*4,y)+layers[2](x*2,y)
    v+=10*Math.sin(11*tau*curl)+7*Math.sin(39*tau*curl)+18*fibre
   }
   if(name==='plush')v+=7*Math.cos(x*Math.PI)+8*Math.sin(2*tau*x)*Math.sin(tau*4*y)+5*Math.cos(y*Math.PI)
   if(name==='agedMetal')v+=14*Math.sin(4*tau*x+Math.sin(tau*y))+11*layers[2](x*2,y)
   pixels.data.set([v,v,v,255],i)
  }
  ctx.putImageData(pixels,0,0)
  if(name==='promenade'){
   // Fine aggregate and occasional larger stones.
   for(let i=0;i<850;i++){
    ctx.fillStyle=rnd()<.5?'#8a7d644a':'#fffbe9a0'
    ctx.fillRect(rnd()*size,rnd()*size,1+rnd()*1.1,1)
   }
  }
  if(name==='floorboards'){
   for(let i=0;i<16;i++){
    const x=i*16
    ctx.fillStyle='rgba(74,46,25,'+(.04+rnd()*.18)+')'
    ctx.fillRect(x,0,16,size)
    ctx.fillStyle='#33201877'
    ctx.fillRect(x,0,1,size)
    ctx.fillRect(x,Math.floor(size*rnd()),16,1)
    for(let j=0;j<18;j++){
     ctx.fillStyle='#51332013'
     ctx.fillRect(x+1+14*rnd(),rnd()*size,.72,90*rnd())
    }
   }
  }
  const map=new T.CanvasTexture(canvas)
  map.name=name
  map.colorSpace=T.SRGBColorSpace
  map.wrapS=map.wrapT=T.RepeatWrapping
  map.anisotropy=4
  return map
 }
 const cast=pattern('cast_staff',15,13), path=pattern('promenade',35,22), grass=pattern('grass',58,36)
 const finishes={planks:[pattern('floorboards',14,7),4.5,.005],parquet:[pattern('floorboards',9,6),3.9,.004],staff:[cast,3,.012],trim:[cast,3,.008],stone:[cast,2,.015],paving:[path,3.25,.022],lawn:[grass,4,.035]}
 // Shared maps keep distant exhibition trim inexpensive on phones.
 const oak=pattern('joinery',14,16),cloth=pattern('plush',28,24),metal=pattern('agedMetal',22,26)
 Object.assign(finishes,{oak:[oak,1.86],umber:[oak,2.14],wine:[cloth,1.08],velvet:[cloth,.86],
  bronze:[metal,2.1],gilt:[metal,1.52],gold:[metal,2.52]})
 const industrial=makeExteriorFinishes(T,mats,finishes)
 for(const [key,[texture,scale,bump]] of Object.entries(finishes)){
  const mat=mats[key]
  mat.map=texture
  if(bump){mat.bumpMap=texture;mat.bumpScale=bump}
  mat.userData={repeatMeters:scale,interpretation:'Study 12',surface:texture.name}
 }
 for(const [name,r,m] of [['oak',.47,.04],['gilt',.33,.32],['gold',.26,.54],['water',.17,.05],['bronze',.4,.48],['glass',.22,.2],['patina',.58,.22],['lawn',1,0]]){
  Object.assign(mats[name],{roughness:r,metalness:m})
 }
 return function project(key,geometry,angle=0){
  const surface=finishes[key]||industrial(key,geometry)
  if(!surface)return
  const scale=surface[1],c=Math.cos(angle),s=Math.sin(angle)
  const {position:p,normal:n,uv}=geometry.attributes
  // The scene is assembled in meters. Choose a projection for each planar face.
  for(let i=0;i<p.count;i++){
   const nx=n.getX(i),nz=n.getZ(i)
   const x=Math.abs(c*nx-s*nz),y=Math.abs(n.getY(i)),z=Math.abs(s*nx+c*nz)
   const e=c*p.getX(i)-s*p.getZ(i),d=s*p.getX(i)+c*p.getZ(i)
   const u=x>z&&x>y?d:e
   const v=y>x&&y>z?d:p.getY(i)
   uv.setXY(i,u/scale,v/scale)
  }
 }
}
