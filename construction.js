// Summer 1892. An interpretive construction stage, not a dated survey.
// The 1892 Official Guide to the Grounds and Buildings During Construction
// (officialguidetog01worl, October), M1 and D1 constrain intended dimensions.
// Bancroft, The Book of the Fair, pp. 38, 41, 43, 45, 49, 90 and 91, supplies
// views of the work and temporary track. These need not be simultaneous.
// Exposed work, percentages completed, sheds and staging are estimates.
// Coordinates in plan feet. Only Jackson_Park supplies the terrain and water.
function buildConstruction({T,ft},plan){
 const group=new T.Group()
 group.name='Construction_1892'
 group.userData={stage:'Summer 1892',basis:'Estimated progress toward the October dedication',units:'meters'}
 const finish=new T.MeshStandardMaterial({name:'Construction materials',vertexColors:true,flatShading:true,roughness:.91})
 const pi=Math.PI,sides=[-1,1],{sin,cos}=Math
 const pine=0xbf8650,light=0xdfb778,brown=0x865937,dark=0x5c4332,iron=0x414549,
       roof=0x717c7a,staff=0xf2ead7,shade=0xcbbda3,brick=0x98533c
 let seed=1892
 function rand(){seed=seed*16807%2147483647;return seed/2147483647}
 const rgb=new Map(),vertices=[],colors=[],indices=[]
 function flush(label){
  const geo=new T.BufferGeometry()
  geo.setAttribute('position',new T.Float32BufferAttribute(vertices,3))
  geo.setAttribute('color',new T.Uint8BufferAttribute(colors,3,true))
  geo.setIndex(indices.slice())
  const mesh=new T.Mesh(geo,finish)
  mesh.name='Works_'+label
  mesh.castShadow=mesh.receiveShadow=true
  group.add(mesh)
  vertices.length=colors.length=indices.length=0
 }
 // Eight shared corners per member. Use a single batch per district so
 // the frame is cheap to cull and the exported file keeps distinct halls.
 function beam(p,q,w,key=pine,d=w){
  const x=q[0]-p[0],y=q[1]-p[1],z=q[2]-p[2],l=Math.hypot(x,y),len=Math.hypot(l,z)
  if(!len)return
  const c=l?x/l:1,s=l?y/l:0,k=vertices.length/3
  if(!rgb.has(key))rgb.set(key,new T.Color(key))
  const col=rgb.get(key),gain=210+45*rand()
  for(const a of [p,q])for(const i of [0,1,2,3]){
   const b=(i===1||i===2?w:-w)/2,h=(i>=2?d:-d)/2
   vertices.push((a[0]-s*b-c*z*h/len)*ft,(a[2]+l*h/len)*ft,(-a[1]-c*b+s*z*h/len)*ft)
   colors.push(Math.round(col.r*gain),Math.round(col.g*gain),Math.round(col.b*gain))
  }
  for(let i=0;i<4;i++){
   const a=k+i,b=k+(i+1)%4
   indices.push(a,b,b+4,a,b+4,a+4)
  }
  indices.push(k,k+2,k+1,k,k+3,k+2,k+4,k+5,k+6,k+4,k+6,k+7)
 }
 function box(x,y,z,w,d,h,key,angle=0){
  const e=cos(angle)*w/2,n=sin(angle)*w/2
  beam([x-e,y-n,z+h/2],[x+e,y+n,z+h/2],d,key,h)
 }
 function frame(x,y,a=0){
  const c=cos(a),s=sin(a)
  return (u,v,z)=>[x+u*c-v*s,y+u*s+v*c,z]
 }
 function ring(p,z,r,w,key,n=16){
  for(let i=0;i<n;i++){
   const at=j=>p(r*cos(2*pi*j/n),r*sin(2*pi*j/n),z)
   beam(at(i),at(i+1),w,key)
  }
 }
 // Temporary wood decks, revetments and staging at the lagoon.
 const earth=0xc1a177
 for(const side of sides){
  const y=side*224
  box(55,y,-8,950,148,7.93,earth)
  box(-745,y,-8,370,148,7.93,earth)
  box(694,y,-8,328,148,7.93,earth)
  box(55,side*151,-8,950,2,8.4,brown)
  for(let i=-414;i<530;i+=14)box(i,side*149,-8,1.8,1.8,9,dark)
  for(let i=0;i<12;i++){
   const angle=(i+.5)*pi/24
   for(const dir of sides){
    const x=dir===1?530:-550
    const a=x+dir*150*cos(angle),b=x+dir*161
    box((a+b)/2,side*150*sin(angle),-8,Math.abs(b-a),20*cos(angle)+.6,7.91,earth)
    const q=j=>[x+dir*150*cos(j*pi/24),side*150*sin(j*pi/24),-4]
    beam(q(i),q(i+1),2.1,brown,8.1)
    box(...q(i),2,2,5,dark)
   }
  }
  box(-490,y,-1.9,160,34,1.75,pine)
  for(let x=-560;x<=-420;x+=20)for(const t of sides){
   box(x,y+15*t,-8,1.6,1.6,11,brown)
   if(x<-420)beam([x,y+15*t,3],[x+20,y+15*t,3],.51,light)
  }
 }
 box(-825,0,-8,266,300,7.95,earth)
 box(770,0,-8,180,300,7.95,earth)
 // Baulks, plank stacks, site track and sheds along the work roads.
 for(const side of sides){
  const y=side*215
  for(const t of sides)box(84,y+2.4*t,.1,997,.38,.31,iron)
  for(let x=-410;x<581;x+=5)box(x,y,-.06,.85,8,.22,brown)
  for(let i=0;i<24;i++){
   const x=-383+i*39,n=y+side*(i%2===1?30:-32)
   const timber=i%3!==0
   for(let j=0;j<3+Math.floor(rand()*5);j++)
    box(x+rand()*.8,n,j*.74,timber?23+rand()*6:11,8,.65,timber?(j%2?pine:light):shade)
  }
  for(const x of [-364,337,580]){
   box(x,y,1.3,19,6,1,iron)
   box(x,y,2.3,21,9,.91,pine)
   for(const t of sides){
    box(x+t*9,y,3.2,1,9,3.4,brown)
    box(x,y+t*4,3.2,18,1,3.4,pine)
    for(const u of [-6,6])box(x+u,y+t*4.45,3.2,.76,.43,3.4,dark)
    for(const a of sides){
     const q=k=>[x+t*6+cos(k*pi/4),y+a*2.4,1.36+sin(k*pi/4)]
     for(let k=0;k<8;k++)beam(q(k),q(k+1),.6,iron)
    }
   }
  }
 }
 for(const [x,y,a] of [[-816,97,1.57],[462,-260,0],[565,261,0],[-745,-199,0]]){
  const p=frame(x,y,a)
  box(x,y,-.28,42,20,12,pine,a)
  for(const t of sides){
   beam(p(0,0,16),p(0,t*12,11),45,dark,.73)
   for(const u of [-13,13])box(...p(u,t*10,3.5),7,.35,5,iron,a)
   box(...p(0,t*10,0),6,.55,10,brown,a)
  }
 }
 flush('Basin')
 // Local wall coordinates run left to right with positive offset outdoors.
 function scaffold(p,length,bays,levels){
  const q=(i,z)=>p(i*length/bays-length/2,9,z)
  for(let i=0;i<=bays;i++){
   beam(q(i,0),q(i,levels*13+4),.75,brown)
   if(i===bays)break
   for(let j=0;j<levels;j++){
    beam(q(i+j%2,j*13),q(i+1-j%2,(j+1)*13),.53,light)
   }
  }
  for(let j=1;j<=levels;j++){
   beam(p(-length/2,6,j*13),p(length/2,6,j*13),7,pine,.62)
   beam(q(0,j*13+3),q(bays,j*13+3),.41,light)
  }
 }
 function wall(p,w,h,progress,front){
  const n=Math.ceil(w/32),step=w/n
  for(let j=0;j<=n;j++){
   const u=j*step-w/2,white=j<n*progress
   const at=(x,z,v=0)=>p(u+x,v,z)
   beam(at(0,0),at(0,h),white?5.4:2.4,white?staff:brown)
   if(j===n)continue
   if(white){
    beam(at(0,h-8),at(step,h-8),8,staff,15)
    beam(at(0,h),at(step,h),9,shade,2.1)
    beam(at(0,3),at(step,3),6,staff,5)
    beam(at(0,(h-9)/2,-3),at(step,(h-9)/2,-3),1,iron,h-18)
    beam(at(0,h-28,-2),at(step,h-28,-2),1.2,brown,1.1)
    for(const q of [.25,.5,.75])beam(at(step*q,5,-2),at(step*q,h-14,-2),.72,pine)
    if(front){
     const arc=k=>at(step*(.5-.43*cos(k*pi/6)),h-27+12*sin(k*pi/6),1)
     for(let k=0;k<6;k++)beam(arc(k),arc(k+1),3.8,staff,3)
     for(const z of [8,h-15])beam(at(-4,z),at(4,z),8,staff,3)
    }
   }else{
    for(const z of [1,h/2,h])beam(at(0,z),at(step,z),1.9,pine)
    beam(at(0,j%2?h:0),at(step,j%2?0:h),1.5,light)
    if(front)beam(at(0,j%2?0:h),at(step,j%2?h:0),1.2,brown)
   }
  }
 }
 // A pair of bearing points and a framed roof with a deep knee and
 // alternating diagonal web. Intermediate nodes are schematic.
 function truss(p,half,knee,rise,n){
  const at=(i,d=0)=>p(i*half/n,0,knee+rise*(1-(i/n)**2)-d*(.18*rise+.24*rise*(i/n)**2))
  for(const t of sides){
   const a=at(t*n),b=at(t*n,1)
   beam(p(half*t,0,0),a,2.7,iron)
   beam(p((half-9)*t,0,0),b,1.9,iron)
   for(let j=0;j<4;j++)beam(p((half-9*(j%2))*t,0,j*b[2]/4),p((half-9*(1-j%2))*t,0,(j+1)*b[2]/4),1.2,iron)
  }
  for(let i=-n;i<n;i++){
   for(const j of [0,1])beam(at(i,j),at(i+1,j),j?1.65:2.34,iron)
   beam(at(i,0),at(i,1),1.1,iron)
   beam(at(i,Math.abs(i)%2),at(i+1,1-Math.abs(i)%2),1.5,iron)
  }
 }
 function derrick(x,y,h,length,a){
  const p=frame(x,y,a),head=p(0,0,h),tip=p(length,0,h*.77)
  beam(p(0,0,0),head,1.65,brown)
  for(const t of sides){
   beam(head,p(-length*.6,t*length*.58,0),.31,iron)
   beam(p(-length*.34,t*length*.23,0),p(0,0,h*.59),1.5,pine)
  }
  beam(p(0,0,4),tip,1.91,pine)
  beam(head,tip,.43,iron)
  beam(tip,p(length,0,h*.21),.22,iron)
  box(...p(length,0,h*.21-2),1.8,1.8,2,dark)
 }
 // West end. The administration dome is open through its iron ribs.
 const lots=new Map(plan.lots.map(l=>[l[0],l]))
 const [,ax,ay]=lots.get('Administration')
 const admin=frame(ax,ay)
 box(ax,ay,-.4,260,260,1,shade)
 for(const a of sides)for(const b of sides){
  const x=ax+a*88,y=ay+b*88
  box(x,y,0,79,79,65,brown)
  for(const [u,v,f] of [[42*a,0,-a*pi/2],[0,42*b,b===1?0:pi]])
   wall(frame(x+u,y+v,f),84,75,a===1||b===1?1:.25,true)
  box(x,y,74,86,86,4,shade)
 }
 for(let j=0;j<4;j++){
  const p=frame(ax+92*sin(j*pi/2),ay+92*cos(j*pi/2),-j*pi/2)
  for(const t of sides)beam(p(31*t,0,0),p(31*t,0,72),12,staff)
  for(let i=0;i<12;i++){
   const arc=k=>p(27*cos(k*pi/12),0,43+27*sin(k*pi/12))
   beam(arc(i),arc(i+1),10,staff)
  }
  beam(p(-55,0,73),p(55,0,73),15,shade,7)
 }
 // Bancroft p. 49: high central staging in front of the portal,
 // flanked by partly dressed pavilions and an open steel dome.
 scaffold(frame(ax+108,ay,-pi/2),78,6,6)
 for(let i=0;i<8;i++){
  const p=frame(ax+59*cos(i*pi/4),ay+59*sin(i*pi/4),pi/2+i*pi/4)
  beam(p(-25,0,105),p(25,0,105),5,dark,46)
 }
 for(const z of [79,126,134])ring(admin,z,74,5,z===79?shade:pine,24)
 for(let i=0;i<24;i++){
  const a=2*pi*i/24,p=(r,z)=>admin(r*cos(a),r*sin(a),z)
  beam(p(74,78),p(74,126),5,i<11?staff:pine)
  beam(p(60,77),p(60,134),3,iron)
  for(let j=0;j<6;j++){
   const q=k=>p(63*cos(k*pi/14),134+77*sin(k*pi/14))
   beam(q(j),q(j+1),1.9,iron)
  }
 }
 for(let j=0;j<=6;j+=2)ring(admin,134+77*sin(j*pi/14),63*cos(j*pi/14),1.6,iron,24)
 for(let i=0;i<16;i++){
  const p=(j,a)=>admin(62*cos(j*pi/14)*cos(a*pi/8),62*cos(j*pi/14)*sin(a*pi/8),134+77*sin(j*pi/14))
  for(let j=0;j<6;j++)beam(p(j,i),p(j+1,i+1),.82,iron)
 }
 derrick(ax+9,ay,233,59,.67)
 flush('Administration')

 // The sides rise around the central hall. Leave the closest bays open
 // so a ground view can see how the steel spans sit between the wings.
 const [,mx,my,mw,md]=lots.get('Manufactures')
 box(mx,my,-.36,mw,md,.42,shade)
 for(const t of sides){
  wall(frame(mx,my+t*md/2,t===1?0:pi),mw,66,t===1?.41:.72,true)
  wall(frame(mx+t*mw/2,my,-t*pi/2),md,66,.68,false)
  for(let i=-13;i<=13;i++){
   const q=(e,z)=>[mx+t*e,my+i*48,z]
   beam(q(191,0),q(191,158),2.1,iron)
   beam(q(191,121),q(390,65),1.9,pine)
   beam(q(280,0),q(280,96),1.86,brown)
   if(i>-6)beam(q(191,122),q(390,66),47,i%3?roof:pine,1.45)
  }
  for(const end of sides){
   const x=mx+t*(mw/2-43),y=my+end*(md/2-43)
   box(x,y,0,85,85,86,t===end?shade:pine)
   for(const u of [-31,-16,0,16,31]){
    box(x+u,y+43*end,66,9,.7,14,iron)
    box(x+43*t,y+u,66,.7,9,14,iron)
   }
   box(x,y,87,90,90,6,staff)
   scaffold(frame(x,y+end*43,end===1?0:pi),86,5,7)
  }
 }
 for(let j=-6;j<=13;j++)truss(frame(mx,my+j*48),191,158,55,7)
 for(let i=-7;i<=7;i++){
  const z=158+55*(1-(i/7)**2),x=mx+i*191/7
  beam([x,my-6*48,z],[x,my+13*48,z],1.62,iron)
 }
 // Bancroft pp. 38,45: full-width work deck and central lifting tower
 // in front of the erected trusses. Keep the unfinished end open.
 const fy=my-383
 for(const t of sides){
  const x=mx+t*117,y=fy
  for(let j=0;j<=5;j++){
   const u=x+j*18-45
   beam([u,y,0],[u,y,180],2.1,pine)
   if(j<5)for(let k=0;k<6;k++)
    beam([u,y,(k+j)%2?30*k:30*k+30],[u+18,y,(k+j)%2?30*k+30:k*30],1.55,brown)
  }
  for(let k=1;k<=6;k++)box(x,y,k*30,96,13,2,light)
  derrick(mx+t*225,fy,207,159,t===1?pi-.35:.35)
  for(const a of sides){
   const X=mx+t*24,Y=fy+a*23
   box(X,Y,0,2,2,248,iron)
   for(let i=0;i<8;i++){
    beam([X,Y,i*31],[mx-t*24,Y,(i+1)*31],.91,iron)
    beam([X,Y,i*31],[X,fy-a*23,(i+1)*31],.91,iron)
    if(t===1)beam([X,Y,i*31],[mx-t*24,Y,i*31],1.15,iron)
   }
  }
  beam([mx+t*24,fy,245],[mx+t*155,fy,183],.73,iron)
 }
 box(mx,fy,178,335,36,4,dark)
 box(mx,fy,182,335,36,1.2,pine)
 box(mx,fy,246,52,52,2.1,iron)
 scaffold(frame(mx,my-md/2,pi),230,13,6)
 flush('Manufactures')

 // Standard hall perimeter, with different central spans and roof forms.
 function shell(name,h,progress){
  const [,x,y,w,d,a]=lots.get(name)
  box(x,y,-.5,w,d,.6,shade,a)
  const p=frame(x,y,a)
  for(const t of sides){
   wall(frame(...p(0,t*d/2).slice(0,2),a+(t<0?pi:0)),w,h,progress,true)
   wall(frame(...p(t*w/2,0).slice(0,2),a-t*pi/2),d,h,progress*.72,false)
  }
  return p
 }
 const machinery=shell('Machinery',65,.91)
 for(const k of [-1,0,1]){
  const [,x,y]=lots.get('Machinery')
  for(let i=0;i<12;i++){
   const u=i*74-407
   truss(frame(x+u,y+k*130,pi/2),65,66,34,3)
  }
  for(let i=-3;i<3;i++){
   const p=j=>machinery(-7,130*k+j*65/3,67+34*(1-(j/3)**2))
   beam(p(i),p(i+1),k===1?501:815,i===-1?shade:roof,1.45)
  }
 }
 scaffold(frame(-988,-315),251,13,5)
 flush('Machinery')
 const agriculture=shell('Agriculture',65,.81)
 for(let i=-10;i<=10;i++){
  const p=(v,h)=>agriculture(i*39,v,h)
  for(const t of sides){
   beam(p(0,112),p(t*222,67),2,brown)
   beam(p(0,112),p(t*222,67),i<6?38:2,i<6?roof:pine,1)
   beam(p(t*105,0),p(t*105,91),2.3,iron)
  }
 }
 const rot=frame(70,-398)
 for(let j=0;j<16;j++){
  const a=j*pi/8,q=(r,h)=>rot(r*cos(a),r*sin(a),h)
  beam(q(51,67),q(51,117),2.3,pine)
  beam(q(51,117),q(34,142),2.3,iron)
  beam(q(34,142),q(10,151),2.3,iron)
 }
 for(const [z,r] of [[117,51],[142,34],[151,10]])ring(rot,z,r,2.4,iron)
 scaffold(frame(62,-295),234,13,6)
 derrick(257,-267,105,55,-.95)
 flush('Agriculture')
 // "Frame Electricity Building", undated, reproduced by Chicagology
 // (fair033). The low galleries and steel arches precede the tall facades.
 {
  const [,x,y,w,d]=lots.get('Electricity')
  box(x,y,-.5,w,d,.6,earth)
  for(let j=-9;j<=9;j++){
   const q=(u,z)=>[x+u,y+j*38,z]
   for(const t of sides){
    for(const a of [58,113,171])beam(q(a*t,0),q(a*t,28),1.44,brown)
    beam(q(58*t,28),q(171*t,28),2,pine)
    if(j<9)box(x+t*114,y+j*38+19,28,112,37,1.25,brown)
    beam(q(58*t,0),q(58*t,83),1.7,iron)
    beam(q(58*t,83),q(0,114),1.3,iron)
    const arch=k=>q(58*t*cos(k*pi/12),56+49*sin(k*pi/12))
    for(let i=0;i<6;i++){
     beam(arch(i),arch(i+1),1.1,iron)
     if(i%2)beam(arch(i),q(t*58*cos(i*pi/12),114-31*cos(i*pi/12)),.73,iron)
    }
   }
  }
  derrick(x-124,y-382,131,77,1.09)
 }
 for(const name of ['Mines','Transportation','Terminal Station']){
  const [,x,y,w,d]=lots.get(name),p=shell(name,64,.54)
  const half=name==='Terminal Station'?48:58
  for(let i=-7;i<=7;i++){
   const q=(u,z)=>p(u,i*d/15,z)
   for(const t of sides){
    beam(q(half*t,0),q(half*t,90),2.2,iron)
    beam(q(half*t,90),q(0,114),2.1,iron)
    beam(q(half*t,90),q(t*w/2,64),2.4,pine)
    if(i>-4)beam(q(half*t,92),q(t*w/2,66),d/15-.3,roof,1.1)
   }
   beam(q(-half,90),q(half,90),2,iron)
  }
  scaffold(frame(x,y-d/2,pi),w*.65,8,5)
 }
 flush('West_Halls')
 // Bancroft records the Woman’s Building already under roof in 1891.
 {
  const name='Woman’s Building',p=shell(name,49,.91)
  const [,x,y,w,d,a]=lots.get(name)
  box(x,y,49,w,d,2.7,roof,a)
  box(x,y,51.7,68,182,8,shade,a)
  box(x,y,59.7,71,185,2,roof,a)
  scaffold(frame(...p(w/2,0).slice(0,2),a-pi/2),103,7,4)
 }
 // Temporary sill lines stand in for projects still close to grade.
 for(const name of ['Music Hall','Casino','Peristyle','U.S. Government','Fisheries',
    'Illinois','Horticulture','Palace of Fine Arts']){
  const [,x,y,w,d,a]=lots.get(name),p=frame(x,y,a)
  const east=['Music Hall','Casino','Peristyle'].includes(name)
  const art=name==='Palace of Fine Arts',h=east?5:art?49:32
  box(x,y,-.5,w,d,1,shade,a)
  if(art){
   for(const side of sides){
    for(let i=-10;i<=10;i++){
     const u=i*21
     beam(p(u,side*131,3),p(u,side*131,47),4,staff)
     beam(p(u,side*130,48),p(u,side*34,62),2,iron)
    }
    box(...p(0,side*131,47),457,10,5,staff,a)
    box(...p(0,side*71,49),447,120,2,roof,a)
   }
   for(let j=-8;j<=8;j++)beam(p(26*j,-34,62),p(26*j,34,62),2,iron)
  }
  if(name==='Horticulture'){
   // Bancroft p. 41: unglazed dome and ribbed conservatory wings.
   for(let i=0;i<24;i++){
    const arc=j=>p(90*cos(j*pi/16)*cos(i*pi/12),90*cos(j*pi/16)*sin(i*pi/12),30+78*sin(j*pi/16))
    for(let j=0;j<7;j++)beam(arc(j),arc(j+1),1.1,iron)
    beam(p(90*cos(i*pi/12),90*sin(i*pi/12),0),arc(0),2,pine)
   }
   for(let j=0;j<=7;j++)ring(p,30+78*sin(j*pi/16),90*cos(j*pi/16),.91,iron,24)
   for(const side of sides)for(let j=0;j<19;j++){
    const arc=k=>p(66*cos(k*pi/8),side*(103+21*j),32+35*sin(k*pi/8))
    for(let i=0;i<8;i++)beam(arc(i),arc(i+1),1.22,brown)
    for(const t of sides)beam(p(t*66,side*(103+j*21),0),arc(t===1?0:8),1.97,pine)
   }
  }
  for(const t of sides){
   const line=(q,len)=>{
    const n=Math.ceil(len/26)
    for(let j=0;j<=n;j++){
     const at=(i,z)=>q((i/n-.5)*len,z)
     beam(at(j,0),at(j,h),east?2.6:3.5,art?brick:brown)
     if(j<n&&!east){
      beam(at(j,0),at(j+1,h),1.8,pine)
      if(art)beam(at(j,6),at(j+1,6),3.8,brick,12)
     }
    }
    beam(q(-len/2,h),q(len/2,h),3,art?shade:pine)
   }
   line((u,z)=>p(u,t*d/2,z),w)
   line((u,z)=>p(t*w/2,u,z),d)
  }
 }
 flush('Other_Sites')
 return group
}
