// Local x is right while facing the concession, d points into its courtyard.
// Each walk rectangle is [left, near, right, far] in feet. The entrances,
// view positions and lamp rows are interpretations. Keep pre-existing IDs.
function planMidwayExhibits(fair,photos){
 const m=fair.grounds.midway,c=Math.cos(m.angle),s=Math.sin(m.angle)
 m.exhibits=[]
 m.pavilionStops=[]
 for(const p of photos)if(!fair.photos.some(item=>item.id===p.id))fair.photos.push(p)
 function add(id,lotName,axis,street,records,walk,lights,views){
  const lot=m.lots.findIndex(([name])=>name===lotName)
  const [,l,r,front]=m.lots[lot],station=(l+r)/2,side=Math.sign(front)
  const origin=[m.origin[0]+c*station-s*front,m.origin[1]+s*station+c*front]
  const at=(x,d)=>[origin[0]+side*(c*x-s*d),origin[1]+side*(s*x+c*d)]
  walk.unshift([axis-5,street-Math.abs(front)-8,axis+5,2])
  const e={id,lot,station,origin,front,axis,street,angle:m.angle+(side<0?Math.PI:0),records,walk,lights,stops:[]}
  m.exhibits.push(e)
  for(const [title,x,d,u,v,z,note,plate] of views){
   const key='S'+fair.stops.length
   const ordered=plate?[plate,...records.filter(k=>k!==plate)]:records
   fair.stops.push([key,title,...at(x,d),5.5,...at(u,v),z,note])
   fair.interactions.push({id:'coh.inspect.'+key,stop:key,target:'coh.Midway',radius:16,records:[...ordered,'M1']})
   m.pavilionStops.push(key)
   e.stops.push(key)
  }
 }
 add('chinese','Chinese theater',0,0,['PW-N198','SH-521','DC-N54','BF-866'],
  [[-6,0,6,54],[-13,21,13,52]],[[-30,5.8,22,18,3],[30,5.8,22,18,3],[0,6.5,20,26,3]],[
  ['Chinese Theatre',0,-65,0,10,31,'Two tiered towers marked the entrance. The Official Directory lists a 25-cent ticket for the theater and temple. Walk straight ahead to the display.'],
  ['Chinese temple display',0,47,0,60,6.7,'The album shows figures behind an embroidered counter. The arrangement of this room and its connection to the gateway are inferred.','DC-N54']])
 add('kilauea','Panorama of Kilauea',0,0,['DC-N174','PW-N197','RM-N137'],
  [[-6.5,0,6.5,101],[-9,100,9,115]],[[0,19,14,16,2.6]],[
  ['Kīlauea panorama',0,-59,0,43,26,'A statue of Pele marked this 50-cent attraction. Walk beneath the figure to the central viewing rock. The kiosk is offset for access.'],
  ['Inside the volcano',0,107,7,138,6.1,'The Dream City describes a painted horizon and modeled lava around a viewing rock. This scene interprets that description of Walter Burridge’s cyclorama.']])
 add('algeria','Algeria and Tunis',-25,0,['DC-N173','PW-N222','SH-517','BF-867'],
  [[-44,-5,-4,83],[-44,-5,100,2],[23,-2,37,29],[22,25,72,40]],[[50,44,29,47,4],[-96,54,28,26,4]],[
  ['Algerian Theatre',47,-144,50,46,22,'Striped shades, a fountain and a glass engraver’s sign appear in the photographs. Enter the square to the left of the fountain.'],
  ['Algerian café court',-25,17,-72,65,18,'The Directory lists a café, concert hall and bazaars. Two photographs show the minaret and the Café Concert. The layout between them is estimated.','SH-517']])
 add('java','Javanese settlement',0,0,['BC-104','DC-N94','PW-N204','RM-N179','BF-847','DC-N93'],
  [[-4.4,-2,4.4,122],[-23,9,23,56],[-183,49,183,52],[-86,50,-80,68],[80,50,86,68]],[[0,.2,17,24,4],[0,124,15,52,5]],[
  ['Javanese Village',0,-54,0,67,14,'Thatched roofs, patterned panels and a lamp-lined lane appear in the photographs. Follow the aisle to the theater. The house count is illustrative.'],
  ['Javanese Theatre',0,96,0,143,9,'Bancroft shows seating and a painted landscape. A separate orchestra photograph informs the gongs, drums and puppets. Their placement together is an interpretation.','BF-847']])
 add('japanese','Japanese bazaar',0,0,['BC-113'],
  [[-3.5,0,3.5,153],[-7,24,7,102]],[[0,2,16,20,3]],[
  ['Japanese Bazaar',8,-48,0,10,13,'The official photograph shows a lantern deck and displays of large vases. Admission was free. The temporary sale banner is omitted in this summer view.'],
  ['Tea garden approach',0,69,0,118,6,'A sign on the building advertises the tea garden. The stall interiors, garden furniture and passage are reconstructed.']])
 add('libbey','Libbey Glass Works',0,0,['PW-N201','RM-N201','BF-841'],
  [[-6.4,0,6.4,27],[-10,26,10,89],[-21,39,21,43]],[[0,11.3,29,25,3],[-29,15.4,34,20,4],[29,15.4,34,20,4]],[
  ['Libbey Glass Works',0,-83,0,14,34,'Two views show the striped canopies, towers and chimney. Walk through the arch to see the glass workshop.'],
  ['Glass weaving and cutting',0,42,-24,53,6,'Bancroft shows polishing stations and a loom. The Directory describes six-foot wheels that spun molten glass into thread. The arrangement is inferred.','BF-841']])
 add('diving','United States Submarine Diving Exhibit',6,0,['DC-N179','PW-N201'],
  [[1.8,-2,10.2,24],[-16,18,16,25]],[[0,7.3,11,23,3]],[
  ['Submarine Diving Exhibit',0,-47,0,12,13,'The Dream City places a ten-cent diving show across from Libbey Glass Works. Enter on the right. The footprint is approximate.'],
  ['Diving tank',1,20,0,38,6,'Visitors watched a diver through underwater windows and heard him by telephone. This cutaway suggests the tank and viewing gallery described in the caption.']])
}
function inMidwayExhibit(x,y,m){
 const dx=x-m.origin[0],dy=y-m.origin[1]
 const c=Math.cos(m.angle),s=Math.sin(m.angle),d=c*dy-s*dx
 if(Math.abs(d)>300)return false
 const u=dx*c+dy*s
 if(m.oak.walk.some(([l,t,r,f])=>u>=l&&u<=r&&d>=t&&d<=f))return true
 for(const e of m.exhibits){
  const side=Math.sign(e.front),a=side*(u-e.station),b=side*(d-e.front)
  if(Math.abs(a)>210||b< -170||b>210)continue
  if(e.walk.some(([l,t,r,f])=>a>=l&&a<=r&&b>=t&&b<=f))return true
 }
 return false
}
planMidwayExhibits(FAIR,midwayPlates)


// The modern crown and the 1893 map use different reference systems.
// Position this trunk at the rear of the farm beside the balloon enclosure.
function planMidwayOak(fair){
 const m=fair.grounds.midway,c=Math.cos(m.angle),s=Math.sin(m.angle)
 const at=(u,d)=>[m.origin[0]+u*c-d*s,m.origin[1]+u*s+d*c]
 const stop='S'+fair.stops.length
 const records=['OAK-649','M1','DC-N72','PW-N225']
 m.oak={stop,position:[867,247],origin:at(867,247),records,
  modernEstimate:[41.78755,-87.60282],species:'Quercus macrocarpa',
  walk:[[881,0,889,238],[849,174,889,234]],
  placement:'Approximate, after Morse. The 1893 guide map locates concessions only.'}
 m.pavilionStops.push(stop)
 fair.stops.push([stop,'Midway bur oak',...at(885,166),5.5,...m.oak.origin,24,
  'Near 59th and Ingleside, a bur oak breaks the line of later plantings. Patricia Morse places it tentatively behind Sitting Bull’s Cabin near the captive balloon. Open Oak history for the evidence.'])
 fair.interactions.push({id:'coh.inspect.'+stop,stop,target:'coh.Midway_Oak',radius:16,records})
}

planMidwayOak(FAIR)

// Retain provenance with each independently exportable scene.
FAIR.revision=15
FAIR.grounds.midway.oak.history=fairNotes.oak
FAIR.grounds.wildWest.programme.notes={
 coach:fairNotes.coach,cast:fairNotes.cast,accounts:fairNotes.accounts
}

// Export turn-by-turn centre lines for game and camera followers. Rendering
// and collision use the more precise, already constructed walk surfaces.
function connectMidwayTours(fair){
 const {routes,midway:m}=fair.grounds,c=Math.cos(m.angle),s=Math.sin(m.angle)
 const at=(u,d)=>[m.origin[0]+c*u-s*d,m.origin[1]+s*u+c*d]
 const street=routes.filter(r=>['Midway Plaisance','East Midway'].includes(r.name)).flatMap(r=>r.points)
 const eye=key=>fair.stops.find(row=>row[0]===key).slice(2,4)
 function add(id,points){
  const [x,y]=points[0],dist=([u,v])=>Math.hypot(x-u,y-v)
  points.unshift(street.reduce((a,b)=>dist(a)<dist(b)?a:b))
  routes.push({name:'Midway · '+id,midwayExhibit:id,width:6,
   points:points.filter(([e,n],j)=>!j||Math.hypot(e-points[j-1][0],n-points[j-1][1])>1e-6)})
 }
 for(const e of m.exhibits){
  const axis=e.station+Math.sign(e.front)*e.axis
  const outside=eye(e.stops[0]),inside=eye(e.stops[1])
  const offset=([x,y])=>(y-m.origin[1])*c-(x-m.origin[0])*s
  // Keep the actual eye coordinates at stop vertices, including subfoot fractions.
  const entry=at(axis,offset(outside)),exit=at(axis,offset(inside))
  const points=[outside]
  if(Math.hypot(entry[0]-outside[0],entry[1]-outside[1])>.01)points.push(entry)
  if(Math.hypot(exit[0]-inside[0],exit[1]-inside[1])>.01)points.push(exit)
  points.push(inside)
  add(e.id,points)
 }
 add('oak',[at(885,0),eye(m.oak.stop),at(885,208),at(867,208)])
}
connectMidwayTours(FAIR)
