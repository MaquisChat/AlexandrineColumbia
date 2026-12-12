// Manufactures, P2-010. Front modules seen from Columbia Avenue.
// D1 pp. 106–07, 117–18 describes the contents. Bay depths, polychromy,
// carving and fittings are interpretive. Only a slice of France's 26 rooms.
function buildCourtFront({T,box,drum,rod,oval,put,pillar,dome},x,y,angle,kind){
  const c=Math.cos(angle),s=Math.sin(angle),signs=[-1,1]
  const xy=(u,v)=>[x+c*u-s*v,y+s*u+c*v]
  const slab=(u,v,z,w,d,h,key)=>box(...xy(u,v),z,w,d,h,key,angle)
  const place=(g,u,v,z,key)=>put(g,...xy(u,v),z,key,angle)
  const shaft=(u,v,z,r,h,key,t=r)=>drum(...xy(u,v),z,r,h,key,t,10)
  function jewel(u,v,z,r,d,h,key){
    place(new T.SphereGeometry(1,8,5).scale(r,h,d),u,v,z,key)
  }
  function line(u,v,z,points,key,r,n=10){
    const path=new T.CatmullRomCurve3(points.map(([a,b])=>new T.Vector3(a,b,0)))
    place(new T.TubeGeometry(path,n,r,4),u,v,z,key)
  }
  function turn(u,v,z,k,key,profile,n=10){
    const lathe=new T.LatheGeometry(profile.map(([a,b])=>new T.Vector2(a*k,b*k)),n)
    place(lathe,u,v,z,key)
  }
  function urn(u,v,z,k,key){
    turn(u,v,z,k,key,[[0,0],[.6,0],[.58,.19],[.34,.39],[.89,1.21],[.83,1.69],
      [.45,2.07],[.47,2.48],[.61,2.54],[0,2.6]],9)
    shaft(u,v,z+1.49*k,.88*k,.12*k,'gilt',.86*k)
    shaft(u,v,z+2.51*k,.64*k,.08*k,'gold')
  }
  function inset(u,v,z,w,h,key,rim='gilt'){
    slab(u,v+.32,z-h/2,w,.62,h,rim)
    slab(u,v,z-h/2+.2,w-.42,.08,h-.4,key)
  }
  const french=kind==='france'
  const width=french?120:140,depth=french?62:4500/140
  slab(0,depth-.55,0,width,1.1,26,'ivory')
  slab(0,depth/2+1.38,24.2,width,depth-2.76,1.8,'ivory')
  for(const a of signs)slab(a*(width/2-.55),depth/2,0,1.1,depth,24.2,'stone')
  for(let i=6;i<depth;i+=10)slab(0,i,23.6,width-2,.56,.6,'soffit')
  if(french){
    // Lintel cartouches, acanthus scrolls, paired columns and draped silk.
    slab(0,1.5,20.3,width,2.9,9.6,'ivory')
    for(const [h,d,k] of [[20.2,3.6,'stone'],[20.7,4,'gilt'],[21.2,3.8,'trim'],
      [23.3,3.75,'trim'],[27.7,3.8,'stone'],[28.2,4.15,'trim'],[29.8,4.4,'staff']])
      slab(0,1.5,h,width+.8,d,.48,k)
    for(const a of signs)slab(a*58.7,2,0,2.6,4,30,'stone')
    for(let u=-55;u<=55;u+=22){
      slab(u,2,0,4.3,3.9,3.4,'stone')
      slab(u,2,3.4,4.65,4.2,.56,'trim')
      slab(u,2.6,3.96,3,1.6,16.4,'staff')
      for(const a of signs){
        const t=u+1.14*a
        turn(t,1,3.96,1,'trim',[[1,0],[1,.27],[.76,.5],[.88,.67],[.75,.8],[.61,14.8],[.91,15.9]])
        for(const h of [4.45,18.52,19.22])shaft(t,1,h,.87,.19,'gilt')
        slab(t,1,19.81,2,2,.5,'trim')
        line(t,.14,19.55,[[0,0],[1.6*a,.25],[2.4*a,-.5],[2.1*a,-1.2],[1.6*a,-.76]],'trim',.21)
        shaft(t,.94,28.6,.44,3.13,'staff',.38)
      }
      slab(u,1.24,30.26,3.8,2.4,.59,'trim')
      urn(u,1.24,30.85,1.12,'staff')
      jewel(u,1.24,33.98,.3,.3,.48,'gilt')
      for(let j=0;j<3;j++){
        const a=4.35-j*.59
        line(u,-.11-j*.12,19.9,[[-a,0],[-a*.72,-2.4-j],[0,-4.1-1.7*j],
          [a*.72,-2.4-j],[a,0]],'wine',.55,14)
        line(u,-.44-j*.1,19.73,[[-a,0],[-a*.72,-2.6-j],[0,-4.4-1.7*j],
          [a*.72,-2.6-j],[a,0]],'gilt',.095,14)
      }
      jewel(u,-.26,21.5,1.18,.6,1.52,'gilt')
      jewel(u,-.71,21.5,.75,.23,1.03,'ivory')
    }
    for(let u=-44;u<=44;u+=22){
      inset(u,-.44,25.6,14.55,3.09,'iron','trim')
      for(const a of signs){
        const wing=[[0,4],[2.6*a,2.9],[4.4*a,.78],[6.6*a,0],[6.3*a,.9],[5.8*a,.74]]
        line(u,.1,29,wing,'staff',.4,14)
        line(u,-.12,28.74,wing,'gilt',.12,14)
        line(u,.11,31,[[1.52*a,0],[2.8*a,2.35],[4*a,2.78],[4.4*a,1.9],[3.6*a,2]],'trim',.34)
        line(u,-.18,21.1,[[6.2*a,0],[7*a,.3],[7.64*a,1.46],[8.13*a,1]],'gilt',.16)
      }
      jewel(u,.26,31.9,2.22,.94,3.01,'ivory')
      jewel(u,-.32,31.9,1.8,.57,2.37,'gold')
      jewel(u,-.61,31.9,1.41,.35,1.92,'vault')
      for(const i of [-1,0,1])jewel(u+i*.58,-.87,32.08-Math.abs(i)*.65,.2,.12,.54,'trim')
      for(const a of signs)slab(u+a*10.7,31,0,.59,55,23.6,'ivory')
      if(!u){
        // Recessed semicircular portico and panelled double doors.
        slab(0,16,0,21.4,.8,23.6,'wine')
        for(const a of signs){
          inset(a*2.62,15.17,7.75,5.2,15.5,'oak')
          inset(a*2.62,14.83,9.25,3.65,9.94,'vault')
          inset(a*2.62,14.83,2.44,3.65,2.48,'wine')
          jewel(a*.5,14.81,4.9,.17,.2,.32,'gold')
          for(const j of [0,1,2]){
            const q=j*.47,r=a*9*Math.cos(q),v=5.4+9*Math.sin(q)
            shaft(r,v,0,1.11,1.3,'stone')
            shaft(r,v,1.3,.84,16.6,'trim',.68)
            shaft(r,v,17.9,.81,1.03,'gilt',1.15)
            shaft(r,v,18.93,1.21,4.7,'ivory')
          }
        }
      }else{
        const tone=u===22?'patina':u<0?'wine':'vault'
        slab(u,18,0,21.3,.69,23.6,tone)
        inset(u,17.44,12,15,15,'ivory')
        for(let j=-3;j<=3;j++){
          slab(u+j*1.85,17.21,6.67-.36*(j%3),1.75,.32,10+j%3,j%2?tone:'fabric')
          slab(u+j*1.85,17,7.17-.36*(j%3),1.75,.2,.26,'gold')
        }
        slab(u,6,0,15.2,4,2.6,'oak')
        slab(u,6,2.6,15.6,4.4,.32,'gilt')
        for(const j of [-1,0,1]){
          const q=u+j*5
          inset(q,3.78,1.25,4.62,1.98,'umber')
          urn(q,6,2.92,1.1-.37*Math.abs(j),j===0?'staff':tone)
        }
        for(const a of signs)slab(u+a*7.5,4,2.92,.18,.18,3.8,'gilt')
        slab(u,6,6.72,15.4,4.3,.14,'glaze')
      }
    }
    return
  }
  // D1 lines 13251–60. Belgian 140-foot frontage and 4,500 sq ft area.
  // Two smaller arches flank each side of a broad central one. The
  // cylindrical faience, hanging plates and open casework follow P2-010.
  slab(0,1.68,26.4,140,3.08,5.5,'ivory')
  for(const [z,d,key] of [[26.4,3.8,'trim'],[26.96,3.88,'gilt'],[29.91,3.98,'trim'],
    [30.44,4.13,'soffit'],[31.51,4.82,'ivory']])slab(0,1.67,z,141,d,.51,key)
  inset(0,-.44,28.6,119.7,2.69,'ivory','umber')
  slab(0,1.36,32,18.5,3.21,3.83,'stone')
  inset(0,-.44,33.8,17.2,3.41,'ivory','umber')
  slab(0,1.35,35.82,19.22,3.81,.56,'umber')
  for(const a of signs){
    const u=65*a
    slab(u,1.9,0,10,3.74,26.4,'ivory')
    for(const z of [0,3.9,25.88])slab(u,1.86,z,10.4,4.21,.66,'stone')
    inset(u,-.26,15.31,7.77,20.01,'iron')
    for(const m of signs){
      const path=[[0,0],[2.8*m,2],[2.3*m,5.3],[.94*m,6.3],[.5*m,5.43],[1.23*m,5]]
      for(const t of signs)line(u,-.49,15.35,path.map(([r,h])=>[r,h*t]),'gilt',.15,15)
      jewel(u,-.47,15.4+7.32*m,.77,.28,1.31,'staff')
    }
    jewel(u,-.46,15.35,1.58,.32,2.18,'gold')
    jewel(u,-.62,15.35,1.29,.24,1.83,'patina')
    for(const q of [14,39,65])urn(q*a,1.64,32.02,q===65?1.65:1.13,'bronze')
    for(const q of [18,39,60]){
      const t=q*a
      slab(t,1.58,0,3.7,3.31,4.17,'stone')
      slab(t,1.58,4.17,4.04,3.58,.48,'staff')
      turn(t,1.58,4.65,1,'trim',[[1.32,0],[1.32,.33],[1.03,.67],[.83,11.92],[1.3,12.94]])
      for(const h of [5.32,16.33])shaft(t,1.58,h,1.12,.25,'bronze')
      shaft(t,1.58,16.58,.92,1.13,'gilt',1.43)
      slab(t,1.58,17.71,3.1,2.99,.55,'trim')
    }
  }
  function plate(u,v,z,r,key){
    for(const [size,offset,m] of [[1,0,'gilt'],[.91,.09,'trim'],[.75,.18,key],[.38,.27,'ivory'],[.24,.36,'gold']])
      place(new T.CylinderGeometry(r*size,r*size,.11,10).rotateX(Math.PI/2),u,v-offset,z,m)
  }
  for(const u of [-49.5,-28.5,0,28.5,49.5]){
    const w=u?21:36, r=w/2-1, rise=u?6.45:6.91
    const arch=new T.Shape()
    arch.moveTo(-w/2,0)
    for(let j=0;j<=24;j++){
      const t=Math.PI*j/24
      arch.lineTo(-r*Math.cos(t),rise*Math.sin(t))
    }
    arch.lineTo(w/2,0)
    arch.lineTo(w/2,8.4)
    arch.lineTo(-w/2,8.4)
    arch.closePath()
    const g=new T.ExtrudeGeometry(arch,{depth:2.93,bevelEnabled:false})
    g.setIndex(Array.from({length:g.attributes.position.count},(_,j)=>j))
    place(g,u,3.11,18,'ivory')
    for(const [k,m] of [[0,'trim'],[.39,'gilt'],[.81,'staff']]){
      const points=Array.from({length:17},(_,j)=>[-(r+k)*Math.cos(Math.PI*j/16),
        (rise+k)*Math.sin(Math.PI*j/16)])
      line(u,.06,18,points,m,k===.39?.13:.26,24)
    }
    for(const a of signs){
      const t=u+(r-1.01)*a
      jewel(t,.02,24.52,.99,.34,1.17,'gilt')
      jewel(t,-.23,24.52,.63,.29,.73,'bronze')
      line(t,-.14,24.52,[[0,-2.66],[0,0],[-1.72*a,1],[-3.4*a,1.03]],'gilt',.13)
    }
    const tone=u>30?'bronze':u<0?'vault':'patina'
    inset(u,16.14,11.5,w-.32,22.8,'oak','soffit')
    inset(u,15.73,11.75,w-2.52,16.1,'iron')
    for(const h of [3.68,8.65,19.92])slab(u,14.75,h,w-1.9,2.21,.43,'gilt')
    for(let j=-1;j<=1;j++){
      plate(u+j*w*.254,15.22,14,j===0?2.86:1.75,tone)
      urn(u+j*w*.254,14.72,4.11,1.56,j===0?'staff':tone)
    }
    slab(u,8,0,w-4,5.5,2.79,'oak')
    slab(u,8,2.79,w-3.65,5.8,.43,'gilt')
    for(const a of signs){
      const q=u+a*(w*.29)
      inset(q,5,1.49,w*.25,2.17,'umber')
      urn(q,7.5,3.22,u?1.43:2.1,a===1?'ivory':'glaze')
    }
    urn(u,8,3.22,1.94,tone)
    if(u){
      // Pierced railing with small repeating arches at sill height.
      slab(u,1.54,0,18,.93,.58,'stone')
      slab(u,1.54,3.37,18,.97,.34,'ivory')
      for(let j=-4;j<=4;j++){
        slab(u+j*2.2,1.54,.58,.19,.23,2,'bronze')
        if(j<4)line(u+j*2.2+1.1,1.54,2.58,[[-1.1,0],[-.66,.62],[0,.8],[.66,.62],[1.1,0]],'bronze',.105,6)
      }
    }else line(0,1.5,3.32,[[-16.3,0],[-8,-1.15],[0,-1.54],[8,-1.15],[16.3,0]],'wine',.1,22)
  }
}
