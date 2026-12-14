// Forestry, 1893. Plan in local ft from blender/forestry/build.py.
// The detailed building sits 12 ft east along its own axis to clear
// Anthropology's entrance steps. Keep the proxy on its original M1 lot.
const forestryAngle=.6060275645612475
const forestryCos=Math.cos(forestryAngle),forestrySin=Math.sin(forestryAngle)
function forestryPoint(x,y,z=0){
 return [1126.86+x*forestryCos-y*forestrySin,-2002.16+y*forestryCos+x*forestrySin,z]
}

const forestryGrade=(()=>{
 const rows=new Map()
 // Padded obstacle rectangles, indexed by the sixteen-foot structural bays.
 function box(x,y,w,d){
  const l=x-w-1.1,r=x+w+1.1,b=y-d-1.1,t=y+d+1.1
  for(let i=Math.floor(b/16);i<=Math.floor(t/16);i++){
   if(!rows.has(i))rows.set(i,[])
   rows.get(i).push([l,b,r,t])
  }
 }

 // timber.py. Triple trunks turn the four veranda corners only once.
 for(const side of [-1,1]){
  for(let x=-104;x<104;x+=16)box(x*side,-264*side,2.34,1.1)
  for(let y=-264;y<264;y+=16)box(104*side,y*side,1.1,2.34)
  for(let x=-40;x<40;x+=16)box(x*side,-200*side,.6,.6)
  for(let y=-200;y<200;y+=16)box(40*side,y*side,.72,.72)
  // Screen and paired orders at the yellow pine vestibule.
  for(let i=0;i<4;i++)box(39.4,side*(4.35+6.32*i),.9,.9)
  for(const x of [48.5,79.5])box(x,23.26*side,8.5,.36)
  box(89,5.42*side,1.22,.8)
 }

 // exhibits.py. Keep the transverse aisles and the passage through Brazil
 // open. The central redwood has a separate circular exclusion below.
 box(-23,98-8,8.8,4.3)
 box(-23,98+8,8.8,4.3)
 box(-19,-126,10,10.1) // Siam
 box(-21,23,8.7,11.4) // Australia
 box(-73,-33,2.8,5.4) // barrel raft
 box(19,35,3.4,6.4)
 box(27,58,6.2,13) // Michigan sled
 box(77,47,3.6,12.1) // Seattle fir
 box(50,225,12,8.7) // Oregon pavilion
 box(-12.9,187,2.5,7.6)
 box(-19,225,3.2,3.2)
 box(23,126,1.9,6.8)
 box(29,-163,3.3,8.1)
 for(const side of [-1,1]){
  // Québec's approach and central bay under the timber portal.
  box(-19+side*7.6,-59,.75,11.3)
  box(-19+side*5.6,-69,2.2,2.3)
  box(-19+side*3.16,-70,.66,.66)
  box(21*side,-218,6.7,1.7)
  box(49*side,-218,6.7,1.7)
  for(const x of [21,49,73])box(x*side,-235,6.7,1.7)
  for(const [x,y] of [[13,25],[69,49],[-11,-26],[12,-22],[-12,226],[-11,59],
                       [11,226],[-44,-126],[11,-163]])box(x,y+side*5.56,.75,.8)
 }
 box(-19,-53,5.8,3.7)
 // Back cabinets, open racks and low tables.
 for(const [x,y] of [
  [-50,24],[-64,23],[-76,27],[13,56],[52,57],[-17,-36],[-32,-27],[-49,-27],[-49,-56],
  [15,-60],[29,-50],[-24,60],[-51,60],[-24,127],[-51,127],[-72,187],[-51,98],
  [-73,98],[-27,227],[24,225],[74,224],[70,187],[22,187],[23,161],[51,126],[75,122],
  [75,98],[22,98],[-73,-57],[-73,-15],[75,-39],[75,-61],[-14,-99],[-29,-98],[-72,-99],
  [-52,-126],[-21,-191],[14,-99],[53,-99],[16,-162],[53,-162],[76,-98],[76,-126]
 ])box(x,y,1.7,6.3)
 for(const [x,y] of [
  [52,37],[-20,-20],[-33,-59],[14,-36],[51,-35],[51,-59],[-72,60],[-72,127],
  [-25,162],[-51,162],[-72,162],[-23,187],[-51,187],[-65,58],[72,161],[52,98],
  [-48,-99],[29,-99],[22,-126],[76,-163],[76,-190]
 ])box(x,y,2.5,7)
 box(-71,220,6.3,1.7)
 for(const [x,y] of [[27,16],[23,-23],[-71,237]])box(x,y,7,2.5)

 return function grade(east,north,previous=0,open=true){
  const dx=east-1126.86,dy=north+2002.16
  if(Math.abs(dx)>340||Math.abs(dy)>410)return
  const x=dx*forestryCos+dy*forestrySin,y=dy*forestryCos-dx*forestrySin
  const a=Math.abs(x),b=Math.abs(y)
  // Join South Pond at the Forestry stop. Leave the Leather and Shoe
  // lot to the northeast and meet the neighboring apron to the west.
  if(x< -119||x>138||y< -280||y>390||y>279&&x>22)return
  if(Math.abs(previous)>1.4)return NaN
  // The original lot is 12 ft farther west. Keep both footprints clear
  // until the veranda and displays have finished loading.
  if(!open)return x>=-115&&x<=108&&b<=268?NaN:0
  if(x*x+y*y<9.4*9.4)return NaN
  // Perimeter walls, including 5 ft folded leaves inside each door.
  function wall(depth,offset){
   return Math.abs(depth)<1.65&&offset>3.8||
          depth>=-6.15&&depth<=1.5&&Math.abs(offset-5.13)<1.31
  }
  if(a<=89.6&&wall(b-248,a))return NaN
  if(b<=249.6&&wall(a-88,Math.min(b,Math.abs(b-80),Math.abs(b-144),Math.abs(b-208))))return NaN
  const row=rows.get(Math.floor(y/16))
  return row?.some(([l,b,r,t])=>x>=l&&x<=r&&y>=b&&y<=t)?NaN:0
 }
})()
