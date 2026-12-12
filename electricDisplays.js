// Schematic Electricity Building counters in local feet. u points right
// when seen from the aisle on either side, v comes toward the visitor.
function makeElectricDisplays({T,box,drum,rod,put},x,y,side,variant) {
  const X=v=>x-side*v, Y=u=>y-side*u
  const slab=(u,v,z,w,d,h,m)=>box(X(v),Y(u),z,d,w,h,m)
  const post=(u,v,z,r,h,m,top=r)=>drum(X(v),Y(u),z,r,h,m,top,8)
  function beam(u,v,z,U,V,Z,r,m,top=r){
    rod(X(v),Y(u),z,X(V),Y(U),Z,r,top,m)
  }
  function lamp(u,v,z,r,key='bulb'){
    put(new T.SphereGeometry(r,6,4),X(v),Y(u),z,key)
  }
  // Axial cylinders face the nave. Toruses use the same face normal.
  function disc(u,v,z,r,d,m){
    put(new T.CylinderGeometry(r,r,d,12).rotateZ(Math.PI/2),X(v),Y(u),z,m)
  }
  function rim(u,v,z,r,w,m){
    put(new T.TorusGeometry(r,w,5,16).rotateY(Math.PI/2),X(v),Y(u),z,m)
  }
  const signs=[-1,1]
  const bell=variant==='bell'
  const lamps=variant==='lamps'
  slab(0,0,0,48,19,.33,'umber')
  slab(0,0,.33,47.6,18.6,.13,'ivory')

  if(bell){
    // P2-032. The portico, clerestories and dome are reduced to a kiosk.
    // Ground the telephone display in D1 entry 386, distinct from the
    // neighboring machinery tables in the foreground of the photograph.
    slab(0,-6,.46,46,6,14.7,'staff')
    slab(0,-2.94,.5,23,.2,12.8,'oak')
    for(const s of signs){
      slab(s*17.5,-1.4,.46,11,3.6,13.6,'staff')
      slab(s*17.5,.48,3.4,3,.22,4.6,'glass')
      slab(s*17.5,.63,3.4,.16,.16,4.6,'ivory')
      slab(s*17.5,.65,8,3.55,.36,.42,'stone')
      for(const j of [-1,0,1])slab(s*17.5+3*j,.5,10.4,2.45,.24,2.7,'shade')
    }
    slab(0,-3.4,13.35,47,9.6,1.3,'ivory')
    slab(0,-3.4,14.65,47.3,9.85,.42,'trim')
    for(const j of [-10,-6,-2,2,6,10]){
      slab(j,2,.46,2.05,2.05,.55,'stone')
      post(j,2,1,.71,11.5,'trim',.57)
      slab(j,2,12.5,1.8,1.8,.85,'ivory')
      for(const s of signs)disc(j+s*.6,2.8,12.87,.34,.24,'trim')
    }
    slab(0,2,13.35,24,3,1.75,'staff')
    slab(0,2,15.1,25,3.4,.28,'ivory')
    // The stepped tympanum sits in front of the reduced dome.
    for(let i=0;i<8;i++)slab(0,3,15.38+.31*i,23.75-3*i,1.2,.31,'staff')
    for(const s of signs)beam(0,3.6,18,s*12.4,3,15.3,.3,'trim')
    // Low-poly cupola and crown.
    post(0,-2,15.1,7.4,.9,'stone')
    put(new T.SphereGeometry(1,18,7,0,Math.PI*2,0,Math.PI/2).scale(6.9,6,6.9),
        X(-2),Y(0),16,'staff')
    post(0,-2,21.8,1.9,.42,'gilt')
    post(0,-2,22.22,.45,1.6,'bronze',.12)

    // Abbreviated beam lettering, modeled so it survives GLB export.
    const strokes={B:'06853 01253',E:'2068 34',L:'068',T:'02 17',P:'60253',
      H:'06 28 35',O:'06820',N:'6082'}
    // Separate runs on a three by three vertex grid.
    const text='BELL TELEPHONE'
    for(let i=0;i<text.length;i++){
      const u=(i-(text.length-1)/2)*1.48
      for(const path of (strokes[text[i]]||'').split(' ')){
        for(let k=1;k<path.length;k++){
          const a=+path[k-1],b=+path[k]
          beam(u+(a%3-1)*.43,3.56,14.82-Math.floor(a/3)*.54,
               u+(b%3-1)*.43,3.56,14.82-Math.floor(b/3)*.54,.068,'iron')
        }
      }
    }
  }else{
    // Banner frames, turned wooden uprights and luminous globes in P2-030.
    for(const s of signs){
      post(s*19,-4,.46,.4,13,'oak')
      post(s*19,-4,.5,.75,1.1,'gilt',.55)
      post(s*19,-4,13.46,.68,.48,'gilt')
      lamp(s*19,-4,14.8,.9)
      beam(s*19,-4,9,s*14,-4,13,.18,'gilt')
      beam(s*19,-4,10,s*22,-4,10,.13,'iron')
      post(s*22,-4,9,.15,1,'iron')
      lamp(s*22,-4,8.45,.56)
    }
    slab(0,-4,13,39,.6,.58,'oak')
    slab(0,-4,13.6,39.4,.7,.21,'gilt')
    slab(0,-4,10.8,26,.45,2.2,lamps?'wine':'iron')
    slab(0,-4,10.55,26.3,.65,.25,'gilt')
    if(lamps){
      for(let i=-8;i<=8;i++){
        const z=9.1-.062*i*i
        post(i*1.92,-4,z+.47,.06,10.55-z-.47,'iron')
        lamp(i*1.92,-4,z,.48,['rubyLamp','bulb','aquaLamp','bulb'][(i+8)&3])
      }
      for(const r of [2,3.2])rim(0,-3.4,15.6,r,.13,'gilt')
      for(let i=0;i<16;i++){
        const a=i*Math.PI/8
        lamp(3.2*Math.cos(a),-3.15,15.6+3.2*Math.sin(a),.27,i%2?'bulb':'rubyLamp')
      }
    }else{
      // Cutaway machinery silhouettes with rims, spokes and winding housings.
      for(const s of signs){
        const u=s*9
        slab(u,-3,.46,13,7,.84,'iron')
        slab(u,-3,1.3,10,6,1,'bronze')
        disc(u,-3.7,5.6,3.35,4,'iron')
        disc(u,-1.5,5.6,2.9,.6,'clay')
        rim(u,-.6,5.6,3.97,.42,'iron')
        rim(u,-.25,5.6,3.96,.12,'gilt')
        for(let j=0;j<8;j++){
          const a=j*Math.PI/4
          beam(u,-.6,5.6,u+3.8*Math.cos(a),-.6,5.6+3.8*Math.sin(a),.18,'bronze')
        }
        disc(u,-.08,5.6,.82,1.5,'gilt')
      }
    }
  }

  // Display tables, small devices and waist-high cordon, after P2-032.
  for(const u of [-15,0,15]){
    slab(u,6,.65,12.5,3,.24,'oak')
    for(const a of signs)for(const b of signs)post(u+a*5.7,6+b*1.13,.86,.19,2.42,'oak')
    slab(u,6,3.26,13,3.4,.33,'oak')
    slab(u,6,3.59,13,3.4,.1,'gilt')
    // Shallow instrument case with a blue-grey glass back and open sight line.
    const q=u-(lamps?2:4.5), width=lamps?1.45:2.3
    slab(q,5.86,3.69,width,1.53,.15,'oak')
    slab(q,5.16,3.84,width,.08,1.6,'glaze')
    slab(q,5.86,5.44,width,1.53,.1,'gilt')
    for(const s of signs)slab(q+s*(width/2-.05),6.55,3.84,.1,.1,1.6,'gilt')
    post(q,5.98,3.84,.43,.8,'bronze',.34)
    post(q,5.98,4.64,.19,.37,'gilt')
    if(bell){
      // Wall phone silhouette: paired bells, mouthpiece, hanging receiver.
      slab(u,5.6,3.7,2.5,.68,3.4,'oak')
      for(const s of signs)disc(u+s*.58,6.1,6.4,.46,.34,'gilt')
      beam(u,5.95,5.25,u,6.9,5.22,.18,'iron',.48)
      post(u-1.39,6.06,4,.34,1.62,'iron',.16)
      slab(u-1.25,5.93,5.56,.6,.36,.15,'gilt')
      slab(u+3.5,6,3.7,3,1.7,1.1,'oak')
      for(let j=-1;j<=1;j++)disc(u+3.5+.82*j,6.91,4.23,.17,.19,'gilt')
    }else if(lamps){
      for(const j of [-1,0,1]){
        const h=j?1.7:2.85
        post(u+j*3.8,6,3.7,.63,.25,'oak')
        post(u+j*3.8,6,3.95,.21,h,'gilt',.13)
        lamp(u+j*3.8,6,4.35+h,.55,j?'aquaLamp':'bulb')
      }
    }else{
      slab(u,6,3.7,6,2.35,.25,'oak')
      for(const j of [-1,0,1]){
        post(u+j*1.85,6,3.95,.63,1.45,'clay')
        post(u+j*1.85,6,5.4,.72,.22,'iron')
        post(u+j*1.85,6,5.62,.17,.25,'gilt')
      }
    }
  }
  slab(0,8.8,3.26,44,.17,.17,'bronze')
  for(let j=-2;j<=2;j++)post(j*11,8.8,.46,.1,3,'bronze')
}
