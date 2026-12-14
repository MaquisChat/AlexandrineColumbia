// Run node check_forestry_walk.mjs from the repository root.
import {readFileSync} from 'node:fs'
import vm from 'node:vm'
import assert from 'node:assert/strict'
const {point,grade,neighbor,other}=vm.runInNewContext(
 ['anthropologyWalk','forestryWalk'].map(name=>readFileSync(name+'.js','utf8')).join('\n;')+
 ';({point:forestryPoint,grade:forestryGrade,neighbor:anthropologyPoint,other:anthropologyGrade})')
const near=(a,b)=>Math.abs(a-b)<1e-5
let probes=0
function follow(route,anthropology=true,forestry=true){
 // Use the viewer's two-axis stepping, including a sprint on a slow frame.
 function step(x,y,h){
  const next=other(x,y,h,anthropology)??grade(x,y,h,forestry)
  assert(Number.isFinite(next),'Unreachable '+[x,y,h]+' on '+JSON.stringify(route))
  probes++
  return next
 }
 for(const path of [route,route.slice().reverse()])for(const pace of [.5,.08*5*1.55/.3048]){
  let [x,y,h]=path[0]
  for(const [east,north,z] of path.slice(1)){
   const count=Math.ceil(Math.hypot(east-x,north-y)/pace),dx=(east-x)/count,dy=(north-y)/count
   for(let i=0;i<count;i++){
    h=step(x+=dx,y,h)
    h=step(x,y+=dy,h)
   }
   assert(near(h,z),'Wrong level at '+[east,north])
  }
 }
}
const aisle=(...points)=>follow(points.map(p=>point(...p)))
assert.deepEqual([...point(0,0)],[1126.86,-2002.16,0])
assert.equal(grade(0,0,0),undefined)
const forestryStop=[844,-1740,0]
for(const a of [false,true])for(const f of [false,true]){
 follow([forestryStop,point(0,296),point(0,274)],a,f)
 follow([forestryStop,neighbor(0,243,-4),neighbor(0,221,-4)],a,f)
}
// Complete perimeter under the veranda and all sixteen portals.
aisle([-96,256],[96,256],[96,-256],[-96,-256],[-96,256])
for(const t of [-1,1]){
 aisle([0,274*t],[0,14*t])
 aisle([96*t,0],[11*t,0])
 for(const y of [80,144,208])aisle([-96,t*y],[96,t*y])
 // A smooth semicircle around the central redwood, in both directions.
 aisle(...Array.from({length:33},(_,i)=>[13*t*Math.sin(i*Math.PI/32),13*Math.cos(i*Math.PI/32)]))
}
// Additional exhibit routes and the yellow pine vestibule.
aisle([0,-80],[-19,-80],[-19,-62])
aisle([0,98],[-35,98])
aisle([0,80],[64,80],[64,0],[124,0])
// Cross the lane without flying. Anthropology is 4 ft above the apron.
follow([neighbor(122,80),neighbor(140,80,-4),point(-111,208),point(0,208)])
follow([neighbor(122,-80),neighbor(140,-80,-4),point(-110,80),point(0,80)])
for(const [x,y] of [[0,0],[88,16],[-88,-34],[20,248],[104,24],[40,-8],[-8,-200],
 [39.4,4.35],[48,23.26],[-19,-126],[77,47],[-19,-54],[-21,23],[19,35],[27,58],
 [50,225],[76,-163],[-49,-218],[-72,60],[22,98],[24,225],[-29,-98]]){
 const [e,n]=point(x,y)
 assert(Number.isNaN(grade(e,n,0)),'Unexpected access at '+[x,y])
}
for(const [x,y] of [[0,248],[0,-110],[-96,144],[77,60]]){
 const [e,n]=point(x,y)
 assert(Number.isNaN(grade(e,n,0,false)))
 assert(Number.isNaN(grade(e,n,4)))
}
console.log('Forestry walk passed',probes,'steps, 16 doors, covered walk, central detours and both hall connections')
