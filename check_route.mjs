// Run node check_route.mjs from the repository root.
import {readFileSync} from 'node:fs'
import assert from 'node:assert/strict'
import vm from 'node:vm'
const html=readFileSync('index.html','utf8')
const section=(a,b)=>html.slice(html.indexOf(a),html.indexOf(b,html.indexOf(a)))
const {stops,walkable,walkGrade,FAIR}=vm.runInNewContext(
  ['world','midway','grounds'].map(file=>readFileSync(file+'.js','utf8')).join('\n')+';const stops=FAIR.stops;'+
  section('function inside',"$('"+'#fly'+"').onclick")+';({stops,walkable,walkGrade,FAIR})')
for(const [id,,x,y,z] of stops.slice(1)) assert(walkable(x,y,z-5.5),id)
for(const [x,y] of [[0,0],[-680,0],[-490,175],[530,0],[-1050,60],[-957,12],[800,0]])assert(!walkable(x,y))
for(let x=-1077;x<=-883;x++)for(const y of [-6,0,6])assert(walkable(x,y))
for(const xy of [[-958,-10],[-958,10],[-1115,0],[-1050,-55]])assert(!walkable(...xy))
const path=FAIR.route
for(const a of FAIR.interactions){
 const stop=stops.find(s=>s[0]===a.stop)
 assert([...path,...FAIR.electricityRoute,...FAIR.grounds.routes.flatMap(r=>r.points)].some(([x,y])=>x===stop[2]&&y===stop[3]))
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
   assert(Math.abs(grade-(z+(h-z)*t))<1e-6,'segment '+i+' step '+j+' grade '+grade)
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
for(const [id,,x,y] of stops.slice(11))assert(seen.has([x,y].join()),id)
assert(!walkable(...net.midway.wheel))
assert(!walkable(-4100,0))
console.log(net.routes.length,'fair routes,',total.toFixed(1),'m of paths,',seen.size,'connected waypoints')
