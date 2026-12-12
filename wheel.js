// 1893 Ferris wheel. Local coordinates are east along the Midway, transverse
// north, and elevation in feet. P2-105 shows the car ends of the wheel edge-on.
// Scale: Chicago Tribune, 18 June 1893, via Chicagology's Ferris Wheel entry.
// The stopped wheel is indexed between two cars for six simultaneous landings.
function buildFairWheel({T,box,put},x,y,angle){
  const c=Math.cos(angle),s=Math.sin(angle),signs=[-1,1]
  const at=(u,v)=>[x+u*c-v*s,y+u*s+v*c]
  const block=(u,v,z,w,d,h,key)=>box(...at(u,v),z,w,d,h,key,angle)
  // Square members stay visible from edge-on approaches. Orient along the
  // actual segment first, then rotate the entire local frame into the court.
  function beam([u,v,z],[U,V,Z],w,key='iron'){
    const dir=new T.Vector3(U-u,Z-z,v-V)
    const g=new T.BoxGeometry(w,dir.length(),w)
    g.applyQuaternion(new T.Quaternion().setFromUnitVectors(new T.Vector3(0,1,0),dir.normalize()))
    put(g,...at((u+U)/2,(v+V)/2),(z+Z)/2,key,angle)
  }
  function shaft(u,v,z,r,length,key,n=20){
    const g=new T.CylinderGeometry(r,r,length,n).rotateX(Math.PI/2)
    put(g,...at(u,v),z,key,angle)
  }
  const hub=140, sector=Math.PI/18
  const polar=(i,r,v)=>[r*Math.sin(i*sector),v,hub-r*Math.cos(i*sector)]
  const face=14.3
  // Broad twin iron crowns with a trussed outer forty feet. Swept ring
  // sections keep the silhouette round without a large number of members.
  function crown(v,r,w,d,key){
    const contour=new T.Shape()
    contour.absarc(0,0,r,0,2*Math.PI,false)
    const hole=new T.Path()
    hole.absarc(0,0,r-w,0,2*Math.PI,true)
    contour.holes.push(hole)
    const g=new T.ExtrudeGeometry(contour,{depth:d,bevelEnabled:false,curveSegments:72})
    g.translate(0,0,-d/2)
    // The project batches indexed primitives by material for GLB export.
    g.setIndex(Array.from({length:g.attributes.position.count},(_,i)=>i))
    put(g,...at(0,v),hub,key,angle)
  }
  shaft(0,0,hub,16/12,45,'iron',24)
  for(const side of signs){
    const v=side*face
    crown(v,125,2.125,1.4,'iron')
    crown(v,85,1.45,1.3,'iron')
    crown(v,44,.45,.48,'bronze')
    shaft(0,v,hub,8,1.5,'iron',32)
    shaft(0,v+side,hub,5.5,1.35,'bronze')
    shaft(0,side*21.7,hub,2.8,1.6,'gilt')
    for(let i=0;i<36;i++){
      const joint=polar(i,124,v),inner=polar(i,84.3,v)
      beam(inner,joint,1.02)
      beam(inner,polar(i+1,124,v),.72,'bronze')
      beam(polar(i,84.3,v),polar(i+.5,84.3,-v),.38)
      // Paired tension rods span roughly thirteen feet at the inner crown.
      for(const t of signs){
        beam(polar(i,7.4,v),polar(i+t*.44,84.3,v),2.5/12,'bronze')
      }
      for(let j=0;j<4;j++){
        const [u,b,h]=polar(i+j*.25,124,v+side*.84)
        block(u,b,h-.36,.72,.46,.72,'bulb')
      }
    }
    // Two 140 ft pyramidal towers. The inner face stays vertical. Taper
    // from a 50 by 40 ft footprint to a 6 ft square head bearing.
    const leg=(direction,outer,t)=>[
      direction*(25-22*t),side*(16+outer*(40-34*t)),1+t*(hub-2)
    ]
    for(const a of signs){
      for(const outer of [0,1]){
        const [u,b]=leg(a,outer,0)
        block(u,b,0,5,2,1.4,'stone')
        beam(leg(a,outer,0),leg(a,outer,1),1.85)
      }
      for(let k=0;k<6;k++){
        const p=k/6,q=(k+1)/6
        beam(leg(a,0,p),leg(a,1,p),.86)
        beam(leg(a,0,p),leg(a,1,q),.61,'bronze')
        beam(leg(a,1,p),leg(a,0,q),.61,'bronze')
        beam(leg(-1,a>0?1:0,p),leg(1,a>0?1:0,p),.84)
        beam(leg(a,1,p),leg(-a,1,q),.71)
      }
    }
    block(0,19*side,137,8,6,2,'iron')
    block(0,19*side,139,6,4,4,'bronze')
  }

  // Axles suspend 36 level cars. Keep every body upright regardless of its
  // angular position. Each long elevation has a door and five window bays.
  for(let i=0;i<36;i++){
    const [u,,pivot]=polar(i+.5,123.9,0)
    const z=pivot-8.55
    shaft(u,0,pivot,3.25/12,30,'iron',8)
    block(u,0,z,13,27,.45,'iron')
    block(u,0,z+.45,12.8,26.8,2.15,'wine')
    block(u,0,z+2.6,12.6,26.6,5.25,'glass')
    block(u,0,z+7.85,13,27,.67,'ivory')
    block(u,0,z+8.52,13,27,.48,'bronze')
    for(const t of signs){
      block(u+6.38*t,0,z+2.47,.23,26.9,.22,'gilt')
      for(let j=-3;j<=3;j++)block(u+6.36*t,j*4.4,z+2.6,.22,.22,5.25,'ivory')
      block(u+6.48*t,t*2.2,z+.47,.12,4.1,2.06,'oak')
      block(u+6.52*t,t*2.2,z+6.1,.08,4.05,.16,'ivory')
      for(let j=-1;j<=1;j++)block(u+j*3.4,t*13.38,z+2.6,.22,.18,5.25,'ivory')
      block(u,13.43*t,z+.45,3.23,.12,2.15,'oak')
      block(u,13.6*t,z+7.96,2,.15,.34,'bulb')
    }
  }

  // Six landing levels on each side, interpreted stairs and gallery.
  // The inner ends stop just outside the rotating car and rim envelope.
  block(0,0,0,142,107,.32,'stone')
  for(const side of signs){
    const low=polar(.5,123.9,0)[2]-8.55
    block(0,44*side,low-.7,123,9,.7,'oak')
    for(let j=-5;j<=5;j++){
      block(12*j,44*side,.32,.65,6,low-1,'iron')
      block(12*j,48*side,low,.32,.32,3.4,'bronze')
    }
    block(0,48*side,low+3.4,121,.35,.3,'gilt')
    for(const t of signs){
      for(let j=0;j<3;j++){
        const [u,,p]=polar(t*(j+.5),123.9,0)
        const level=p-8.55
        block(u,22*side,level-.7,11,12,.7,'oak')
        for(const a of signs){
          for(const b of [16.6,27.5]){
            block(u+a*5,b*side,.32,.52,.52,level-.3,'iron')
            block(u+a*5,b*side,level,.34,.34,3.1,'iron')
          }
          block(u+a*5,22*side,level+3.1,.29,11.5,.27,'gilt')
          beam([u+a*5,27.5*side,level+3.1],[u+a*5,40*side,low+3.1],.25,'gilt')
          beam([u+a*5,27.5*side,level-.6],[u+a*5,40*side,low-.6],.56)
        }
        const count=Math.max(1,Math.ceil((level-low)/.78))
        for(let k=0;k<count;k++){
          block(u,side*(28+(k+.5)*12/count),level-(level-low)*k/count-.65,
                10,12/count,.65,'oak')
        }
      }
      // Entry steps run along the Midway from each end of the gallery.
      for(let k=0;k<10;k++)block(t*(62.1+k*1.2),44*side,0,1.2,9,low*(10-k)/10,'stone')
      beam([t*61,48*side,low+3.4],[t*74,48*side,3.4],.3,'iron')
    }
  }
}
