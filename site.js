// All dimensions in feet, including the common grade shared by walkways.
// Keep named groups independent for game streaming and film set replacement.
function buildFairSite(kit,plan){
 const {T,start,box,put,rod,drum}=kit
 const {land,water,islands,lots,midway,routes,pier}=plan
 const sides=[-1,1]
 const polygon=points=>new T.Shape(points.map(([x,y])=>new T.Vector2(x,y)))
 function ground(outline,holes,level,key){
  const shape=polygon(outline)
  shape.holes=holes.map(polygon)
  const g=new T.ExtrudeGeometry(shape,{depth:10,bevelEnabled:false})
  g.setIndex(Array.from({length:g.attributes.position.count},(_,i)=>i))
  put(g.rotateX(-Math.PI/2),0,0,level-10,key)
 }
 function slab(p,q,w,z,h,key){
  const [x,y]=p,[u,v]=q
  box((x+u)/2,(y+v)/2,z,Math.hypot(x-u,y-v),w,h,key,Math.atan2(v-y,u-x))
 }
 start('Jackson_Park',['M1','D1','P2-043','P2-054'])
 // Extend the landward horizon west of the park. Michigan fills the inlets
 // under the terrain. Keep both surfaces below the original court and canal.
 box(0,0,-10.28,42500,42500,2,'water')
 const a=midway.angle,c=Math.cos(a),s=Math.sin(a)
 const local=(origin,u,v)=>[origin[0]+c*u-s*v,origin[1]+s*u+c*v]
 const along=(u,v=0)=>local(midway.origin,u,v)
 // Continue the two ends of the shore beyond the modeled fair.
 ground([land[3],[35,9500],[-2100,16800],[-17500,18000],[-17500,-17500],
  [4100,-17000],[1920,-7600],...land.slice(-6),...land.slice(0,3)],[],-.62,'lawn')
 ground(land,water,-.31,'lawn')
 for(const island of islands)ground(island,[],-.31,'lawn')
 // Shorelines, the two pond edges and the lagoon retain visible banks.
 for(const edge of [...water.slice(1),...islands]){
  for(let i=0;i<edge.length;i++)slab(edge[i],edge[(i+1)%edge.length],4,-8.4,8.15,'shade')
 }
 start('Avenues',['M1','D1','P2-063','P2-097'])
 for(const {width,points,interior,photoHall,midwayExhibit} of routes){
  if(midwayExhibit)continue // Individual lots supply floors and walk bounds.
  const surface=(interior||photoHall)?'hallDeck':'walk'
  for(let j=0;j<points.length;j++){
   const p=points[j]
   if(j)slab(points[j-1],p,width,-2,1.96,surface)
   drum(...p,-2,width/2,1.96,surface,width/2,20)
  }
 }
 const landing=routes.find(r=>r.name==='Fine Arts landing').points[1]
 box(...landing,-4,129,62,3.945,'stone',a)
 // Low truss parapets stand on either side of the pedestrian strip.
 for(const [p,q,w] of plan.bridges){
  const dx=q[0]-p[0],dy=q[1]-p[1],length=Math.hypot(dx,dy)
  slab(p,q,w+4,-3.2,3.15,'stone')
  for(const t of sides){
   const at=f=>[p[0]+f*dx-t*dy*w/(2*length),p[1]+f*dy+t*dx*w/(2*length)]
   slab(at(0),at(1),1.25,-.2,.8,'iron')
   slab(at(0),at(1),1,3.4,.55,'bronze')
   const count=Math.ceil(length/10)
   for(let j=0;j<count;j++){
    const A=at(j/count),B=at((j+1)/count)
    rod(...A,0,...B,3.5,.19,.19,'iron')
    rod(...B,0,...A,3.5,.19,.19,'iron')
    box(...A,.4,.55,.55,3,'iron')
   }
   for(const j of [0,1]){
    box(...at(j),-8,3,3,13,'stone')
    drum(...at(j),5,.36,6,'bronze',.22,6)
    drum(...at(j),11,1,1.9,'bulb',.8,8)
   }
  }
 }
 // The visual lot index also feeds the atlas and the game handoff.
 const zones={German_Building:['P2-071'],La_Rabida:['P2-084'],Fine_Arts_Annexes:['P2-059'],State_Pavilions:['P2-063','P2-064','P2-065'],Foreign_Pavilions:['P2-046','P2-071','P2-072','P2-074','P2-075','P2-076','P2-078','P2-079'],Wooded_Island:['P2-043','P2-054','P2-055'],
  South_Grounds:['P2-084'],Stock_Grounds:[],Lakefront:['P2-083'],West_Grounds:['P2-036','P2-039'],North_Grounds:['P2-059','P2-067']}
 const stacks={}
 for(const [i,item] of lots.entries()){
  const [name,x,y,w,d,turn,key,h]=item
  if(key==='court')continue
  if(FAIR.navigation.publicHalls.rooms.some(room=>room.kind===key))continue
  // These buildings outlasted the temporary exhibition groups.
  const label=name==='Germany'?'German_Building':name==='La Rabida'?'La_Rabida':
   name==='Fine Arts annex'?'Fine_Arts_Annexes':key==='state'?'State_Pavilions':key==='foreign'?'Foreign_Pavilions':
   ['japan','garden'].includes(key)?'Wooded_Island':['barn','arena'].includes(key)?'Stock_Grounds':
   ['jetty','berth','kiosk'].includes(key)?'Lakefront':y< -530&&x>-850?'South_Grounds':x< -900?'West_Grounds':'North_Grounds'
  ;(stacks[label]??=[]).push([item,i])
 }
 for(const [label,items] of Object.entries(stacks)){
  start(label,['M1','D1',...zones[label]])
  for(const [item,i] of items){
   const [,x,y,w,d,turn,key]=item
   if(key==='jetty'||key==='berth'){
    box(x,y,-3.5,w,d,3.41,'umber',turn)
    for(let j=-w/2+4;j<w/2;j+=34)for(const t of sides){
     const u=j*Math.cos(turn)-t*(d/2-2)*Math.sin(turn),v=j*Math.sin(turn)+t*(d/2-2)*Math.cos(turn)
     drum(x+u,y+v,-8.5,1.35,10.1,'oak',1.35,6)
    }
   }else if(['Anthropology','Forestry'].includes(item[0])&&kit.separate){
    // Keep the district intact for historical phases and the film export.
    kit.separate(item[0],()=>buildPavilion(kit,item,i))
   }else buildPavilion(kit,item,i)
  }
 }
 start('Great_Pier',['D1','M1','P2-083'])
 const [px,py,pw,pd]=pier
 box(px,py,-3.2,pw,pd,3.1,'parquet')
 // Parallel runs and circular returns of the moving sidewalk, frozen in place.
 for(const side of sides){
  box(px,py+side*18,0,pw-306,13,1,'oak')
  for(const n of [-6,6])box(px,py+side*18+n,1,pw-306,1,.3,'iron')
  const e=px+side*(pw/2-153)
  for(let i=-12;i<=12;i++){
   const b=i*Math.PI/24
   box(e+side*18*Math.cos(b),py+18*Math.sin(b),0,13,2.65,1,'oak',side*b)
  }
  const y=py+side*(pd/2-3)
  const gate=side>0?92:0
  box(px+gate/2,y,3,pw-gate,1.3,.6,'trim')
  for(let j=side>0?4:0;j<=92;j++){
   const x=px-pw/2+25*j
   drum(x,y,-8.5,1.2,12,'oak',1,6)
   if(j%4===0){
    drum(x,y,3,.5,14,'iron',.25,6)
    drum(x,y,17,1.6,3,'lantern',1.2,8)
   }
  }
  for(let j=0;j<82;j++){
   const x=px-978+24*j
   box(x,py+side*18,1,7,3,1.6,'ivory')
   box(x,py+side*19.4,2.6,7,.48,2,'patina')
  }
 }
 // Railway curves occupy the western yard. Avoid the separate terminal walks.
 start('Railway_Yard',['M1','D1','P2-036'])
 for(let j=0;j<12;j++){
  const path=new T.CubicBezierCurve3(new T.Vector3(-1780,0,250-j*38),new T.Vector3(-2600,0,250-j*38),
    new T.Vector3(-2320-j*31,0,-780),new T.Vector3(-2565-24*j,0,-1375))
  const pts=path.getPoints(15).map(v=>[v.x,v.z])
  for(let k=1;k<pts.length;k++){
   slab(pts[k-1],pts[k],10,-.4,.24,'shade')
   for(const t of sides){
    const off=[Math.sin(k*Math.PI/30)*2.45*t,Math.cos(k*Math.PI/30)*2.45*t]
    const shift=p=>p.map((q,i)=>q+off[i])
    slab(shift(pts[k-1]),shift(pts[k]),.43,-.18,.1,'iron')
   }
  }
 }
 start('Midway',['D1','M1','P2-093','P2-094','P2-095','P2-096','P2-097','P2-098','P2-099','P2-100','P2-101','P2-103','P2-106','P2-108','P2-111'])
 box(...along(1845),-.38,463,289,.27,'paving',a)
 box(...along(2310),-.42,4620,110,.3,'paving',a)
 buildMidway(kit,midway)
 buildMidwayDetail(kit,plan)
 const midGroup=kit.current()
 midGroup.userData.refs=[...new Set(midGroup.userData.refs.concat(midway.exhibits.flatMap(e=>e.records)))]
 midGroup.userData.stops=midway.pavilionStops
 midGroup.userData.details='Photo-based concession elevations and interpretive exhibit interiors, summer 1893.'
 // Approximate the street edges at 59th and 60th, just outside the lots.
 // These are scenic margins. Chicago outside the fair is left unbuilt.
 for(const t of sides){
  box(...along(2310,330*t),-.85,4620,42,.33,'shade',a)
  for(let j=0;j<112;j++){
   const u=34+j*41
   if(t===1&&Math.abs(u-midway.oak.position[0])<35)continue
   if([2308,3465,4100].some(v=>Math.abs(u-v)<44))continue
   const loc=along(u,t*(286+3*Math.sin(j*1.7)))
   const h=28+6*Math.sin(j*3.45+t)
   drum(...loc,-.35,1,h*.7,'oak',.62,5)
   const crown=new T.DodecahedronGeometry(1,0).scale(h*.38,h*.52,h*.37)
   crown.setIndex(Array.from({length:crown.attributes.position.count},(_,i)=>i))
   put(crown,...loc,h*.85,j%3?'elm':'linden',u)
  }
 }
 for(const u of [52,4550]){
  for(const t of sides){
   box(...along(u,58*t),-.3,40,43,16,'ivory',a)
   box(...along(u,58*t),15.6,42,45,2,'trim',a)
   put(new T.CylinderGeometry(3,30,13,4).rotateY(Math.PI/4),...along(u,58*t),24,'patina',a)
   box(...along(u,36.35*t),3,29,.7,8,'oak',a)
   for(const j of [-9,0,9])box(...along(u+j,36*t),5,6,.7,5,'glass',a)
   kit.pennant(...along(u,58*t),29)
  }
 }
 // The viaduct and railway crossing are scenery. Keep the avenue clear beneath.
 for(const [u,w] of [[2308,38],[4100,56]]){
  box(...along(u),22,w,600,3.4,'iron',a)
  for(const t of sides){
   box(...along(u+t*w*.47),25,w*.04,600,3.5,'patina',a)
   for(const sign of sides)for(const n of [68,159,264])box(...along(u+t*w*.33,sign*n),-.3,3,3,22.3,'bronze',a)
   for(let j=-24;j<24;j++){
    const n=12*j
    rod(...along(u+t*w*.5,n),18,...along(u+t*w*.5,n+12),22,.37,.37,'iron')
    rod(...along(u+t*w*.5,n),22,...along(u+t*w*.5,n+12),18,.37,.37,'iron')
   }
   box(...along(u+t*w*.5),17.4,1.1,600,1,'iron',a)
  }
 }
 for(let u=68;u<4590;u+=83){
  if(u>=1550&&u<=2130)continue
  for(const t of sides){
   if(!midwayLampClear(midway,u,t))continue
   const p=along(u,t*42)
   drum(...p,-.4,1.5,2.2,'iron',1.1,8)
   drum(...p,1.8,.56,15,'bronze',.28,6)
   drum(...p,16,1.05,.72,'gilt',1.63,8)
   drum(...p,16.7,1.32,2.6,'bulb',1.6,8)
   drum(...p,19.3,1.85,1.36,'iron',.12,8)
  }
 }
 // The side path is inferred. Keep the tree separate for era changes and GLB.
 box(...along(885,145),-.56,9,180,.36,'paving',a)
 start('Midway_Oak',midway.oak.records)
 Object.assign(kit.current().userData,midway.oak,{details:'Bur oak, interpretive crown and dimensions'})
 buildBurOak(kit,...midway.oak.origin)
 start('Ferris_Wheel',['D1','M1','W1','W1-1','W1-2','W1-3','W1-4','W1-5','W1-6','P2-091','P2-097','P2-098','P2-105'])
 buildFairWheel(kit,...midway.wheel,a)
 start('Park_Trees',['M1','D1','P2-043','P2-063'])
 plantFair(kit,plan)
}
