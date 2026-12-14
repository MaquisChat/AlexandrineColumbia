// Local feet, matching blender/anthropology/{build,place}.py. Use open=false
// for the exterior apron alone. undefined defers to other fair paths,
// NaN denotes a collision or an impossible rise.
const anthropologyAngle=.6260275645612475
const anthropologyCos=Math.cos(anthropologyAngle),anthropologySin=Math.sin(anthropologyAngle)
function anthropologyPoint(u,v,h=0){
 return [846+anthropologyCos*u-anthropologySin*v,-2039+anthropologySin*u+anthropologyCos*v,h+4]
}

const anthropologyGrade=(()=>{
 // Bin padded plan rectangles by northing. Only test the nearby row on
 // each step. Extents are conservative, shared by the two mesh resolutions.
 function layer(){
  const bins=new Map()
  function box(x,y,halfWidth,halfDepth,pad=1.1){
   const a=x-halfWidth-pad,b=y-halfDepth-pad,c=x+halfWidth+pad,d=y+halfDepth+pad
   for(let i=Math.floor(b/16);i<=Math.floor(d/16);i++){
    if(!bins.has(i))bins.set(i,[])
    bins.get(i).push([a,b,c,d])
   }
  }
  function blocked(x,y){
   const row=bins.get(Math.floor(y/16))
   return row?.some(([a,b,c,d])=>x>=a&&x<=c&&y>=b&&y<=d)
  }
  return {box,blocked}
 }
 const lower=layer(),upper=layer()
 const ground=lower.box,gallery=upper.box
 // hall.py. A few standards are carried above the main cross aisles.
 for(let x=-112;x<=112;x+=16)for(let y=-192;y<=192;y+=16){
  const a=Math.abs(x),b=Math.abs(y)
  if(a<80&&b<160||a===80&&[144,160,192].includes(b)||a===64&&b===160||
     !x&&(y>0||y===-160)||a===112&&[80,176,192].includes(b)||a===96&&b===80)continue
  gallery(x,y,.56,.56)
  if(b!==80&&x)ground(x,y,.66,.66)
 }
 // Service compartments and principal displays from hall.py and courts.py.
 ground(104,171,15,27)
 ground(110,200,10,2.5)
 ground(119,-112.5,7.5,25)
 function cabinet(x,y,turned=false){ground(x,y,turned?1.9:6.25,turned?6.25:1.9)}
 for(const t of [-1,1]){
  for(let y=-144;y<=112;y+=32)ground(t*32,y,.66,.66)
  ground(t*11.4,186,2.3,5.3)
  for(const y of [161,145,125,97])cabinet(t*12,y,true)
  for(const y of [115,135])cabinet(t*26,y)
  for(const y of [10,22,36,49,62,72])ground(t*12,y,2.4,2.4)
  for(const y of [17,33,49,65])cabinet(t*24,y)
  for(const x of [15,26])for(const y of [-16,-38])cabinet(t*x,y,true)
  for(const x of [14,28,53,67,88,104,120])ground(t*x,-64,6.55,2.03)
  for(const x of [25,101])cabinet(t*x,-90)
  cabinet(t*53,-98)
  for(const x of [16,30,53,70,100,116])for(const y of [-104,-137,-183]){
   if(x===53&&y===-104||(x===70||x===100)&&y===-137||t>0&&x===116&&y>-180)continue
   if(t<0&&(x===70||x===100)&&y===-183)ground(t*x,y,6,3)
   else cabinet(t*x,y)
  }
 }
 ground(-40,184,25.2,5)
 for(const x of [27,54])cabinet(x,184)
 for(const [a,ys] of [[-54,[132,102,68,39,15,-14,-38]],[-100,[133,101,53,22,-19,-46]],
                       [54,[128,102]],[100,[125,101,58,37,15,-18,-43]]]){
  for(const y of ys)for(const x of [a,a+16*Math.sign(a)])cabinet(x,y,true)
 }
 for(const x of [54,67])for(const y of [39,58])ground(x,y,4.2,3.2)
 cabinet(59,69)
 for(const x of [55,68])cabinet(x,14)
 for(const [x,y] of [[53,-16],[63,-26],[73,-14],[69,-36],[62,-13]])ground(x,y,2.8,2.7)
 for(const [x,y] of [[53,-36],[72,-25],[52,-27]])ground(x,y,2.8,4.5)

 // upper.py. Alcove entries are open. Set the small west offices and
 // service rooms aside, and preserve circulation around the stairs.
 gallery(-111,172.5,15.5,33.5)
 gallery(-72,197,24,9.5)
 for(let x=-48;x<=80;x+=16){
  gallery(x,191,.2,15)
  if(x===80)continue
  for(const j of [2.8,13.2])gallery(x+j,176,2.9,.3)
  gallery(x+8,187,7.8,3.4)
  gallery(x+8,200,4.3,2.6)
 }
 for(const y of [128,160,192])gallery(117,y,9.6,.2)
 for(const [a,b] of [[128,154.2],[157.8,167.2],[170.8,196.2],[199.8,206]])gallery(107.5,(a+b)/2,.2,(b-a)/2)
 for(const y of [136,151,170,183,200])gallery(119,y,2.6,4.3)
 for(const y of [188,200])gallery(91,y,2.6,4.3)
 for(let i=0;i<16;i++){
  const y=120-16*i
  if(Math.abs(y)<12)continue
  gallery(121,y,3,7)
  gallery(103,y,1.7,5.9)
  if(i<9||i>12)gallery(92,y,2,6.3)
  if(i>=14)continue
  gallery(-119,y,4,6.3)
  for(const x of [-103,-92])gallery(x,y,1.7,5.9)
 }
 gallery(91,-56,.3,5.7)
 // Ward's plinth includes the rail and projecting placard.
 gallery(8,-182,8.6,13)
 gallery(-8,-172,6.3,2)
 gallery(24,-177,2,6.3)
 for(const x of [-22,-12,-5])gallery(x,-184,1.7,5.9)
 for(let x=-120;x<=120;x+=16){
  gallery(x,-201,6.3,2)
  const a=Math.abs(x)
  if(a<=24)continue
  gallery(x,-183,5.9,1.7)
  if(a<64||a>88)gallery(x,-172,6.3,2)
 }

 return function grade(east,north,previous=0,open=true){
  const dx=east-846,dy=north+2039
  if(Math.abs(dx)>340||Math.abs(dy)>380)return
  const x=dx*anthropologyCos+dy*anthropologySin,y=dy*anthropologyCos-dx*anthropologySin
  const a=Math.abs(x),b=Math.abs(y)
  const reachable=z=>Math.abs(z-previous)<=1.4?z:NaN

  // The earlier model has no accessible interior or working doors.
  if(!open&&a<=129.3&&b<=209.3)return NaN

  // envelope.py. The north and side portals have eight half-foot steps.
  // Smooth their pitch and keep clear of the open door leaves and cheeks.
  if(previous<6){
   const northDoor=y>201.8&&y<217.7
   const sideDoor=a>121.8&&a<137.7
   if(northDoor||sideDoor){
    const offset=northDoor?Math.min(a,Math.abs(a-80)):Math.min(Math.abs(b-80),Math.abs(b-184))
    const d=northDoor?y-207:a-127
    if(!open&&offset<8.4)return NaN
    if(offset<(d<2?2.8:5.1)){
     if(d<0&&lower.blocked(x,y))return NaN
     return reachable(Math.max(0,4-Math.max(0,d-1.1)/2.38))
    }
    if(offset<8.4&&d>-1.5||d<1.2&&Math.abs(offset-4)<1.5)return NaN
   }
  }
  // Apron joins the South Pond road between the stock courts and Forestry.
  // The alley on the east narrows toward the southern end of Forestry.
  if(a>125.4||b>205.4){
   if(a<=129.3&&b<=209.3)return NaN
   if(y>=-220&&y<=324&&x>=-154&&x<=(y>=136?178:134+.02*y))return reachable(0)
   return
  }

  // Both flights run toward an 8 ft square landing. North stairs start
  // along X, south stairs along Y. Interpolate 16 risers per return.
  if(a>=62.6&&a<=89.4&&b>=142.6&&b<=169.4){
   if(a>=81.4&&a<=86.6&&b>=161.4&&b<=166.6)return reachable(13)
   if(a<=81.4&&Math.abs(b-164)<=2.6){
    const rise=Math.max(0,Math.min(9,(a-64)*9/16))
    return reachable(y>0?4+rise:22-rise)
   }
   if(b<=161.4&&Math.abs(a-84)<=2.6){
    const rise=Math.max(0,Math.min(9,(b-144)*9/16))
    return reachable(y>0?22-rise:4+rise)
   }
   if(a>=78.6||b>=158.6||previous>5.4)return NaN
  }
  if(previous>5.4){
   if(a<81&&b<161||upper.blocked(x,y))return NaN
   return reachable(22)
  }
  return lower.blocked(x,y)?NaN:reachable(4)
 }
})()
