// Fair-season materials, based on the tonal differences in P2. White staff
// was a temporary cast finish. Keep the soiling light, without ruins or ivy.
// All tiles, vertex shades and UVs are ordinary glTF material inputs.
function makeExteriorFinishes(T,mats,finishes){
 let seed=18930501
 const rnd=()=>((seed=Math.imul(1664525,seed)+1013904223>>>0)/4294967296)
 function tile(name,size,draw){
  const canvas=document.createElement('canvas')
  canvas.width=canvas.height=size
  const g=canvas.getContext('2d')
  g.scale(size/512,size/512)
  draw(g)
  const map=new T.CanvasTexture(canvas)
  map.name=name
  map.wrapS=map.wrapT=T.RepeatWrapping
  map.colorSpace=T.SRGBColorSpace
  map.anisotropy=4
  return map
 }
 function grain(g,count,spread){
  for(let i=0;i<count;i++){
   g.fillStyle=i%3?'#593b2111':'#fffde733'
   g.fillRect(rnd()*512,rnd()*512,.45+1.1*rnd(),spread*rnd()+.7)
  }
 }
 const plaster=tile('Staff • fine cast panels',512,g=>{
  g.fillStyle='#fffef9';g.fillRect(0,0,512,512)
  for(let j=0;j<4;j++)for(let i=0;i<4;i++){
   const x=i*128,y=j*128
   const wash=g.createLinearGradient(x,y,x+21,y+128)
   wash.addColorStop(0,'#88775e10');wash.addColorStop(1,'#e0e1d701')
   g.fillStyle=wash;g.fillRect(x,y,128,128)
   g.fillStyle='#7a6d5924';g.fillRect(x,y,128,1)
   g.fillStyle='#9680701c';g.fillRect(x,y,1,128)
   for(let k=0;k<24;k++){
    g.fillStyle='#75573906';g.fillRect(x+rnd()*124,y,rnd()*3,10+rnd()*38)
   }
  }
  grain(g,28000,1.55)
 })
 const stone=tile('Plinth • jointed ashlar',512,g=>{
  g.fillStyle='#bfb7a5';g.fillRect(0,0,512,512)
  for(let j=0;j<8;j++)for(let i=-1;i<4;i++){
   const x=i*128+(j%2)*64,y=j*64
   const v=231+Math.floor(rnd()*21)
   g.fillStyle='rgb('+v+','+(v-1)+','+(v-4)+')';g.fillRect(x+1,y+1,127,63)
   g.fillStyle='#fffef5ce';g.fillRect(x+1,y+1,125,1.8)
   g.fillStyle='#7b645b38';g.fillRect(x,y+62,128,2)
  }
  grain(g,35000,2)
 })
 const glazing=tile('Rolled glass • sky and rebates',512,g=>{
  for(let i=0;i<8;i++)for(let j=0;j<4;j++){
   const x=64*i,y=128*j
   const sheen=g.createLinearGradient(x,y,x+25,y+124)
   sheen.addColorStop(0,'#e3f1f6');sheen.addColorStop(.53,'#bed7e2')
   sheen.addColorStop(.72,'#f5ede2');sheen.addColorStop(1,'#8b9da1')
   g.fillStyle=sheen;g.fillRect(x,y,64,128)
   g.fillStyle='rgba(16,38,53,'+(.2*rnd())+')';g.fillRect(x,y,64,128)
   g.fillStyle='#1e334b';g.fillRect(x,y,64,3);g.fillRect(x,y,2.2,128)
   g.fillStyle='#fff4dbab';g.fillRect(x+2.2,y+3,1.1,125)
   g.beginPath();g.moveTo(x+3,y+90);g.lineTo(x+62,y+10)
   g.lineTo(x+62,y+23);g.lineTo(x+3,y+112);g.fillStyle='#ffffff19';g.fill()
  }
 })
 const roof=tile('Sheet metal • standing seams',512,g=>{
  for(let x=0;x<512;x+=32){
   const span=g.createLinearGradient(x,0,x+32,0)
   span.addColorStop(0,'#f5f3e4');span.addColorStop(.1,'#a1aab0')
   span.addColorStop(.27,'#ebeded');span.addColorStop(.92,'#e1e4e5');span.addColorStop(1,'#778081')
   g.fillStyle=span;g.fillRect(x,0,32,512)
   for(let y=0;y<512;y+=256){
    g.fillStyle='#4a514f80';g.fillRect(x,y+x%64*2,32,1)
    g.fillStyle='#fffdfac0';g.fillRect(x,y+x%64*2+1,32,1)
   }
  }
  grain(g,26000,4.4)
 })
 const copper=tile('Copper • variegated oxide',256,g=>{
  g.drawImage(roof.image,0,0)
  for(let i=0;i<660;i++){
   const r=rnd()*29+2,x=rnd()*512,y=rnd()*512
   const cloud=g.createRadialGradient(x,y,0,x,y,r)
   cloud.addColorStop(0,i%2?'#5dafa26a':'#9a623262')
   cloud.addColorStop(1,'#9bb99900')
   g.fillStyle=cloud;g.fillRect(x-r,y-r,r*2,r*2)
  }
 })
 const canvas=tile('Canvas • woven stripes',256,g=>{
  g.fillStyle='#fef7eb';g.fillRect(0,0,512,512)
  for(let i=0;i<512;i+=4){
   g.fillStyle='#85654d30';g.fillRect(0,i,512,1);g.fillRect(i,0,1,512)
  }
  grain(g,7400,1)
 })
 mats.hallDeck=new T.MeshStandardMaterial({name:'Waxed aisle boards',color:0xcfa878,roughness:.65})
 Object.assign(finishes,{
  hallDeck:[finishes.planks[0],3.4,.005],walk:[finishes.paving[0],2.9,.017],
  stone:[stone,4.88,.013],staff:[plaster,6.1,.012],ivory:[plaster,6.1,.009],
  soffit:[plaster,6.1],fabric:[canvas,1.1],clay:[stone,4.88,.009],
  glass:[glazing,5.85],glaze:[glazing,6.5],dayGlass:[glazing,6.5],
  patina:[copper,7.32,.011],roof:[roof,7.32,.018],iron:[finishes.bronze[0],2.8],
  vault:[roof,7.32,.011]
 })
 mats.roof.roughness=.56;mats.roof.metalness=.23
 mats.glass.color.set(0x637e8d)
 // Some multi-colour batches are defined by their builders after the
 // palette. Preserve the signage and picture UVs on all other batches.
 const special={hallSkylights:[glazing,6.5],hallMetal:[finishes.bronze[0],2.8],hallSurfaces:[plaster,6.1]}
 return (key,g)=>{
  const spec=special[key]
  if(!spec)return
  const p=g.attributes.position
  g.setAttribute('uv',new T.BufferAttribute(new Float32Array(p.count*2),2))
  mats[key].map=spec[0]
  return spec
 }
}
