// Run node check_anthropology_walk.mjs from the repository root.
import {readFileSync} from 'node:fs'
import vm from 'node:vm'
import assert from 'node:assert/strict'

const {point,grade}=vm.runInNewContext(readFileSync('anthropologyWalk.js','utf8')+
 ';({point:anthropologyPoint,grade:anthropologyGrade})')
const near=(a,b)=>Math.abs(a-b)<1e-6
const floor=(u,v,h)=>grade(...point(u,v).slice(0,2),h)
assert.deepEqual([...point(0,0)],[846,-2039,4])
assert.equal(grade(0,0,0),undefined)
assert.equal(grade(844,-1740,0),0) // Forestry stop, on the South Pond path
let probes=0
function follow(route){
 // Move one axis at a time as in index.html, including the longest sprint frame.
 for(const path of [route,route.slice().reverse()])for(const step of [.55,.08*5*1.55/.3048]){
  let [x,y,h]=point(...path[0])
  for(const p of path.slice(1)){
   const [e,n,z]=point(...p)
   const count=Math.ceil(Math.hypot(e-x,n-y)/step)
   const dx=(e-x)/count,dy=(n-y)/count
   for(let i=0;i<count;i++){
    h=grade(x+=dx,y,h)
    assert(Number.isFinite(h),'East step to '+p+' at '+[x,y])
    h=grade(x,y+=dy,h)
    assert(Number.isFinite(h),'North step to '+p+' at '+[x,y])
    probes+=2
   }
   assert(near(h,z),'Expected '+z+' at '+p+', got '+h)
  }
 }
}

follow([[174,243,-4],[0,243,-4],[0,221,-4],[0,201],[0,-202]])
for(const t of [-1,1]){
 follow([[80*t,225,-4],[80*t,200]])
 for(const y of [-184,-80,80,184])follow([[137.65*t,y,-4],[124*t,y]])
 follow([[0,164],[0,172],[60*t,172],[60*t,164],[64*t,164],
         [80*t,164,9],[84*t,164,9],[84*t,160,9],[84*t,144,18],
         [84*t,-138,18]])
 follow([[0,-123],[84*t,-123],
         [84*t,-144],[84*t,-160,9],[84*t,-164,9],[80*t,-164,9],
         [64*t,-164,18],[0,-164,18]])
 follow([[-62,165*t,18],[62,165*t,18]])
 // A complete trip around the gallery requires skirting the stair openings.
 const side=t<0?-179:172
 for(const sign of [-1,1]){
  follow([[0,165*t,18],[29*sign,165*t,18],[29*sign,side,18],[92*sign,side,18],
          [92*sign,140*t,18],[85*sign,140*t,18],[85*sign,0,18]])
 }
 for(const y of [-80,80]){
  // Each cross aisle has two structural posts. Sidestep the upright.
  follow([[0,y],[24*t,y],[32*t,y+3],[40*t,y],[122*t,y]])
 }
 for(const y of [-164,164]){
  assert(Number.isNaN(floor(84*t,y,4)))
  assert(Number.isNaN(floor(84*t,y,22)))
  assert(near(floor(84*t,y,13),13))
  assert(Number.isNaN(floor(76*t,y+4,13)))
 }
}
// Check both stacked surfaces and a selection of solid exhibits, partitions,
// walls, railings, posts and the open center of the hall.
for(const h of [4,22])assert(near(floor(85,25,h),h))
for(const [x,y,h] of [[0,0,22],[79,10,22],[0,-207,4],[40,207,4],[127,0,4],
 [32,80,4],[12,22,4],[-40,184,4],[54,58,4],[53,-16,4],[53,-98,4],
 [8,-180,22],[103,120,22],[24,186,22],[-48,182,22]]){
 assert(Number.isNaN(floor(x,y,h)),'Unexpected access at '+[x,y,h])
}
console.log('Anthropology walk passed',probes,'steps including four return stairs and eleven exterior doors')
