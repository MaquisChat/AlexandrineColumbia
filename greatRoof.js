// Manufactures and Liberal Arts, central hall. Local dimensions in feet.
// D1 p.224 fixes the span, hip, apex, clear height and crown. The dedication
// account (lines 9366–9371) counts 27 trusses. Bay pitch, vent profile,
// lattice pattern and glass divisions are inferred from P2-003, 006–010.
function buildGreatRoof({T,put},x,y){
 const signs=[-1,1], batches=new Map()
 const station=i=>i*48  // 16 ft of end glazing beyond each outermost truss

 // Group flat facets by finish with the same indexed attributes as the GLB.
 function panel(key,p,q,r,s){
  if(!batches.has(key))batches.set(key,{positions:[],indices:[]})
  const {positions,indices}=batches.get(key),k=positions.length/3
  for(const a of [p,q,r,s])positions.push(a[0],a[2],-a[1])
  indices.push(k,k+1,k+2,k,k+2,k+3)
 }
 // Rectangular sections. Internal ends terminate in intersecting members.
 function beam(p,q,w,d=w,key='iron',caps=false){
  const u=q[0]-p[0],v=q[1]-p[1],z=q[2]-p[2]
  const r=Math.hypot(u,z),L=Math.hypot(r,v)
  const a=r?-z/r:1,b=r?u/r:0
  const dx=v*b/L,dy=(z*a-u*b)/L,dz=-v*a/L
  const section=([e,n,h])=>[[1,1],[-1,1],[-1,-1],[1,-1]].map(([i,j])=>[
   e+.5*(i*w*a+j*d*dx),n+.5*j*d*dy,h+.5*(i*w*b+j*d*dz)
  ])
  const l=section(p),t=section(q)
  for(let i=0;i<4;i++){
   const j=(i+1)%4
   panel(key,l[i],l[j],t[j],t[i])
  }
  if(caps){
   panel(key,l[3],l[2],l[1],l[0])
   panel(key,t[0],t[1],t[2],t[3])
  }
 }
 function rail(u,z,w,h,key='iron'){
  beam([u,-640,z],[u,640,z],w,h,key,true)
 }
 // Half-truss node pairs [upper x,z, lower x,z]. The chord depth grows
 // from 10 ft over Columbia Avenue to 32 ft at the knee. Feet frame the
 // 354 ft clear span, leaving a 14 ft bearing zone at each side.
 const nodes=[
  [0,212,0,203.9],[16,212,16,203.9],[33,210.6,33,202.2],
  [51,208.4,51,199.6],[69,205.2,69,195.6],[87,201,87,190.1],
  [105,196,104,182.9],[123,190,120,174.1],[141,183,134,163.3],
  [159,175,147,150.5],[175,166.7,159,134],[190,158,167,116],
  [190,134,173,99],[190,109,178,81.5],[190,81,178,60],
  [190,60,178,40],[190,40,178,20],[190,20,178,.6]
 ]
 // Longitudinally braced eaves and side lights. The surrounding hall
 // supplies the roof that meets the 123 ft sill.
 for(const a of signs){
  const side=(n,z)=>[a*191,n,z]
  panel('dayGlass',side(-640,123),side(640,123),side(640,160),side(-640,160))
  for(const h of [123.8,132,141,150,159])rail(a*190.1,h,1.8,h===123.8?1.6:1.1)
  for(let n=-636;n<=636;n+=12)beam([a*190.7,n,123],[a*190.7,n,160],.55,.62)
  for(let i=-13;i<13;i++){
   const n=station(i)
   for(let j=0;j<4;j++){
    const m=n+j*12
    beam([a*188.6,m,149.5],[a*188.6,m+12,158.8],.46)
    beam([a*188.6,m,158.8],[a*188.6,m+12,149.5],.46)
   }
   if(i%4===0)for(const s of signs)
    beam([a*188,n,141+s*17],[a*188,n+48,141-s*17],.49)
  }
  // Transfer the middle frame to the two adjoining stations to leave
  // the full transverse avenue unobstructed below the tie.
  for(const u of [178,190]){
   const at=(n,z)=>[a*u,n,z]
   for(const z of [82,100])beam(at(-48,z),at(48,z),2,2)
   for(let j=-4;j<4;j++){
    beam(at(j*12,82),at(j*12,100),1)
    beam(at(j*12,j%2?82:100),at(j*12+12,j%2?100:82),1.2)
   }
  }
  // BC-001: the long ventilator ends before the gables. Leave the
  // nave open to the bridge and the monitor above the 220 ft walk.
  const profile=[...nodes.slice(4,11).map(([u,z])=>[u,z+2]),[191,160]]
  // BC-001 and SH-047: the ends slope AWAY from the walk. Hip each
  // rectangular course into the next, matching the existing wing sill.
  const end=u=>544+(u-69)*96/122
  for(let j=0;j<profile.length-1;j++){
   const [u,z]=profile[j],[U,Z]=profile[j+1]
   const p=n=>[a*u,n,z],q=n=>[a*U,n,Z],m=end(u),M=end(U)
   const key=j===2?'soffit':'dayGlass'
   panel(key,p(-m),p(m),q(M),q(-M))
   beam([a*u,-m,z-.61],[a*u,m,z-.61],1.35,1.18)
   for(let n=12*Math.ceil(-m/12);n<m;n+=12){
    const w=n%48?.45:1.12
    beam([a*u,n,z-w*.58],[a*U,n,Z-w*.58],w)
   }
   for(const d of signs){
    panel(key,[0,d*m,z],p(d*m),q(d*M),[0,d*M,Z])
    beam([a*u,d*m,z-.55],[a*U,d*M,Z-.55],1.1)
    beam([0,d*m,z-.46],[a*u,d*m,z-.46],.83)
    for(let e=a===1?0:12;e<u;e+=12)beam([a*e,d*m,z-.38],[a*e,d*M,Z-.38],.7)
   }
  }
  for(const d of signs){
   for(const [w,n,h,H] of [[69,544,207.2,219.4],[191,640,123,160]])
    panel('dayGlass',[0,n*d,h],[0,n*d,H],[w*a,n*d,H],[w*a,n*d,h])
   for(let j=1;j<=8;j++)beam([a*j*8,d*544,207],[a*j*8,d*544,219.5],.64)
  }
  const edge=(n,h)=>[a*69,n,h]
  panel('dayGlass',edge(-544,207.2),edge(-544,219),edge(544,219),edge(544,207.2))
  for(let n=-544;n<=544;n+=8)beam(edge(n,207),edge(n,219),.65)
  beam(edge(-544,208),edge(544,208),1)
  // The roof narrows above the flanking walks. A raised bay admits
  // passengers from the interior bridge at the north elevator tower.
  for(const [from,to,h] of [[-528,376,221],[376,424,232],[424,528,221]]){
   const crown=n=>[0,n,237.6],eave=n=>[a*53,n,h]
   panel('soffit',crown(from),eave(from),eave(to),crown(to))
   for(let n=Math.ceil(from/12)*12;n<=to;n+=12)
    beam([0,n,237.15],[a*53,n,h-.45],.6,.55)
   if(h===221)panel('soffit',eave(from),eave(to),[a*53,to,220],[a*53,from,220])
  }
  for(const n of [-528,528])panel('soffit',[0,n,237.6],[a*53,n,221],[a*53,n,220],[0,n,220])
  for(const n of [376,424])panel('dayGlass',[0,n,237.6],[a*53,n,232],[a*53,n,221],[0,n,237.6])

  // Arch web members, radial struts and alternating diagonals.
  for(let i=-13;i<=13;i++){
   const n=station(i)
   const limit=Math.abs(n)>544?207.2-47.2*(Math.abs(n)-544)/96-2:212
   const list=nodes.map(([u,z,v,h])=>[
    [a*u,n,Math.min(z,limit)],[a*v,n,Math.min(h,limit-8.1)]
   ])
   for(let j=0;j<list.length-1;j++){
    if(!i&&j>=13)break
    const [p,q]=list[j],[r,s]=list[j+1]
    beam(p,r,j<11?1.8:2,3.5,'iron',j===0)
    beam(q,s,2,3.6,'iron',j===0)
    if(j||a===1)beam(p,q,1.03,1.4)
    beam(j%2?q:p,j%2?r:s,.9,1.4)
    if(j>=9&&j<14)beam(j%2?p:q,j%2?s:r,.55,.9)
    // Exposed flanges along the underside of each arch.
    if(j<13)for(const dir of signs){
     beam([q[0],n+dir*1.82,q[2]],[s[0],n+dir*1.82,s[2]],.75,.22,'bronze')
    }
   }
   // Finish the outer leg at grade and brace the bearing plate.
   if(i){
    beam([a*190,n,20],[a*190,n,0],2,3.5)
    beam([a*184,n,.55],[a*184,n,2.2],14,4,'bronze',true)
    beam([a*184,n,0],[a*184,n,.55],14,4,'stone',true)
    for(const z of [6,40,81])
     beam([a*177,n,z],[a*191,n,z],1.15,4,'iron',true)
   }else{
    beam([a*190,n,109],[a*190,n,82],2,3.5)
   }
   if(Math.abs(n)<528&&(n<376||n>424)){
    beam([a*45,n,212],[0,n,236.8],.96,1.18)
    beam([a*16,n,212],[a*16,n,232],1)
    if(a===1)beam([0,n,212],[0,n,237],1)
   }
   // High pendants inspired by P2-007. Keep the central view unobstructed.
   if(i%2){
    const u=a*104
    beam([u,n,150],[u,n,Math.min(limit-8,183)],.27,.27,'bronze')
    beam([u,n,147.5],[u,n,150],3.7,3.7,'iron',true)
    beam([u,n,143],[u,n,147.5],3.1,3.1,'bulb',true)
    beam([u,n,142.5],[u,n,143],3.6,3.6,'bronze',true)
    beam([u,n,141],[u,n,142.5],1,1,'gilt',true)
   }
  }

  for(const b of signs){
   const n=639.15*b
   const edge=(u,z)=>[a*u,n,z]
   for(let e=a===1?0:12;e<191;e+=12)beam(edge(e,123),edge(e,159.5),1.03,1.45)
   for(let z=124;z<=160;z+=9)beam(edge(0,z),edge(191,z),z===124?1.9:1.1,1.65)
   for(let j=0;j<6;j++){
    const u=j*31.5
    for(const s of signs)beam(edge(u,141+15*s),edge(u+31.5,141-15*s),.68)
   }
  }
 }
 for(const [key,{positions,indices}] of batches){
  const g=new T.BufferGeometry()
  g.setAttribute('position',new T.Float32BufferAttribute(positions,3))
  g.setAttribute('uv',new T.Float32BufferAttribute(new Float32Array(positions.length/3*2),2))
  g.setIndex(indices)
  g.computeVertexNormals()
  put(g,x,y,0,key)
 }
}
