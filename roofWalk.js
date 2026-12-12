// Grand View Tower, internal bridge and encircling roof walk. Reported lift
// rise in RA-TOWER / SH-044. Footprint and aisle widths inferred from BC-001
// and BF-140. Keep earlier stops stable by registering after the public halls.
function planRoofWalk(fair){
 const m=fair.navigation.manufactures,[x,y]=m.center,level=220
 const at=(u,v,h=level)=>[x+u,y+v,h]
 const rect=(u,v,a,b)=>[x+Math.min(u,a),y+Math.min(v,b),x+Math.max(u,a),y+Math.max(v,b)]
 const decks=[],walk=[],blocks=[],seats=[],lamps=[],stops=[],routes=[]
 const records=['BF-140','RA-TOWER','BF-143','BC-001','SH-044','SH-047','SH-057','SH-056','WI-309','RM-13A','BC-026','D1-224','D1-238','ML-GROUND','FG-165']
 function view(label,u,v,target,refs,note){
  const id='S'+fair.stops.length
  fair.stops.push([id,label,...at(u,v,level+5.5),...target,note])
  fair.interactions.push({id:'coh.inspect.'+id,stop:id,target:'coh.Roof_Promenade',radius:10,records:refs})
  stops.push(id)
  m.stops.push(id)
  return id
 }
 view('Rooftop observation deck',-31,-540,[-330,0,18],['BF-140','SH-047','BC-026','BC-001','RA-TOWER','SH-044'],
  'Manufactures · South terrace. Look across the Grand Basin, then follow either side of the roof to the north terrace. The walk is reconstructed from album views.')
 view('Roof · electric searchlight',-64,522,at(-71,543,224),['SH-057','WI-309','SH-056','BC-001','BF-140'],
  'Northwest corner · White and Igleheart describe the six-foot electric light here. Choose Night to see the fair illuminated.')
 const upper=view('Roof · elevator bridge',-11,400,at(-62,396,223),['RA-TOWER','BF-143','SH-044','D1-238','FG-165'],
  'Grand View Tower · The Otis elevators brought visitors to this bridge. Walk out to either side of the roof or take the elevator down.')
 view('Roof · north terrace',11,540,[-134,3060,5],['RM-13A','BF-140','BC-001','SH-044'],
  'North terrace · Look out over Government and Fisheries toward Fine Arts. The elevators are inside the ridge, south of here.')
 const lower='S46'
 const origin=fair.stops.find(row=>row[0]===lower)
 origin[8]='Four electric elevators served the rooftop promenade. Choose Elevator to roof to reach the bridge. The transfer skips the reported minute-long ascent.'
 fair.interactions.find(a=>a.stop===lower).records.push('BF-143','RA-TOWER','SH-044','FG-165')
 // An inset for the body at each rail and room for seats along the inside.
 for(const s of [-1,1]){
  decks.push(rect(53*s,-528,69*s,528),rect(-69,s*528,69,s*544))
  walk.push(rect(57*s,-542,67*s,542),rect(-67,s*532,67,s*542))
  for(const n of [-491,-397,-302,-206,-110,-14,82,178,274,344,461,505]){
   seats.push([x+s*54.55,y+n,s])
  }
  for(const d of [-1,1]){
   // Corner platforms. WI-309 identifies the northwest installation.
   lamps.push([...at(s*64,d*539),Math.atan2(d*.62,s)])
   blocks.push(rect(s*59,d*534,s*69,d*544))
  }
  routes.push([at(s*11,400),at(s*58,400),at(s*58,536),at(11,536),at(11,540)])
  routes.push([at(s*58,400),at(s*58,-536),at(-31,-536),at(-31,-540)])
 }
 routes.push([at(-58,522),at(-64,522)])
 decks.push(rect(-53,376,53,424))
 walk.push(rect(-61,379,61,421))
 blocks.push(rect(-7,382,7,418))
 routes.push([at(-11,400),at(-11,380),at(11,380),at(11,400)])
 return {level,decks,walk,blocks,lamps,seats,stops,records,routes,
  elevator:{lower,upper,center:at(0,400,0),radius:44,reportedSeconds:60,transfer:'instant',cars:4}}
}
FAIR.navigation.manufactures.roof=planRoofWalk(FAIR)

// BF-140. Place visitors clear of the through route. Append these groups
// after the wheel so every previously issued visitor ID remains stable.
function addRoofVisitors(visitors,m){
 const {level,seats}=m.roof,[x,y]=m.center,rows=[]
 for(const i of [0,2,6,9,10,12,15,19,22]){
  const [e,n,s]=seats[i]
  for(const d of [-1,1])rows.push({x:e,y:n+d*1.62,z:level,angle:s===1?0:Math.PI,pose:'sit',style:(i+d)%3?'coat':'dress'})
 }
 for(const [u,v,a,pose,style] of [
  [-40,-542,-1.8,'look','dress'],[-37,-542,-1.9,'point','coat'],[20,-542,-1.44,'cane','coat'],
  [23,-542,-1.8,'look','dress'],[-67,442,3.12,'guide','coat'],[-67,445,2.82,'look','dress'],
  [67,344,.2,'point','coat'],[67,347,0,'look','coat'],[-29,542,1.57,'point','coat'],[-25,542,1.4,'look','dress']
 ])rows.push({x:x+u,y:y+v,z:level,angle:a,pose,style})
 visitors.add('Visitors_Roof','Roof promenade',['BF-140','SH-044','SH-057'],rows)
}

function buildRoofWalk(kit,m,lettering){
 const {T,start,current,box,put,rod,drum,facade,mats}=kit
 const {roof,center:[x,y]}=m,{level:z}=roof
 start('Roof_Promenade',roof.records)
 const group=current()
 group.userData.details='Grand View Tower bridge and encircling walk. Reported 220 ft rise. Footprint, seat spacing and lamp arrangement estimated.'
 group.userData.levelFeet=z
 group.userData.stops=roof.stops
 // BF-140 shows wire infill. A repeating alpha mask avoids tens of
 // thousands of narrow individual wires. UVs are physical panel lengths.
 const tile=document.createElement('canvas')
 tile.width=tile.height=128
 const c=tile.getContext('2d')
 c.fillStyle='#fff'
 for(let i=0;i<128;i+=16){c.fillRect(i,0,1.6,128);c.fillRect(0,i,128,1.6)}
 const mesh=new T.CanvasTexture(tile)
 mesh.wrapS=mesh.wrapT=T.RepeatWrapping
 mesh.anisotropy=4
 mats.roofMesh=new T.MeshStandardMaterial({name:'Galvanized mesh',color:0x576568,
  map:mesh,alphaTest:.39,side:T.DoubleSide,roughness:.64,metalness:.3})
 function rail(a,b,A,B){
  const length=Math.hypot(A-a,B-b),angle=Math.atan2(B-b,A-a)
  const g=new T.PlaneGeometry(length,3.06),uv=g.attributes.uv
  for(let i=0;i<uv.count;i++)uv.setXY(i,uv.getX(i)*length/2,uv.getY(i)*3.06/2)
  put(g,x+(a+A)/2,y+(b+B)/2,z+1.86,'roofMesh',angle)
  box(x+(a+A)/2,y+(b+B)/2,z,length,.24,.34,'umber',angle)
  rod(x+a,y+b,z+3.49,x+A,y+B,z+3.49,.103,.103,'bronze')
  const count=Math.ceil(length/8)
  for(let i=0;i<=count;i++){
   const u=x+a+(A-a)*i/count,v=y+b+(B-b)*i/count
   drum(u,v,z,.082,3.52,'iron',.082,6)
   drum(u,v,z+3.35,.13,.26,'bronze',.13,6)
  }
 }
 // Keep the long boards transverse to the direction of travel.
 mats.deckBoards=mats.planks.clone()
 mats.deckBoards.name='Weathered deck boards'
 mats.deckBoards.color.set(0xba966e)
 for(const [l,b,r,t] of roof.decks){
  const w=r-l,d=t-b
  const boards=new T.BoxGeometry(w,.39,d),p=boards.attributes.position,uv=boards.attributes.uv
  for(let i=0;i<p.count;i++){
   const e=p.getX(i),n=-p.getZ(i)
   uv.setXY(i,(w>d?e:n)/13,(w>d?n:e)/12)
  }
  put(boards,(l+r)/2,(b+t)/2,z-.195,'deckBoards')
  box((l+r)/2,(b+t)/2,z-1.1,w,d,.72,'iron')
 }
 for(const s of [-1,1]){
  rail(68.8*s,-543.8,68.8*s,543.8)
  rail(-68.8,543.8*s,68.8,543.8*s)
  rail(53.2*s,-528,53.2*s,376)
  rail(53.2*s,424,53.2*s,528)
  rail(-53.2,528.2*s,53.2,528.2*s)
  rail(-53,400+s*23.8,53,400+s*23.8)
  // The shaft and bridge carry the roof exits. Leave an open sightline
  // down to the avenue beyond the two mesh guards.
  for(const n of [376,424]){
   box(x+s*53,y+n,207,.84,.87,25,'iron')
   rod(x+s*53,y+n,224,x+s*43,y+n,232,.21,.21,'iron')
   box(x+s*26.5,y+n,218,53,.62,1.2,'bronze')
   for(let i=0;i<=4;i++)box(x+s*10*i,y+n,218,.43,.5,15,'iron')
  }
  const a=x+s*5.3,n=y+400,angle=-s*Math.PI/2
  box(a,n,z,1,33,10.9,'oak')
  for(let i=-2;i<=2;i++){
   box(a+s*.61,n+8*i,z,.36,.46,10.9,'bronze')
   if(i===2)continue
   const v=n+8*i+4
   box(a+s*.52,v,z+.38,.19,7.4,8.3,'glass')
   for(let j=-3;j<=3;j++){
    box(a+s*.73,v+j,z+.5,.09,.09,8,'iron')
    for(const d of [-1,1])rod(a+s*.77,v+j-.45*d,z+1,a+s*.77,v+j+.45*d,z+8,.034,.034,'gilt')
   }
   box(a+s*.68,v,z+8.55,.3,7.6,.14,'gilt')
  }
  const sign=lettering(facade(a+s*.82,n,angle).place,angle)
  sign('OTIS  ·  COLUMBIA AVENUE',0,0,z+9.72,24,1.74)
  box(x,n+s*16.45,z,11.5,.58,10.86,'oak')
  box(x,n+s*16.8,z+1,10.1,.21,7.5,'bronze')
  for(let j=-4;j<=4;j++)box(x+j,n+s*17,z+1,.12,.16,7.5,'gilt')
  for(const v of [381,400,419]){
   drum(x+38*s,y+v,z+10.75,.075,2.85,'bronze',.075,6)
   drum(x+38*s,y+v,z+10.43,1.08,.44,'iron',.45,12)
   put(new T.SphereGeometry(.62,10,7),x+38*s,y+v,z+10,'opal')
  }
 }
 box(x,y+400,z+10.87,12.6,34.4,.61,'bronze')
 for(const [e,n,s] of roof.seats){
  for(let i=-2;i<=2;i++)box(e+s*i*.36,n,z+1.28,.335,18,.16,'umber')
  for(const v of [-8.5,-3,3,8.5]){
   box(e,n+v,z+1.09,1.88,.28,.2,'iron')
   for(const d of [-1,1]){
    box(e+d*.65,n+v,z,.16,.23,1.11,'iron')
    box(e+d*.65,n+v,z,.38,.46,.11,'bronze')
   }
  }
 }
 for(const lamp of roof.lamps)buildRoofLamp(kit,...lamp)
}
