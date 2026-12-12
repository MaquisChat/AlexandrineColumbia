// Run node check_route.mjs from the repository root.
import {readFileSync} from 'node:fs'
import assert from 'node:assert/strict'
import vm from 'node:vm'
const html=readFileSync('index.html','utf8')
const section=(a,b)=>html.slice(html.indexOf(a),html.indexOf(b,html.indexOf(a)))
const {stops,walkable,walkGrade,FAIR}=vm.runInNewContext(
  ['world','midway','grounds','manufacturesPlan','showPlan'].map(file=>readFileSync(file+'.js','utf8')).join('\n')+';const stops=FAIR.stops;'+
  section('function inside',"$('"+'#fly'+"').onclick")+';({stops,walkable,walkGrade,FAIR})')
for(const [id,,x,y,z] of stops.slice(1)) assert(walkable(x,y,z-5.5),id)
for(const [x,y] of [[0,0],[-680,0],[-490,175],[530,0],[-1050,60],[-957,12],[800,0]])assert(!walkable(x,y))
for(let x=-1077;x<=-883;x++)for(const y of [-6,0,6])assert(walkable(x,y))
for(const xy of [[-958,-10],[-958,10],[-1115,0],[-1050,-55]])assert(!walkable(...xy))
const path=FAIR.route
for(const a of FAIR.interactions){
 const stop=stops.find(s=>s[0]===a.stop)
 assert([...path,...FAIR.navigation.manufactures.routes.flat(),...FAIR.electricityRoute,...FAIR.grounds.routes.flatMap(r=>r.points)].some(([x,y])=>x===stop[2]&&y===stop[3]))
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
for(const [id,,x,y] of stops.slice(11).filter(row=>!FAIR.navigation.manufactures.stops.includes(row[0])))assert(seen.has([x,y].join()),id)
assert(!walkable(...net.midway.wheel))
assert(!walkable(-4100,0))
console.log(net.routes.length,'fair routes,',total.toFixed(1),'m of paths,',seen.size,'connected waypoints')

// Walk into Manufactures from all four fair paths. Verify both ways on
// every flight, above and below the deck and through selected exhibits.
const m=FAIR.navigation.manufactures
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
