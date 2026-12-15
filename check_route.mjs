// Run node check_route.mjs from the repository root.
import {readFileSync} from 'node:fs'
import assert from 'node:assert/strict'
import vm from 'node:vm'
const html=readFileSync('index.html','utf8')
const section=(a,b)=>html.slice(html.indexOf(a),html.indexOf(b,html.indexOf(a)))
const scripts=['world','midway','grounds','manufacturesPlan','showPlan','showProgramme','hallPlan','roofWalk','history','exhibits/sources','exhibits/plates','exhibits/plan','exhibits/photos','exhibits/rooms','exhibits/days']
let previous=-1
for(const script of scripts){
 const position=html.replace(/\.js\?v=[.0-9]+"/g,'.js"').indexOf('src="'+script+'.js"')
 assert(position>previous,script+'.js missing or out of order')
 previous=position
}
const {stops,walkable,walkGrade,FAIR,hallFrame}=vm.runInNewContext(
  scripts.map(file=>readFileSync(file+'.js','utf8')).join('\n')+';const stops=FAIR.stops;'+
  section('function inside',"$('"+'#fly'+"').onclick")+';({stops,walkable,walkGrade,FAIR,hallFrame})')
for(const [id,,x,y,z] of stops.slice(1)) assert(walkable(x,y,z-5.5),id)
for(const [x,y] of [[0,0],[-680,0],[-490,175],[530,0],[-1050,60],[-957,12],[800,0]])assert(!walkable(x,y))
for(let x=-1077;x<=-883;x++)for(const y of [-6,0,6])assert(walkable(x,y))
for(const xy of [[-958,-10],[-958,10],[-1115,0],[-1050,-55]])assert(!walkable(...xy))
const path=FAIR.route
for(const a of FAIR.interactions){
 const stop=stops.find(s=>s[0]===a.stop)
 assert([...path,...FAIR.navigation.manufactures.routes.flat(),...FAIR.navigation.manufactures.roof.routes.flat(),...FAIR.electricityRoute,...FAIR.grounds.routes.flatMap(r=>r.points)].some(([x,y])=>x===stop[2]&&y===stop[3]))
 assert(a.radius>0)
}
let distance=0
for(let i=1;i<path.length;i++){
 const [x,y]=path[i-1],dx=path[i][0]-x,dy=path[i][1]-y
 const length=Math.hypot(dx,dy)
 for(let j=0;j<length;j++)assert(walkable(x+j*dx/length,y+j*dy/length),String(i))
 distance+=length*.3048
}
const tour=FAIR.electricityRoute
assert(path.some(([x,y])=>x===tour[0][0]&&y===tour[0][1]))
function follow(points){
 let grade=points[0][2],length=0
 for(let i=1;i<points.length;i++){
  const [x,y,z]=points[i-1], [e,n,h]=points[i]
  const len=Math.hypot(e-x,n-y,h-z),count=Math.ceil(len)
  for(let j=1;j<=count;j++){
   const t=j/count
   grade=walkGrade(x+(e-x)*t,y+(n-y)*t,grade)
   assert(Math.abs(grade-(z+(h-z)*t))<1e-6,JSON.stringify(points)+' at '+(x+(e-x)*t)+','+(y+(n-y)*t)+' segment '+i+' step '+j+' grade '+grade)
  }
  length+=len
 }
 return length*.3048
}
const branch=follow(tour)
follow([...tour].reverse())
for(const [e,from,to] of FAIR.navigation.electricity.stairs){
 const dir=Math.sign(to-from)
 follow([[e,from-dir*10,0],[e,from,0],[e,to,26],[e,to+dir*8,26]])
 follow([[e,to+dir*8,26],[e,to,26],[e,from,0],[e,from-dir*10,0]])
}
for(const y of FAIR.navigation.electricity.bridges){
 follow([[-900,y,26],[-760,y,26]])
 assert.equal(walkGrade(-832,y,0),0)
 assert.equal(walkGrade(-832,y,26),26)
}
for(const [x,y] of [[-832,310],[-832,385],[-832,645],[-832,995],[-926,295]])assert(!walkable(x,y))
assert(!walkable(-832,645,26))
console.log(stops.length-1,'stops,',distance.toFixed(1),'m main route and',branch.toFixed(1),'m Electricity route pass')

// Validate graph connectivity using actual junctions. Include the original
// Court, so a set of mutually reachable but isolated routes cannot pass.
const net=FAIR.grounds, seen=new Set()
let total=0
for(const route of net.routes){
 const triples=route.points.map(([e,n])=>[e,n,0])
 total+=follow(triples)
 // A segment can start on any of the original approaches.
 if(route.points.some(([x,y])=>x>=-900&&x<=720&&Math.abs(y)<=278&&walkable(x,y))){
  for(const p of route.points)seen.add(p.join())
 }
}
let last
do{
 last=seen.size
 for(const route of net.routes){
  if(route.points.some(p=>seen.has(p.join())))for(const p of route.points)seen.add(p.join())
 }
}while(last!==seen.size)
for(const route of net.routes)assert(route.points.every(p=>seen.has(p.join())),route.name)
// Manufactures has its own three-dimensional route graph, checked below.
const {photoTour,manufactures:m}=FAIR.navigation
const manufacturesPhotos=photoTour.filter(p=>p.kind==='manufactures').map(p=>p.stop)
assert.equal(manufacturesPhotos.length,5)
const manufacturesStops=new Set([...m.stops,...manufacturesPhotos])
for(const [id,,x,y] of stops.slice(11))if(!manufacturesStops.has(id))assert(seen.has([x,y].join()),id)
assert(!walkable(...net.midway.wheel))
assert(!walkable(-4100,0))
console.log(net.routes.length,'fair routes,',total.toFixed(1),'m of paths,',seen.size,'connected waypoints')

// Public stops must be reachable through a real outdoor junction, not
// simply from another aisle in the same room. Check both directions at
// floor level and test lateral clearance as well as the centerline.
const halls=FAIR.navigation.publicHalls
assert.deepEqual([...halls.stops],Array.from({length:13},(_,i)=>'S'+(51+i)))
assert.deepEqual(Array.from(halls.rooms,r=>r.stop),[...halls.stops])
const entrances=new Set(halls.rooms.map(r=>r.name+' · entrance'))
const outdoor=new Set(net.routes.filter(r=>!r.interior&&!r.photoHall&&!entrances.has(r.name)).flatMap(r=>r.points.map(p=>p.join())))
assert.equal(net.routes.filter(r=>r.interior).length,2*halls.rooms.length)
for(const room of halls.rooms){
 const {name,stop,interior,x,y,w,d}=room,at=hallFrame(room)
 const approach=net.routes.find(r=>r.name===name+' · entrance')
 const aisles=net.routes.filter(r=>r.interior===interior)
 const main=aisles.find(r=>r.name===name+' · main aisle')
 assert(approach&&!approach.interior&&outdoor.has(approach.points[0].join()),name+' exterior junction')
 assert.equal(aisles.length,2,name)
 assert(aisles.some(r=>r.name===name+' · cross aisle'),name)
 assert.equal(approach.points.at(-1).join(),main.points[0].join(),name+' threshold')
 for(const r of aisles)assert(r.points.some(([e,n])=>e===x&&n===y),r.name+' misses center')
 const anchor=stops.find(s=>s[0]===stop),links=FAIR.interactions.filter(a=>a.stop===stop)
 assert.equal(links.length,1,stop)
 assert.equal(links[0].target,'coh.'+interior,stop)
 assert.equal(anchor[4],5.5,stop)
 assert(aisles.some(r=>r.points.some(([e,n])=>e===anchor[2]&&n===anchor[3])),stop+' outside aisles')
 const branches=net.routes.filter(r=>r.photoHall===interior)
 for(const r of branches)assert(aisles.some(a=>a.points.some(p=>p.join()===r.points[0].join())),r.name+' junction')
 for(const route of [approach,...aisles,...branches]){
  const points=route.points.map(([e,n])=>[e,n,0])
  follow(points.reverse()) // Forward direction covered by the network check above.
  const radius=route.width/2-net.clearance
  assert(radius>0,route.name+' has no clearance')
  for(let i=1;i<points.length;i++){
   const [a,b]=points[i-1],[e,n]=points[i],dx=e-a,dy=n-b,len=Math.hypot(dx,dy)
   assert(len>0,route.name+' coincident waypoints')
   for(const t of [.2,.5,.8])for(const side of [-1,1]){
    const offset=side*radius*.9/len
    assert.equal(walkGrade(a+t*dx-dy*offset,b+t*dy+dx*offset,0),0,route.name+' side clearance')
   }
  }
 }
 // Exhibit bays off the two principal aisles are outside the walk mask.
 for(const u of [-w*.24,w*.24])for(const v of [-d*.28,d*.28])
  assert(!walkable(...at(u,v)),name+' unrestricted exhibit bay')
}
console.log(halls.rooms.length,'public halls with connected approaches, cross aisles and visitor stops')

// Walk into Manufactures from all four fair paths. Verify both ways on
// every flight, above and below the deck and through selected exhibits.
assert.equal(m.stairs.length,30)
assert.equal(m.fingers.length,86)
function onAxis([e,n,z]){
 return z===0&&m.routes.slice(0,2).some(path=>path.slice(1).some(([u,v],i)=>{
  const [x,y]=path[i]
  return (e-x)*(e-u)<=0&&(n-y)*(n-v)<=0&&(x===u||y===v)
 }))
}
for(const [i,route] of m.routes.entries()){
 if(i>=2)assert(onAxis(route[0]),'Detached route '+i)
 follow(route)
 follow([...route].reverse())
}
for(const [x,y] of [...m.lifts,...m.benches]){
 assert(!walkable(x,y))
 for(const a of [-11,11])assert(walkable(x+a,y))
}
for(const [direction,x,y] of m.fingers){
 const dx=direction==='side'?Math.sign(x-m.center[0])*91:0
 const dy=direction==='end'?Math.sign(y-m.center[1])*94:0
 follow([[x,y,m.level],[x+dx,y+dy,m.level]])
}
for(const [x,y,e,n] of m.stairs){
 const a=Math.sign(e-x)*6,b=Math.sign(n-y)*6
 const flight=[[x-a,y-b,0],[x,y,0],[e,n,m.level],[e+a,n+b,m.level]]
 follow(flight)
 follow(flight.reverse())
}
for(const [x,y] of [[65,270],[-375,1138.5],[530,1138.5],[65,2048]]){
 assert(onApproach(x,y))
}
function onApproach(x,y){
 return y===270?walkable(x,y-1):net.routes.some(({points})=>points.some(([e,n],j)=>{
  if(!j)return false
  const [a,b]=points[j-1]
  return (a===e&&e===x&&(y-n)*(y-b)<=0)||(b===n&&n===y&&(x-e)*(x-a)<=0)
 }))
}
for(const [x,y] of [[40,1163.5],[90,1113.5],[249,1186.5],[95,782.5]]) {
  assert(!walkable(x,y))
}
assert(!walkable(65,664,m.level))
assert.equal(walkGrade(-143,1006.5,0),0)
assert.equal(walkGrade(-143,1006.5,m.level),m.level)
console.log(m.stops.length,'Manufactures stops,',m.routes.length,'route segments and all 30 flights verified')

// Verify each archive link against the image's album and leaf, even offline.
const plates=new Map(FAIR.photos.map(p=>[p.id,p]))
assert.equal(plates.size,FAIR.photos.length)
function checkLeaf(id){
 const {record,url,credit,sha256}=plates.get(id)
 assert(credit.trim()&&/^[a-f0-9]{64}$/.test(sha256),id)
 const leaf=url.match(/^https:\/\/archive\.org\/download\/([^/]+)\/page\/(n\d+)(?:_w\d+)?\.jpg$/)
 if(leaf)assert.equal(record,'https://archive.org/details/'+leaf[1]+'/page/'+leaf[2]+'/mode/1up',id)
 else{
  const page=url.match(/^https:\/\/columbus\.iit\.edu\/bookfair\/1500\/(\d+)\.jpg$/)
  assert(page,id)
  assert.equal(record,'https://columbus.iit.edu/bookfair/'+page[1]+'.html',id)
 }
}
assert.deepEqual(Array.from(photoTour,p=>p.stop),Array.from({length:34},(_,i)=>'S'+(83+i)))
assert.equal(new Set(photoTour.map(p=>p.original)).size,34)
assert.equal(FAIR.photos.filter(p=>p.exhibition).length,34)
for(const {stop,kind,hall,photo,original,sourceImage} of photoTour){
 const [id,title,x,y,h,u,v,z,note]=stops[Number(stop.slice(1))]
 assert.equal(id,stop)
 assert.equal(h,5.5,stop)
 assert([u,v,z].every(Number.isFinite)&&Math.hypot(u-x,v-y)>0&&note.trim(),stop)
 const plate=plates.get(photo)
 assert(plate.exhibition&&plate.title===title&&plate.stop===stop&&plate.hall===hall,stop)
 checkLeaf(photo)
 assert.equal(original,plate.record,stop)
 assert.equal(sourceImage,plate.url,stop)
 const links=FAIR.interactions.filter(a=>a.stop===stop)
 assert.equal(links.length,1,stop)
 assert.equal(links[0].records[0],photo,stop)
 if(kind==='manufactures'){
  assert.equal(links[0].target,'coh.Manufactures_Stands',stop)
  assert(m.routes.some(r=>r.some(([a,b,c])=>x===a&&y===b&&c===0)),stop)
 }else{
  const room=halls.rooms.find(r=>r.kind===kind)
  assert(room.name===hall&&room.records.includes(photo),stop)
  assert.equal(links[0].target,'coh.'+room.interior,stop)
  assert(net.routes.some(r=>(r.interior===room.interior||r.photoHall===room.interior)&&
   r.points.some(([a,b])=>x===a&&y===b)),stop)
 }
}
console.log(photoTour.length,'photographed exhibits verified on public and Manufactures routes')

// The lift joins two disconnected walking levels. Never allow an ordinary
// walking step to snap to the ground or onto the surrounding glass roof.
const roof=m.roof, [cx,cy]=m.center
assert.deepEqual([...roof.stops],['S64','S65','S66','S67'])
assert.equal(roof.level,220)
assert.equal(roof.lamps.length,4)
for(const route of roof.routes){
 follow(route)
 follow([...route].reverse())
}
for(const [dx,dy] of [[0,0],[0,400],[69,0],[55,110],[0,-544],[64,539],[-64,-539]])
 assert(!walkable(cx+dx,cy+dy,roof.level))
for(const id of [roof.elevator.lower,roof.elevator.upper]){
 const [,,e,n,h]=stops.find(s=>s[0]===id)
 const [u,v]=roof.elevator.center
 assert(Math.hypot(e-u,n-v)<=roof.elevator.radius)
 assert.equal(walkGrade(e,n,h-5.5),id===roof.elevator.upper?roof.level:0)
}
assert.equal(walkGrade(cx-11,cy+400,0),0)
assert.equal(walkGrade(cx-11,cy+400,roof.level),roof.level)
const bulbs=vm.runInNewContext(readFileSync('avenue.js','utf8')+';naveGlobes()')
assert.equal(new Set(bulbs.map(p=>p.join())).size,414)
assert(bulbs.every(p=>p[2]===140))
console.log('Roof circuit, elevator landings, four camera stops and 414 opal globes verified')

// The separately ticketed attraction remains outside the park. Walk
// both ends of the promenade, but never cross the rail or horse track.
const show=net.wildWest
const local=(x,y)=>[show.center[0]+Math.cos(show.angle)*x-Math.sin(show.angle)*y,
 show.center[1]+Math.sin(show.angle)*x+Math.cos(show.angle)*y]
assert.deepEqual([...show.stops],['S47','S48','S49','S50'])
for(const p of [[234,322],[-234,322],[0,-394],[340,0],[-368,412]])assert(walkable(...local(...p)))
for(const p of [[0,0],[207,0],[224,0],[-221,0],[0,-381],[340,25]])assert(!walkable(...local(...p)))
assert(net.routes.find(r=>r.name==='Stony Island Avenue').points[0].every((v,i)=>v===stops[28][2+i]))
console.log('Wild West gate, rail, camp and Midway connection verified')
const {duration,cues}=show.programme
assert.deepEqual(Array.from(cues,c=>c.number),[0,1,3,4,5,6,7,10,12,13,19])
assert(FAIR.detailViews.some(v=>v.id==='C9'),'Missing programme camera')
const records=new Set(FAIR.photos.map(p=>p.id))
let time=0
for(const cue of cues){
 assert.equal(cue.start,time,'Programme cue '+cue.number)
 assert(Number.isFinite(cue.duration)&&cue.duration>0&&cue.title.trim()&&cue.note.trim(),cue.number)
 assert(cue.records.length&&cue.records.every(id=>records.has(id)),cue.number)
 time+=cue.duration
}
assert.equal(time,duration)
const order=[...cues.map(c=>c.number),...show.programme.archiveOnly.map(row=>row[0])].sort((a,b)=>a-b)
assert.deepEqual(order,Array.from({length:20},(_,i)=>i))
console.log(cues.length,'programme cues with archive links over',duration,'seconds')

// Keep subsequent films distinct from the 1893 photograph picker.
const archive=FAIR.filmArchive, filmIDs=new Set(archive.records.map(r=>r.id))
assert.equal(archive.records.length,filmIDs.size)
assert.equal(archive.records.filter(f=>f.mp4).length,9)
for(const film of archive.records){
 assert(!records.has(film.id) && film.record.startsWith('https://') && film.place && film.date)
 if(film.mp4)assert(film.mp4.startsWith('https://') && film.start>=0 && /^[a-f0-9]{64}$/.test(film.sha256))
}
const cameras=new Set([...stops.map(([id])=>id),...FAIR.detailViews.map(v=>v.id),FAIR.fairView.id,FAIR.midwayView.id,FAIR.filmView.id])
for(const [key,films] of Object.entries(archive.views))assert(cameras.has(key)&&films.every(f=>filmIDs.has(f)),key)
for(const [key,films] of Object.entries(archive.acts))assert(order.includes(Number(key))&&films.every(f=>filmIDs.has(f)),key)
for(const phase of FAIR.history.phases){
 assert(phase.url.startsWith('https://')&&phase.records.length&&phase.records.every(id=>records.has(id)),phase.id)
}
assert(FAIR.history.phases.some(p=>p.id===FAIR.history.default))
const {phases}=FAIR.history
assert.equal(phases.length,15)
assert.equal(new Set(phases.map(p=>p.id)).size,15)
assert.deepEqual(Array.from(phases.slice(0,3),p=>p.id),['works','opening-day','fair'])
const days=phases.filter(p=>p.special)
assert.deepEqual(Array.from(days,p=>[p.id,p.date,p.records[0]]),[
 ['opening-day','May 1 1893','DAY-BF96'],
 ['independence-day','July 4 1893','DAY-BF968'],
 ['illinois-day','August 24 1893','DAY-BF808'],
 ['douglass-day','August 25 1893','DAY-TRIB'],
 ['chicago-day','October 9 1893','BC-018'],
 ['marine-day','October 25 1893','DAY-BF969']
])
for(const day of days){
 const view=FAIR.detailViews.find(v=>v.id===day.camera)
 assert.equal(view.day,day.id)
 assert.deepEqual(view.records,day.records)
 assert([...view.eye,...view.target,view.vfov].every(Number.isFinite),day.id)
 assert.equal(day.url,plates.get(day.records[0]).record,day.id)
 for(const id of day.records)if(id.startsWith('DAY-')||id==='BC-018')checkLeaf(id)
}
for(const a of FAIR.interactions)assert(a.records.every(id=>records.has(id)),a.stop)
console.log(filmIDs.size,'film records, album references and',phases.length,'timeline views including',days.length,'special days checked')

// The Midway graph must meet the same connectivity rules as the exhibition halls.
const midway=net.midway,exhibitRoutes=net.routes.filter(r=>r.midwayExhibit)
assert.equal(exhibitRoutes.length,midway.exhibits.length+1)
assert.equal(midway.pavilionStops.length,15)
for(const r of exhibitRoutes)follow([...r.points].reverse().map(([x,y])=>[x,y,0]))
for(const id of midway.pavilionStops){
 const [,,x,y]=stops.find(row=>row[0]===id)
 assert(exhibitRoutes.some(r=>r.points.some(([a,b])=>x===a&&y===b)),id)
}
assert(midway.oak.history.sources.some(([,url])=>url.includes('trishmorse.blogspot.com/2020/11/the-bur-oak-on-midway.html')))
for(const topic of [midway.oak.history,...Object.values(show.programme.notes)])assert(topic.plates.every(p=>records.has(p)))
console.log(midway.pavilionStops.length,'Midway exhibit stops, return routes and historical notes verified')
