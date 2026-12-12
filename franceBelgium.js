// Manufactures, P2-010. Front modules seen from Columbia Avenue.
// D1 pp. 106–07, 117–18 describes the contents. Bay depths, polychromy,
// carving and fittings are interpretive. Only a slice of France's 26 rooms.
function buildCourtFront({T,box,drum,rod,oval,put,pillar,dome,mats},x,y,angle,kind){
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
  // Shared sheet of painted, woven and ceramic motifs. These are original
  // decorative interpretations, including the silhouettes on the door panels.
  if(!mats.courtInlay){
    const page=document.createElement('canvas')
    page.width=page.height=1024
    const brush=page.getContext('2d')
    const pearl='#ffeece',gold='#d8a755',blue='#253952',red='#892e37',umber='#653829'
    function tile(i,bg,draw){
      brush.save()
      brush.translate(i%4*256+128,Math.floor(i/4)*256+128)
      brush.beginPath();brush.rect(-128,-128,256,256);brush.clip()
      brush.fillStyle=bg;brush.fillRect(-128,-128,256,256)
      draw()
      brush.restore()
    }
    function paint(path,fill,outline,thickness=2){
      const shape=new Path2D(path)
      if(fill){brush.fillStyle=fill;brush.fill(shape)}
      if(outline){brush.strokeStyle=outline;brush.lineWidth=thickness;brush.stroke(shape)}
    }
    function rosette(x,y,size,n,fg,bg){
      brush.save();brush.translate(x,y);brush.scale(size/100,size/100)
      for(let i=0;i<n;i++){
        brush.rotate(2*Math.PI/n)
        paint('M0 -4 Q-26 -54 0 -96 Q26 -54 0 -4',bg,fg,3)
        paint('M0 -16 Q-9 -54 0 -88 Q9 -54 0 -16',fg)
      }
      brush.fillStyle=fg;brush.beginPath();brush.arc(0,0,14,0,Math.PI*2);brush.fill()
      brush.restore()
    }
    function frame(color){
      brush.strokeStyle=color
      for(const r of [115,109]){brush.lineWidth=r===115?4:1.5;brush.strokeRect(-r,-r,2*r,2*r)}
      for(const i of signs)for(const j of signs)rosette(i*103,j*103,15,7,color)
    }
    // Damask, embroidered lace, and two silk colorways.
    for(const [i,bg,ink] of [[0,red,'#ba6060'],[1,'#442a3c',pearl],[2,blue,gold],[3,'#44645a','#bdceaa']])
      tile(i,bg,()=>{
        frame(ink)
        if(i===1){
          brush.lineWidth=1.3
          for(let k=-200;k<=200;k+=9)for(const a of signs){
            brush.strokeStyle='#f8e6c487';brush.beginPath()
            brush.moveTo(k,-123);brush.lineTo(k+123*a,123);brush.stroke()
          }
        }
        for(let a=-1;a<=1;a++)for(let b=-1;b<=1;b++){
          rosette(a*71,b*71,37,i===1?12:7,ink,bg)
          if(a&&b)rosette(a*35,b*35,14,5,ink)
        }
      })
    // Two symbolic landscapes for the Directory's paintings of industry.
    for(let i=0;i<2;i++)tile(4+i,i?'#ac9c80':'#77959e',()=>{
      paint('M-130 10 Q-88 -30 -30 4 T140 -3 V80 H-130Z','#6c8375')
      paint('M-130 26 Q-76 62 -34 31 T140 12 V140 H-130Z','#52646a')
      if(i){
        paint('M-120 5 L-30 -12 L55 2 L135 -33 V127 H-120Z','#487284')
        paint('M-90 31 H79 L46 51 H-53Z',umber)
        paint('M-30 28 V-83 L34 -14 L-30 -2 M-36 -65 L-84 26 L-36 13 M13 -34 L56 20 L12 27',pearl,gold)
        paint('M-77 64 Q-47 47 -23 62 T42 61 T93 66 M-64 89 Q-19 73 24 88 T98 84',null,'#bacbbb',3)
        frame(gold)
        return
      }
      paint('M-82 16 L-82 -18 L-54 -33 L-54 -17 L-22 -34 L-22 -17 L15 -32 L15 17Z','#d4ad71')
      for(let j=0;j<3;j++){
        brush.save();brush.translate(5-15*j,j*10)
        paint('M0 0 L2 -59 L7 -59 L8 0Z',umber)
        paint('M3 -60 Q-31 -64 -62 -78 Q-15 -77 5 -65Z','#f5e2bd90')
        brush.restore()
      }
      for(let j=0;j<5;j++){
        paint('M-99 24 Q-110 -25 -97 -51 Q-78 -17 -99 24','#334a37')
        brush.translate(6,3)
      }
      paint('M-99 83 Q-68 42 -16 35 Q30 19 98 -7 V107 H-145Z','#886d44')
      paint('M-31 32 H24 L15 40 H-25Z',umber)
      paint('M-7 31 V-17 L18 24Z',pearl)
      brush.translate(-30,-15)
      frame(gold)
    })
    // Painted figures with plain attributes on the paired entrance doors.
    for(let i=0;i<2;i++)tile(6+i,blue,()=>{
      if(i)brush.scale(-1,1)
      frame(gold)
      paint('M-76 87 Q-87 53 -50 24 Q-19 3 -41 -32 L-27 -49 Q-48 -60 -31 -72 Q-15 -85 0 -74 Q17 -75 15 -57 L6 -54 L4 -42 L-6 -41 L7 -25 L25 -23 L55 -39 L63 -34 L24 -11 L3 -14 Q31 36 6 82 L29 90Z',pearl,gold)
      paint('M-32 -47 Q-18 -10 -32 6 Q-45 22 -61 71 L-33 34 L-35 77 L-3 2 L0 -27Z',gold)
      paint('M-24 -56 Q-47 -37 -64 -55 Q-40 -49 -40 -69 Q-34 -85 -4 -79 L20 -73 L-9 -70Z',umber)
      paint('M55 86 L62 -75 M62 -54 Q34 -72 46 -82 L62 -57 Q60 -85 74 -84Z',gold,gold,4)
    })
    // Pier scrollwork and repeated gilt friezes.
    for(const [i,bg,fg] of [[8,blue,gold],[9,umber,gold],[10,pearl,umber],[11,red,gold]])
      tile(i,bg,()=>{
        frame(fg)
        for(let j=0;j<4;j++){
          brush.rotate(Math.PI/2)
          paint('M0 -12 C-115 -57 -35 -137 -11 -79 Q0 -47 -29 -64 Q-8 -78 -29 -86 C-44 -94 -82 -47 0 -12Z',fg)
          paint('M0 -21 Q26 -46 11 -86 Q-5 -46 0 -21Z',fg)
          rosette(70,70,23,8,fg)
        }
        rosette(0,0,42,12,fg,bg)
      })
    // Patterned dishes and tiles, after the grouped faience in P2-010.
    for(const [i,ink,bg] of [[12,blue,pearl],[13,'#35645c',pearl],[14,pearl,blue],[15,'#653925','#cfa265']])
      tile(i,bg,()=>{
        for(const r of [119,114,78,74]){
          brush.strokeStyle=ink;brush.lineWidth=2
          brush.beginPath();brush.arc(0,0,r,0,2*Math.PI);brush.stroke()
        }
        for(let j=0;j<20;j++){brush.rotate(Math.PI/10);rosette(0,96,17,5,ink)}
        rosette(0,0,72,i===13?11:8,ink,bg)
        rosette(0,0,31,7,gold,ink)
      })
    const map=new T.CanvasTexture(page)
    map.name='Court inlay, embroidery and faience'
    map.colorSpace=T.SRGBColorSpace
    map.anisotropy=4
    mats.courtInlay=new T.MeshStandardMaterial({name:'courtInlay',map,roughness:.61})
  }
  function transfer(g,tile,u,v,z,turn=0){
    const uv=g.attributes.uv
    for(let i=0;i<uv.count;i++)uv.setXY(i,
      (tile%4+.019+.962*uv.getX(i))/4,(3-Math.floor(tile/4)+.019+.962*uv.getY(i))/4)
    put(g,...xy(u,v),z,'courtInlay',angle+turn)
  }
  function art(tile,u,v,z,w,h,turn=0){
    transfer(new T.PlaneGeometry(w,h),tile,u,v,z,turn)
  }
  const french=kind==='france'
  const width=french?120:140,depth=french?62:4500/140
  slab(0,depth-.55,0,width,1.1,26,'ivory')
  slab(0,depth/2+1.38,24.2,width,depth-2.76,1.8,'ivory')
  for(const a of signs)slab(a*(width/2-.55),depth/2,0,1.1,depth,24.2,'stone')
  for(let i=6;i<depth;i+=10)slab(0,i,23.6,width-2,.56,.6,'soffit')
  if(french){
    // Lintel cartouches, acanthus scrolls, paired columns and draped silk.
    // D1 p.107 gives equal façade heights. Set both cornices to 32.02 ft.
    slab(0,1.5,20.3,width,2.9,11.34,'ivory')
    for(const [h,d,k] of [[20.2,3.6,'stone'],[20.7,4,'gilt'],[21.2,3.8,'trim'],
      [23.3,3.75,'trim'],[27.7,3.8,'stone'],[28.2,4.15,'trim'],[29.8,4.06,'gilt'],[31.54,4.4,'staff']])
      slab(0,1.5,h,width+.8,d,.48,k)
    for(const a of signs)slab(a*58.7,2,0,2.6,4,31.53,'stone')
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
        shaft(t,.12,28.6,.44,3.42,'staff',.38)
      }
      slab(u,1.24,31.99,3.8,2.4,.59,'trim')
      urn(u,1.24,32.58,1.12,'staff')
      jewel(u,1.24,35.71,.3,.3,.48,'gilt')
      // Continuous gathered sashes. Woven ridges and a gilt hem change in
      // silhouette along the aisle, as do the low chains between plinths.
      inset(u,-.16,1.9,3.48,2.45,'ivory','stone')
      art(10,u,-.22,1.9,2.89,1.84)
      slab(u,1.84,.15,4.52,4.28,.41,'ivory')
      for(const a of signs){
        for(let j=0;j<3;j++)slab(u+1.15*a+.38*(j-1),.36+.11*Math.abs(j-1),5.45,.086,.1,7.7,'ivory')
        line(u,-.16,21.3,[[0,0],[2.61*a,.34],[3.42*a,1.42],[4.31*a,1.39],[4.54*a,.43],[3.78*a,.69]],'trim',.23,13)
        line(u,-.16,21.35,[[0,.1],[1.71*a,-.03],[2.26*a,.58],[2.29*a,1.37],[1.66*a,1.11]],'gilt',.13)
        shaft(u+a*1.5,1.17,24.03,.48,3.53,'staff',.42)
      }
      const fold=new T.PlaneGeometry(1,1,16,16)
      const pos=fold.attributes.position
      for(let i=0;i<pos.count;i++){
        const f=pos.getX(i)*2,t=.5-pos.getY(i),wave=1-f*f
        pos.setXYZ(i,(4.14-.91*t)*Math.sin(1.37*f),
          -(3.27+4.63*t)*wave,-.03+.22*Math.cos(t*6*Math.PI)+.28*wave+.14*Math.cos(f*12))
      }
      fold.computeVertexNormals()
      place(fold,u,-.17,19.94,'wine')
      for(let j=0;j<3;j++){
        const a=3.91-j*.33,h=4.83+j*1.54
        line(u,-.61,19.94,[[-a,0],[-.85*a,-.44*h],[-.61*a,-.77*h],[0,-h],
          [.61*a,-.77*h],[.85*a,-.44*h],[a,0]],'gilt',.087,16)
      }
      jewel(u,-.26,21.5,1.18,.6,1.52,'gilt')
      jewel(u,-.67,21.5,.75,.22,1.03,'ivory')
    }
    for(let u=-44;u<=44;u+=22){
      inset(u,-.44,25.6,14.55,3.09,'iron','trim')
      for(let j=-6;j<=6;j++)slab(u+j*1.61,-.06,28.88,.63,.54,.88,'trim')
      for(const a of signs){
        art(10,u+8.45*a,-.12,25.64,1.87,2.85)
        line(u,-.36,22.49,[[0,-2.1],[1.67*a,-1.54],[2.54*a,-.56],[2.21*a,.28],[1.31*a,-.31]],'gilt',.21,11)
        line(u,-.5,20.97,[[.14*a,.04],[.84*a,.42],[1.22*a,1.29],[.51*a,1.32],[.79*a,.84]],'trim',.19)
        jewel(u+5.14*a,-.4,31.61,.38,.34,.67,'gilt')
      }
      if(!u){
        for(const i of [-1,0,1])jewel(u+i*.71,.16,36.81-.47*Math.abs(i),.42,.35,.95,'gilt')
      }
      if(u)line(u,.64,2.87,[[-8.9,0],[-3,-1.21],[0,-1.36],[3,-1.21],[8.9,0]],'bronze',.078,18)
      jewel(u,-.36,21.48,.63,.35,.86,'staff')
      for(const a of signs){
        const wing=[[0,4],[2.6*a,2.9],[4.4*a,.78],[6.6*a,0],[6.3*a,.9],[5.8*a,.74]]
        line(u,.1,30.74,wing,'staff',.4,14)
        line(u,-.12,30.48,wing,'gilt',.12,14)
        line(u,.11,32.74,[[1.52*a,0],[2.8*a,2.35],[4*a,2.78],[4.4*a,1.9],[3.6*a,2]],'trim',.34)
        line(u,-.18,21.1,[[6.2*a,0],[7*a,.3],[7.64*a,1.46],[8.13*a,1]],'gilt',.16)
      }
      jewel(u,.26,33.64,2.22,.94,3.01,'ivory')
      jewel(u,-.32,33.64,1.8,.57,2.37,'gold')
      jewel(u,-.57,33.64,1.41,.32,1.92,'vault')
      for(const i of [-1,0,1])jewel(u+i*.58,-.81,33.82-Math.abs(i)*.65,.2,.09,.54,'trim')
      for(const a of signs)slab(u+a*10.7,31,0,.59,55,23.6,'ivory')
      if(!u){
        // Recessed semicircular portico and panelled double doors.
        slab(0,16,15.5,21.4,.8,8.1,'velvet')
        slab(0,15.44,15.36,14,.88,.65,'gilt')
        slab(0,15.36,16.01,14.7,.91,.42,'ivory')
        line(0,15.2,16.43,[[-6.8,0],[-5,2.84],[0,4.2],[5,2.84],[6.8,0]],'gilt',.22,18)
        transfer(new T.CircleGeometry(1.71,24),8,0,15.22,18.56)
        for(const a of signs){
          slab(a*8.31,16,0,4.78,.8,15.5,'velvet')
          slab(a*6.12,15.59,0,.75,.89,15.47,'gilt')
          // Open leaves, painted on the show faces, return into the room.
          slab(a*5.97,18.66,0,.54,5.79,15.45,'oak')
          const yaw=-a*Math.PI/2
          for(const [h,r,tile] of [[2.42,3.42,9],[9.31,9.52,a<0?6:7]]){
            slab(a*5.64,18.66,h-r/2,.24,4.95,r,'gold')
            art(tile,a*5.49,18.66,h,4.56,r-.46,yaw)
          }
          jewel(a*5.47,21.36,4.92,.24,.2,.24,'gold')
          for(const j of [0,1,2]){
            const q=j*.39,r=a*9*Math.cos(q),v=5.4+9*Math.sin(q)
            shaft(r,v,0,1.11,1.3,'stone')
            shaft(r,v,1.3,.84,16.6,'trim',.68)
            shaft(r,v,17.9,.81,1.03,'gilt',1.15)
            shaft(r,v,18.93,1.21,4.7,'ivory')
          }
        }
        // Red plush Republic Room (D1 p.117). The visitor can approach the
        // sculpture along the centerline between two lace cases.
        slab(0,37.9,.031,19.9,43.8,.05,'velvet')
        slab(0,55.7,0,21.2,.71,23.6,'velvet')
        slab(0,35.2,22.97,20.9,39.8,.55,'ivory')
        for(let j=0;j<5;j++){
          slab(0,18.68+8.58*j,22.37,20.91,.62,.64,'oak')
          for(const a of signs)slab(a*8,18.68+8.58*j,21.99,3,.69,.45,'gilt')
        }
        for(const a of signs){
          const yaw=-a*Math.PI/2
          slab(a*10.29,35.7,0,.44,39.5,23.14,'velvet')
          for(const [h,w] of [[.3,.16],[3.3,.23],[18.17,.49],[21.47,.26]])
            slab(a*9.91,36,h,.48,38.75,w,'gilt')
          for(let j=0;j<4;j++){
            const v=25.5+j*8.36
            slab(a*9.98,v,7.22,.37,7.43,9.21,'oak')
            slab(a*9.71,v,7.44,.31,7.04,8.74,'gilt')
            const picture=[4,5,6,7][a>0?j:3-j]
            art(picture,a*9.52,v,11.81,6.5,8.14,yaw)
            art(11,a*9.61,v,19.95,7.96,2.52,yaw)
            for(const m of signs)slab(a*9.67,v+m*4.02,.1,.47,.22,21.96,'gold')
          }
          // Freestanding walnut cases with scalloped lace against dark velvet.
          for(const v of [26.42,35.87,45.32]){
            slab(a*7.92,v,0,3.94,8.61,.38,'oak')
            slab(a*7.92,v,.38,3.55,8.19,2.28,'umber')
            slab(a*7.92,v,2.66,4,8.64,.23,'gold')
            slab(a*8.92,v,2.89,1.1,8.47,3.09,'velvet')
            for(const m of signs){
              art(1,a*8.31,v+m*1.98,4.55,3.61,2.49,yaw)
              art(9,a*6.11,v+m*2,1.47,3.62,1.83,yaw)
              for(const h of [6.25,9.44])slab(a*h,v+4.04*m,2.89,.13,.15,3.21,'gilt')
            }
            slab(a*7.92,v,6.09,3.95,8.71,.14,'glaze')
            slab(a*6.04,v,5.93,.16,8.73,.26,'gold')
            for(const m of [-1,0,1])
              put(new T.CylinderGeometry(.37,.37,1.83,9).rotateX(Math.PI/2),
                ...xy(a*7.19,v+m*2.57),3.29,m?'ivory':'trim',angle)
          }
          slab(a*4.64,34.65,.081,.29,37.09,.023,'gilt')
          for(const t of [0,1,2,3]){
            const q=a*(.97+t*2.54)
            for(const h of [5.5,16.8])art(0,q,55.27,h+.15,2.53,11.28)
            slab(q+a*1.19,55.19,0,.13,.23,22.7,'gilt')
          }
        }
        // A robed allegory. Only the subject and display context are attested.
        const v=47.6
        for(const [z,w,h,key] of [[0,6.4,.52,'stone'],[.52,5.56,.35,'gilt'],[.87,4.82,3.12,'ivory'],
            [3.99,5.39,.33,'gold'],[4.32,5.85,.51,'trim']])
          slab(0,v,z,w,w,h,key)
        art(10,0,v-2.47,2.41,3.01,2.33)
        shaft(0,v,4.82,2.32,.36,'staff')
        turn(0,v,5.17,1,'staff',[[1.74,0],[1.54,.41],[1.3,2.68],[1.14,4.44],[.89,5.5],
          [1.24,6.83],[1.38,7.43],[.62,7.79],[.42,8.01],[.36,8.47]],16)
        for(let i=0;i<12;i++){
          const q=i*Math.PI/6
          rod(...xy(1.55*Math.cos(q),v+1.55*Math.sin(q)),5.22,
              ...xy(.83*Math.cos(q+.5),v+.83*Math.sin(q+.5)),10.57,.26,.08,'trim')
        }
        shaft(0,v,10.54,.98,.25,'gilt')
        jewel(-.11,v,14.02,.73,.68,.95,'trim')
        jewel(.02,v+.24,14.34,.81,.75,.95,'stone')
        jewel(-.18,v-.68,13.96,.11,.13,.21,'staff')
        jewel(-.16,v-.66,13.65,.18,.045,.034,'ivory')
        shaft(-.01,v,14.83,.82,.23,'gilt',.79)
        for(let j=0;j<5;j++){
          const q=(j-2)*.53
          shaft(-.02+.71*Math.sin(q),v-.71*Math.cos(q),15.06,.092,.29+.22*Math.cos(q*3), 'gold',.04)
          const fold=new T.PlaneGeometry(1,1,14,4)
          const pos=fold.attributes.position
          for(let p=0;p<pos.count;p++){
            const t=pos.getX(p)*Math.PI,q=.5-pos.getY(p),r=1.45-.107*j+.061*Math.sin(q*Math.PI)
            pos.setXYZ(p,r*Math.sin(t),.49*Math.sin(-t)-(.38*q+.287*j)-(.56+.085*j)*Math.cos(t),r*Math.cos(t))
          }
          fold.computeVertexNormals()
          place(fold,.02,v,12.87,'trim')
        }
        for(const a of signs){
          jewel(-.18+a*.27,v-.658,14.1,.129,.046,.034,'soffit')
          jewel(-.16+a*.29,v-.634,14.17,.179,.073,.055,'staff')
          line(-.11,v-.4,14.52,[[0,.04],[.53*a,.12],[.71*a,-.21],[.78*a,-.9],[.64*a,-1.32]],'stone',.13,10)
          line(.16*a,v-.67,14.51,[[.09*a,0],[.44*a,-.31],[.55*a,-.95],[.32*a,-1.46]],'ivory',.09,8)
          jewel(a*1.13,v-.35,12.46,.54,.59,.57,'staff')
        }
        for(const a of signs){
          const elbow=a>0?2.29:1.74,wrist=a>0?2.66:.73,h=a>0?13.79:10.69,k=a>0?11.98:10.63
          rod(...xy(a*1.1,v),12.43,...xy(a*elbow,v-.45),k,.53,.3,'staff')
          jewel(a*elbow,v-.45,k,.31,.32,.33,'staff')
          rod(...xy(a*elbow,v-.45),k,...xy(a*wrist,v-1.35),h,.31,.2,'trim')
          jewel(a*wrist,v-1.35,h,.26,.27,.37,'staff')
          line(a*9.64,54.78,22,[[0,.23],[-a*2.75,-1.59],[-a*6,-1.81],[-a*9.64,.12]],'velvet',.74)
          line(a*9.64,54.09,22,[[0,.23],[-a*2.75,-1.59],[-a*6,-1.81],[-a*9.64,.12]],'gilt',.11)
        }
        // Scepter attached to the plinth, headdress and drapery inferred.
        shaft(2.61,v-1.42,4.83,.098,11.06,'gilt')
        jewel(2.61,v-1.42,16.07,.29,.27,.51,'gold')
        shaft(0,32,19.52,.14,3.4,'gilt')
        shaft(0,32,19.15,2.14,.59,'gold',.67)
        for(let i=0;i<8;i++)jewel(1.61*Math.cos(i*Math.PI/4),32+1.61*Math.sin(i*Math.PI/4),
          18.86,.46,.46,.68,'bulb')
      }else{
        const tone=u===22?'patina':u<0?'wine':'vault'
        slab(u,18,0,21.3,.69,23.6,tone)
        inset(u,17.44,12,15,15,'ivory')
        const silk=u===-44,lace=u===-22,perfume=u===22
        slab(u,16.74,18.88,15.68,.41,.42,'gold')
        for(let j=-3;j<=3;j++){
          // Gently folded bolts of silk, pale lace and green salon hangings.
          const t=u+j*1.88,h=11.9+1.4*Math.cos(j*1.85)
          const cloth=new T.PlaneGeometry(1.86,h,8,2)
          const p=cloth.attributes.position
          for(let i=0;i<p.count;i++){
            const f=p.getX(i),r=p.getY(i)
            p.setXYZ(i,f,r+.19*Math.cos(6*f)*(1-r/h),.16*Math.cos(6*f+j)+.16*r/h)
          }
          cloth.computeVertexNormals()
          transfer(cloth,silk?(j%2?2:11):lace?1:perfume?3:(j%2?8:2),t,16.51,18.92-h/2)
          slab(t,16.44,18.68-h,1.89,.43,.19,'gilt')
        }
        for(const a of signs){
          line(u,16.37,19.1,[[0,0],[4.2*a,-2.35],[7.56*a,0]],'velvet',.39)
          line(u,16.11,18.94,[[0,0],[4.2*a,-2.59],[7.56*a,0]],'gilt',.074)
          slab(u+7.28*a,3.66,2.82,.19,.29,3.91,'gold')
        }
        slab(u,6,0,15.2,4,2.6,'oak')
        slab(u,6,2.6,15.6,4.4,.32,'gilt')
        for(const j of [-1,0,1]){
          const q=u+j*5
          inset(q,3.78,1.25,4.62,1.98,'umber')
          art(9,q,3.71,1.25,4.16,1.52)
          if(silk||lace){
            slab(q,6.76,2.94,4.48,.43,3.72,'velvet')
            art(lace?1:2,q,6.48,4.81,4.28,3.37)
            for(let i=0;i<3;i++)place(new T.CylinderGeometry(.33,.33,3.62,8).rotateZ(Math.PI/2),
              q,5.35-.27*i,3.25+.62*i,lace?'staff':['velvet','gold','midnight'][i])
          }else if(perfume){
            if(!j){
              // The green perfume room had its own fountain (D1 p.118).
              turn(q,5.96,2.92,1,'ivory',[[0,0],[1.43,0],[1.43,.23],[.49,.58],[.26,1.36],[1.38,1.91],[1.62,2.29],[.31,2.08],[.14,3.13]])
              shaft(q,5.96,5.13,1.51,.05,'glaze')
              for(const a of signs)line(q,5.96,6.03,[[0,0],[.63*a,.31],[1.04*a,-.81]],'glaze',.075)
            }else for(let i=-2;i<=2;i++){
              const t=q+i*.79
              shaft(t,5.24,2.92,.35,1.45-.24*Math.abs(i),i%2?'glaze':'patina',.23)
              shaft(t,5.24,4.37-.24*Math.abs(i),.16,.3,'gold')
              jewel(t,5.24,4.87-.24*Math.abs(i),.23,.23,.3,'ivory')
            }
          }else{
            turn(q,6,2.92,1,'midnight',[[0,0],[1.23,0],[1.35,.31],[1.28,.57],[.81,2.26],[.63,2.41],[.69,2.93],[0,3.1]])
            line(q,4.97,5.46,[[-.88,.11],[-.61,-.88],[0,-1.31],[.61,-.88],[.88,.11]],'gold',.107,16)
            jewel(q,4.69,3.96,.27,.23,.45,j?'glaze':'staff')
          }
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
  for(let j=-26;j<=26;j++)if(Math.abs(j)>=9){
    art(10,j*2.24,-.505,28.6,2.13,2.15)
    slab(j*2.24,-.39,30.97,1.15,.47,.54,'ivory')
  }
  slab(0,1.36,32,18.5,3.21,3.83,'stone')
  inset(0,-.44,33.8,17.2,3.41,'ivory','umber')
  slab(0,1.35,35.82,19.22,3.81,.56,'umber')
  shaft(0,1.39,36.37,.72,1.59,'gilt',.34)
  jewel(0,1.39,38.07,.45,.43,.58,'bronze')
  for(const a of signs){
    line(0,.19,36.34,[[0,1.69],[2.13*a,.61],[6.68*a,0],[8.66*a,.32]],'bronze',.33)
    line(9.13*a,.36,35.1,[[0,0],[1.38*a,-1.38],[2.74*a,-2.61],[4.28*a,-2.99]],'gilt',.22)
    const u=65*a
    slab(u,1.9,0,10,3.74,26.4,'ivory')
    for(const z of [0,3.9,25.88])slab(u,1.86,z,10.4,4.21,.66,'stone')
    inset(u,-.26,15.31,7.77,20.01,'iron')
    for(const j of [-1,0,1])art(8,u,-.33,15.31+j*6.46,7.21,6.42)
    for(const t of signs)slab(u+t*4.19,-.17,4.63,.28,.57,21.14,'gold')
    art(9,u,-.11,2.17,7.36,2.92)
    for(const m of signs){
      const path=[[0,0],[2.8*m,2],[2.3*m,5.3],[.94*m,6.3],[.5*m,5.43],[1.23*m,5]]
      for(const t of signs)line(u,-.49,15.35,path.map(([r,h])=>[r,h*t]),'gilt',.15,15)
      jewel(u,-.47,15.4+7.32*m,.77,.28,1.31,'staff')
    }
    jewel(u,-.46,15.35,1.58,.32,2.18,'gold')
    jewel(u,-.62,15.35,1.29,.24,1.83,'patina')
    for(const q of [14,39,65])urn(q*a,1.64,32.02,q===65?1.65:1.13,'bronze')
    for(const q of [21,31,47,54]){
      shaft(a*q,1.64,32.02,.78,.47,'stone')
      jewel(a*q,1.64,32.97,.49,.49,.71,'gilt')
    }
    for(const q of [18,39,60]){
      const t=q*a
      slab(t,1.58,0,3.7,3.31,4.17,'stone')
      slab(t,1.58,4.17,4.04,3.58,.48,'staff')
      inset(t,-.27,2.13,2.92,3.21,'ivory','soffit')
      art(10,t,-.34,2.13,2.43,2.73)
      slab(t,1.58,.11,4.15,3.71,.42,'stone')
      for(const m of signs){
        line(t,-.04,16.33,[[0,0],[m,.29],[1.26*m,.91],[.94*m,1.35],[.51*m,.91]],'bronze',.11)
        slab(t+m*.5,.88,5.73,.09,.18,10.25,'ivory')
      }
      transfer(new T.CircleGeometry(.75,18),12,t,.27,6.61)
      turn(t,1.58,4.65,1,'trim',[[1.32,0],[1.32,.33],[1.03,.67],[.83,11.92],[1.3,12.94]])
      for(const h of [5.32,16.33])shaft(t,1.58,h,1.12,.25,'bronze')
      shaft(t,1.58,16.58,.92,1.13,'gilt',1.43)
      slab(t,1.58,17.71,3.1,2.99,.55,'trim')
    }
  }
  function plate(u,v,z,r,key){
    for(const [size,offset,m] of [[1,0,'gilt'],[.95,.1,'trim'],[.87,.19,key]])
      place(new T.CylinderGeometry(r*size,r*size,.11,16).rotateX(Math.PI/2),u,v-offset,z,m)
    transfer(new T.CircleGeometry(r*.84,24),12+Math.round(Math.abs(u)*3)%4,u,v-.264,z)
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
      transfer(new T.CircleGeometry(.57,12),15,t,-.55,24.52)
      line(t,-.16,24.52,[[.03*a,-2.61],[.68*a,-.91],[.91*a,1.03],[-1.81*a,1.4],[-2.71*a,.74]],'bronze',.14)
      line(t,-.11,24.52,[[-2.65*a,.41],[-1.71*a,.68],[-1.19*a,.37],[-1.26*a,-.33]],'gilt',.16,8)
      for(const n of [1,2,3,4,5,6]){
        const q=Math.PI*n/14
        place(new T.OctahedronGeometry(.16).setIndex(Array.from({length:24},(_,i)=>i)),
          u+a*(r+.42)*Math.cos(q),-.17,18+(rise+.44)*Math.sin(q),'gilt')
      }
    }
    const tone=u>30?'bronze':u<0?'vault':'patina'
    inset(u,16.14,11.5,w-.32,22.8,'oak','soffit')
    inset(u,15.73,11.75,w-2.52,16.1,'iron')
    for(const h of [3.68,8.65,19.92])slab(u,14.75,h,w-1.9,2.21,.43,'gilt')
    for(const a of signs){
      slab(u+a*(w/2-1.69),14.26,0,.51,.77,20.34,'oak')
      slab(u+a*(w/2-1.69),13.84,3.72,.16,.23,16.58,'gold')
      for(const j of [1,2])art(8,u+a*(w/2-3.53),15.58,5.94+j*4.8,2.37,4.75)
    }
    if(!u){
      // P2-010 and D1 p.267, Belgian exhibitor 29, Boch frères.
      inset(0,12.15,18.93,14.94,2.14,'oak')
      for(const a of signs)slab(a*6.92,12.5,19.99,.15,.14,4.21,'gold')
    }else{
      for(let j=-3;j<=3;j++)art(8,u+j*2.43,15.58,18.67,2.4,2.17)
    }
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
    const row=u?3:7
    for(let j=-row;j<=row;j++)art(12+(j+9)%3,u+j*2.13,4.93,1.46,2.08,2.06)
    if(!u){
      urn(u,8,3.22,1.94,tone)
      for(const a of signs){
        for(let j=0;j<3;j++){
          const q=a*(3.18+j*1.78)
          urn(q,6.71,3.22,.55+.19*j,j===1?'glaze':'trim')
        }
        line(0,7.52,6.82,[[a*.99,0],[a*2.17,.28],[a*2.47,-.52],[a*1.58,-1.22]],'gold',.16)
      }
    }else{
      const high=Math.abs(u)>40,scale=high?1.39:1.13
      turn(u,8,3.22,scale,high?'staff':'vault',high?
        [[0,0],[1.2,0],[1.14,.34],[.76,.48],[1.12,1.89],[.85,2.44],[.46,2.8],[.43,3.72],[.91,4.12],[0,4.17]]:
        [[0,0],[1.15,0],[1,.29],[.59,.67],[1.64,1.6],[1.74,2.31],[1.33,2.58],[.94,2.98],[.82,4.1],[0,4.17]])
      shaft(u,8,3.22+4.1*scale,scale*.94,.15,'gilt')
      for(const a of signs)line(u,7.6,3.22+3.1*scale,[[a*.56,0],[a*1.91,.68],[a*2.1,-.4],[a*1.26,-1.76]],'gold',.14)
    }
    for(let j=-3;j<=3;j++){
      const t=u+j*(w-6)/7
      turn(t,6.12,3.22,.66,j%2?'ivory':'glaze',[[0,0],[.52,0],[1,.52],[.91,.59],[0,.27]],7)
    }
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
