// The quadrangles share the Midway's plan frame. Build meshes in local feet
// and keep each building independently addressable in the game and GLB.
function buildUniversity(T,model,ft,plan){
 const {buildings,origin,angle}=plan
 const group=new T.Group()
 group.name='University_of_Chicago'
 group.userData={id:'coh.University_of_Chicago',refs:plan.plates.map(p=>p.id),
  placement:'59th Street · registration to the Midway oak, approximate',
  details:'University of Chicago exterior studies. Geometry varies with the selected date.'}
 group.position.set(origin[0]*ft,0,-origin[1]*ft)
 group.rotation.y=angle
 model.add(group)
 const masonry=new T.MeshStandardMaterial({name:'Campus · Bedford limestone',vertexColors:true,roughness:.91,side:T.DoubleSide})
 const glazing=new T.MeshStandardMaterial({name:'Campus · leaded lights',vertexColors:true,roughness:.31,metalness:.18,side:T.DoubleSide})
 const colors={wall:0x9e9786,ashlar:0xb2a997,pale:0xd8cdb5,trim:0xc9bea6,shade:0x625e54,sill:0x827b6b,
  slate:0x494f53,bronze:0x7a6242,glass:0x34454b,door:0x553924,copper:0x618681,iron:0x373d3d,
  brick:0x8e5040,timber:0xaf8158,soil:0x9b8063,lawn:0x78824a,leaf:0x536635,path:0xc1af8f,road:0x978875}
 for(const [key,value] of Object.entries(colors))colors[key]=new T.Color(value).toArray().map(v=>Math.round(v*255))
 const pi=Math.PI,{cos,sin}=Math
 const cache=new Map()
 function build(b,state){
  const node=new T.Group(),{w,d,id}=b
  node.position.set(b.x*ft,0,-b.y*ft)
  node.name='UC_'+id
  node.userData={campusId:id,title:b.name,stage:state,records:b.refs,source:b.source,archive:b.catalog?.url}
  // One opaque mesh and one shared light circuit per building. Use coloured
  // vertices for stone courses, slate, wood, mouldings and inset tracery.
  const surfaces=[{p:[],c:[]},{p:[],c:[]}]
  function polygon(key,...v){
   const {p,c}=surfaces[+(key==='glass')],rgb=colors[key]
   for(let j=2;j<v.length;j++)for(const k of [0,j-1,j]){
    const a=v[k]
    p.push(a[0]*ft,a[2]*ft,-a[1]*ft)
    c.push(...rgb)
   }
  }
  function frame(x,y,a){
   const c=cos(a),s=sin(a)
   return (u,v,h)=>[x+u*c-v*s,y+v*c+u*s,h]
  }
  function taper(x,y,z,w,d,h,tw,td,key,a=0){
   const at=frame(x,y,a)
   const ring=(u,v,l)=>[at(-u,-v,l),at(u,-v,l),at(u,v,l),at(-u,v,l)]
   const base=ring(w/2,d/2,z),top=ring(tw/2,td/2,z+h)
   if(tw&&td)polygon(key,...top)
   polygon(key,...base.slice().reverse())
   for(let i=0;i<4;i++){
    const j=(i+1)%4
    if(!tw&&!td)polygon(key,base[i],base[j],top[i])
    else polygon(key,base[i],base[j],top[j],top[i])
   }
  }
  function box(x,y,z,w,d,h,key,a=0){taper(x,y,z,w,d,h,w,d,key,a)}
  function peak(x,y,z,w,d,rise,key,a=0){
   const at=frame(x,y,a)
   const end=(side,v,h)=>at(side*w/2,v*d/2,z+h)
   for(const s of [-1,1]){
    polygon(key,end(s,s,0),end(-s,s,0),end(-s,0,rise),end(s,0,rise))
    polygon(key,end(s,-s,0),end(s,s,0),end(s,0,rise))
   }
  }
  // Oriented along a façade with the visible face toward local south.
  function window(x,y,z,width,h,key='glass',a=0){
   const at=frame(x,y,a),r=width/2,rise=Math.min(r*1.12,h*.37)
   const shape=(t,v)=>[at(-r-t,v,z),at(-r-t,v,z+h-rise),
    at(-.64*r-t,v,z+h-.44*rise+.42*t),at(0,v,z+h+t),
    at(.64*r+t,v,z+h-.44*rise+.42*t),at(r+t,v,z+h-rise),at(r+t,v,z)]
   const outer=shape(.76,-.19),inner=shape(0,-.27)
   for(let i=0;i<6;i++)polygon('trim',outer[i],inner[i],inner[i+1],outer[i+1])
   polygon(key,...inner.reverse())
   const strip=(u,l,v,t,color)=>polygon(color,at(u,-.37,z+l),at(v,-.37,z+l),at(v,-.37,z+t),at(u,-.37,z+t))
   strip(-r-1,-.55,r+1,0,'pale')
   strip(-r-1,-.91,r+1,-.55,'shade')
   if(key==='glass'){
    const n=width>8?4:2
    for(let i=1;i<n;i++){
     const dx=width*i/n-r
     strip(dx-.18,0,dx+.18,h-Math.abs(dx)*.8,'ashlar')
    }
    for(let l=4;l<h-rise;l+=4.5)strip(-r,l,r,l+.25,'trim')
   }else{
    strip(-.14,0,.14,h,'shade')
    for(const l of [.23,.69])strip(-r,h*l,r,h*l+.35,'iron')
   }
  }
  function finial(x,y,h,size=2,rise=8){
   box(x,y,h,size,size,rise*.55,'ashlar')
   box(x,y,h+.46*rise,size+.55,size+.55,.7,'trim')
   taper(x,y,h+rise*.55,size,size,rise*.45,0,0,'pale')
  }
  function face(x,y,w,d,h,stories,a,entry,stone='wall'){
   const at=frame(x,y,a),bays=Math.max(3,2*Math.round((w-13)/27)+1),step=w/bays
   const base=3.5,pitch=(h-5)/stories
   for(let j=0;j<bays;j++){
    const u=(j+.5)*step-w/2,center=entry&&j===(bays-1)/2
    for(let i=0;i<stories;i++){
     const door=center&&!i,l=door?.65:base+i*pitch
     const width=Math.min(step*.65,door?9:6.6)
     if(i===stories-1||door){
      window(...at(u,-d/2,l),width,door?pitch+1:pitch-3,door?'door':'glass',a)
     }else{
      const rect=(left,bottom,right,top,k,off)=>polygon(k,
       at(u+left,-d/2-off,l+bottom),at(u+right,-d/2-off,l+bottom),
       at(u+right,-d/2-off,l+top),at(u+left,-d/2-off,l+top))
      const r=width*.48,t=pitch-3.3
      rect(-r-.68,-.5,r+.68,t+.7,'shade',.11)
      rect(-r,0,r,t,'glass',.19)
      rect(-r-.86,-.6,r+.86,.1,'trim',.3)
      rect(-r-.78,t,r+.78,t+.68,'trim',.28)
      rect(-.19,0,.19,t,'ashlar',.3)
      rect(-r,t*.67,r,t*.67+.33,'ashlar',.32)
     }
    }
    if(center){
     for(const s of [-1,1])box(...at(u+s*5.55,-d/2-.57,0),1.6,1.5,pitch+1,'trim',a)
     box(...at(u,-d/2-1,pitch+1),13.8,3.6,1.3,'pale',a)
     for(let i=0;i<3;i++)box(...at(u,-d/2-1.7+i*.55,.21*i),13-1.1*i,4-i,.24,'sill',a)
    }
    if(j%2===0&&j<bays-1){
     const p=u+step*.5
     box(...at(p,-d/2-.41,0),2,1.1,h-1,'ashlar',a)
     box(...at(p,-d/2-.9,0),2.7,1.55,10,stone,a)
     box(...at(p,-d/2-.9,10),2.9,1.62,.58,'trim',a)
     finial(...at(p,-d/2,h-.5),1.92,5)
    }
   }
  }
  function hall(x,y,w,d,levels,kind='gothic',height=levels*13.3+5){
   const north=d>w,axis=north?pi/2:0,long=Math.max(w,d),short=Math.min(w,d)
   const at=frame(x,y,axis),stone=kind==='brick'?'brick':'wall'
   const h=height,flat=kind==='flat'||kind==='brick'
   box(x,y,-.55,w,d,h+.55,stone)
   for(const [z,t,e,k] of [[.1,2.1,1.2,'sill'],[2.2,.68,1.7,'pale'],[h-2.4,.69,1.4,'shade'],[h-1.6,1.6,2.1,'trim']])
    box(x,y,z,w+e,d+e,t,k)
   for(let i=1;i<levels;i++)box(x,y,2.12+i*(h-5)/levels,w+.71,d+.71,.61,'ashlar')
   for(const j of [0,1,2,3]){
    const span=j%2?d:w
    face(x,y,span,j%2?w:d,h,levels,j*pi/2,span===long,stone)
   }
   if(flat){
    box(x,y,h,w,d,.63,'slate')
    for(const s of [-1,1]){
     box(x,y+s*(d-1)/2,h,w,1,2,'ashlar')
     box(x+s*(w-1)/2,y,h,1,d,2,'ashlar')
    }
    return
   }
   const rise=Math.min(26,short*.38)
   peak(x,y,h,long,short,rise,'slate',axis)
   box(x,y,h+rise-.4,long,1.7,1.2,'bronze',axis)
   for(const s of [-1,1]){
    const end=s*long/2
    peak(...at(end,0,h),2,short+1,rise+1.5,'trim',axis)
    window(...at(end+s*1.05,0,h+1),short*.16,rise*.63,'glass',axis+s*pi/2)
    finial(...at(end,0,h+rise+1))
    for(const t of [-1,1]){
     box(...at(end,t*short/2,-.4),3.1,3.1,h+2,'ashlar',axis)
     finial(...at(end,t*short/2,h+1.4),3.3,9)
     if(long>=68){
      const X=.31*long*s,Y=.18*short*t
      box(...at(X,Y,h),4,4,rise+5,'ashlar',axis)
      box(...at(X,Y,h+rise+4),5,5,1.5,'trim',axis)
      for(const u of [-1,1])box(...at(X+u,Y,h+rise+5),1.22,1.3,2.2,'sill',axis)
     }
    }
    const n=kind==='dorm'?1:Math.max(1,Math.floor(long/43))
    for(let j=0;j<n;j++){
     const u=long*((j+.5)/n-.5),v=s*short/2
     const g=Math.min(23,long/(n*1.7)),r=Math.min(rise*.85,g*.7)
     box(...at(u,v*.71,h),g,short*.32,2.2,'ashlar',axis)
     peak(...at(u,v*.71,h+2),short*.32,g,r,'slate',axis+pi/2)
     peak(...at(u,v*1.03,h+1),2,g+1,r+2,'trim',axis+pi/2)
     window(...at(u,v*1.03+s*1.08,h+1),g*.31,r*.68,'glass',axis+(s<0?0:pi))
     finial(...at(u,v*1.03,h+r+2.5),1.35,4)
    }
   }
  }
  function scaffold(level){
   for(const s of [-1,1]){
    for(let x=-w/2;x<=w/2;x+=12)box(x,s*(d/2+3),0,.53,.53,level+3,'timber')
    for(let y=-d/2;y<=d/2;y+=12)box(s*(w/2+3),y,0,.53,.53,level+3,'timber')
    for(let z=4;z<=level;z+=10){
     box(0,s*(d/2+3),z,w+8,4,.52,'timber')
     box(s*(w/2+3),0,z,4,d+8,.52,'timber')
    }
   }
  }
  function works(){
   const level=state==='base'?2:state==='second'?25:state==='third'?40:b.floors*11.6
   box(0,0,-.3,w+14,d+14,.25,'soil')
   for(const s of [-1,1]){
    box(0,s*(d/2-1.5),0,w,3,level,'ashlar')
    box(s*(w/2-1.5),0,0,3,d,level,'wall')
   }
   if(state!=='base'){
    for(let z=7;z<=level;z+=12){
     for(let x=-w/2+6;x<w/2;x+=13)for(const s of [-1,1])box(x,d/2*s,z,6,.2,7,'shade')
     for(let y=-d/2+6;y<d/2;y+=13)for(const s of [-1,1])box(w/2*s,y,z,.2,6,7,'shade')
    }
    for(let x=-w/2+1;x<w/2;x+=8)box(x,0,level,1,d,1,'timber')
    scaffold(level)
   }
  }
  function tower(x,y,width,depth,h){
   const cap=h-11
   box(x,y,0,width,depth,cap,'ashlar')
   for(const z of [6,cap*.47,cap-27,cap-24,cap-6,cap-2])box(x,y,z,width+2,depth+2,1.2,'trim')
   for(let j=0;j<4;j++){
    const a=j*pi/2,at=frame(x,y,a),v=-(j%2?width:depth)/2
    for(const u of [-5,5])window(...at(u,v,cap-23),6,15,'glass',a)
    window(...at(0,v,cap*.47+4),9,17,'glass',a)
    window(...at(0,v,.7),11,21,'door',a)
    for(const u of [-9,-3,3,9])box(...at(u,v,cap),3,2,2.4,'trim',a)
   }
   for(const s of [-1,1])for(const t of [-1,1]){
    const u=x+s*(width/2-1),v=y+t*(depth/2-1)
    box(u,v,0,4,4,cap+1,'wall')
    finial(u,v,cap,4.7,h-cap)
   }
  }
  function campusGround(){
   const early=state==='early',mature=state==='mature'
   const strip=(x,y,w,d,key,z=-.15)=>box(x,y,z-.31,w,d,.31,key)
   strip(1739,980,845,1290,early?'soil':'lawn',-.42)
   strip(2300,319,4080,39,'road',-.23)
   for(const x of [1300,2180,2625,3068,3507,3951])strip(x,969,33,1337,'road',-.25)
   for(const y of [980,1644])strip(2200,y,2630,33,'road',-.22)
   for(const s of [-1,1]){
    strip(1739+s*414,979,9,1268,'path')
    strip(1740,980+628*s,824,8,'path')
    strip(1740,980+27*s,822,7,'path')
   }
   // The long walks were boards on the wet original site. The radial
   // walks and green are inferred from the 1914 aerial and 1919 plan.
   if(early){
    strip(1441,661,9,606,'timber')
    strip(1493,887,297,9,'timber',-.13)
    for(let i=0;i<35;i++)box(1454+i*3.1,520,-.42,2.5,20,1.3,'timber')
   }else{
    for(const [x,y,l,r] of [[1440,679,10,567],[2064,680,10,556],[1736,683,14,539],
     [1740,871,646,12],[1740,1100,767,12],[1736,1354,13,673],[1740,1340,748,9],[1740,487,632,9]])
     strip(x,y,l,r,'path',-.15+(x%7)*.004)
    for(const side of [-1,1])box(1736+side*163,1067,-.32,331,10,.21,'path',side*.13)
    for(let i=0;i<36;i++){
     const a=i*pi/18
     box(1736+96*cos(a),986+96*sin(a),-.31,18,12,.223,'path',a+pi/2)
    }
   }
   for(let i=0;i<64;i++){
    const x=1400+i%16*43.3,y=[920,1034,1124,839][i>>4]+5*sin(14*i)
    if(Math.abs(x-1736)<32||Math.abs(x-1440)<14||i%7===0)continue
    const h=(early?6:mature?28:12)*(1+.24*sin(i*71))
    box(x,y,-.5,1.1,1.1,h*.85,'timber')
    taper(x,y,h*.54,2,2,h*.48,h*.61,h*.61,'leaf',i)
    taper(x,y,h*1.02,h*.61,h*.61,h*.54,2,2,i%3?'leaf':'lawn',i)
   }
  }
  if(id==='ground')campusGround()
  else if(['base','second','third','shell'].includes(state))works()
  else if(id==='harper'||id==='chapel')universityLandmark(b,{box,taper,peak,window})
  else if(id==='mitchell')tower(0,0,w,d,127.25)
  else if(id==='gym'){
   const reduced=state==='partial'
   hall(0,reduced?-48:0,w,reduced?154:d,1,'brick',17)
   // The temporary gym's roof hung below its exposed timber trusses.
   for(const s of [-1,1]){
    for(const h of [18,22])box(s*48,reduced?-48:0,h,1.3,reduced?154:250,.85,'timber')
    for(let j=-125;j<(reduced?22:122);j+=10){
     const x=s*48
     polygon('timber',[x,j,18],[x,j+1,18],[x,j+6,22],[x,j+5,22])
     polygon('timber',[x,j+5,22],[x,j+6,22],[x,j+10,18],[x,j+9,18])
    }
   }
  }else if(id==='cobbGate'||b.kind==='bridge'){
   const h=id==='cobbGate'?27:16
   box(0,0,h-2,w,d,3,'sill')
   box(0,0,h,w,d,4,'ashlar')
   for(let j=0;j<=4;j++){
    if(j===2)continue
    const x=(w-5)*(j/4-.5)
    box(x,0,0,5,d,h,'wall')
    finial(x,-d/2,h+4,2,6)
   }
   for(const s of [-1,1]){
    const x=s*w*.23
    for(let i=0;i<6;i++)box(x-s*i*1.1,0,h-11+i*1.5,2,d,9-i*1.4,'trim')
    if(id==='cobbGate')tower(x,0,10,d,59)
   }
  }else if(id==='field'){
   box(0,0,-.6,w,d,.32,'lawn')
   for(const s of [-1,1]){
    box(0,s*d/2,-.3,w,1,6,'timber')
    box(s*w/2,0,-.3,1,d,6,'timber')
   }
   if(state==='track')for(let i=0;i<48;i++){
    const a=i*pi/24
    box(160*cos(a),220*sin(a),-.4,31,15,.24,'soil',Math.atan2(220*cos(a),-160*sin(a)))
   }
  }else if(id==='stagg'){
   box(302,0,-.59,502,590,.31,'lawn')
   for(let i=0;i<23;i++)box(-47+i*4.1,0,-.4,4.16,480,48-i*2,'sill')
   for(let i=-12;i<=12;i++)box(-49,i*19,.1,4,4,46,'ashlar')
   for(const s of [-1,1])box(-41,s*230,0,17,23,57,'ashlar')
  }else{
   const clinic=/^(billings|roberts|lyingIn)/.test(id)
   hall(0,0,w,d,b.floors,clinic?'flat':b.kind,b.height)
   if(id==='billings')for(const t of [-1,1])tower(36*t,-d/2,19,18,94)
   if(id==='cobb'||id==='snell'||id==='foster'||id==='green'){
    const x=id==='snell'?-w/2:w/2,y=id==='foster'?-d/2:d/2
    const h=b.floors*13.3+15
    box(x,y,0,9,9,h,'ashlar')
    for(let i=7;i<h-7;i+=13)window(x,y-4.5,i,3.3,7)
    taper(x,y,h,11,11,17,0,0,'slate')
   }
   if(id==='ryerson'){
    box(0,0,43,70,49,15,'ashlar')
    box(0,0,58,72,51,1.7,'sill')
    for(let i=-2;i<=2;i++)window(i*12,-24.5,46,7,10)
   }
   if(id==='botany')peak(0,0,66,69,20,8,'glass',pi/2)
   if(id==='plant'){
    taper(-w*.33,0,0,18,18,171,10,10,'brick')
    box(-w*.33,0,171,12,12,4,'shade')
   }
   if(id==='international')tower(0,-d/2+16,40,36,161)
   if(id==='rosenwald')tower(0,-d/2,27,25,80)
   if(state==='roofed')scaffold(b.floors*13)
  }
  for(const [i,{p,c}] of surfaces.entries()){
   if(!p.length)continue
   const geo=new T.BufferGeometry()
   geo.setAttribute('position',new T.Float32BufferAttribute(p,3))
   geo.setAttribute('color',new T.Uint8BufferAttribute(c,3,true))
   geo.computeVertexNormals()
   const mesh=new T.Mesh(geo,i?glazing:masonry)
   mesh.name=node.name+(i?'_Lights':'_Fabric')
   mesh.castShadow=!i
   mesh.receiveShadow=true
   node.add(mesh)
  }
  return node
 }
 // Keep only the current form of each structure. A switch within the fair
 // normally changes just one or two buildings. Reuse all unchanged meshes.
 function select(phase){
  const visible=[]
  for(const b of buildings){
   const state=b.stages[phase.id],last=cache.get(b.id)
   if(last?.userData.stage!==state){
    if(last){
     group.remove(last)
     for(const m of last.children)m.geometry.dispose()
     cache.delete(b.id)
    }
    if(state){
     const next=build(b,state)
     group.add(next)
     cache.set(b.id,next)
    }
   }
   if(state)visible.push([b.id,state])
  }
  group.userData.period=phase.id
  group.userData.buildings=visible
  group.visible=true
 }
 function light(name){
  glazing.emissive.set(0xffc274).multiplyScalar(name==='night'?.64:name==='dusk'?.22:0)
 }
 select(FAIR.history.phases.find(p=>p.id===FAIR.history.default))
 return {select,light}
}

// 1919 Official Guide, pp. 86–89, 92: https://archive.org/details/universityofchic00univ/page/86/mode/2up
// Elevations and surviving details: https://architecture.uchicago.edu/locations/william_rainey_harper_memorial_library/
// https://architecture.uchicago.edu/locations/rockefeller_memorial_chapel/
// Bay spacing, stone courses, tracery and pinnacles are approximations.
function universityLandmark(b,k){
 const {box,taper,peak}=k,pi=Math.PI,sides=[-1,1]
 // Positive relief projects outwards from the selected wall.
 function face(x,y,a){
  const c=Math.cos(a),s=Math.sin(a)
  const pt=(u,v)=>[x+c*u+s*v,y+s*u-c*v]
  const slab=(u,v,z,w,d,h,key)=>box(...pt(u,v),z,w,d,h,key,a)
  const arch=(u,z,w,h,key='glass')=>k.window(...pt(u,0),z,w,h,key,a)
  function sash(u,z,w,h,n){
   slab(u,.18,z,w,.48,h,'shade')
   slab(u,.43,z+.4,w-.8,.18,h-.8,'glass')
   for(let i=1;i<n;i++)slab(u+w*(i/n-.5),.63,z,.34,.31,h,'sill')
   slab(u,.58,z+h*.62,w,.36,.33,'trim')
   slab(u,.55,z-.54,w+1,.95,.61,'sill')
  }
  return {slab,arch,sash}
 }
 if(b.id==='harper'){
  // The 140 × 53 ft reading room occupies the upper storey. Its seven
  // bays face both the Midway and Harper Court.
  box(0,0,-.7,148,60,78,'wall')
  peak(0,0,77,148,61,11,'slate')
  box(0,0,87.6,149,1.3,1.2,'bronze')
  for(const side of sides){
   const {slab,arch,sash}=face(0,side*30,side>0?pi:0)
   for(const h of [4,21,39,75])slab(0,.5,h,148,1.5,1,'sill')
   for(let i=-3;i<=3;i++){
    const x=i*20
    if(!i&&side>0)arch(x,1,11,18,'door')
    else sash(x,7,12,11,4)
    sash(x,24,12,11,4)
    arch(x,42,14,30)
    slab(x,.45,54,13,1,.74,'sill')
    slab(x,.4,78,4.5,2,2.7,'trim')
   }
   for(let i=-70;i<=70;i+=20){
    slab(i,1.1,0,3.8,2.6,40,'ashlar')
    slab(i,1.4,39,4.3,2.9,1.2,'trim')
    slab(i,.7,40,2.2,1.7,34,'ashlar')
    slab(i,.7,74,3,2,6,'pale')
   }
  }
  for(const side of sides){
   const x=99*side
   box(x,0,-.7,54,72,110,'wall')
   for(const z of [4,33,54,102,108])box(x,0,z,56,74,1.1,'sill')
   box(x,0,109,51,69,1.5,'slate')
   for(const i of [0,1,2,3]){
    // Inward walls meet the pitched roof of the reading room.
    if((side===1&&i===3)||(side===-1&&i===1))continue
    const a=i*pi/2,L=i%2?72:54,t=i%2?27:36
    const {arch,slab,sash}=face(x+Math.sin(a)*t,-Math.cos(a)*t,a)
    for(const u of sides){
     const j=u*L*.195
     if(i===2&&u===1)arch(j,1,13,18,'door')
     else sash(j,7,13,11,4)
     sash(j,21,13,10,4)
     for(const du of [-6,-3,0,3,6])arch(j+du,36,2.1,10)
     arch(j,58,15,33)
     slab(j,.56,70,14,1,.8,'sill')
     slab(j,1,110,3,2,5,'trim')
     taper(x+Math.cos(a)*j+Math.sin(a)*t,Math.sin(a)*j-Math.cos(a)*t,115,2.5,2.5,10,.25,.25,'pale')
    }
    slab(0,.9,0,2.8,2.2,106,'ashlar')
    for(let j=5;j<L-2;j+=7)slab(j-L/2,0,109,3.6,2.4,3,'trim')
   }
   for(const u of sides)for(const v of sides){
    const X=x+u*27.25,Y=v*35.75
    box(X,Y,-.6,9,9,68,'ashlar')
    taper(X,Y,67,9.5,9.5,5,5,5,'trim')
    box(X,Y,72,4.8,4.8,37,'ashlar')
    box(X,Y,108,8.4,8.4,4,'sill')
    box(X,Y,112,6,6,14,'shade')
    for(const i of sides)for(const j of sides)box(X+i*3,Y+j*3,112,1.4,1.4,14,'pale')
    box(X,Y,125.7,8,8,2.3,'trim')
    // The eastern lanterns have pointed caps. The western ones are crenellated.
    if(side>0)taper(X,Y,128,8,8,7,.6,.6,'ashlar')
    else for(const i of sides)for(const j of sides)box(X+3*i,Y+3*j,128,1.7,1.7,2.8,'pale')
   }
  }
  return
 }
 // 265 × 102 ft, 207 ft tower. https://www.rockefeller.uchicago.edu/the-spaces/rockefeller-architecture/
 // Goodhue's chapel. The long axis runs north from 59th Street. The
 // carillon stands against the east transept, off the axis of the nave.
 const x=-5
 box(x,-8.75,-.7,52,239.5,80,'wall')
 peak(x,-8.75,79,239.5,52,13,'slate',pi/2)
 box(x,-8.75,91.6,1.2,238.5,1,'bronze')
 for(const s of sides){
  const X=x+s*26,a=s*pi/2
  const {arch,slab}=face(X,0,a)
  for(const y of [-86,-47,-8,81])arch(y*s,27,30,46)
  slab(-8.75*s,.4,76,238.5,1.5,1.7,'trim')
  slab(-50*s,3,0,137,6,23,'ashlar')
  for(const y of [-106,-67,-28,11,62,101]){
   box(X+2*s,y,-.6,9,5,31,'ashlar')
   taper(X+2*s,y,30,10,5.8,8,5,4,'sill')
   box(X+s,y,38,4.8,4,30,'ashlar')
   taper(X+s,y,68,5,4.4,6,2,2,'trim')
  }
  for(const y of [-86,-47,-8]){
   const low=face(X+6*s,y,a)
   for(const u of [-10,0,10])low.sash(u,9,5,8,2)
  }
 }
 // South portal, west transept and stepped northern choir.
 for(const [X,Y,a] of [[x,-128.5,0],[-47,40,-pi/2],[x,128.5,pi]]){
  const main=Y<0
  if(X===-47){
   box(-37.5,Y,-.6,19,39,63,'wall')
   peak(-37.5,Y,62,20,40,16,'slate')
  }else if(!main)box(x,118.25,-.6,44,20.5,73,'wall')
  const {slab,arch}=face(X,Y,a)
  arch(0,main?26:25,main?32:24,main?46:36)
  arch(0,1,main?17:10,main?20:14,'door')
  slab(0,1,main?22:16,main?26:16,2.8,1.8,'trim')
  if(main){
   peak(x,Y,77,3,54,18,'ashlar',pi/2)
   for(let i=-5;i<=5;i++)slab(i*4,1.5,77,1.35,.67,14-2*Math.abs(i),'shade')
  }
  for(const s of sides){
   const r=(main?26:18)*s,X1=X+Math.cos(a)*r,Y1=Y+Math.sin(a)*r
   box(X1,Y1,-.7,8,8,38,'ashlar')
   taper(X1,Y1,37,8,8,7,5,5,'sill')
   const top=main?88:68
   box(X1,Y1,44,5,5,top-44,'ashlar')
   box(X1,Y1,top,6,6,1,'trim')
   box(X1,Y1,top+1,4.8,4.8,6,'glass')
   for(const u of sides)for(const v of sides)box(X1+u*2.3,Y1+v*2.3,top,1,1,7,'pale')
   taper(X1,Y1,top+7,6.5,6.5,6,.3,.3,'slate')
  }
 }
 box(34,-104,-.6,26,17,19,'ashlar')
 peak(34,-104,18,26,18,6,'slate')
 k.window(34,-112.5,1,10,15,'door')
 const tx=30,ty=39
 box(tx,ty,-.7,34,35,199,'wall')
 for(const z of [5,80,112,172,196])box(tx,ty,z,35.3,36.3,1.3,'sill')
 peak(tx,ty,198,34,35,4,'slate')
 for(const i of [0,1,2,3]){
  const a=i*pi/2,t=i%2?17:17.5
  const {slab,arch}=face(tx+Math.sin(a)*t,ty-Math.cos(a)*t,a)
  if(i===1){
   arch(0,1,8,18,'door')
   arch(0,28,19,48)
  }
  for(const u of [-4.5,4.5]){
   arch(u,118,6,47,'shade')
   for(let j=0;j<10;j++)slab(u,.61,120+j*4,5.8,.9,1.35,'slate')
   slab(u,.6,132,6.4,1.5,2,'sill')
   arch(u,177,6,16,'shade')
   for(let j=0;j<4;j++)slab(u,.65,178+j*3,6,1.1,.85,'trim')
  }
  slab(0,.7,112,2.1,2,61,'ashlar')
 }
 for(const s of sides)for(const t of sides){
  const X=tx+s*16,Y=ty+t*17
  box(X,Y,-.65,9.6,10,77,'ashlar')
  taper(X,Y,76,10,10,10,7,7,'sill')
  box(X,Y,86,7,7,28,'ashlar')
  taper(X,Y,114,7,7,12,5.8,5.8,'sill')
  box(X,Y,126,5.8,5.8,74,'ashlar')
  box(X,Y,199,7,7,2,'trim')
  taper(X,Y,201,7,7,6,4,4,'ashlar')
 }
}
