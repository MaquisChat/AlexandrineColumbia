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
   const v=239+(rnd()-.5)*grain+variation*(layers[0](x,y)+layers[1](x,y)*.65+layers[2](x,y)*.4)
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
 for(const [key,[texture,scale,bump]] of Object.entries(finishes)){
  const mat=mats[key]
  mat.map=texture
  mat.bumpMap=texture
  mat.bumpScale=bump
  mat.userData={repeatMeters:scale,interpretation:'Study 05',surface:texture.name}
 }
 for(const [name,r,m] of [['gold',.26,.54],['water',.17,.05],['bronze',.4,.48],['glass',.22,.2],['patina',.58,.22],['lawn',1,0]]){
  Object.assign(mats[name],{roughness:r,metalness:m})
 }
 return function project(key,geometry){
  if(!finishes[key])return
  const scale=finishes[key][1]
  const {position:p,normal:n,uv}=geometry.attributes
  // The scene is assembled in meters. Choose a projection for each planar face.
  for(let i=0;i<p.count;i++){
   const x=Math.abs(n.getX(i)),y=Math.abs(n.getY(i)),z=Math.abs(n.getZ(i))
   const u=x>z&&x>y?p.getZ(i):p.getX(i)
   const v=y>x&&y>z?p.getZ(i):p.getY(i)
   uv.setXY(i,u/scale,v/scale)
  }
 }
}
