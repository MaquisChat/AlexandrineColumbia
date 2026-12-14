// D1 21083–21101 and 99823–25 distinguish incandescent festoons from the
// stronger arc lights. This samples the architectural rhythms of a fête
// night. The number and spacing here are illustrative, not a wiring plan.
function addFairLamps({T,point,ring,model,ft,mats,power,tagBuilding=()=>{},scene=model.parent}){
 const {lots,routes,bridges,land,islands,water,midway,pier}=FAIR.grounds
 const {PI,sin,cos,hypot}=Math,pair=[-1,1]
 // Inward-facing pieces of a disk. Clip each at the paving edge and
 // use the actual grade of its receiving surface (site.js).
 const pools={xyz:[],uv:[],faces:[]}
 function pool(x,y,z,dx,dy,r,lo,hi=r){
  const i=pools.xyz.length/3
  for(const [u,v] of [[lo,-r],[hi,-r],[hi,r],[lo,r]]){
   pools.xyz.push((x+u*dx-v*dy)*ft,z*ft,-(y+u*dy+v*dx)*ft)
   pools.uv.push(u/r,v/r)
  }
  pools.faces.push(i,i+1,i+2,i,i+2,i+3)
 }
 function local([x,y],angle){
  const c=cos(angle),s=sin(angle)
  return (u,v,z,w)=>point(x+c*u-s*v,y+s*u+c*v,z,w)
 }
 function row(lamp,[a,b,z],[u,v,h],pitch,w=1){
  const n=Math.ceil(hypot(u-a,v-b,h-z)/pitch)
  for(let i=0;i<n;i++){
   const t=(i+.5)/n
   lamp(a+t*(u-a),b+t*(v-b),z+t*(h-z),w)
  }
 }
 // Counterpart to the shielded pendants and standards in avenue.js
 // (D1-224). The Republic's crown had electric jewels (D1 21762).
 ring(530,0,85.53,3.32,13)
 const [cx,cy]=FAIR.navigation.manufactures.center
 for(const s of pair){
  for(const v of [-576,-288,288,576])point(cx+s*97,cy+v,17.2,2.34)
  for(const t of pair)for(let j=1;j<=7;j++)point(cx+s*23.43,cy+t*j*96,27.93,2.54)
 }
 // Loggia cornices, tower drums, roof ribs and over-door outlines. Align
 // to the actual profiles in the hall builders rather than lot heights.
 for(const [name,x,y,w,d,a,kind] of lots){
  const p=local([x,y],a)
  const across=(v,z,u,U,step=8)=>row(p,[u,v,z],[U,v,z],step)
  const along=(u,z,v,V,step=8)=>row(p,[u,v,z],[u,V,z],step)
  if(name==='Manufactures'){
   for(const k of pair)for(const side of pair){
    along(k*(w/2+1.92),65.68,55*side,766*side)
    if(k===1)across(d/2+1.92,65.68,55*side,316*side)
    for(const z of [27,39,51,63,75])p(k*(w/2+9.22),side*27,z,1.25)
   }
   for(const s of pair)for(const end of [false,true]){
    for(let j=0;j<=20;j++){
     const t=j*PI/20,u=21.15*cos(t),h=60+21.15*sin(t)
     if(end)p(u,s*(d/2+5.15),h)
     else p(s*(w/2+5.15),u,h)
    }
   }
  }else if(name==='Electricity'){
   tagBuilding(2)
   for(const k of pair){
    along(k*175.55,58,-334,334)
    for(const t of pair){
     const u=x+158*k,v=y+t*335.5
     ring(u,v,149.1,14.95,20)
     for(const i of pair)for(const j of pair)
      row(point,[u+i*16.9,v+j*16.9,107],[u+i*16.9,v+j*16.9,136],6)
    }
   }
   across(353.1,58,-154,154)
   tagBuilding(0)
  }else if(name==='Mines'){
   for(const k of pair)for(const t of pair){
    along(k*175.55,63,t*29,t*298)
    across(t*350.55,63,k*31,k*121)
    ring(x+k*150.3,y+t*325.3,69.35,21.7,18)
   }
  }else if(name==='Agriculture'){
   ring(x,y+190,95,53.3,50)
   for(let j=0;j<16;j++)for(let i=1;i<9;i++){
    const b=i*PI/18,r=50.7*cos(b)
    p(r*cos(j*PI/8),190+r*sin(j*PI/8),96+34.71*sin(b),.88)
   }
   for(const k of pair)for(const t of pair)
    ring(x+k*359,y+t*209,84.6,32.6,22)
  }else if(name==='Machinery'){
   for(const k of pair)for(const t of pair)
    ring(x+k*384,y+t*209,89.5,34.5,28)
   for(const v of [-125,0,125])ring(x,y+v,119.4,26.45,25)
  }else if(kind==='transport'){
   // Rings of the Golden Door and Sullivan's raised cornice.
   for(const s of pair)along(126.45,53,s*73,s*477)
   for(const j of [0,3,5]){
    const r=53.48-j*6.5,n=38-4*j
    for(let i=0;i<=n;i++)p(133.45-j*.49,r*cos(PI*i/n),18+r*sin(PI*i/n))
   }
   ring(x,y,114.24,46,36)
   ring(x,y,136.27,43,32)
  }else if(kind==='terminal'){
   for(const s of pair){
    along(61.86,55.4,109*s,299*s)
    p(66.1,101*s,83,3.15)
   }
   for(let i=-1;i<=1;i++)for(let j=0;j<=20;j++)
    p(61.36,i*63+29*cos(j*PI/20),28+29*sin(j*PI/20))
  }else if(kind==='woman'){
   for(const s of pair){
    along(96.76,31.22,s*42,s*134,6)
    for(const t of pair){
     along(101.45*t,72,136*s,200*s,6)
     across(201.47*s,72,36*t,100*t,6)
    }
   }
  }else if(kind==='horticulture'){
   // One in six ribs of the 72-sided glasshouse.
   ring(x,y,35.09,94.8,72,a)
   ring(x,y,118.47,21.06,24,a)
   for(let j=0;j<12;j++)for(let i=1;i<8;i++){
    const b=i*PI/16,r=(93.5+.85)*cos(b)
    p(r*cos(j*PI/6),r*sin(j*PI/6),34+82.85*sin(b),.85)
   }
   for(const s of pair){
    along(145.94,34,s*29,s*112)
    along(77.9,21.83,114*s,382*s)
    across(500.5*s,44.28,-124,124)
   }
  }else if(kind==='fisheries'){
   for(const k of pair){
    const u=(w/2-99)*k
    for(let j=0;j<12;j++){
     const t=j*PI/6
     for(let i=-2;i<=2;i++)p(u+98.35*cos(t)-i*9*sin(t),98.35*sin(t)+i*9*cos(t),32.8)
    }
    for(const t of pair){
     across(79.78*t,38.9,k*43,k*188)
     across(23.9*t,26.7,k*191,u-96*k)
    }
   }
  }else if(kind==='government'){
   for(let j=0;j<8;j++){
    const b=j*PI/4
    for(let k=-3;k<=3;k++)p(57.75*cos(b)-k*6.2*sin(b),57.75*sin(b)+k*6.2*cos(b),95.62)
    for(let i=1;i<10;i++){
     const t=PI*i/20,r=61.3*cos(t)
     p(r*cos(b+PI/8),r*sin(b+PI/8),97+54.1*sin(t))
    }
   }
   for(const s of pair){
    along(s*176.34,60,-53,53,6)
    across(s*211.34,60,-53,53,6)
   }
  }else if(kind==='illinois'){
   for(const [z,r,count] of [[86,44.45,38],[129,42.42,36],[144,37.46,32],[184.8,28.96,28]])
    ring(x,y,z,r,count,a)
   for(let i=0;i<8;i++)for(let j=1;j<=8;j++){
    const b=PI*j/20,r=37*cos(b)
    p(r*cos(i*PI/4),r*sin(i*PI/4),143+64.58*sin(b))
   }
   for(const k of pair)across(-58.02,39.3,k*70,k*219)
  }else if(kind==='fineArts'){
   // D1 136125–32 describes clusters over the courts and continuous rows
   // around the galleries. Match the pendants and rails in civicInteriors.
   for(const k of pair){
    for(const t of pair){
     along(29.6*k,27.5,t*31,t*(d/2-54),7)
     across(29.6*k,27.5,t*31,t*(w/2-54),7)
     across(k*139.42,41.8,t*58,t*245)
    }
    for(let i=0;i<8;i++){
     const u=5.6*cos(i*PI/4),v=5.6*sin(i*PI/4)
     p(u,k*d*.265+v,44.72,1.2)
     p(k*w*.265+u,v,44.72,1.2)
    }
   }
   ring(x,y,99.2,39.3,34)
  }else if(name==='New York'){
   // D1 12100–07 names belt, cornice and roof-garden lighting.
   for(const t of pair)for(const z of [14,40.6]){
    along((w*.45+.96)*t,z,-d*.365,d*.365,4)
    across((d*.365+.96)*t,z,-w*.45,w*.45,4)
   }
   for(const s of pair)for(const t of pair){
    along(s*17+6*t,61.71,-5,5,3)
    across(6*t,61.71,s*17-5,s*17+5,3)
   }
  }
 }
 // Light the two runs of the travelling sidewalk and its existing lamps.
 const [px,py,width,depth]=pier
 for(const s of pair){
  row(point,[px-width/2+154,py+24*s,1.63],[px+width/2-154,py+24*s,1.63],13,.8)
  for(let j=s>0?4:0;j<=92;j+=4){
   const x=px-width/2+25*j,y=py+s*(depth/2-3)
   point(x,y,18.46,2.87)
   if(j&&j<92)pool(x,y,-.08,0,-s,21,-2.8)
  }
 }
 for(const [[x,y],[u,v],w] of bridges)for(const s of pair){
  const t=s*w/(2*hypot(u-x,v-y)),a=(y-v)*t,b=(u-x)*t
  for(const [e,n] of [[x,y],[u,v]])point(e+a,n+b,12,2.46)
  row(point,[x+a,y+b,4.15],[u+a,v+b,4.15],8,.88)
 }
 // Two lines of arc lights along the Plaisance, with closer lamps over
 // the theatres, arcades, cafés and shops. Dimensions follow midway.js.
 const street=local(midway.origin,midway.angle)
 for(let u=68;u<4590;u+=83){
  if(u>=1550&&u<=2130)continue
  for(const s of pair){
   if(!midwayLampClear(midway,u,s))continue
   const c=cos(midway.angle),b=sin(midway.angle)
   const x=midway.origin[0]+c*u-b*s*42,y=midway.origin[1]+b*u+c*s*42
   point(x,y,18,2.95)
   pool(x,y,-.10,s*b,-s*c,31,-12.7,3)
   pool(x,y,-.02,s*b,-s*c,31,3)
  }
 }
 street(1845+76.3,28,16.68,2.38)
 for(const [,lo,hi,front,back,kind] of midway.lots){
  const half=(hi-lo)/2,side=Math.sign(front)
  const p=(u,v,z,w)=>street(lo+half+u,front+side*v,z,w)
  const band=(u,v,z,b,pitch=6)=>row(p,[u-b/2,v,z],[u+b/2,v,z],pitch,.96)
  const exhibit=midway.exhibits.find(e=>e.station===lo+half)
  if(exhibit){
   for(const [u,v,z,w,spacing] of exhibit.lights)band(u*side,v,z,w,spacing)
   continue
  }
  if(['concert','theater','factory','bath'].includes(kind)){
   for(const s of pair)band(s*(half+12)/2,5.68,31.12,half-26)
   band(0,2.61,38.6,33,4)
  }else if(kind==='shops'||kind==='gabled'){
   const count=Math.floor(half/20)
   for(let i=0;i<count;i++)band((i*2+1)*half/count-half,5.03,10.68,2*half/count-5)
  }else if(kind==='vienna'||kind==='timber'){
   const n=kind==='timber'?6:4,b=(half-34)/n
   for(const s of pair)for(let i=0;i<n;i++)
    band(s*(32+b*(i+.5)),8.45+4*(i%2),20.5+(i%3)*4,b-3)
   band(0,7.4,42.57,55)
  }else if(['arcade','cairo','model'].includes(kind)){
   const n=Math.max(2,Math.floor(half/27.5)),b=2*half/n
   for(let i=0;i<n;i++)band(b*(i+.5)-half,7.68+5*(i%2),21.18+6*(i%3),b-3)
   if(kind==='cairo')band(0,2.62,34,46,4)
  }else if(kind==='palace'){
   band(0,8.6,29.3,2*half-12)
   for(const [r,z] of [[40,61],[43,79],[20,104]])for(let i=0;i<20;i++){
    const a=i*PI/10
    p((r+.43)*cos(a),54+(r+.43)*sin(a),z)
   }
  }else if(kind==='panorama'){
   const r=Math.min(half-7,Math.abs(back-front)*.42)
   for(let i=0;i<24;i++)p((r+2.2)*cos(i*PI/12),r+23+(r+2.2)*sin(i*PI/12),63)
  }else if(kind==='arena')band(0,7.7,34.2,2*half-10)
 }
 // W1-5. Reuse the wheel's existing octahedral lanterns (six vertices
 // each). Sample alternating sockets for the halos to keep the two rims
 // distinct at the scale of a panorama. The mesh retains every lantern.
 const wheel=model.getObjectByName('Ferris_Wheel_lantern').geometry.attributes.position
 for(let i=0;i<wheel.count;i+=12){
  const x=(wheel.getX(i)+wheel.getX(i+2))/(2*ft)
  const y=-(wheel.getZ(i)+wheel.getZ(i+2))/(2*ft)
  point(x,y,wheel.getY(i)/ft,.92)
 }

 // Add the missing roadside standards as two batches under Avenues, so
 // they follow its visibility and survive in the Blender/game export.
 const bases=[],iron={xyz:[],faces:[]},glass={xyz:[],faces:[]}
 function stand(x,y,h){
  bases.push([x,y])
  function shaft({xyz,faces},levels){
   let i=xyz.length/3
   for(const [j,[z,r]] of levels.entries()){
    for(let k=0;k<6;k++){
     const t=k*PI/3
     xyz.push((x+r*cos(t))*ft,z*ft,-(y+r*sin(t))*ft)
     if(j){
      const a=i+k,b=i+(k+1)%6
      faces.push(a-6,b-6,a,b-6,b,a)
     }
    }
    i+=6
   }
  }
  shaft(iron,[[-.51,1.15],[1.45,.99],[2.18,.46],[h-1.8,.22],[h-1.22,.93]])
  shaft(glass,[[h-1.22,.85],[h+.22,1.22],[h+1.19,.94]])
  shaft(iron,[[h+1.19,1.48],[h+1.46,1.51],[h+2.48,.015]])
  point(x,y,h,h<16?2.48:3.12)
 }
 function inside(x,y,poly){
  let result=false
  for(let i=0,j=poly.length-1;i<poly.length;j=i++){
   const [a,b]=poly[i],[u,v]=poly[j]
   if((b>y)!==(v>y)&&x<a+(u-a)*(y-b)/(v-b))result=!result
  }
  return result
 }
 function dry(x,y){
  return inside(x,y,land)&&(!water.some(p=>inside(x,y,p))||islands.some(p=>inside(x,y,p)))
 }
 // Buffer every path including the stairs' approaches and stops, rather
 // than testing only the avenue which supplied a standard's alignment.
 const barriers=[]
 function reserve(points,r){
  for(let j=1;j<points.length;j++){
   const [x,y]=points[j-1],dx=points[j][0]-x,dy=points[j][1]-y,L=dx*dx+dy*dy||1
   barriers.push((a,b)=>{
    const t=Math.min(1,Math.max(0,((a-x)*dx+(b-y)*dy)/L))
    return (a-x-dx*t)**2+(b-y-dy*t)**2<r*r
   })
  }
 }
 for(const {points,width} of routes)reserve(points,width/2+1.6)
 for(const path of [FAIR.route,FAIR.electricityRoute,...FAIR.navigation.manufactures.routes])reserve(path,12)
 for(const [,,x,y,,u,v] of FAIR.stops)reserve([[x,y],[u,v]],9)
 for(const [,x,y,w,d,a] of lots){
  const c=cos(a),s=sin(a)
  barriers.push((e,n)=>Math.abs((e-x)*c+(n-y)*s)<w/2+7&&Math.abs((n-y)*c-(e-x)*s)<d/2+7)
 }
 function clear(x,y){
  return dry(x,y)&&!barriers.some(test=>test(x,y))&&
   !bases.some(([a,b])=>(a-x)**2+(b-y)**2<50**2)
 }
 const avenues=['West court','Mines avenue','Golden Door','South lagoon','North Canal',
  'Manufactures promenade','Lake walk','Government plaza','Fisheries crossing','Horticultural avenue',
  'Midway connection','Illinois avenue','State avenue','Arts terrace','International court',
  'Fisheries terrace','Foreign avenue','South inlet','Agricultural avenue','South Canal','Stock courts','South pond']
 for(const {name,width,points} of routes)if(avenues.includes(name)){
  for(let j=1;j<points.length;j++){
   const [a,b]=points[j-1],dx=points[j][0]-a,dy=points[j][1]-b,L=hypot(dx,dy)
   const n=Math.round(L/121)
   for(let i=0;i<n;i++)for(const s of pair){
    const d=s*(width/2+2.9)/L,t=(i+.5)/n
    const x=a+dx*t-dy*d,y=b+dy*t+dx*d
    if(clear(x,y)&&dry(x+2*dy*d/width,y-2*dx*d/width)){
     stand(x,y,17.2)
     pool(x,y,-.02,s*dy/L,-s*dx/L,29,2.9)
    }
   }
  }
 }
 // Follow the irregular shores. Keep the island darker than the main
 // avenues and stop before reaching the existing Grand Basin display.
 for(const edge of [water[0],...islands]){
  for(let j=0;j<edge.length;j++){
   const [a,b]=edge[j],[u,v]=edge[(j+1)%edge.length]
   const dx=u-a,dy=v-b,L=hypot(dx,dy),n=Math.round(L/(edge===water[0]?103:145))
   for(let i=0;i<n;i++){
    const t=(i+.5)/n,x=a+t*dx,y=b+t*dy
    if(Math.abs(y)<368)continue
    for(const s of pair){
     const e=x+s*dy*4/L,m=y-s*dx*4/L
     if(clear(e,m)&&!dry(2*x-e,2*y-m)){
      stand(e,m,13.4)
      if(dry(e+dy*s*12/L,m-dx*s*12/L))
       pool(e,m,-.29,s*dy/L,-s*dx/L,19,-3)
     }
    }
   }
  }
 }
 for(const [key,{xyz,faces}] of [['iron',iron],['lantern',glass]]){
  const g=new T.BufferGeometry()
  g.setAttribute('position',new T.Float32BufferAttribute(xyz,3))
  g.setIndex(faces)
  g.computeVertexNormals()
  const mesh=new T.Mesh(g,mats[key])
  mesh.name='Avenues_standards_'+key
  model.getObjectByName('Avenues').add(mesh)
 }
 // A single display-only pass outside the export root. The same power
 // uniform gates this and the lamps during day and historical comparisons.
 if(power&&scene){
  const geometry=new T.BufferGeometry()
  geometry.setAttribute('position',new T.Float32BufferAttribute(pools.xyz,3))
  geometry.setAttribute('uv',new T.Float32BufferAttribute(pools.uv,2))
  geometry.setIndex(pools.faces)
  const material=new T.ShaderMaterial({
   uniforms:{power},transparent:true,blending:T.AdditiveBlending,depthWrite:false,
   polygonOffset:true,polygonOffsetFactor:-1,polygonOffsetUnits:-1,
   vertexShader:`
    varying vec2 offset;
    void main(){
     offset=uv;
     gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);
    }`,
   fragmentShader:`
    uniform float power;
    varying vec2 offset;
    void main(){
     float fade=max(0.,1.-dot(offset,offset));
     gl_FragColor=vec4(.94,.74,.42,.235*power*fade*fade*fade);
    }`
  })
  const glow=new T.Mesh(geometry,material)
  glow.name='Walk_lighting'
  scene.add(glow)
 }
}
