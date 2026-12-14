// ML-AVENUE, P2-007, P2-010 and D1 p.224. Period feet.
// The central aisle has overhead drops. Place the documented standing
// lamps in the secondary aisles. Spacing, details and heights are estimates.
function buildAvenue({T,box,drum,put,mats,separate=(_,build)=>build()},m){
 const [x,y]=m.center,pi=Math.PI,sides=[-1,1]
 // Contact shading under furniture, baked into a handful of quads so
 // moving between graphics presets preserves depth cues in the hall.
 const canvas=document.createElement('canvas')
 canvas.width=canvas.height=128
 const shadowInk=canvas.getContext('2d'),shade=shadowInk.createImageData(128,128)
 for(let i=0;i<128*128;i++){
  const u=(i%128-63.5)/64,v=((i>>7)-63.5)/64
  const d=Math.pow(u**4+v**4,.25)
  shade.data.set([31,14,5,143*Math.max(0,1-d*d)**2],4*i)
 }
 shadowInk.putImageData(shade,0,0)
 const map=new T.CanvasTexture(canvas)
 map.colorSpace=T.SRGBColorSpace
 mats.floorShade=new T.MeshBasicMaterial({name:'floorShade',map,transparent:true,depthWrite:false})
 const contact=(e,n,w,d,h=.05)=>put(new T.PlaneGeometry(w,d).rotateX(-pi/2),e,n,h,'floorShade')
 for(const [e,n] of m.benches)contact(e,n,9.6,19)
 for(const a of sides){
  for(const b of sides)contact(x+a*25,y+b*25,28,28)
  for(const v of [26.42,35.87,45.32])contact(x+25+v,y-125+a*7.92,15,9,.09)
  for(const v of [19,41])contact(x+25+v,y-602+a*10,10,14)
  for(const v of [14,38,62])contact(x+25+v,y+258+a*32,13,21)
 }
 contact(x+69,y-602,8,8)
 contact(x+80,y+258,19,40)
 contact(x+73,y-125,15,14,.09)
 contact(x,y+400,22,54)
 // Open bentwood hoops and crossed splats. Keep the returning seat rails
 // continuous and use low section counts on the repeated wooden rods.
 function wood(e,n,s,p,q,r=.056){
  const a=new T.Vector3(p[0]*s,p[2],-p[1]),b=new T.Vector3(q[0]*s,q[2],-q[1])
  const d=b.clone().sub(a)
  const g=new T.CylinderGeometry(r,r,d.length(),5,1,true)
  g.applyQuaternion(new T.Quaternion().setFromUnitVectors(new T.Vector3(0,1,0),d.normalize()))
  put(g,e+(a.x+b.x)/2,n-(a.z+b.z)/2,(a.y+b.y)/2,'oak')
 }
 for(const [e,n] of m.benches){
  for(const s of sides){
   for(const p of [.36,1.85]){
    box(e+p*s,n,1.36,.16,10.92,.16,'oak')
    box(e+p*s,n,.6,.08,10.7,.09,'umber')
   }
   for(let i=0;i<6;i++){
    const v=n+(i-2.5)*1.82
    box(e+1.11*s,v,1.5,1.72,1.79,.11,'oak')
    box(e+1.11*s,v,1.605,1.49,1.5,.034,'soffit')
    for(const j of sides){
     const u=j*.7
     wood(e,v,s,[.41,u,0],[.22,u,2.97],.071)
     wood(e,v,s,[1.93,u,0],[1.79,u,1.53],.071)
     wood(e,v,s,[.32,u,.64],[1.9,u,.64])
     wood(e,v,s,[.31,u*.83,1.61],[.19,-u*.69,3.39],.05)
    }
    put(new T.TorusGeometry(.7,.069,5,10,pi).rotateX(-s*.07),e+.22*s,v,2.96,'oak',pi/2)
   }
  }
 }
 for(const s of sides)for(const v of [-576,-288,288,576]){
  const a=x+s*97,b=y+v
  for(const [z,r,h,t,key] of [[0,1.09,.67,1.09,'iron'],[.67,.85,.32,.68,'gilt'],[.99,.62,3,.36,'bronze'],
   [3.99,.51,.45,.47,'gold'],[4.44,.31,11,.19,'iron'],[15.44,.3,.9,.76,'gilt'],[16.34,.51,1.74,.97,'bulb'],[18.08,1.49,.7,.21,'iron']])
   drum(a,b,z,r,h,key,t,10)
 }
 // Pairs of cables and opaque caps with glass pendants, visible at
 // the near edge of the color plate. The wires return to the roof.
 for(const s of sides)for(let j=1;j<=7;j++){
  const b=y+s*j*96
  for(const k of sides)box(x,b+k*.27,33,47,.058,.065,'bronze')
  for(const k of sides){
   const a=x+k*23.43
   box(a,b,33,.11,.12,j===7?53:168,'iron')
   for(const q of sides)box(a+q*.63,b,31.16,.09,.15,1.94,'iron')
   drum(a,b,30.71,.7,1.12,'iron',.58,10)
   drum(a,b,30.62,.7,.19,'gold',.7,10)
   drum(a,b,29,.108,1.62,'iron',.108,7)
   drum(a,b,28.34,1.06,.68,'bronze',.3,12)
   put(new T.SphereGeometry(1.01,12,7),a,b,27.93,'lantern')
  }
 }
 // The striped festoons and 44-star banners are a reading of ML-AVENUE.
 // Tessellate the hanging fabric for a shallow sag and a folded silhouette.
 const flag=document.createElement('canvas')
 flag.width=704;flag.height=416
 const ctx=flag.getContext('2d')
 for(let i=0;i<13;i++){ctx.fillStyle=i%2?'#fff0d4':'#a22d32';ctx.fillRect(0,i*32,704,32)}
 ctx.fillStyle='#253759';ctx.fillRect(0,0,306,224)
 ctx.fillStyle='#fff8de'
 for(let r=0;r<6;r++){
  const count=r===0||r===5?8:7
  for(let j=0;j<count;j++){
   ctx.beginPath()
   for(let k=0;k<10;k++){
    const a=pi*k/5,radius=k%2?4.3:10
    ctx.lineTo((j+.5)*306/count+Math.sin(a)*radius,(r+.5)*224/6-Math.cos(a)*radius)
   }
   ctx.fill()
  }
 }
 const colors=new T.CanvasTexture(flag)
 colors.colorSpace=T.SRGBColorSpace
 mats.union=new T.MeshStandardMaterial({name:'union',map:colors,side:T.DoubleSide,roughness:.86})
 for(const s of sides)for(let i=0;i<4;i++){
  const v=y+s*(144+i*144)
  const g=new T.PlaneGeometry(25,42,26,8),p=g.attributes.position,uv=g.attributes.uv
  for(let j=0;j<p.count;j++){
   const u=uv.getX(j),f=uv.getY(j)
   p.setZ(j,Math.sin(u*8*pi+f)*(.56+1.1*(1-f)))
   uv.setXY(j,1-f,1-u)
  }
  g.computeVertexNormals()
  put(g,x,v,105,'union')
  box(x,v,126,29,.6,.57,'gold')
  for(const a of sides)box(x+12.5*a,v,126,.09,.09,i===3?55:77,'iron')
 }
 // Drapery runs between adjacent trusses. The 3-D folds retain their
 // outline in a low-angle view or a shot from the upper gallery.
 for(let i=-13;i<13;i++){
  const n=y+48*i
  for(const side of sides)for(const central of [true,false]){
   const span=central?49:51,h=central?197:158
   const g=new T.PlaneGeometry(1,1,12,10),p=g.attributes.position,uv=g.attributes.uv
   for(let j=0;j<p.count;j++){
    const u=uv.getX(j),v=uv.getY(j),droop=4*u*(1-u),fold=Math.sin(12*pi*v+.6*Math.cos(2*pi*u))
    const a=central?v*span:125+v*span
    // Carry the last bays down with the hipped ends under the promenade.
    const drop=central?Math.max(0,Math.abs(n-y+48*u)-530)*.39:0
    const z=h-drop-(central?7:20)*v-(central?10:16)*droop+.51*fold
    p.setXYZ(j,side*a,z,-48*u-.23*fold*droop)
    uv.setXY(j,.48+.5*v,central?u+.054*v*(1-v)*droop:v)
   }
   g.computeVertexNormals()
   put(g,x,n,0,'union')
  }
 }
 // WI-304 describes each corona as a walkable lamp trimmer's gallery.
 // The iron deck, rails and ladders are a reconstruction in the 48 ft bays.
 separate('Manufactures_Coronas',()=>{
  const truss=n=>y+48*Math.round((n-y)/48)
  const chord=u=>203.9-.1*(u-16)
  for(const {e,n,h,r} of naveCoronas(m.center)){
   const deck=h+1.65
   const section=[[r-4.16,-.35],[r+.16,-.35],[r+.16,0],[r-4.16,0],[r-4.16,-.35]]
   put(new T.LatheGeometry(section.map(([a,b])=>new T.Vector2(a,b)),64),e,n,deck,'iron')
   for(const radius of [r-4,r]){
    put(new T.TorusGeometry(radius,.095,4,64).rotateX(pi/2),e,n,deck+3,'bronze')
    for(let j=0;j<16;j++){
     const a=2*pi*j/16
     box(e+radius*Math.cos(a),n+radius*Math.sin(a),deck,.13,.13,3,'iron')
    }
   }
   // Four ties run to the lower chords clear of the elevator shafts.
   const u=r*Math.SQRT1_2,rise=chord(u)-deck
   for(const s of sides)for(const t of sides){
    const b=n+t*u,run=truss(b)-b
    const tie=new T.BoxGeometry(.19,Math.hypot(run,rise),.19).rotateX(-Math.atan2(run,rise))
    put(tie,e+s*u,b+run/2,deck+rise/2,'iron')
   }
   const b=truss(n),a=Math.sqrt((r-3)**2-(b-n)**2),height=chord(a)-deck
   for(const s of sides)box(e+a+s*.83,b,deck,.15,.15,height,'iron')
   for(let z=1;z<height;z+=1.24)box(e+a,b,deck+z,1.65,.12,.12,'iron')
  }
  for(const [e,n,h] of naveGlobes(m.center)){
   put(new T.CylinderGeometry(.16,.42,.97,6,1,true),e,n,h+.96,'bronze')
   put(new T.SphereGeometry(.67,6,4),e,n,h,'opal')
  }
 })
}

// WI-304–305 fix the diameters, level and lamp totals. RA-TOWER places the
// northernmost corona over the lifts. Infer the pitch and divide each pair
// of rings to keep the globe spacing close to 4½ ft on both circuits.
function naveCoronas([e,n]=[65,1138.5]){
 return [-400,-200,0,200,400].map(offset=>({
  e,n:n+offset,h:140,r:offset?30:37.5,outer:offset?42:54,inner:offset?36:48
 }))
}

// Absolute feet in the same order for the physical lamps and night halos.
function naveGlobes(center){
 const lamps=[]
 for(const {e,n,h,r,outer,inner} of naveCoronas(center)){
  for(const [radius,count,phase] of [[r,outer,0],[r-4,inner,.5]]){
   for(let j=0;j<count;j++){
    const a=2*Math.PI*(j+phase)/count
    lamps.push([e+radius*Math.cos(a),n+radius*Math.sin(a),h])
   }
  }
 }
 return lamps
}

// Four inline Otis elevators. The symbols on ML-GROUND are scaled from
// the printed plan. D1 p.238 confirms the count but gives no machinery
// drawing. All shaft framing, gates, cage positions and signs are scenic.
function buildLifts({T,box,put,drum,facade},m,lettering){
 const x=m.center[0],y=m.center[1]+400,sides=[-1,1],pi=Math.PI
 const beam=(a,b,c,d,e,f,w,key='iron')=>{
  const span=new T.Vector3(d-a,f-c,b-e)
  const g=new T.BoxGeometry(w,span.length(),w)
  g.applyQuaternion(new T.Quaternion().setFromUnitVectors(new T.Vector3(0,1,0),span.normalize()))
  put(g,x+(a+d)/2,y+(b+e)/2,(c+f)/2,key)
 }
 box(x,y,0,10.2,33,.45,'stone')
 for(const s of sides){
  const a=x+s*4.7
  for(let j=-2;j<=2;j++){
   const n=y+8*j
   box(a,n,0,.53,.49,220,'iron')
   box(a+s*.23,n,0,.16,.8,220,'bronze')
   box(a,n,0,.94,.95,2.1,'bronze')
   for(const h of [2.1,9.3,12.6,16])box(a,n,h,1,1,.32,'gilt')
  }
  for(let j=0;j<=12;j++){
   const z=16*j
   box(a,y,z,.62,32.57,.65,'iron')
   box(x,y+s*16,z,9.51,.56,.66,'iron')
   if(!j)continue
   const top=Math.min(208,z+16)
   beam(-4.6,s*16,z,4.6,s*16,top,.25)
   beam(4.6,s*16,z,-4.6,s*16,top,.25)
   for(const k of sides){
    beam(4.7*s,0,z,4.7*s,k*16,top,.24)
    beam(4.7*s,0,top,4.7*s,k*16,z,.24)
   }
  }
  const angle=-s*pi/2
  const sign=lettering(facade(a+s*.69,y,angle).place,angle)
  box(a+s*.37,y,10.2,.59,32.7,2.92,'oak')
  for(const h of [10,13.12])box(a+s*.44,y,h,.67,33,.24,'gold')
  sign('OTIS  ·  ELECTRIC ELEVATORS',0,0,11.68,27.7,2.4)
  for(const n of [-12,-4,4,12]){
   const b=y+n
   // Scissor gates and the open end screen.
   box(a,b,.44,.32,7.32,2.6,'bronze')
   for(const z of [2.85,8.9,9.7])box(a,b,z,.41,7.62,.21,'gilt')
   for(let j=-3;j<=3;j++){
    box(a,b+j,2.94,.13,.12,6.61,'iron')
    for(const t of sides)beam(4.7*s,n+j-.48*t,3,4.7*s,n+j+.48*t,8.94,.063,'gilt')
   }
   box(x+s*3.95,b,1,.09,.1,207,'bronze')
  }
  box(x,y+s*16,.4,9.18,.4,2.44,'bronze')
  for(let j=-7;j<=7;j++)box(x+j*.57,y+s*16,2.84,.14,.17,13.11,'iron')
  for(const z of [2.85,9.4,13])box(x,y+s*16,z,9.74,.41,.22,'gilt')
  const label=lettering(facade(x,y+s*16.46,s===1?pi:0).place,s===1?pi:0)
  box(x,y+s*16,9.76,9.35,.88,3.24,'oak')
  label('TO ROOF',0,0,11.36,8.79,2.36)
 }
 for(const [i,[e,n]] of m.lifts.entries()){
  const h=[.5,78,145,.5][i]
  for(const z of [0,2.28,8.93,9.6])box(e,n,h+z,7.61,7.33,.3,z===2.28?'gilt':'oak')
  for(const s of sides){
   box(e+3.67*s,n,h+.24,.23,7.3,2.05,'velvet')
   box(e,n+3.53*s,h+.24,7.3,.21,2.05,'velvet')
   for(const j of [-3.52,0,3.52])box(e+j,n+s*3.51,h+2.52,.22,.22,6.55,'gilt')
   box(e+3.69*s,n,h+2.52,.2,.2,6.55,'gilt')
   box(e+s*.36,n,h+9.86,.115,.12,208-h-9.86,'bronze')
   box(e,n+s*3.51,h+9,7.41,.21,.88,'gilt')
   put(new T.CylinderGeometry(1.52,1.52,.37,16).rotateX(pi/2),e,n+s*.7,208,'bronze')
  }
  drum(e,n,h+8.23,.93,.65,'bulb',.47,12)
 }
 box(x,y,211,11.1,33,1.24,'iron')
}
