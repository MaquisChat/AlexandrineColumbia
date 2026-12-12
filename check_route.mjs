// Run node check_route.mjs from the repository root.
import {readFileSync} from 'node:fs'
import assert from 'node:assert/strict'
import vm from 'node:vm'
const html=readFileSync('index.html','utf8')
const section=(a,b)=>html.slice(html.indexOf(a),html.indexOf(b,html.indexOf(a)))
const {stops,walkable,FAIR}=vm.runInNewContext(
  readFileSync('world.js','utf8')+';const stops=FAIR.stops;'+
  section('function inside',"$('"+'#fly'+"').onclick")+';({stops,walkable,FAIR})')
for(const [id,,x,y] of stops.slice(1)) assert(walkable(x,y),id)
for(const [x,y] of [[0,0],[-680,0],[-490,175],[530,0],[-1050,60],[-957,12],[800,0]])assert(!walkable(x,y))
for(let x=-1077;x<=-883;x++)for(const y of [-6,0,6])assert(walkable(x,y))
for(const xy of [[-958,-10],[-958,10],[-1115,0],[-1050,-55]])assert(!walkable(...xy))
const path=FAIR.route
for(const a of FAIR.interactions){
 const stop=stops.find(s=>s[0]===a.stop)
 assert(path.some(([x,y])=>x===stop[2]&&y===stop[3]))
 assert(a.radius>0)
}
let distance=0
for(let i=1;i<path.length;i++){
 const [x,y]=path[i-1],dx=path[i][0]-x,dy=path[i][1]-y
 const length=Math.hypot(dx,dy)
 for(let j=0;j<length;j++)assert(walkable(x+j*dx/length,y+j*dy/length),String(i))
 distance+=length*.3048
}
console.log(stops.length-1,'stops and',distance.toFixed(1),'meters of connected route pass')
