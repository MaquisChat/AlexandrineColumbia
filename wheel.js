// 1893 Ferris wheel. Local coordinates are east along the Midway, transverse
// north, and elevation in feet. P2-105 shows the long car sides of the wheel edge-on.
// Scale: Chicago Tribune, 18 June 1893, via Chicagology's Ferris Wheel entry.
// The stopped wheel is indexed between two cars for six simultaneous landings.
// W1 also reproduces a car detail, a ground view and color illustrations.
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
  // Flat enamel and thin ironwork are batched per finish. Coordinates in
  // these arrays use the same Midway frame as the architectural blocks.
  const parts={}
  function mesh(vertices,indices,key){
    const batch=parts[key]??={coords:[],indices:[]},offset=batch.coords.length/3
    for(const [u,v,z] of vertices)batch.coords.push(u,z,-v)
    for(const i of indices)batch.indices.push(offset+i)
  }
  const quad=(p,key,reverse)=>mesh(p,reverse?[0,2,1,0,3,2]:[0,1,2,0,2,3],key)
  function pane(u,v,z,width,h,dir,key,side=false){
    const p=(offset,up)=>[u+(side?0:offset),v+(side?offset:0),z+up]
    quad([p(-width/2,0),p(width/2,0),p(width/2,h),p(-width/2,h)],key,side?dir<0:dir>0)
  }
  // One octahedron per socket. The viewer's lantern finish follows the
  // existing electric preset. The 2,500-light distribution is conjectural.
  function lamp(u,v,z,r=.24){
    mesh([[u+r,v,z],[u,v+r,z],[u-r,v,z],[u,v-r,z],[u,v,z+r],[u,v,z-r]],
      [0,1,4,1,2,4,2,3,4,3,0,4,1,0,5,2,1,5,3,2,5,0,3,5],'lantern')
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
    crown(v,125,2.125,19/12,'iron')
    crown(v,85,1.45,1.3,'iron')
    crown(v,44,.45,.48,'bronze')
    shaft(0,v,hub,8,1.5,'iron',32)
    shaft(0,v+side,hub,5.5,1.35,'bronze')
    shaft(0,side*21.7,hub,2.8,1.6,'gilt')
    // The spoked wheel views in W1 show open lacing in the deep
    // radial members. Keep the transverse braces clear of the cars.
    for(let i=0;i<36;i++){
      const radial=(r,b,z=v)=>[r*Math.sin(i*sector)+b*Math.cos(i*sector),z,
        hub-r*Math.cos(i*sector)+b*Math.sin(i*sector)]
      const inner=polar(i,84.3,v)
      for(const t of signs){
        beam(radial(84.3,.58*t),radial(124,.58*t),.4)
        beam(polar(i,7.4,v),polar(i+t*.44,84.3,v),2.5/12,'bronze')
        for(let j=0;j<10;j++){
          const r=84.3+j*3.9,V=v+t*.11
          const k=j%2?1:-1
          quad([radial(r,-.6*k,V),radial(r+.46,-.6*k,V),
            radial(r+4.36,.6*k,V),radial(r+3.9,.6*k,V)],'iron',k*t>0)
        }
      }
      beam(inner,polar(i+1,124,v),.72,'bronze')
      beam(inner,polar(i+1,84.3,-v),.33)
      if(side===1)beam(inner,polar(i,84.3,-v),.53)
      for(const [radius,count] of [[124,13],[84.3,9]])
        for(let j=0;j<count;j++)lamp(...polar(i+j/count,radius,v+side*.88))
    }
    // Two 140 ft pyramidal towers. The inner face stays vertical. Taper
    // from a 50 by 40 ft footprint to a 6 ft square head bearing.
    const leg=(direction,outer,t)=>[
      direction*(25-22*t),side*(16+outer*(40-34*t)),1+t*(hub-2)
    ]
    for(const a of signs){
      for(const outer of [0,1]){
        const [u,b]=leg(a,outer,0)
        block(u,b,-.1,5,2,1.5,'stone')
        block(u,b,1.4,3.7,2.2,.7,'iron')
        for(let j=0;j<54;j++){
          const [e,n,z]=leg(a,outer,(j+.5)/54)
          lamp(e+a*1.03,n,z,.22)
        }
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
    for(let j=1;j<6;j++){
      for(const a of signs)beam(leg(a,0,j/6),leg(-a,1,j/6),.39,'iron')
    }
    block(0,19*side,137,8,6,2,'iron')
    block(0,19*side,139,6,4,4,'bronze')
  }

  // W1 shows the end doors aligned with the north and south boarding
  // decks. P2-091 and P2-105 show five broad lights on each long side.
  for(let i=0;i<36;i++){
    const [u,,pivot]=polar(i+.5,123.9,0)
    const z=pivot-8.55
    shaft(u,0,pivot,3.25/12,30,'iron',8)
    block(u,0,z,13,27,.43,'iron')
    block(u,0,z+.43,12.8,26.8,1.7,'planks')
    block(u,0,z+2.13,12.6,26.6,5.65,'glass')
    block(u,0,z+7.78,13,27,.7,'gilt')
    block(u,0,z+8.48,13,27,.52,'wine')
    for(const t of signs){
      shaft(u,t*15,pivot,.66,.45,'bronze',8)
      // W1-2 shows the sill beams from below and close-set bars on the
      // lower glazing. Both read most clearly from the avenue.
      block(u+t*5.9,0,z-.32,.31,26.9,.35,'iron')
      block(u,t*13.1,z-.34,12.8,.31,.38,'bronze')
      const outside=u+t*6.43
      block(outside,0,z+2,.14,27,.19,'ivory')
      for(let j=0;j<=5;j++)block(u+6.35*t,(j-2.5)*5.3,z+2.1,.26,.26,5.7,'ivory')
      // A separate lower sash catches the sky below the transom.
      pane(u+t*6.32,0,z+2.16,26.4,1.33,t,'vault',true)
      pane(outside,0,z+6.46,26.7,1.28,t,'planks',true)
      pane(outside+.04*t,0,z+6.29,26.7,.17,t,'iron',true)
      pane(outside+.04*t,0,z+3.5,26.7,.11,t,'bronze',true)
      for(let j=0;j<5;j++){
        const m=(j-2)*5.3
        pane(outside,m,z+.65,4.7,1.05,t,'gilt',true)
        pane(outside+.02*t,m,z+.77,4.46,.8,t,'planks',true)
        for(const n of [-1,0,1])pane(outside,m+n*1.29,z+2.14,.055,4.15,t,'iron',true)
        for(const n of [-3,-1,1,3])pane(outside,m+n*.645,z+2.16,.053,1.33,t,'ivory',true)
      }
      for(const k of signs){
        block(u+k*1.62,t*13.32,z+.45,.21,.31,7.33,'ivory')
        block(u+k*6.22,t*13.32,z+2.13,.24,.31,5.65,'ivory')
        pane(u+3.9*k,t*13.45,z+6.46,4.27,1.32,t,'planks')
      }
      pane(u,t*13.49,z+.44,3.15,7.35,t,'oak')
      pane(u,t*13.52,z+2.16,2.57,4.1,t,'glaze')
      pane(u,t*13.54,z+.79,2.57,1.05,t,'planks')
      pane(u+1.39,t*13.56,z+3.1,.16,.44,t,'gold')
      pane(u,t*13.58,z+3.5,12.7,.11,t,'bronze')
      for(const shift of [-5,-3.9,-2.8,-.6,.6,2.8,3.9,5])
        pane(u+shift,t*13.57,z+2.15,.068,4.22,t,'iron')
      for(let j=0;j<6;j++)lamp(u+6.5*t,(j-2.5)*5.1,z+8.07,.17)
    }
  }

  // Six railed platforms per side in three mirrored pairs, after W1.
  // The inner ends stop just outside the rotating car and rim envelope.
  block(0,0,-.35,142,107,.67,'stone')
  for(const side of signs){
    const low=polar(.5,123.9,0)[2]-8.55
    block(0,44*side,low-.7,123,9,.7,'oak')
    for(let j=-5;j<=5;j++){
      block(12*j,44*side,.32,.65,6,low-1,'iron')
      block(12*j,48*side,low,.32,.32,3.4,'bronze')
    }
    block(0,48*side,low+3.4,121,.35,.3,'gilt')
    // Panel the outer landing skirts while leaving the central trestles open.
    for(const k of signs){
      block(k*44,48*side,.32,34,.75,low-.38,'stone')
      for(const z of [1,low-.6])block(k*44,48.4*side,z,34,.5,.49,'oak')
      for(let j=0;j<6;j++){
        block(k*(27+6.8*j),48.6*side,.44,.46,.5,low-.36,'umber')
        if(j<5)pane(k*(30.4+6.8*j),48.43*side,1.63,5.65,low-2.6,side,'ivory')
      }
      block(k*44,48*side,low+1.48,34,.22,.19,'bronze')
      for(let j=0;j<30;j++)block(k*(27.5+1.13*j),48*side,low,.11,.11,3.4,'iron')
    }
    for(const t of signs){
      for(let j=0;j<3;j++){
        const [u,,p]=polar(t*(j+.5),123.9,0)
        const level=p-8.55
        block(u,22*side,level-.7,11,12,.7,'planks')
        // Stepped staging lips meet the low car doors just beyond the rim.
        block(u,14.76*side,level-.38,4,2.55,.38,'iron')
        for(const a of signs){
          block(u+5*a,22*side,level+1.3,.16,11.4,.15,'bronze')
          for(let j=1;j<=6;j++)block(u+5*a,(16.6+j*1.54)*side,level,.1,.1,3.1,'iron')
        }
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

  // W1 ground view. The ribbed arch and the pale sign face the avenue.
  // Repeat the motif on the far approach as a provisional reverse elevation.
  const letters={
    F:'000424 0222',E:'24040020 0222',R:'0004242202 0220',
    I:'0424 1410 0020',S:'240402222000',W:'0400122024',
    H:'0400 0222 2420',L:'040020'
  }
  for(const end of signs){
    const P=(x,y,z)=>[end*x,end*y,z]
    const sign=(text,u,v,z,pitch)=>{
      for(let i=0;i<text.length;i++){
        const center=v+(i-(text.length-1)/2)*pitch
        for(const line of (letters[text[i]]||'').split(' ')){
          for(let j=2;j<line.length;j+=2){
            const point=n=>P(u,center+(+line[n]-1)*pitch*.316,z+(+line[n+1])*pitch*.29)
            beam(point(j-2),point(j),pitch*.13,'iron')
          }
        }
      }
    }
    block(72*end,0,-.34,5,61,8.84,'stone')
    block(73*end,0,8.45,4,62,.48,'iron')
    block(75*end,0,4,.4,39,4.35,'ivory')
    sign('FERRIS WHEEL',75.42,0,4.74,2.47)
    const arch=(v,offset=0)=>11.6+5.4*(1-(v/30)**2)+offset
    for(let j=0;j<=20;j++){
      const v=3*j-30
      beam(P(75,v,arch(v)),P(75,v,arch(v,5)),.22,'iron')
      beam(P(75,v,arch(v,5)),P(64,v,arch(v,5)),.22,'iron')
      if(j===20)continue
      const q=v+3
      quad([P(75,v,arch(v)),P(75,q,arch(q)),P(75,q,arch(q,5)),P(75,v,arch(v,5))],'vault',false)
      quad([P(64,v,arch(v,5)),P(75,v,arch(v,5)),P(75,q,arch(q,5)),P(64,q,arch(q,5))],'stone',false)
      for(const b of [0,5])beam(P(75,v,arch(v,b)),P(75,q,arch(q,b)),.26)
    }
    for(let j=0;j<26;j++){
      const v=(j-12.5)*2.29
      lamp(...P(75.21,v,arch(v,.35)),.24)
    }
    for(const k of signs){
      for(const x of [64,75])block(x*end,k*30,0,.71,.71,16.75,'iron')
      beam([75*end,k*30,7],[75*end,k*23,arch(23)],.4,'bronze')
      // Small ticket windows beside the passenger stairs.
      const U=end*69,V=k*54.5
      block(U,V,-.33,11,8,9,'planks')
      block(U,V,.38,11.5,8.4,1.1,'umber')
      block(U+5.5*end,V,3.2,.25,5,4,'glass')
      block(U,V+4*k,3.2,7,.25,4,'glass')
      block(U+5.7*end,V,3.04,1.33,5.6,.3,'oak')
      block(U,V+4.3*k,3.04,8,1.23,.3,'oak')
      block(U,V,8.67,12.2,9.5,.47,'wine')
      for(const t of signs){
        block(U+5.68*end,V+t*1.04,3.33,.21,.21,4,'ivory')
        block(U+t*1.3,V+4.22*k,3.33,.21,.21,4,'ivory')
      }
      const roof=new T.CylinderGeometry(.9,7,4.1,4).rotateY(Math.PI/4).scale(1.26,1,1)
      put(roof,...at(U,V),11.19,'patina',angle)
    }
  }
  // A tall lamp at the edge of the sign in W1-1 provides a second
  // scale cue below the cars. Its height and bracket profile are estimates.
  const lampPost=(z,h,r,key,top=r)=>
    put(new T.CylinderGeometry(top,r,h,10),...at(76.3,28),z+h/2,key,angle)
  lampPost(-.2,1.6,.77,'iron',.65)
  lampPost(1.4,1.3,.65,'bronze',.33)
  lampPost(2.7,11.6,.33,'iron',.21)
  lampPost(14.3,.71,.21,'bronze',.71)
  lampPost(15.01,.16,.77,'gilt')
  lampPost(15.17,.95,.36,'bulb',.76)
  lampPost(16.12,1.12,.76,'bulb',.65)
  lampPost(17.24,.61,.65,'bulb',.31)
  for(const t of signs){
    beam([76.3,28+t*.54,15.1],[76.3,28+t*.98,16],.12,'bronze')
    beam([76.3,28+t*.98,16],[76.3,28+t*.65,18.46],.12,'bronze')
  }
  lampPost(17.85,.55,.34,'bronze',.51)
  lampPost(18.4,.21,1.08,'iron')
  lampPost(18.61,.44,1.08,'bronze',.19)
  lampPost(19.05,.55,.16,'gilt',.03)
  for(const [m,{coords,indices}] of Object.entries(parts)){
    const g=new T.BufferGeometry()
    g.setAttribute('position',new T.Float32BufferAttribute(coords,3))
    g.setAttribute('uv',new T.Float32BufferAttribute(new Float32Array(coords.length/3*2),2))
    g.setIndex(indices)
    g.computeVertexNormals()
    put(g,x,y,0,m,angle)
  }
}

// W1-1, east approach. Static figures for scale at the foot of the arch.
// The 1896 Lumière film informs framing only. Use the 1893 fair wardrobe
// and keep both passageways clear. The paving here sits .11 ft below grade.
function addWheelVisitors(visitors,{wheel:[x,y],angle}){
  const c=Math.cos(angle),s=Math.sin(angle)
  function visitor(u,v,turn,style,pose){
    return {x:x+c*u-s*v,y:y+s*u+c*v,z:-.11,angle:angle+turn,style,pose}
  }
  visitors.add('Wheel_Visitors','Ferris Wheel',['W1-1','P2-105'],[
    visitor(92,-27,1.61,'coat','walk'),
    visitor(101,-7,-1.46,'dress','walk'),
    visitor(97,-11,-1.72,'coat','cane'),
    visitor(89,10,2.1,'dress','look'),
    visitor(105,28,1.4,'coat','walk'),
    visitor(123,50,-1.17,'dress','parasol'),
    visitor(119,52,-1.5,'coat','walk'),
    visitor(91,51,2.91,'coat','guide')
  ])
}
