// Midway exhibition envelopes, in feet from the west entrance. M1 uses
// roughly x = 245 + along*1585/4620 px, y = 954 - 8*along/4620 - offset/3.2.
// Signed offsets are positive on the 59th Street side. Leave visitor and
// wheel clearances, crossings and the railway strip free of frontages.
const MIDWAY_LOTS = [
 ['Military encampment',130,545,58,268,'camp'],
 ['Brazilian Music Hall',555,728,52,258,'concert'],
 ['Ostrich Farm',735,880,57,255,'farm'],
 ['Captive Balloon enclosure',890,1074,55,262,'balloon'],
 ['Chinese theater',1080,1200,50,258,'theater'],
 ['Booths',1210,1332,52,239,'shops'],
 ['Panorama of Kilauea',1340,1470,57,266,'panorama'],
 ['Algeria and Tunis',1475,1710,158,275,'arcade'],
 ['Cairo Street',1720,2180,158,275,'cairo'],
 ['Diorama',2185,2275,58,241,'theater'],
 ['German Village',2340,3012,52,263,'timber'],
 ['Javanese settlement',3022,3430,54,262,'gabled'],
 ['Japanese bazaar',3500,3573,51,259,'shops'],
 ['Irish Village and Blarney Castle',3580,3703,52,268,'castle'],
 ['Libbey Glass Works',3710,3886,55,258,'factory'],
 ['Scenic theatre',3895,4047,54,249,'concert'],
 ['Nursery exhibit',4150,4395,62,262,'nursery'],
 ['Bedouin encampment',135,545,-58,-268,'camp'],
 ['Hungarian Orpheum',555,741,-52,-251,'concert'],
 ['Village exhibit',751,850,-55,-254,'gabled'],
 ['Dahomey exhibit',860,981,-54,-257,'gabled'],
 ['Old Vienna',990,1450,-52,-266,'vienna'],
 ['Food and refreshment booths',1460,1590,-55,-255,'shops'],
 ['Model of St. Peter’s',1600,1815,-159,-271,'model'],
 ['Refreshment booths',1822,1988,-160,-273,'shops'],
 ['Moorish Palace',1995,2275,-158,-275,'palace'],
 ['Turkish Village',2340,2715,-51,-264,'arcade'],
 ['Bernese Alps panorama',2725,2874,-54,-269,'panorama'],
 ['Natatorium',2880,3104,-52,-263,'bath'],
 ['Johore bungalow',3115,3175,-56,-252,'bungalow'],
 ['Restaurant',3182,3243,-58,-253,'shops'],
 ['South Seas exhibit',3250,3328,-56,-258,'gabled'],
 ['Samoan exhibit',3336,3430,-56,-258,'round'],
 ['Hagenbeck’s arena',3500,3667,-52,-265,'arena'],
 ['United States Submarine Diving Exhibit',3740,3812,-55,-185,'diving'],
 ['New England log cabin',3835,4016,-55,-236,'cabin'],
 ['Nursery exhibit',4150,4310,-62,-243,'nursery'],
 ['Workingman’s home',4330,4500,-55,-241,'cabin']
]

function buildMidway({T,box,drum,rod,oval,put,pillar,dome,facade,pennant},midway){
 const [X,Y]=midway.origin, a=midway.angle, c=Math.cos(a), s=Math.sin(a)
 const pi=Math.PI, pair=[-1,1]
 const lots=midway.lots||MIDWAY_LOTS
 for(const [title,lo,hi,inner,outer,kind] of lots){
  const side=Math.sign(inner), width=hi-lo, depth=Math.abs(outer-inner)
  const half=width/2, mid=lo+half
  // u runs east along the road. v runs back into each lot, on either side.
  function p(u,v){
   const run=mid+u, off=inner+side*v
   return [X+c*run-s*off,Y+s*run+c*off]
  }
  function block(u,v,z,w,d,h,key='ivory'){
   box(...p(u,v),z,w,d,h,key,a)
  }
  function post(u,v,z,r,h,key='oak',top=r,n=8){
   drum(...p(u,v),z,r,h,key,top,n)
  }
  function beam(u,v,z,U,V,Z,r,key='oak'){
   rod(...p(u,v),z,...p(U,V),Z,r,r,key)
  }
  function cap(u,v,z,r,h,key='patina'){
   put(new T.SphereGeometry(1,16,6,0,2*pi,0,pi/2).scale(r,h,r),...p(u,v),z,key,a)
  }
  function hip(u,v,z,w,d,h,key='umber'){
   const roof=new T.CylinderGeometry(.025,Math.SQRT1_2,h,4).rotateY(pi/4).scale(w,1,d)
   put(roof,...p(u,v),z+h/2,key,a)
  }
  function gable(u,v,z,w,d,h,key='umber'){
   const slope=Math.atan2(h,d/2),len=Math.hypot(h,d/2)
   for(const dir of pair){
    const panel=new T.BoxGeometry(w,1.2,len+.6).rotateX(-side*dir*slope)
    put(panel,...p(u,v+dir*d/4),z+h/2,key,a)
   }
   // End triangles close the roof from wheel-height viewpoints.
   put(new T.CylinderGeometry(1,1,w-.5,3).rotateZ(pi/2).rotateX(-pi/2)
     .scale(1,h/1.5,d/Math.sqrt(3)),...p(u,v),z+h/3,key,a)
  }
  function arch(u,v,z,w,h,key='glass'){
   const r=w/2
   block(u,v,z,w,.45,h-r,key)
   put(new T.CylinderGeometry(r,r,.47,10,1,false,0,pi).rotateY(-pi/2).rotateX(-pi/2),...p(u,v),z+h-r,key,a)
  }
  function screen(u,v,w,h,material='staff',count=Math.min(10,Math.max(2,Math.floor(w/19)))){
   block(u,v+9,0,w,18,h,material)
   block(u,v+9,h-.5,w+2,20,1.2,'stone')
   const span=w/count
   for(let i=0;i<count;i++){
    const b=u-w/2+span*(i+.5)
    block(b,v-.15,3,Math.min(span*.52,8),.45,h-6,'glass')
    block(b,v-.45,3,.44,.5,h-6,'trim')
   }
  }
  function tower(u,v,r,z,roof='wine'){
   post(u,v,0,r,z,'ivory',r,8)
   post(u,v,z-5,r+1,5,'oak',r+1.7)
   post(u,v,z,r+2,r*2.5,roof,.28)
   post(u,v,z+r*2.5,.35,4,'gilt')
  }
  function minaret(u,v,h){
   block(u,v,0,17,17,h*.35,'stone')
   post(u,v,h*.35,7.5,h*.55,'ivory',4.3,12)
   for(const f of [.48,.68,.86]){
    post(u,v,h*f,6,3,'stone',9)
    post(u,v,h*f+3,9,1,'bronze')
    for(let j=0;j<8;j++){
     const t=j*pi/4
     post(u+5.2*Math.cos(t),v+5.2*Math.sin(t),h*f+4,.44,h*.085,'oak')
    }
   }
   post(u,v,h*.9,5,4,'gilt')
   cap(u,v,h*.9+4,5,7,'patina')
   post(u,v,h*.9+11,.28,6,'gilt')
  }
  function timber(u,v,w,h){
   screen(u,v,w,h,'ivory',4)
   gable(u,v+9,h,w+2,23,10,'clay')
   for(let j=0;j<5;j++){
    const f=u+(j/4-.5)*w
    block(f,v-.66,0,1.25,1.4,h,'oak')
   }
   for(const z of [h*.5,h-1])block(u,v-.63,z,w,1.1,1,'oak')
   for(const dir of pair)
    beam(u+dir*w*.24,v-1,h*.5,u+dir*w*.49,v-1,h,.75)
  }
  function booth(u,v,w,key){
   block(u,v+9,0,w,18,14,'ivory')
   block(u,v,3,w-3,1,8,'oak')
   block(u,v-1,3,w,3,.8,'stone')
   for(let j=0;j<6;j++){
    const canopy=new T.BoxGeometry(w/6,.5,8).rotateX(side*.32)
    put(canopy,...p(u+(j-2.5)*w/6,v-3),12,j%2?key:'trim',a)
   }
   for(const k of pair)post(u+k*(w/2-1),v-5,0,.24,11)
  }
  function villageHouse(u,v,w,style){
   const d=32
   for(const e of pair)for(const n of pair)post(u+e*.38*w,v+n*12,0,.62,12)
   block(u,v,4,w,d,10,style==='cabin'?'umber':'oak')
   block(u,v-16,8,w-4,.8,4,'glass')
   for(let j=-2;j<3;j++)post(u+w*j*.2,v-16,5,.4,10,'ivory')
   gable(u,v,14,w+4,d+6,style==='cabin'?9:17,style==='cabin'?'iron':'clay')
  }
  // Perimeter fencing and short rear sheds give the exhibits depth in a
  // high shot. P2-098 shows closely packed roofs behind the entrance screens.
  block(0,depth-1,0,width-2,1,9,'umber')
  for(const edge of pair){
   // Leave a view into the farm's back corner from the path to the oak.
   const fence=kind==='farm'&&edge>0?111:depth
   block(edge*(half-1),fence/2,0,.8,fence-2,8,'oak')
  }
  if(['timber','vienna','gabled','arcade','castle','farm','theater','cabin','concert','model'].includes(kind)&&depth>185){
   const n=Math.max(1,Math.floor(width/94)),w=(kind==='farm'?width-52:width)/n
   for(let i=0;i<n;i++){
    const u=-half+(i+.5)*w,z=14+6*(i%2)
    block(u,depth-20,0,w-7,32,z,'ivory')
    gable(u,depth-20,z,w-5,34,10,i%2?'clay':'roof')
   }
  }
  if(midway.exhibits.some(e=>e.station===mid))continue
  // D1 20876–78 records ascents. This static balloon is shown partway up.
  if(kind==='balloon'){
   const v=depth*.48
   put(new T.SphereGeometry(1,24,14).scale(36,39,36),...p(0,v),254,'ivory')
   post(0,v,211,5,20,'ivory',29,24)
   for(let j=0;j<12;j++){
    const t=j*Math.PI/6
    const rib=new T.TorusGeometry(1,.009,4,20,Math.PI).scale(36.2,39.35,36.2)
    put(rib,...p(0,v),254,'umber',t)
    const u=36*Math.cos(t),d=36*Math.sin(t)
    beam(u,v+d,254,u*.26,v+d*.26,200,.21,'oak')
   }
   post(0,v,194,10,6,'oak',10,16)
   post(0,v,199,10.6,1,'gilt',10.6,16)
   post(0,v,0,.23,194,'iron')
  }
  const boothCount=Math.max(1,Math.floor(width/40))
  if(kind==='camp'||kind==='farm'||kind==='balloon'||kind==='nursery'){
   for(const dir of pair){
    const w=half-23
    block(dir*(half/2+8),7,0,w,1.3,6,'oak')
    post(dir*17,7,0,.85,23,'wine')
   }
   if(kind==='camp'){
    for(let j=0;j<2;j++)for(let i=-3;i<=3;i++){
     const u=i*52+(j?10:-10),v=65+j*74
     block(u,v,0,29,36,6,'ivory')
     gable(u,v,6,32,40,13,'trim')
     block(u,v-18,0,9,1,7,'umber')
    }
   }else if(kind==='nursery'){
    for(let i=0;i<3;i++){
     screen(0,30+47*i,width*.78,9,'stone',7)
     gable(0,39+47*i,9,width*.79,26,7,'glaze')
    }
   }else{
    booth(0,17,29,'wine')
    if(kind==='farm')screen(-24,depth-38,width*.54,12,'oak',4)
    else screen(0,depth-38,width*.7,12,'oak',5)
   }
  }else if(kind==='concert'||kind==='theater'||kind==='factory'||kind==='bath'){
   const w=width-14, d=depth*.50, roof=kind==='factory'||kind==='bath'?'glaze':'patina'
   block(0,15+d/2,0,w,d,31,'ivory')
   gable(0,15+d/2,31,w+2,d+4,18,roof)
   screen(0,7,w,31,'staff')
   block(0,11,0,34,16,39,'stone')
   arch(0,2.7,0,19,29)
   hip(0,11,39,37,24,8,roof)
   for(const dir of pair){
    post(dir*14,2,0,1,36,'trim')
    pennant(...p(dir*(half-16),16),31)
   }
   if(kind==='factory')for(const dir of pair)post(dir*30,depth-45,0,5,86,'clay',3,12)
  }else if(kind==='shops'||kind==='gabled'||kind==='bungalow'||kind==='cabin'){
   if(kind!=='shops')for(let j=0;j<Math.max(1,Math.floor(width/65));j++)
    villageHouse(-half+(j+.5)*width/Math.max(1,Math.floor(width/65)),depth*.52,Math.min(width*.72,49),kind)
   if(kind==='cabin'||kind==='bungalow')villageHouse(0,35,Math.min(53,width-10),kind)
   else for(let j=0;j<boothCount;j++)
    booth(-half+(j+.5)*width/boothCount,12,width/boothCount-3,j%2?'wine':'patina')
  }else if(kind==='round'){
   for(const v of [45,123]){
    for(let j=0;j<12;j++)post(27*Math.cos(j*pi/6),v+27*Math.sin(j*pi/6),0,.8,13)
    post(0,v,13,35,29,'clay',3,16)
   }
  }else if(kind==='panorama'){
   const r=Math.min(half-7,depth*.42)
   post(0,r+23,0,r,63,'stone',r,24)
   post(0,r+23,63,r+2,11,'roof',r*.4,24)
   post(0,r+23,74,r*.4,2,'glaze',r*.4,24)
   for(let j=0;j<20;j++){
    const b=j*pi/10
    post(r*Math.cos(b),r+23+r*Math.sin(b),0,.9,63,'ivory')
   }
   screen(0,8,56,21)
   arch(0,7.5,0,21,19)
  }else if(kind==='arena'){
   post(0,94,0,70,41,'stone',70,24)
   post(0,94,41,72,16,'roof',22,24)
   cap(0,94,57,22,6,'glaze')
   screen(0,9,width-9,34,'ivory',9)
   for(const dir of pair)for(const u of [18,45,72])post(dir*u,7,0,1.6,35,'trim')
   block(0,6,0,46,7,38,'staff')
   hip(0,6,38,50,10,8,'stone')
   block(0,2,0,22,2,22,'glass')
  }else if(kind==='castle'){
   block(0,12,0,width-8,9,14,'stone')
   block(-14,17,0,46,24,36,'stone')
   arch(-14,4.5,0,24,28,'oak')
   for(const dir of pair){
    post(-14+dir*22,8,0,4,43,'stone')
    post(-14+dir*22,8,42,5,3,'ivory')
    pennant(...p(-14+dir*22,8),45)
   }
   block(31,94,0,43,51,57,'stone')
   for(let j=0;j<7;j++){
    block(13+j*6,70,57,3.4,4,4,'ivory')
    block(-32+j*6,7,36,3,3,2,'ivory')
   }
   for(const u of [19,31,43])for(const z of [17,39])block(u,68,z,4,2,8,'glass')
   pennant(...p(31,88),57)
  }else if(kind==='vienna'||kind==='timber'){
   const german=kind==='timber'
   for(const dir of pair){
    const n=german?6:4,w=(half-34)/n
    for(let j=0;j<n;j++)timber(dir*(32+w*(j+.5)),10+4*(j%2),w-1,21+(j%3)*4)
    for(let j=0;j<3;j++)timber(dir*(48+60*j),106,51,31+(j%2)*6)
   }
   block(0,22,0,57,26,43,'stone')
   arch(0,8.6,0,30,35,'oak')
   if(german){
    for(let j=-3;j<=3;j++)block(8*j,8.5,34,1.5,1.6,9,'oak')
    gable(0,22,43,60,29,13,'clay')
    tower(86,124,13,65,'iron')
    tower(-142,149,14,83,'clay')
   }else{
    hip(0,22,43,60,41,51,'iron')
    for(const dir of pair)tower(26*dir,17,8,34,'iron')
   }
  }else if(kind==='cairo'||kind==='arcade'||kind==='model'){
   const n=Math.max(2,Math.floor(width/55)),w=width/n
   for(let j=0;j<n;j++){
    const u=-half+(j+.5)*w
    screen(u,9+(j%2)*5,w-2,21+(j%3)*6,j%2?'stone':'ivory',3)
    if(j%3===0)cap(u,20,21,14,11,'patina')
   }
   if(kind==='cairo'){
    // P2-103 shows awnings and a raised central doorway below the minaret.
    minaret(-45,61,84)
    block(0,7,0,48,7,34,'ivory')
    arch(0,3.3,0,16,24,'oak')
    for(const dir of pair){
     for(let i=0;i<3;i++)arch(dir*(14+i*4),3.4,21,2.5,6,'bronze')
     for(let j=0;j<3;j++)booth(dir*(51+52*j),9,44,j===1?'patina':'wine')
     pennant(...p(dir*20,7),34)
    }
    for(const dir of pair)screen(dir*97,64,112,31,'stone',6)
   }else if(kind==='model'){
    block(0,43,0,44,45,41,'staff')
    cap(0,43,41,21,24,'roof')
   }else{
    minaret(-half*.5,56,width>300?72:56)
    cap(30,57,28,24,23,'iron')
    block(30,57,0,48,48,28,'stone')
    if(width>300)for(const dir of pair)screen(dir*87,124,154,27)
   }
  }else if(kind==='palace'){
   // The onion dome beside the wheel in plates 97 and 98.
   screen(0,10,width-12,29,'ivory',10)
   block(0,54,0,90,87,52,'stone')
   for(let j=0;j<5;j++)block(0,54,31+4*j,92,89,1.4,'wine')
   arch(0,8,0,31,27)
   for(const dir of pair)minaret(dir*62,34,62)
   const profile=[[52,33],[61,40],[79,43],[92,35],[104,20],[111,8],[126,.6]]
   for(let i=1;i<profile.length;i++){
    const [z,r]=profile[i-1],[top,t]=profile[i]
    post(0,54,z,r,top-z,'ivory',t,20)
    // Crossed ribs follow the lozenge pattern visible in P2-098.
    for(let j=0;j<20;j++){
     const theta=(j+(i%2)*.5)*pi/10
     for(const dir of pair){
      const alpha=theta+dir*pi/20
      beam((r+.4)*Math.cos(theta),54+(r+.4)*Math.sin(theta),z,
       (t+.4)*Math.cos(alpha),54+(t+.4)*Math.sin(alpha),top,.43,'iron')
     }
    }
   }
   post(0,54,126,.5,9,'gilt')
  }
 }
}

// Omit standard lamp bases and light pools over the new approach paths.
function midwayLampClear(m,u,side){
 return !m.exhibits.some(e=>Math.sign(e.front)===side&&Math.abs(u-e.station-e.axis*side)<8)
}
