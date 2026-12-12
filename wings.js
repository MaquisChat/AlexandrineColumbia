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

// D1 p.224 gives a 40 × 80 ft opening. The 60 ft barrel depth is a
// working dimension. Only the portal surround is solid in this pass.
function buildArch({T,put},{block,place},angle){
 const pi=Math.PI
 for(const s of [-1,1]){
  block(37*s,-26,0,34,60,119)
  block(37*s,-26,0,34,61,8,'stone')
  block(37*s,-26,8,34,61.5,1.3,'trim')
  block(37*s,-26,56,34,62,2,'trim')
  block(37*s,-26,58,34,62.5,2,'stone')
  for(const u of [23,49]){
   block(u*s,-56.6,9.3,4.7,2.5,46.7,'trim')
   block(u*s,-56.6,53.4,5.5,2.9,2.6,'stone')
  }
  block(36*s,-56.25,14,17,1.1,33,'stone')
  block(36*s,-56.9,16,14,.8,29,'ivory')
 }
 // The actual soffit is a closed extrusion. Its curve starts 60 ft up,
 // leaving the full passage width clear below the springing line.
 const arch=new T.Shape()
 arch.moveTo(-20,60)
 arch.absarc(0,60,20,pi,0,true)
 arch.lineTo(20,119)
 arch.lineTo(-20,119)
 arch.closePath()
 const shell=new T.ExtrudeGeometry(arch,{depth:60,bevelEnabled:false,curveSegments:16})
 shell.setIndex(Array.from({length:shell.attributes.position.count},(_,i)=>i))
 put(shell,...place(0,4),0,'ivory',angle)
 for(const v of [4.4,-56.4]){
  for(const [r,t,k] of [[20.95,.94,'trim'],[22.95,.64,'stone']]){
   put(new T.TorusGeometry(r,t,4,24,pi),...place(0,v),60,k,angle)
  }
  block(0,v,84,5.5,2.4,6,'trim')
  block(0,v,87.5,108,3.8,1.4,'stone')
  for(let i=0;i<19;i++)block((i-9)*5.3,v,89,2.2,3,2,'trim')
 }
}
