// Study 12. A single set of axes feeds the builders, map, path collision,
// interaction anchors, film cameras and Blender handoff. All distances in ft.
function hallFrame({x,y,angle}){
 const c=Math.cos(angle),s=Math.sin(angle)
 return (u,v)=>[x+c*u-s*v,y+s*u+c*v]
}
function planPublicHalls(fair){
 const {lots,routes}=fair.grounds,rooms=[],stops=[],lights=[]
 const junction=(name,i)=>routes.find(r=>r.name===name).points[i]
 const street=(...path)=>path
 function hall(name,kind,node,label,description,refs,approach,axis,across,eye,target,lampHeight=23){
  const [,x,y,w,d,angle,,height]=lots.find(l=>l[0]===name)
  const room={name,kind,node,x,y,w,d,height,angle,records:refs,interior:node+'_Interior'}
  const at=hallFrame(room)
  const id='S'+fair.stops.length
  room.stop=id
  const local=(p)=>at(...p)
  function aisle(title,width,points,inside){
   routes.push({name:name+' · '+title,width,points,...(inside?{interior:room.interior}:{})})
  }
  const first=axis[0]
  aisle('entrance',18,[...approach,local(first)],false)
  aisle('main aisle',18,axis.map(local),true)
  aisle('cross aisle',kind==='fisheries'?14:18,across.map(local),true)
  const [a,b]=local(eye),[u,v]=local(target)
  fair.stops.push([id,label,a,b,5.5,u,v,target[2],description])
  fair.interactions.push({id:'coh.inspect.'+id,stop:id,target:'coh.'+room.interior,radius:14,records:refs})
  for(const [i,[p,q]] of [[0,0],[w*.27,0],[-w*.27,0],[0,d*.28],[0,-d*.28]].entries())
   lights.push([...at(p,q),lampHeight,i?'#ffdcac':'#ffefcf',lampHeight*52])
  rooms.push(room)
  stops.push(id)
 }
 const west=junction('West court',2),east=junction('Lake walk',0)
 hall('Agriculture','agriculture','Agriculture','Agriculture · rotunda',
  'The Official Directory locates a glass dome above the north rotunda. Continue south through the central aisle to the agricultural displays.',
  ['D1-500','D1-501','D1-492','P2-018','P2-024'],street(junction('Agricultural avenue',0),[70,-270]),
  [[0,245],[0,215],[0,0],[0,-184]],[[-334,0],[0,0],[334,0]],[0,215],[0,158,50],32)
 hall('Machinery','machinery','Machinery','Machinery · engine floor',
  'Three great roof spans covered the machinery exhibits. Compare the engine floor with the 1893 installation plan in Archive.',
  ['D1-445','D1-436','P2-022','P2-025'],street(junction('West court',4),[-1050,-208]),
  [[0,245],[0,82],[0,0],[0,-184]],[[-359,0],[0,0],[359,0]],[0,82],[-45,2,19],29)
 hall('Mines','mines','Mines','Mines · mineral displays',
  'The Mines and Mining Building stood west of Electricity. Walk north from the Court to explore the mineral displays and roof structure.',
  ['P2-034','P2-035','M1'],street(west,[-1300,218]),
  [[0,-345],[0,-100],[0,0],[0,300]],[[-140,0],[0,0],[140,0]],[0,-100],[34,-34,15])
 hall('Music Hall','music','Music_Hall','Music Hall · auditorium',
  'The Directory describes a hemicycle at the east end. The platform and seating are modeled for an imagined concert setting.',
  ['P2-012','P2-013','M1'],street(east,[697,270]),
  [[0,-65],[0,0],[0,43]],[[-88,0],[-52,0],[0,0],[43,0]],[-52,0],[62,0,19],22)
 hall('Casino','casino','Casino','Casino · dining room',
  'The Casino balanced Music Hall across the lake approach. The furnished dining room interprets the building’s hospitality role.',
  ['P2-013','P2-012','M1'],street(junction('South inlet',0),[690,-268]),
  [[0,65],[0,0],[0,-43]],[[-95,0],[-63,0],[0,0],[95,0]],[-63,0],[15,10,13],17)
 function eastDoor(name,kind,node,label,note,refs,path,w,d,x0,target,z){
  hall(name,kind,node,label,note,refs,path,
   [[w/2-5,0],[x0,0],[0,0],[30-w/2,0]],[[0,48-d/2],[0,0],[0,d/2-48]],[x0,0],target,z)
 }
 eastDoor('Transportation','transport','Transportation','Transportation · exhibits',
  'Enter through the Golden Door to see the transportation exhibits. The German iron gateway is documented in plate 40.',
  ['P2-040','P2-041','P2-039'],street(junction('Golden Door',2)),250,960,66,[-2,29,15],27)
 eastDoor('Terminal Station','terminal','Terminal','Terminal · concourse',
  'Clock globes marked the station entrance. The ticketing and waiting areas inside are reconstructed from descriptions.',
  ['P2-036','M1'],street(junction('West court',3)),120,600,28,[-5,-79,16],22)
 eastDoor('Woman’s Building','woman','Womans_Building','Woman’s Building · court',
  'Sophia Hayden designed this building. The Directory describes a central arcaded court reached through the entrance lobby.',
  ['P2-045','P2-046','M1'],street(junction('Horticultural avenue',4),hallFrameFromLot('Woman’s Building')(158,0)),200,400,54,[0,12,16],21)
 hall('Horticulture','horticulture','Horticulture','Horticulture · conservatory',
  'Under the great glass dome, palms surround a planted mountain. Follow the center walk toward the grotto. The planting arrangement is inferred.',
  ['D1-833','P2-043','P2-057','D1-834'],street(junction('Horticultural avenue',2)),
  [[138,0],[72,0],[0,0],[-90,0]],[[0,-86],[0,0],[0,86]],[72,0],[-23,3,29],31)
 hall('Fisheries','fisheries','Fisheries','Fisheries · living aquarium',
  'The eastern pavilion housed the aquarium. Walk around the planted pool to inspect the tanks. Look west down the exhibition hall toward the angling displays.',
  ['D1-1016','P2-053','D1-1017','D1-1018','P2-046'],street(junction('Government plaza',5),hallFrameFromLot('Fisheries')(0,-160)),
  [[0,-95],[0,0],[0,68]],[[-494,0],[0,0],[420,0],[429,0],[435,16],[451,22],[467,16],[473,0],[494,0]],
  [435,16],[454,-2,6],18)
 function hallFrameFromLot(name){
  const [,x,y,,,angle]=lots.find(l=>l[0]===name)
  return hallFrame({x,y,angle})
 }
 function southDoor(name,kind,node,label,note,refs,path,y0,target,h){
  const [,,,w,d]=lots.find(l=>l[0]===name)
  hall(name,kind,node,label,note,refs,path,[[0,5-d/2],[0,y0],[0,0],[0,d/2-45]],
   [[45-w/2,0],[0,0],[w/2-45,0]],[0,y0],target,h)
 }
 southDoor('Palace of Fine Arts','fineArts','Fine_Arts','Fine Arts · sculpture court',
  'Plate 61 shows the skylit interior of the Palace of Fine Arts. The sculpture and architectural models are interpretive stand-ins.',
  ['P2-061','P2-060','P2-059'],street(junction('Fine Arts landing',0),hallFrameFromLot('Palace of Fine Arts')(0,-184)),-74,[7,0,19],23)
 southDoor('Illinois','illinois','Illinois','Illinois · state exhibits',
  'The Illinois exhibits included schooling and agriculture. Display cases and object placement here are estimates.',
  ['P2-047','M1'],street(junction('Midway connection',5)),-53,[18,-2,13],21)
 southDoor('U.S. Government','government','Government','Government · postal exhibits',
  'The federal exhibits included a working post office, railway mail car and giant sequoia section. The aisle layout is provisional.',
  ['P2-054','M1'],street(junction('Manufactures promenade',3),[36,2081],[36,2157],[-42,2157]),-90,[20,2,18],29)
 return {rooms,stops,lights}
}
FAIR.navigation.publicHalls=planPublicHalls(FAIR)
