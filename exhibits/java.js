// The Java village. Feet from the middle of its Midway frontage.
// BF-847 gives a frontal view of the stage, not a measured floor plan.
// DC-N93 documents the instruments in a different architectural setting.
function javaExhibit({T,put,at,heading,block,post,face,rect,line,disk,title,both,pi,beam,cap}){
 const {sin,cos}=Math
 // Flat strips and small solids share the street-front mesh batches.
 function stick(x,d,z,u,v,h,r,key){
  const a=new T.Vector3(x,d,z),b=new T.Vector3(u,v,h)
  const axis=b.clone().sub(a).normalize()
  const m=axis.clone().cross(Math.abs(axis.z)<.9?new T.Vector3(0,0,1):new T.Vector3(1,0,0)).setLength(r)
  const n=axis.clone().cross(m).setLength(r)
  const section=o=>[[-1,-1],[1,-1],[1,1],[-1,1]].map(([i,j])=>[
   o.x+i*m.x+j*n.x,o.z+i*m.z+j*n.z,o.y+i*m.y+j*n.y])
  const A=section(a),B=section(b)
  for(let i=0;i<4;i++)face(d,key,A[i],A[(i+1)%4],B[(i+1)%4],B[i])
  face(d,key,...A.reverse())
  face(d,key,...B)
 }
 // Hipped thatch with a shallow skirt, steep crown and raised ridge tips.
 // BC-104 and RM-N179 show how the roof changes pitch and overhangs.
 function straw(x,d,z,w,l,h,turn=false){
  const point=(u,v,j)=>turn?[x-v,z+j,d+u]:[x+u,z+j,d+v]
  const level=(a,b,H)=>[[-a,-b],[a,-b],[a,b],[-a,b]].map(([u,v])=>point(u,v,H))
  const rows=[level(w/2,l/2,-.54),level(w/2,l/2,0),level(.39*w,.24*l,.26*h),level(.285*w,.016*l,h)]
  for(let j=0;j<3;j++)for(let i=0;i<4;i++){
   const k=(i+1)%4,P=rows[j],Q=rows[j+1]
   face(d,j?'soffit':'umber',P[i],P[k],Q[k],Q[i])
   if(!j)continue
   const mix=(p,q,s)=>p.map((v,t)=>v+s*(q[t]-v)+(t===1?.04:0))
   const stride=turn?12:6
   for(let a=0;a<stride;a++){
    const t=(a+.25)/stride
    face(d,a%3?'planks':'umber',mix(P[i],Q[i],t),mix(P[k],Q[k],t),
     mix(P[k],Q[k],t+.016),mix(P[i],Q[i],t+.016))
   }
   const [X,Z,D]=P[i],[U,H,V]=Q[i]
   stick(X,D,Z,U,V,H,turn?.42:.25,'umber')
  }
  face(d,'umber',...rows[3])
  const ridge=(p,q)=>{
   const [X,Z,D]=p,[U,H,V]=q
   stick(X,D,Z,U,V,H,turn?.68:.39,'oak')
  }
  ridge(point(-w*.285,0,h),point(w*.285,0,h))
  for(const k of both)ridge(point(k*w*.285,0,h),point(k*w*.336,0,h+1.64))
 }
 // Bamboo fence and archway described in Bancroft, pp. 847–848.
 for(const k of both){
  block(107*k,1.5,-.25,188,.64,10.25,'planks')
  for(let i=0;i<47;i++){
   const x=k*(15+i*4)
   for(let n=-3;n<=3;n++)rect(x+.53*n,1.11,.05,.11,9.95,n===0?'oak':'soffit')
   if(i%3===0)post(x,1,0,.21,10.45,'umber')
  }
  for(const z of [1,4.7,8.9])block(107*k,.94,z,188,.29,.26,'ivory')
  for(const d of [1.1,6.2]){
   post(13*k,d,-.3,.63,20,'oak')
   for(const z of [1.3,12.7,17])post(13*k,d,z,.71,.53,'gilt')
   beam(13*k,d,11,8*k,d,16,.38,'umber')
  }
 }
 block(0,3.65,15.8,31,6.1,1,'oak')
 block(0,3.65,16.8,30,5.9,4.4,'wine')
 title('JAVANESE VILLAGE',0,.54,17.6,27.8,2.78,'ivory')
 straw(0,3.7,21.2,34,7,4)
 // Raised woven houses. The front row opens inward toward the lane.
 function house(x,d,dir,tall){
  const e=tall?13:11.4
  const panel=(key,offset,...uv)=>face(d,key,...uv.map(([u,z])=>[x+u*dir,z,d-(8.54+offset)*dir]))
  block(x,d,2.06,38,33,.51,'oak')
  block(x,d+dir*3.5,2.57,34,24,e-2.57,'planks')
  for(const k of both)for(const f of both)post(x+k*17,d+f*14,-.3,.29,e+.3,'oak')
  for(let i=0;i<3;i++)block(x,d-dir*(17.9-i*.68),-.2,5.4,1.02,.94+i*.78,'umber')
  // Openings and stepped lozenges from PW-N204. The alternation of
  // plain and patterned panels is visible in the elevated photograph.
  for(let i=-3;i<=3;i++){
   const u=i*4.8
   if(i===0||Math.abs(i)===2){
    const base=i?5.6:2.55
    panel('oak',.06,[u-2,base],[u+2,base],[u+2,10],[u-2,10])
    panel('midnight',.11,[u-1.74,base+.18],[u+1.74,base+.18],[u+1.74,9.69],[u-1.74,9.69])
    if(i)for(let j=-1;j<=1;j++)panel('soffit',.15,[u+j-.08,5.6],[u+j+.08,5.6],[u+j+.08,9.7],[u+j-.08,9.7])
    continue
   }
   for(const z of [4.68,9.02]){
    for(const [a,key] of [[2.12,'umber'],[1.64,'ivory'],[1.09,'soffit'],[.48,'planks']])
     panel(key,.2-a*.075,[u-a,z],[u,z-a],[u+a,z],[u,z+a])
    for(const k of both)for(const m of both){
     const h=u+1.74*k,v=z+1.74*m
     panel('clay',.04,[h-.46,v],[h,v-.46],[h+.46,v],[h,v+.46])
    }
   }
  }
  for(const k of both){
   block(x+k*10,d-dir*15,5,14,.23,.25,'oak')
   for(let i=0;i<7;i++)for(const t of both)
    stick(x+k*(3+2*i),d-dir*15,t===1?2.5:5,x+k*(5+2*i),d-dir*15,t===1?5:2.5,.078,'planks')
  }
  straw(x,d,e,43,37,tall?10:8)
 }
 for(const k of both)for(const [i,x] of [65,113,161].entries())
  for(const d of [24,88,144])house(x*k,d,d===24?-1:1,(d===88)===(i===1))
 // DC-N94 shows very tall decorated poles in the lane.
 for(const k of both){
  const x=32*k
  post(x,43,-.3,.6,28,'umber',.38)
  post(x,43,27,1.04,2.4,'ivory')
  post(x,43,29.4,1.88,3.26,'soffit',.14)
  cap(x,43,32.66,.47,.63,'gold')
 }
 // Long open-sided performance hall. Keep a through aisle 12 feet wide.
 straw(0,109,20,118,84,19,true)
 for(const k of both){
  block(36*k,109,19,1,111,1.5,'oak')
  for(const d of [55,73,91,109,127,145,163]){
   post(36*k,d,-.24,.56,20,'oak')
   post(36*k,d,17.8,.59,1.6,'planks',1.03)
   beam(36*k,d,15,31*k,d,20,.25,'umber')
   if(d>55&&d<163){
    beam(36*k,d,19.2,20*k,d,24.1,.4,'oak')
    beam(20*k,d,24.1,0,d,d===73||d===145?34:38,.33,'oak')
   }
  }
 }
 for(const d of [55,73,91,109,127,145,163]){
  block(0,d,19.42,73,.65,.71,'umber')
  if(d>55&&d<163)beam(0,d,19.9,0,d,d===73||d===145?34:38,.16,'oak')
  post(0,d,17.32,.081,2.31,'bronze')
  post(0,d,16.91,.97,.57,'gilt',.29)
  cap(0,d,16.32,.46,.61,'bulb')
 }
 // BF-847 · bentwood chairs facing the stage. Rounded open backs,
 // wooden seat, legs and crossed back splats, batched by material.
 for(const k of both)for(let row=0;row<10;row++)for(let col=0;col<9;col++){
  const x=k*(7.08+2.3*col),d=69+4.48*row
  face(d,'umber',[x-.77,1.39,d-.75],[x+.77,1.39,d-.75],[x+.77,1.39,d+.75],[x-.77,1.39,d+.75])
  stick(x-.76,d-.72,1.31,x+.76,d-.72,1.31,.09,'oak')
  for(const side of both){
   stick(x+.69*side,d+.69,0,x+.66*side,d+.63,1.39,.075,'oak')
   stick(x+.69*side,d-.68,0,x+.67*side,d-.75,2.67,.08,'oak')
   stick(x+.62*side,d-.74,1.42,x-.58*side,d-.74,2.62,.044,'umber')
  }
  for(let j=0;j<5;j++){
   const a=j*pi/5,b=a+pi/5
   stick(x+.67*cos(a),d-.75,2.67+.57*sin(a),x+.67*cos(b),d-.75,2.67+.57*sin(b),.075,'oak')
  }
 }
 // BF-847. Decorated stage apron, palm and mountain scenery,
 // raised orchestra deck, paired curtained entrances.
 block(0,146,0,72,40,2.55,'oak')
 block(0,146,2.55,72,40,.29,'planks')
 block(0,154,2.84,51,18,1.37,'umber')
 block(0,154,4.21,51,18,.23,'planks')
 for(let i=-15;i<=15;i++){
  const x=2.3*i
  for(const k of both){
   line(x-1.15,125.93,1.26,x,1.26+k*1.04,.14,'gilt')
   line(x+1.15,125.93,1.26,x,1.26+k*1.04,.14,'gilt')
  }
  disk(x,125.9,1.26,.46,'clay',4)
  disk(x,125.86,1.26,.19,'ivory',5)
 }
 block(0,164,2.84,72,.72,17.3,'dayGlass')
 // Layer the painted flats, never a modern photographic panorama.
 for(const [d,key,p] of [
  [163.5,'vault',[17,13,10,12,11,16,19,15,11,12,16]],
  [163.35,'patina',[16,15,12,10,9,10,13,11,10,11,13]],
  [163.2,'leaf',[12,13,11,9,8,8,9,10,7,10,11]],
  [163.05,'grove',[10,8,9,6,6,5,7,6,7,9,8]]
 ]){
  for(let j=0;j<10;j++){
   const x=j*7.2-36
   face(d,key,[x,2.84],[x+7.2,2.84],[x+7.2,p[j+1]],[x,p[j]])
  }
 }
 for(const k of both){
  const x=k*28
  line(x,162.9,3,k*24,16,.81,'oak')
  for(let j=0;j<13;j++){
   const a=j*2*pi/13
   const u=k*24+cos(a)*4,z=16+3*sin(a)*.7
   face(162.8,j%2?'leaf':'elm',[k*24,16],[u,z+1],[u+3*cos(a),z-2],[u,z-.48])
  }
  for(const sign of both){
   post(x+sign*2.91,140,2.84,.22,10,'gilt')
   for(let i=0;i<4;i++)block(x+sign*(1.27+i*.43),140+i%2*.31,2.85,.48,.5,9.4,i%2?'wine':'velvet')
  }
  block(x,140,12.23,6.6,1.13,.53,'oak')
  for(let j=-8;j<8;j++){
   const h=t=>12.77-1.52*cos(pi*t/16)
   face(139.29,'wine',[x+.39*j,h(j)],[x+.39*(j+1),h(j+1)],[x+.39*(j+1),13.06],[x+.39*j,13.06])
   line(x+.39*j,139.25,h(j),x+.39*(j+1),h(j+1),.18,'gilt')
  }
 }
 // Gamelan. The low carved frames, gongs with central bosses,
 // paired drums and puppet racks follow DC-N93 and BF-847.
 function carving(x,d,z,w){
  const count=Math.round(w/.86),s=w/count
  for(let j=0;j<count;j++){
   const u=x-w*.5+s*(j+.5)
   disk(u,d,z,.36,'gilt',6)
   disk(u,d-.04,z,.239,'wine',6)
   line(u-.2,d-.09,z-.12,u+.22,z+.12,.13,'gold')
  }
 }
 for(const [x,d,w,r] of [[0,157,12,3.09],[-13,155,7,2.36],[13,155,7,2.36]]){
  const top=6.65+2*r
  for(const k of both){
   post(x+k*w*.42,d,4.44,.21,top-4.4,'wine')
   for(const z of [4.5,5.3,top-1.14])post(x+k*w*.42,d,z,.29,.46,'gold')
   beam(x+k*.62*r,d,top,x+k*.45*r,d,top-2,.058,'oak')
   beam(x+k*.36*w,d,top,x+k*.57*w,d,top+.88,.19,'gilt')
  }
  block(x,d,top-.33,w,.63,.87,'wine')
  carving(x,d-.36,top+.1,w)
  // Local +Z points toward the audience before applying heading.
  const gong=new T.LatheGeometry([[.001,-.44],[r*.91,-.48],[r,-.29],[.987*r,.13],[.81*r,.35],
    [.55*r,.45],[.24*r,.47],[.16*r,.72],[.001,.86]].map(p=>new T.Vector2(...p)),26).rotateX(pi/2)
  put(gong,...at(x,d),top-1.55-r,'bronze',heading)
  disk(x,d-.85,top-1.55-r,r*.16,'gold',16)
  const ring=new T.TorusGeometry(.82*r,.047,4,30)
  put(ring,...at(x,d-.36),top-1.55-r,'gilt',heading)
 }
 for(const k of both){
  for(let i=0;i<3;i++){
   const x=k*(6.9+i*6.54),d=147+1.32*i
   block(x,d,4.54,5.96,1.74,1.37,'wine')
   carving(x,d-.93,5.16,5.52)
   for(let j=-3;j<=3;j++)block(x+j*.75,d,5.91,.66,1.88-j*.115,.21,'gold')
   for(const s of both)post(x+s*2.74,d,4.44,.16,2.33,'gilt')
  }
  const x=k*2.12
  const drum=new T.LatheGeometry([[.01,-1.6],[.92,-1.6],[1.16,-.58],[1,.68],[.76,1.6],[.01,1.6]]
    .map(p=>new T.Vector2(...p)),14).rotateX(pi/2)
  put(drum,...at(x,147),5.59,'clay',heading)
  disk(x,145.35,5.59,.76,'ivory',14)
  for(let i=0;i<12;i++){
   const a=i*pi/6,b=a+pi/12
   stick(x+.76*cos(a),145.36,5.59+.76*sin(a),x+1.31*cos(b),147.4,5.59+1.31*sin(b),.031,'ivory')
   stick(x+.76*cos(a),145.36,5.59+.76*sin(a),x+.76*cos(a+pi/6),145.36,5.59+.76*sin(a+pi/6),.05,'gilt')
  }
  // Narrow ranks of painted rod puppets along either wing.
  block(30*k,132,2.84,7,1.3,.51,'oak')
  for(let j=-4;j<=4;j++){
   const u=30*k+j*.75,z=5.12+.23*cos(j*2.34)
   post(u,132,3.33,.047,2.67,'oak')
   const coat=['wine','patina','gilt'][Math.abs(j)%3]
   face(131.92,coat,[u-.37,z-.64],[u+.37,z-.64],[u+.21,z+.34],[u-.21,z+.34])
   disk(u,131.89,z+.52,.21,'ivory')
   face(131.86,'gold',[u-.23,z+.6],[u+.21,z+.58],[u+.27,z+1.07])
   for(const sign of both)line(u,131.87,z+.25,u+sign*.37,z-.19,.083,'oak')
  }
 }
}
