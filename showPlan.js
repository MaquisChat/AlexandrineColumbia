// Study 11 · Buffalo Bill’s Wild West, an independent attraction.
// M1 uses the city grid. In the arena frame +x faces 63rd Street (south),
// +y faces the painted eastern end. All plan coordinates are in feet.
function showFrame(plan){
 const {angle,center:[e,n]}=plan,c=Math.cos(angle),s=Math.sin(angle)
 const at=(x,y)=>[e+c*x-s*y,n+s*x+c*y]
 const curve=(radius,n=36)=>Array.from({length:n+1},(_,i)=>{
  const q=Math.PI*i/n
  return at(radius*Math.cos(q),plan.arena.spring-radius*Math.sin(q))
 })
 return {...plan,at,curve}
}
function planWildWest(fair){
 const {angle,routes}=fair.grounds
 const [, ,e,n]=fair.stops.find(([id])=>id==='S28')
 const c=Math.cos(angle),s=Math.sin(angle)
 // About 165 map pixels west and 588 south of the east Midway entrance.
 const plan={
  name:'Buffalo Bill’s Wild West and Congress of Rough Riders of the World',
  admission:'Separate from the exposition',street:'63rd Street',
  center:[e-c*520+s*1858,n-s*520-c*1858],angle:angle-Math.PI/2,
  axes:'south east up',bounds:[-425,-480,340,412],
  arena:{radius:225,spring:-160,end:390,stand:[244,307],railPath:234},
  review:{name:'Grand Review',programme:1,formation:'interpretive',teams:4,files:2,ranks:3,
   stride:5.12,speed:10.24,lanes:[207,193],turn:145,takeSeconds:12,tracking:{eye:[173,-19,4.35],target:[200,10,4.6],vfov:31}},
  stops:[],records:['M1','WW-MAP','WW-OPEN','WW-GATE','WW-PROGRAM','WW-STAND','WW-COVER','WW-GUIDE']
 }
 const {at,curve,arena}=showFrame(plan)
 function way(name,width,...points){routes.push({name,width,points})}
 const corner=at(420,520),north=at(-460,520),camp=at(-368,110)
 const gate=at(420,0),rail=at(arena.railPath,0),west=curve(arena.railPath)
 way('Stony Island Avenue',32,[e,n],at(-1400,520),north,corner)
 way('63rd Street entrance',26,corner,gate,rail)
 way('Grandstand promenade',20,at(234,322),rail,...west,at(-234,322))
 way('62nd Street camp lane',22,north,at(-460,444),at(-368,444),at(-368,350),camp,at(-368,-400))
 function stop(label,pos,x,y,h,target,records,note){
  const id='S'+fair.stops.length
  fair.stops.push([id,label,...pos,5.5,...at(x,y),h,note])
  fair.interactions.push({id:'coh.inspect.'+id,stop:id,target:'coh.Wild_West_'+target,radius:12,records})
  plan.stops.push(id)
 }
 stop('63rd Street gate',gate,340,0,19,'Gate',['WW-GATE','WW-MAP','M1','WW-GUIDE','WW-COVER'],
  'Buffalo Bill’s Wild West had its own gate outside the fair. The May 21 advertisement lists admission at 50 cents. Walk through the arch to the ring.')
 stop('Wild West · Grand Review',rail,198,19,4.9,'Review',['WW-PROGRAM','WW-OPEN','WW-STAND'],
  'The 1893 programme opened with a Grand Review of mounted performers. Use Play to watch from the rail or select Watch Wild West to follow the riders.')
 stop('West grandstand',west[18],0,376,22,'Grandstand',['WW-STAND','WW-OPEN','WW-MAP'],
  'Looking east · The Tribune described covered stands on three sides and painted mountains at the far end. The advertisement and report differ on orientation.')
 stop('Wild West camp',camp,-366,18,6,'Camp',['WW-MAP','WW-PROGRAM','WW-STAND'],
  'The locator shows a camp beside the arena. The wagons recall the programme’s emigrant train. Tent locations and the camp layout are inferred.')
 function view(id,label,[x,y,h],[a,b,z],vfov,records,description){
  fair.detailViews.push({id,label,eye:[...at(x,y),h],target:[...at(a,b),z],vfov,records,description})
 }
 view('C7','Wild West grounds',[665,-670,525],[0,-25,12],53,['WW-MAP','M1','WW-OPEN'],
  'The Wild West occupied a separate site near the fair. The 63rd Street gate, arena, stands and camp follow an estimated footprint.')
 const {eye,target,vfov}=plan.review.tracking
 view('C8','Grand Review · tracking shot',eye,target,vfov,['WW-PROGRAM','WW-STAND'],
  'Grand Review · Follow the first riders from inside the rail. Move or turn to release the camera. Use Play to resume a paused take.')
 return plan
}
FAIR.grounds.wildWest=planWildWest(FAIR)
