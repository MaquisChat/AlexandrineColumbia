// Manufactures, P2-002, 003, 005 and 006. The tier divisions follow the
// earlier exterior massing. The framing behind the clerestory is inferred.
function buildWings({T,put,box},x,y){
 // Half east-west, half north-south, height in local feet.
 const tiers=[[191,640,123],[260,690,117],[260,690,99],
              [310,730,94],[310,730,84],[337.5,787.5,82],
              [337.5,787.5,76],[369,814,73],[382,832,66]]
 function sheet(points,key){
  const g=new T.BufferGeometry()
  g.setAttribute('position',new T.Float32BufferAttribute(points.flatMap(([e,n,z])=>[e,z,-n]),3))
  g.setAttribute('uv',new T.Float32BufferAttribute([0,0,1,0,1,1,0,1],2))
  g.setIndex([0,1,2,0,2,3])
  g.computeVertexNormals()
  put(g,x,y,0,key)
 }
 function steel([e,n,z],[u,v,h],width,depth=width,key='iron'){
  const d=new T.Vector3(u-e,h-z,n-v)
  const g=new T.BoxGeometry(width,d.length(),depth)
  g.applyQuaternion(new T.Quaternion().setFromUnitVectors(new T.Vector3(0,1,0),d.normalize()))
  put(g,x+(e+u)/2,y+(n+v)/2,(z+h)/2,key)
 }
 for(const long of [true,false])for(const side of [-1,1]){
  const point=(u,v,z)=>long?[v*side,u,z]:[u,v*side,z]
  const frame=(u,v,z,w,d,h,key='iron')=>{
   const [e,n]=point(u,v,z)
   box(x+e,y+n,z,long?d:w,long?w:d,h,key)
  }
  const levels=tiers.map(([e,n,z])=>long?[n,e,z]:[e,n,z])
  for(let i=0;i<levels.length-1;i++){
   const [l,v,z]=levels[i],[L,V,H]=levels[i+1]
   const glass=v===V
   // Cut out the four solid portal masses from the eaves and soffits.
   const gap=i>=5?54:0
   for(const s of [-1,1]){
    sheet([point(s*gap,v,z),point(s*l,v,z),point(s*L,V,H),point(s*gap,V,H)],
      glass?'dayGlass':'vault')
    if(!glass)steel(point(s*l,v,z-.35),point(s*L,V,H-.35),1.8)
    if(glass){
     const width=l-gap
     for(const h of [z-1.25,H]){
      frame(s*(gap+width/2),v,h,width,4,1.25,'trim')
     }
     const count=Math.ceil(width/14)
     for(let j=1;j<=count;j++){
      const u=s*(gap+width*j/count)
      frame(u,v,H,j%3?.8:1.7,2.8,z-H)
     }
     if(z-H>8)frame(s*(gap+width/2),v,(z+H)/2,width,1,.7)
    }
   }
  }
  // Transverse tie beams and diagonals, set out with the central arches.
  const count=long?13:4
  for(let j=-count;j<=count;j++){
   const u=j*(long?48:46)
   const at=(index,z)=>point(u,levels[index][1],z)
   const mid=(i,z)=>point(u,(levels[i][1]+levels[i+1][1])/2,z)
   const upper=[at(0,121),mid(0,118),at(1,115),at(2,97),mid(2,94.5),at(3,92),at(4,82),at(5,80)]
   if(!j){
    // Leave the full height of the barrel clear in the approach bay.
    steel(upper[0],at(0,89),1.7)
    steel(at(0,89),at(4,85),2)
    steel(at(0,89),upper[1],1.2)
    steel(upper[1],at(2,87),1.2)
    steel(at(2,87),upper[2],1.2)
    steel(at(2,87),upper[4],1.2)
    steel(upper[4],at(4,85),1.2)
    steel(upper[5],at(4,85),1.2)
    continue
   }
   const lower=[at(0,89),mid(0,84),at(2,78),mid(2,74),at(4,71),at(5,69)]
   for(let k=1;k<upper.length;k++)steel(upper[k-1],upper[k],1.7)
   for(let k=1;k<lower.length;k++)steel(lower[k-1],lower[k],1.6)
   for(const [p,q] of [[0,0],[0,1],[1,1],[2,1],[2,2],[3,3],[4,3],[5,3],[5,4],[6,5],[7,5]])
    steel(upper[p],lower[q],1)
   if(Math.abs(u)>54){
    steel(upper[7],at(6,75),1.25)
    steel(at(6,75),at(8,65.5),1.35)
    steel(lower[5],at(8,65.5),1.65)
    steel(lower[5],mid(6,72),.9)
   }
  }
  for(const [i,z] of [[0,89],[2,78],[4,71]]){
   const [l,v]=levels[i]
   if(!i)frame(0,v,z-1,2*l,2,2)
   else for(const s of [-1,1])frame(s*(l+36)/2,v,z-1,l-36,2,2)
  }
 }
}

// D1 p.224, P2-001/002/003/005. Each call makes one elevation. The
// corner pavilions have two visible fronts but share a single core.
// The three arches of the middle pavilion include one through opening.
function buildManufacturesFacade({T,put,facade,drum,pennant},sign,long){
 const half=long?843.5:393.5
 const angle=long?-sign*Math.PI/2:sign>0?0:Math.PI
 const {block,place}=facade(65+(long?sign*393.5:0),1138.5+(long?0:sign*843.5),angle)
 const sides=[-1,1],pi=Math.PI
 const {sin,cos}=Math

 // Batch narrow reveals, mouldings, fretwork and cast relief by surface.
 // Points on the elevation are [across, up, out]. The base is in feet.
 const batches={}
 let jamb=0 // ±1 rotates relief onto the two walls of the passage
 function face(key,...pts){
  const {pos,idx}=batches[key]??={pos:[],idx:[]}
  const i=pos.length/3
  for(const [u,z,v] of pts){
   if(jamb)pos.push(-jamb*v,z,26-jamb*u)
   else pos.push(u,z,-v)
  }
  for(let j=2;j<pts.length;j++)idx.push(i,i+j-1,i+j)
 }
 function flat(u,v,z,w,h,key){
  face(key,[u-w/2,z,v],[u-w/2,z+h,v],[u+w/2,z+h,v],[u+w/2,z,v])
 }
 function leaf(u,v,z,w,h,bow,lean=0){
  const a=[u,z,v],b=[u+lean-w/2,z+h*.58,v],c=[u+lean,z+h,v]
  const d=[u+lean+w/2,z+h*.58,v],e=[u+lean*.8,z+h*.48,v+bow]
  face('staff',a,b,e)
  face('trim',b,c,e)
  face('staff',c,d,e)
  face('stone',d,a,e)
 }
 // A semicircular or low segmental head. Return the head into the
 // thickness of the wall, then turn the stepped archivolt out to daylight.
 function arch(u,v,back,z,r,rise,top,n,trim){
  const at=(i,d=0,out=v)=>[u-(r+d)*cos(pi*i/n),z+(rise+d)*sin(pi*i/n),out]
  for(let i=0;i<n;i++){
   const a=at(i),b=at(i+1)
   face('staff',a,[a[0],top,v],[b[0],top,v],b)
   face('stone',a,b,at(i+1,0,back),at(i,0,back))
   for(const [d,h,D,H,key] of trim)
    face(key,at(i,d,v+h),at(i,D,v+H),at(i+1,D,v+H),at(i+1,d,v+h))
  }
 }
 const rim=[[0,0,.18,.85,'stone'],[.18,.85,.9,1.08,'trim'],
            [.9,1.08,1.2,.5,'stone'],[1.2,.5,2.1,.5,'staff'],[2.1,.5,2.45,0,'trim']]
 // Recessed rectangular coffers, aligned in rows around the curve.
 function coffers(u,z,r,v,depth,count,rows){
  const point=(i,j,radius=r-.14)=>[u-radius*cos(pi*i/count),z+radius*sin(pi*i/count),v-depth*j/rows]
  for(let i=0;i<count;i++)for(let j=0;j<rows;j++){
   const a=point(i+.07,j+.08),b=point(i+.93,j+.08)
   const c=point(i+.93,j+.92),d=point(i+.07,j+.92)
   face('soffit',a,b,c,d)
   const inset=r-.23
   face('stone',point(i+.13,j+.17,inset),point(i+.87,j+.17,inset),point(i+.87,j+.83,inset),point(i+.13,j+.83,inset))
  }
 }
 // Sashes run into the round head. The lighter intermediate bars in
 // P2-003 stop at the arch. Paired half-round lights recur in the porticoes.
 function sash(u,v,z,r,spring){
  const top=spring+r
  flat(u,v,z,r*2,top-z,'glass')
  for(const s of sides){
   flat(u+s*r/3,v+.16,z,.54,spring-z+r*.93,'trim')
   flat(u+s*r*.67,v+.13,z,.19,spring-z+r*.74,'stone')
  }
  flat(u,v+.18,spring-.43,2*r,.86,'trim')
  flat(u,v+.11,z+(spring-z)*.5,2*r,.19,'stone')
 }
 function rosette(u,v,z,r,n){
  const pt=(i,k,h)=>[u+k*r*cos(2*pi*i/n),z+k*r*sin(2*pi*i/n),v+r*h]
  for(let i=0;i<n;i++){
   const p=pt(i,1,0),q=pt(i+1,1,0),a=pt(i,.63,.29),b=pt(i+1,.63,.29)
   face('trim',p,a,b,q)
   face(i%2?'stone':'staff',a,[u,z,v+.11*r],b)
  }
 }
 function urn(u,v,z,r){
  drum(...place(u,v),z,.52*r,1.3*r,'stone',1.14*r,6)
  drum(...place(u,v),z+1.3*r,1.14*r,.76*r,'trim',.56*r,6)
  for(const s of sides)leaf(u+.85*r*s,v,z+.12*r,r,1.84*r,.52*r,.48*r*s)
 }

 // P2-003. The long arcade has two distinct registers with a shallow
 // segmental arch below every tall tripartite arched window.
 const count=long?24:9,width=half-130,step=width/count
 const r=.366*step,pier=step-2*r
 for(const side of sides){
  const center=side*(54+width/2)
  block(center,-17,0,width,6,66)
  block(center,-7.8,53,width,12.4,13)
  for(const [v,z,d,h,key] of [
   [-6.8,16.7,14.4,.72,'stone'],[-7.7,17.42,12.6,3.1,'staff'],[-6.7,20.52,14.6,.74,'trim'],
   [-7.6,21.26,12.8,1.15,'stone'],[-6.6,52.7,14.8,.75,'trim'],[-7.3,57.1,13.4,.65,'stone'],
   [-7.2,57.75,13.6,1.22,'soffit'],[-6,58.97,16,1.14,'trim'],[-7.2,60.11,13.6,.72,'stone'],
   [-6.2,65.2,15.6,.8,'trim'],[-20,20,2,.8,'trim'],[-20,54.4,2,1.1,'stone']
  ])block(center,v,z,width,d,h,key)

  for(let i=0;i<count;i++){
   const u=side*(54+step*(i+.5))
   // Structural wall at the rear of the arcade. Door and window depths
   // are scenic. Only the four central archways are through passages.
   arch(u,-1.6,-13.7,12.6,r,3.4,17,8,[[0,0,.48,.42,'trim']])
   flat(u,-13.7,0,2*r,16.8,'glass')
   flat(u,-13.35,.4,r*1.66,11.8,'iron')
   for(const dx of [-1,0,1])flat(u+dx*r*.82,-13.1,.4,.34,11.8,'stone')
   for(const dx of [-1,1]){
    flat(u+dx*r*.41,-13,1.1,r*.68,2.3,'glass')
    flat(u+dx*r*.41,-13,4.14,r*.68,5.3,'glass')
   }
   for(const z of [9.55,12.1])flat(u,-13.1,z,r*1.67,.31,'trim')
   arch(u,-1.6,-5.8,40,r,r,53,14,[[0,0,.23,.91,'stone'],[.23,.91,1.48,.28,'trim']])
   sash(u,-5.8,22.35,r,40)
   face('stone',[u-r,22.4,-1],[u+r,22.4,-1],[u+r,22.4,-6],[u-r,22.4,-6])
   block(u,-.65,50.15,1.64,2.15,2.54,'trim')
   // Diamond fret below the coping, small modillions in the shadow band.
   flat(u,-.69,60.83,step,4.37,'stone')
   for(let j=0;j<7;j++){
    const a=u+step*(j/7-.5),b=a+step/7
    for(const [l,t] of [[a,b],[b,a]])
     face('trim',[l,60.83,-.22],[t,65.2,-.22],[t+.45,65.2,-.22],[l+.45,60.83,-.22])
    flat((a+b)/2,.35,57.75,1.76,1.22,'trim')
   }
  }
  for(let i=0;i<=count;i++){
   const edge=i===count||i===0,limit=i? -1:1
   const u=side*(54+i*step),x=u+(edge?side*limit*pier/4:0)
   block(x,-7.8,0,edge?pier/2:pier,12.4,53)
   if(i===count)continue
   block(u,-.8,0,5.4,2.8,1.9,'stone')
   block(u,-.68,1.9,4.7,2.45,14.8)
   block(u,-.58,22.4,4.7,2.55,16.5)
   block(u,-.08,38.9,6.3,3.25,1.22,'trim')
   for(const s of sides){
    leaf(u+1.3*s,.7,36.8,1.55,2.32,.84,.34*s)
    leaf(u+2*s,-1.45,46,2.56,5.2,1.32,2.4*s)
   }
   rosette(u,-1.53,48.2,2.74,8)
   leaf(u,-1.52,45.12,1.3,2.65,.82)
   block(u,-.86,60.7,4.25,4,5.3)
   urn(u,-.5,66,1.48)
   drum(...place(u,-.5),68.8,.205,15,'bronze',.1,5)
   block(u,-20.5,0,3.4,1.55,54.4,'stone')
  }
 }

 // Fluted shafts with a splayed bell and two rows of overlapping leaves.
 // Keep the Court side capital axes aligned with the additional casts
 // applied by dressing.js.
 function column(u,v,base,neck,r){
  block(u,v-.95,0,3.42*r,3.95*r,base-1.8,'stone')
  block(u,v-.95,.75,3.6*r,4.1*r,.82,'trim')
  block(u,v-.95,base-1.8,3.75*r,4.25*r,1.24,'trim')
  block(u,v+2*r-.85,2.28,2.84*r,.42,base-4.78)
  block(u,v+2*r-.69,2.78,2.44*r,.38,base-5.78,'stone')
  drum(...place(u,v),base-.56,1.39*r,1.36,'stone',1.12*r,14)
  const shaft=(i,z,k)=>[u+k*r*cos(pi*i/16),z,v+k*r*sin(pi*i/16)]
  for(let i=0;i<32;i++){
   const a=i%2?.93:1,b=i%2?1:.93
   face('trim',shaft(i,base+.8,a),shaft(i,neck,a*.85),shaft(i+1,neck,b*.85),shaft(i+1,base+.8,b))
  }
  drum(...place(u,v),neck-.24,.94*r,.56,'stone',1.04*r,12)
  drum(...place(u,v),neck+.32,.97*r,1.42*r,'staff',1.28*r,12)
  for(let i=-1;i<=5;i++){
   const a=i*pi/4,c=cos(a),s=sin(a)
   const point=(radius,z,side=0)=>[u+r*(c*radius-s*side),neck+r*z,v+r*(s*radius+c*side)]
   const foot=point(.95,0),tip=point(1.48,1.52),mid=point(1.42,.89)
   for(const j of sides){
    const edge=point(1.14,1.12,j*.54)
    face('staff',foot,edge,mid)
    face('trim',mid,edge,tip)
   }
  }
  // Front volutes, a beaded centre and shorter leaves on the bell.
  for(const s of sides){
   const spiral=(i,thick)=>{
    const a=.28*pi-i*.57,k=.52-i*.026+thick
    return [u+s*r*(1+k*cos(a)),neck+r*(1.28+k*sin(a)),v+r*(1.33+i*.008)]
   }
   for(let i=0;i<14;i++)
    face('trim',spiral(i,0),spiral(i,.14),spiral(i+1,.14),spiral(i+1,0))
   leaf(u+s*r*.34,v+.95*r,neck+.03*r,.9*r,1.21*r,.61*r,.23*s*r)
  }
  rosette(u,v+1.37*r,neck+1.29*r,.37*r,8)
  block(u,v,neck+1.49*r,2.94*r,2.94*r,.55*r,'trim')
 }
 function cornice(u,width,v,z,n){
  for(const [h,d,H,key] of [[0,2,.96,'trim'],[1,1.46,.77,'stone'],[5.2,2,.94,'trim'],
   [6.14,1.45,1.65,'soffit'],[7.79,5,1.5,'trim'],[9.29,3.4,.83,'stone']])
   block(u,v,z+h,width+d,d*2,H,key)
  for(let i=0;i<n;i++)block(u+width*((i+.5)/n-.5),v+1.7,z+6.14,1.85,3,1.65,'staff')
 }
 // P2-005 shows figures and foliage in the spandrels. The casts here
 // indicate the relief and silhouette, without assigning iconography.
 function spandrels(u,v,z,r){
  for(const s of sides){
   leaf(u+s*r*1.09,v,z+.56*r,r*.18,r*.51,1.7,-s*r*.17)
   for(let i=0;i<4;i++)leaf(u+s*(.96-i*.08)*r,v,z+(.76+i*.068)*r,r*.13,(.29-i*.05)*r,1.15,-s*.22*r)
  }
  block(u,v+.8,z+r-.57,3.28,2.3,3.2,'trim')
 }
 // Paired arched doors inside the corner loggia, and the subordinate
 // openings to either side of the main arch.
 function innerDoor(u,v,r,head){
  const z=head-r
  arch(u,v,v-2,z,r,r,head+1.65,12,[[0,0,.28,.61,'stone'],[.28,.61,1.24,.11,'trim']])
  sash(u,v-2,1,r,z)
  for(const s of sides){
   block(u+s*(r+.68),v-1,0,1.36,2.32,head+1.65)
   block(u+s*(r+.68),v-.36,z-.75,2.2,3.2,.86,'trim')
   flat(u+s*r*.43,v-1.52,.2,.77*r,z*.52,'iron')
   flat(u+s*r*.43,v-1.47,1.25,.63*r,z*.42,'glass')
  }
  flat(u,v-1.26,z*.52,r*2,.85,'stone')
 }
 for(const side of sides){
  const u=side*(half-38)
  // Share the corner block between the two perpendicular elevations.
  // Both coffered entrance recesses are 18 ft deep.
  if(!long){
   block(u,-38,0,38,38,68)
   block(u,-38,68,76,76,27)
   block(u,-38,95,79,79,2,'trim')
  }
  // The cheeks and rear returns close against both adjacent walls.
  for(const s of sides){
   block(u+s*28.45,-7.5,0,19.1,21,68)
   if(s!==side)block(u+s*28.45,-47,0,19.1,58,68)
  }
  block(u,-17,0,37.8,4,68,'stone')
  arch(u,3,-15,43.5,18.9,18.9,68,24,rim)
  coffers(u,43.5,18.9,2,16,18,5)
  spandrels(u,3.03,43.5,18.9)
  for(const s of sides){
   innerDoor(u+s*9.1,-11.1,7.58,36)
   block(u+s*18.88,-6,0,1.5,18,43.5,'stone')
   block(u+s*19,-5.92,42,2.6,18.1,1.5,'trim')
   for(const du of [24,33.4])column(u+s*du,4.6,12.7,61.1,2.62)
   block(u+s*28.8,1.7,66,18.4,5.6,28)
   block(u+s*28.8,2,93,19.2,6,2,'trim')
   block(u+s*28.8,4.7,80.6,12.4,.79,11.3,'stone')
   block(u+s*28.8,5,81.2,11.2,.9,10,'staff')
   rosette(u+s*28.8,5.5,86,4.18,16)
   urn(u+s*28.8,0,97,2.22)
   pennant(...place(u+s*28.8,0),100)
  }
  block(u,-12.31,37.65,37.8,4.4,4.66,'stone')
  block(u,-12.3,41.67,37.8,5.35,1.83,'trim')
  // Mural location only. The image cannot be reliably recovered from
  // the monochrome plate. Leave a bordered, unpainted lunette.
  arch(u,-12,-14.4,43.5,16.6,16.6,61,18,[[0,0,.44,.41,'trim']])
  cornice(u,76,3.7,66.25,23)
  block(u,1.5,76.37,76,3,2.85,'stone')
  block(u,1.5,79.22,76,4,.82,'trim')
  block(u,.55,92.4,76,2.7,.68,'trim')
 }

 // P2-003 and D1. The central barrel has a clear 40 ft span, 60 ft
 // springing and an 80 ft crown. Model the return as a full 60 ft vault.
 for(const s of sides){
  block(39*s,-29,0,30,54,56)
  block(37*s,-29,56,34,54,63)
  // Glazed arch on the inner return, visible across the passage in
  // P2-003. The jamb panels stop at the 20 ft clear half-width.
  for(const t of sides){
   const a=-26+t*20
   block(22.15*s,a,0,3.7,20,56)
   block(22*s,a,0,4,20,7.78,'stone')
   block(22*s,a,7.78,4,20,1.26,'trim')
   block(22*s,a,43.1,4,20,1.55,'trim')
   block(22*s,a,54.6,4,20,1.4,'stone')
  }
  jamb=s
  arch(0,-20.44,-23.88,39,10,10,56,16,[[0,0,.35,.42,'stone'],[.35,.42,1.64,.19,'trim']])
  sash(0,-23.88,1,10,39)
  flat(0,-23.32,15.9,20,3.2,'stone')
  for(const h of [15.69,18.93])flat(0,-23.21,h,20,.56,'trim')
  for(const t of sides){
   flat(t*4.9,-23.37,0,9.6,15.8,'iron')
   for(const z of [1.3,8.4])flat(t*4.9,-23.27,z,7.8,6.37,'glass')
   flat(t*20,-20.24,10.4,12.6,31.38,'stone')
   flat(t*20,-20.18,11.2,11.15,29.78,'staff')
   flat(t*20,-20.22,45.12,12.6,8.84,'stone')
   rosette(t*20,-20.18,49.54,3.84,12)
   leaf(t*20,-20.15,22.14,6.72,17.4,.14)
   for(const p of sides)leaf(t*20+p*1.3,-20.16,26.85,2.9,10.2,.14,p*2.46)
  }
  jamb=0
  block(37*s,-29,56,34,56,2,'trim')
  block(37*s,-29,58,34,56.5,2,'stone')
  for(const u of [23,49]){
   block(u*s,-56.6,9.3,4.7,2.5,46.7,'trim')
   block(u*s,-56.6,53.4,5.5,2.9,2.6,'stone')
  }
  block(36*s,-56.25,14,17,1.1,33,'stone')
  block(36*s,-56.9,16,14,.8,29,'ivory')
  // Side arches and their inscription tablets.
  innerDoor(38.5*s,3.3,8.61,46)
  coffers(38.5*s,37.39,8.61,3.25,1.86,12,1)
  for(const u of [24.945,50.555])block(u*s,1,0,u<30?9.89:6.89,6,49)
  block(38.5*s,-.66,0,17.22,2.68,48,'stone')
  block(38.5*s,2.2,47.65,17.22,2.26,1.36,'stone')
  block(37*s,1,49,34,6,70)
  block(38.5*s,4.44,55,19.8,1.25,24.35,'stone')
  block(38.5*s,5.1,56,18.12,.53,22.6,'staff')
  block(38.5*s,5.52,54.37,20.54,2.78,1.28,'trim')
  for(let j=-4;j<=4;j++)block(38.5*s+j*2,5.41,53.12,1.1,2.2,1.26,'stone')
  for(const t of sides){
   rosette(38.5*s+t*6.75,4.08,48.6,1.68,10)
   leaf(38.5*s+t*8.2,4.04,45,1.4,4.8,1.24,-t*2.1)
  }
  for(const u of [27,50])column(u*s,6,17.58,77.6,3)
 }
 arch(0,4,-56,60,20.4,20.4,119,32,[[0,0,-.4,.42,'stone'],[-.4,.42,.88,1,'trim'],[.88,1,2.1,0,'stone']])
 coffers(0,60,20.4,-3.5,45,16,10)
 spandrels(0,4.05,60,20.4)
 // Return at the springing and an archivolt on the interior elevation.
 for(let i=0;i<32;i++){
  const at=(j,v,r)=>[-r*cos(pi*j/32),60+r*sin(pi*j/32),v]
  face('staff',at(i,-56,20.4),at(i+1,-56,20.4),[at(i+1,-56,20.4)[0],119,-56],[at(i,-56,20.4)[0],119,-56])
  for(const v of [-56.1,-26]){
   face('trim',at(i,v,20),at(i,v,21.8),at(i+1,v,21.8),at(i+1,v,20))
   face('trim',at(i,v,20),at(i+1,v,20),at(i+1,v+1.1,20),at(i,v+1.1,20))
  }
 }
 for(const s of sides)block(20.2*s,-26,60,.4,60,.8,'stone')
 block(0,-25,82.9,108,60,8.1)
 block(0,-25,91,112,66,6,'trim')
 block(0,-25,97,108,60,20)
 block(0,-25,117,112,66,5,'trim')
 cornice(0,108,5.1,82.97,sign<0&&!long?0:32)
 block(0,5.22,99,108,1.66,.82,'trim')
 block(0,5.25,114.8,108,1.72,.94,'stone')

 // Simplified 18 ft staff eagles in relief at the attic projections.
 function eagle(u,z){
  for(const s of sides){
   leaf(u,10,z+1.8,3.1,9,2.12,s*1.4)
   for(let j=0;j<5;j++){
    const a=u+s*(1.45+.6*j)
    const b=u+s*(3.2+.83*j)
    const t=z+10.5+j*1.72
    face('stone',[u,z+5,10.1],[a,z+8,11],[b,t,10.7])
    face('trim',[a,z+8,11],[b,t,10.7],[b+s*.64,t-.27,9.8],[a+s*.72,z+7.3,10.4])
   }
   leaf(u+s*1.47,10,z,1.68,6,1.34,-s*1.25)
  }
  leaf(u,10.4,z+3.3,5.72,9.88,3.35)
  leaf(u-.48,11.4,z+10,2.8,4.42,2.14,.42)
  face('stone',[u,z+13.45,12.8],[u-2.6,z+12.95,12.36],[u-1.16,z+11.9,13.1])
 }
 for(const s of sides)for(const a of [27,50]){
  const u=a*s
  block(u,6.7,83.4,11.4,6,32)
  block(u,6,90.36,13.54,9.8,3.48,'trim')
  block(u,6,95.74,12.14,8.82,1.35,'stone')
  block(u,6,115.4,13.36,10,4.15,'trim')
  eagle(u,104)
  pennant(...place(u,4.4),122)
 }
 for(const [key,{pos,idx}] of Object.entries(batches)){
  const g=new T.BufferGeometry()
  g.setAttribute('position',new T.Float32BufferAttribute(pos,3))
  g.setAttribute('uv',new T.Float32BufferAttribute(new Float32Array(pos.length/3*2),2))
  g.setIndex(idx)
  g.computeVertexNormals()
  put(g,...place(0,0),0,key,angle)
 }
}
