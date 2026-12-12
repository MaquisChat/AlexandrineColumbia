// Study 05. Append indexed meshes in local feet to the existing GLB groups.
// Positions are interpretive. Every planted footprint is outside the walking lane.
function createDressing({T,box,drum,put,rod,oval,ft},name){
 const pair=[-1,1], pi=Math.PI
 const {sin,cos}=Math

 // Closed diamond sections keep thin fronds visible from overhead and below.
 // A folded midrib and separated tips catch the light as the camera passes.
 function crown(x,y,z,r,bearing,fan){
  for(const key of ['leaf','frond']){
   const xyz=[],uv=[],indices=[]
   const blade=(theta,reach,rise,sag,w,split)=>{
    const start=xyz.length/3, c=cos(theta),s=sin(theta)
    for(let j=0;j<=5;j++){
     const t=j/5, along=t*reach
     const up=rise*t+sag*4*t*(1-t)
     const width=w*(.03+sin(pi*t)**.65*t**.38)
     const offset=split*w*t*t
     for(const [a,b] of [[0,.22],[-1,0],[0,-.1],[1,0]]){
      const side=offset+a*width
      xyz.push(along*c-side*s,up+width*b,-along*s-side*c)
      uv.push((a+1)*.5,t)
     }
     if(!j)continue
     const p=start+4*(j-1)
     for(let l=0;l<4;l++){
      const a=p+l, b=p+(l+1)%4
      indices.push(a,b,a+4,b,b+4,a+4)
     }
    }
   }
   const count=fan?14:10
   for(let i=key==='leaf'?0:1;i<count;i+=2){
    const a=bearing+i*2.39996, level=i/count
    const reach=r*(1-.72*level)
    const rise=r*(.15+level*1.5+.16*cos(i*4.1))
    const sag=r*(fan?.54:.23)*(1-level*.6)
    if(fan){
     for(let j=-1;j<=1;j++)
      blade(a,reach*(1-.09*Math.abs(j)),rise,sag,.078*r,j*2.15)
    }else blade(a,reach,rise,sag,.18*r,0)
   }
   const g=new T.BufferGeometry()
   g.setAttribute('position',new T.Float32BufferAttribute(xyz,3))
   g.setAttribute('uv',new T.Float32BufferAttribute(uv,2))
   g.setIndex(indices)
   g.computeVertexNormals()
   put(g,x,y,z,key)
  }
 }

 function planter(x,y,z,k,fan){
  // Profiles suggested by the foreground vessels in plates 13 and 23.
  const profile=[[0,1.15,.24,1.2],[.24,.92,.4,.75],[.64,.75,1.12,1.55],
                 [1.76,1.62,.22,1.62],[1.98,1.48,.28,1.59]]
  for(const [b,r,h,t] of profile)
   drum(x,y,z+b*k,r*k,h*k,fan?'clay':'patina',t*k,12)
  drum(x,y,z+2.26*k,1.42*k,.05,'shade',1.42*k,12)
  if(fan){
   drum(x,y,z+2.26*k,.32*k,2.15*k,'clay',.48*k,8)
   for(let j=0;j<4;j++)drum(x,y,z+(2.5+j*.48)*k,.42*k,.16*k,'bronze',.49*k,8)
  }
  crown(x,y,z+(fan?4.35:2.26)*k,k*(fan?4.1:2.4),x*.73+y*.2,fan)
 }

 if(name==='Ground'){
  // Retain the long clear grass panels in P2-115. Only dress their ends.
  for(const sign of pair)for(const center of [-145,295])for(const end of pair){
   const x=center+end*181
   planter(x,sign*200,.3,1+.12*sign*end,true)
   planter(x,sign*237,.3,.95,false)
   for(let i=0;i<7;i++)
    crown(x+end*(5+1.3*sin(i)),sign*(206+4*i),.30,1.55+.24*cos(i*2),i,false)
  }
  // Jackson's illuminated Court view shows striped beds. Tentatively
  // place two small interpretations at the canal end of the lawns.
  for(const sign of pair){
   const x=-282,y=sign*218
   drum(x,y,.3,16,.32,'leaf',16,32)
   for(let j=-2;j<=2;j++){
    const half=Math.floor(Math.sqrt(14**2-(5*j)**2))
    for(let i=-half;i<=half;i+=2){
     const g=new T.SphereGeometry(1,6,3).scale(1.1,.62,1.3)
     put(g,x+i,y+j*5+.23*sin(i),.89+.1*cos(i+j),j%2?'frond':'trim')
    }
   }
  }
  // P1 shows a rail supported by turned balusters. Omit the landings.
  for(const side of pair)for(const x of [-405,-386,469,488]){
   box(x+9.5,151*side,3.24,19,1.3,.42,'trim')
   for(let i=1;i<=9;i++){
    const a=x+i*1.9
    drum(a,151*side,1,.29,1.12,'staff',.49,6)
    drum(a,151*side,2.12,.49,1.12,'staff',.23,6)
   }
  }
 }

 // Bell-shaped echinus, stepped neck moulding and outward leaf tips.
 function capital(x,y,z,r){
  drum(x,y,z-1.15*r,.96*r,.25*r,'stone',1.02*r,12)
  drum(x,y,z-.9*r,.96*r,.9*r,'staff',1.32*r,12)
  for(let j=0;j<8;j++){
   const a=j*pi/4
   rod(x+r*cos(a),y+r*sin(a),z-r,x+1.29*r*cos(a),y+1.29*r*sin(a),z,.15*r,.25*r,'trim')
  }
 }
 if(name==='Peristyle'){
  // P2-013. Ornamental bosses, dentils, foliage capitals, panelled vault.
  for(const s of pair){
   for(let i=0;i<12;i++){
    const y=s*(62+21*i)
    capital(777,y,44.6,3)
    put(new T.CylinderGeometry(1.55,1.55,.52,12).rotateZ(pi/2),769.9,y,53.5,'trim')
    put(new T.TorusGeometry(1.2,.22,4,12).rotateY(pi/2),769.58,y,53.5,'stone')
   }
   for(let j=0;j<96;j++)box(769.7,s*(54+2.55*j),55.3,1.6,1.1,1.15,'trim')
   for(const y of [29,46])capital(769,s*y,47.8,3.5)
   for(const y of [83,188,272])planter(761,s*y,0,.98,false)
   // Inset frames intentionally omit unrecovered inscription text.
   for(const z of [65.7,75])box(767.15,0,z,.8,54,.55,'trim')
   box(767.15,s*26.7,65.7,.8,.6,9.5,'trim')
   box(768.5,s*37,25,3,10,14,'stone')
   box(766.8,s*37,26,1,8,12,'staff')
  }
  // Longitudinal ribs cross the existing bands in the portal soffit.
  for(let j=1;j<12;j++){
   const a=j*pi/12
   put(new T.BoxGeometry(59,1,1).rotateX(-a),800,19.1*cos(a),25+19.1*sin(a),'stone')
  }
 }
 if(name==='Administration'){
  // Plate 23 and Directory lines 20603–20616. Accent the east face.
  for(const s of pair){
   for(let j=0;j<12;j++)
    box(-918.75,s*(48+j*7),55.05,1.6,3,1.36,'trim')
   for(const y of [52,124])for(let j=1;j<12;j++)
    box(-917.35,s*y,8+4*j,.5,10,.21,'stone')
   for(const y of [73,103]){
    // Glazed fanlights over the lower windows.
    for(let j=1;j<6;j++){
     const a=j*pi/6
     rod(-918.65,s*y,38,-918.65,s*y+10*cos(a),38+10*sin(a),.21,.21,'trim')
    }
   }
  }
  for(let j=0;j<24;j++){
   const a=(j+.5)*pi/12
   const g=new T.TorusGeometry(3.15,.5,5,14).rotateY(pi/2)
   put(g,-1050+64.75*cos(a),64.75*sin(a),134,'trim',a)
  }
 }
 if(name==='Manufactures'){
  // Courtside facade. The long side is kept lean for distance views.
  for(const s of pair){
   for(let j=0;j<9;j++){
    const x=65+s*(54+j*(393.5-130)/9)
    capital(x,295,53.9,2)
   }
   for(const dx of [27,50])capital(65+s*dx,289,81.9,3)
   for(let j=0;j<16;j++)box(65+s*(1.65+j*3.3),288,89.3,1.55,3,1.8,'trim')
  }
 }
}
