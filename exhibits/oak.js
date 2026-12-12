// An old, open-grown bur oak, reconstructed as a scenic tree. The individual
// boughs, bark fissures, crown spread and height are interpretive, in feet.
function buildBurOak({T,put},east,north,scale=1){
 const {sin,cos,PI}=Math,tau=2*PI
 let seed=18930501
 function rnd(){seed=(Math.imul(1664525,seed)+1013904223)>>>0;return seed/4294967296}
 const rand=(a,b)=>a+(b-a)*rnd()
 const v=(x,y,z)=>new T.Vector3(x,y,z)
 const offset=(p,angle,r,h,side=0)=>p.clone().add(v(r*cos(angle)-side*sin(angle),h,r*sin(angle)+side*cos(angle)))
 const parts={}
 function batch(key){return parts[key]??={xyz:[],idx:[]}}
 function vertex(b,p){b.xyz.push(scale*p.x,scale*p.y,scale*p.z);return b.xyz.length/3-1}

 // Extrude an uneven cross-section along each limb. Project the previous
 // ring's reference direction onto each new tangent plane to avoid twists.
 function limb(key,path,radii,n,flutes=0){
  const b=batch(key),first=b.xyz.length/3,end=path.length-1
  const grooves=Array.from({length:n},(_,i)=>rand(.95,1.05)+(i%2?flutes:-flutes))
  let u=v(1,0,0)
  for(let i=0;i<=end;i++){
   const t=path[Math.min(i+1,end)].clone().sub(path[Math.max(0,i-1)]).normalize()
   if(Math.abs(u.dot(t))>.985)u=Math.abs(t.z)<.9?v(0,0,1):v(0,1,0)
   const w=t.clone().cross(u).normalize()
   u=w.clone().cross(t)
   for(let j=0;j<n;j++){
    const a=tau*j/n+.045*sin(.77*i+j*.36)
    const r=radii[i]*grooves[j]*rand(.97,1.035)
    vertex(b,path[i].clone().addScaledVector(u,cos(a)*r).addScaledVector(w,sin(a)*r))
    if(i){
     const left=first+(i-1)*n+j,right=first+(i-1)*n+(j+1)%n
     b.idx.push(left,right,right+n,left,right+n,left+n)
    }
   }
  }
  const top=first+end*n
  for(let i=1;i<n-1;i++)b.idx.push(top,top+i,top+i+1)
 }

 // A leaning trunk with root flares and an old fork just above head height.
 const stem=[[0,-.65,0,3.55],[.08,.45,.02,3.17],[.25,1.6,-.14,2.57],
  [.3,3.2,-.4,2.12],[.14,5.7,-.75,1.92],[-.33,8,-.48,2.17],
  [-.63,10.6,.06,1.84],[.3,13,.27,1.56],[1.7,16,.21,1.43],
  [1.13,18.7,-.64,1.29],[1.54,21.2,-1.47,1.15],[.82,23.7,-1.66,.96],
  [-.84,26,-1.21,.83],[-.52,28.8,-.22,.71],[-1.4,32,.54,.62],
  [-.1,35,.91,.5],[.39,38.6,1.7,.36],[-1.2,42,.9,.24],[.62,46.3,-.18,.1]]
 const spine=stem.map(([x,y,z])=>v(x,y,z))
 limb('umber',spine,stem.map(p=>p[3]),24,.11)
 for(let i=0;i<9;i++){
  const a=tau*i/9+rand(-.15,.15),r=rand(5.8,9)
  limb(i%3?'umber':'oak',[spine[3],offset(spine[2],a,1.83,-.11),
   offset(spine[1],a,3.42,.18),offset(spine[1],a,r*.8,-.39,.72),
   offset(spine[1],a,r,-.88,.24)],[.78,1.18,.77,.42,.16],7,.10)
 }
 // Broken raised bark plates travel with the lean of the bole.
 for(let i=0;i<17;i++){
  const a=i*tau/17,low=1+i%3
  const path=spine.slice(low,low+6).map((p,j)=>offset(p,a+.11*sin(.9*j+i),stem[low+j][3]*.986,0))
  limb(i%4?'oak':'soffit',path,[.05,.21,.19,.145,.12,.02],4)
 }

 // Each crown is a set of linked lobe volumes, with smaller sprays projecting
 // beyond the edge. Remap Three's duplicated corners before perturbing them.
 function hull(detail){
  const shape=new T.IcosahedronGeometry(1,detail)
  const corners=shape.attributes.position,points=[],index=[],lookup=new Map()
  for(let i=0;i<corners.count;i++){
   const p=new T.Vector3().fromBufferAttribute(corners,i)
   const hash=p.toArray().map(x=>Math.round(x*10000)).join(',')
   if(!lookup.has(hash)){lookup.set(hash,points.length);points.push(p)}
   index.push(lookup.get(hash))
  }
  shape.dispose()
  return {points,index}
 }
 const large=hull(1),small=hull(0)
 function spray(origin,r,key,shape){
  const b=batch(key),first=b.xyz.length/3,angle=rand(0,tau)
  const w=rand(.94,1.22),h=rand(.70,.99),d=rand(.88,1.09)
  for(const p of shape.points){
   const u=p.clone().multiplyScalar(r*rand(.78,1.21))
   vertex(b,offset(origin,angle,w*u.x,h*u.y,d*u.z))
  }
  for(const i of shape.index)b.idx.push(i+first)
 }
 function foliage(p,r,a){
  spray(p,r,p.y<31?'elm':'linden',large)
  for(let i=0;i<3;i++){
   const turn=a+i*tau/3+rand(-.32,.32),lift=rand(-.48,.66)
   const tint=lift<-.17?'leaf':lift>.27?'frond':rnd()<.5?'elm':'linden'
   spray(offset(p,turn,r*.81,r*lift),r*rand(.52,.73),tint,small)
  }
 }
 const forks=[5,5,6,7,7,8,9,10,10,11,12,13,14,15]
 for(const [i,base] of forks.entries()){
  const a=i*2.39996+rand(-.25,.25),root=spine[base]
  const reach=rand(21.8,25.6)-Math.max(0,i-5)*1.37
  const rise=rand(9.3,14.5),bend=rand(-3.6,3.6)
  const at=(f,h,side)=>offset(root,a,f*reach,h*rise,side)
  const path=[root,at(.15,.29,-.3*bend),at(.30,.41,bend*.25),at(.49,.44,bend),
   at(.62,.64,bend+.83),at(.83,.66,-.13*bend),at(1,1,-.44*bend)]
  const thick=1.12-.054*i
  limb(i%3?'umber':'oak',path,[1.1,.92,.74,.58,.43,.32,.13].map(r=>r*thick),7,.065)
  foliage(path[6],rand(4.3,5.15),a)
  for(let j=0;j<3;j++){
   const fork=path[2+j],angle=a+(j%2?-1:1)*(i%2?-1:1)*rand(.64,1.42)
   const n=rand(4.4,7.8),lift=rand(4.7,9.2)-Math.max(0,i-10)*.46
   const branch=[fork,offset(fork,angle,n*.4,lift*.23,1),offset(fork,angle,n*.8,lift*.5,-.5),offset(fork,angle,n,lift)]
   limb('oak',branch,[.46,.33,.21,.075].map(r=>r*thick),5)
   foliage(branch[3],rand(3.8,5.1),angle)
   for(let sign of [-1,1]){
    const twig=branch[2],t=angle+sign*1.25
    limb('umber',[twig,offset(twig,t,1.43,1.7,.5),offset(branch[3],t,3.25,.6)],[.16,.1,.026],3)
   }
  }
 }
 foliage(spine[18],5.65,1.33)
 for(const [key,b] of Object.entries(parts)){
  const geometry=new T.BufferGeometry()
  geometry.setAttribute('position',new T.Float32BufferAttribute(b.xyz,3))
  geometry.setAttribute('uv',new T.Float32BufferAttribute(new Float32Array(b.xyz.length/3*2),2))
  geometry.setIndex(b.idx)
  geometry.computeVertexNormals()
  put(geometry,east,north,0,key,0)
 }
}
