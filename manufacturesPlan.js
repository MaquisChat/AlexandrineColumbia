// D1 pp. 224, 228–230 and ML-GROUND. Author relative to the chime, then
// publish absolute feet in the same east, north, up frame as the fair.
function planManufactures(fair){
 const x=65,y=1138.5,level=26,sides=[-1,1]
 const point=(a,b,z=0)=>[x+a,y+b,z]
 const rect=(l,b,r,t)=>[x+Math.min(l,r),y+Math.min(b,t),x+Math.max(l,r),y+Math.max(b,t)]
 const obstacles=[],decks=[],gallery=[],stairs=[],fingers=[],supports=[],benches=[],stands=[],rails=[]
 const block=(e,n,w,d,pad=1.5)=>obstacles.push(rect(e-w/2-pad,n-d/2-pad,e+w/2+pad,n+d/2+pad))
 const deck=(a,b,c,d)=>{
  const r=rect(a,b,c,d)
  decks.push(r)
  gallery.push(r)
 }
 const rail=(a,b,c,d)=>rails.push([x+a,y+b,x+c,y+d])
 const post=(a,b)=>{supports.push([x+a,y+b]);block(a,b,1.3,1.3)}
 const flight=(a,b,c,d)=>{
  stairs.push([x+a,y+b,x+c,y+d,4.6])
  block((a+c)/2,(b+d)/2,Math.abs(c-a)||12,Math.abs(d-b)||12,-.05)
 }
 // Keep through aisles separate from the booth envelopes. The individual
 // walk-in counters use narrow lanes that terminate before the rear wall.
 const fronts=[]
 function front(kind,side,n,w,d,ref,entries=[]){
  fronts.push({kind,position:[x+25*side,y+n],angle:-side*Math.PI/2,width:w,depth:d,ref})
  block(side*(25+d/2),n,d,w)
  for(const offset of entries){
   const lane=n-side*offset
   admissions.push(rect(side*21,lane-4,side*(kind==='russia'?94:65),lane+4))
  }
 }
 const admissions=[]
 front('norway',1,-602,64,64,'P2-011',[0])
 front('russia',1,-498,120,64,'P2-007',[0])
 front('belgium',1,-356,140,4500/140,'P2-010')
 front('france',1,-125,120,62,'P2-010',[0])
 front('jewelry',1,123,120,64,'P2-006',[-14,14])
 front('horology',1,258,111,78,'D1-341')
 admissions.push(rect(21,242,71,274))
 for(const s of sides)admissions.push(rect(21,258+s*15,90,258+s*20))
 // ML-GROUND shows four adjacent shaft marks on Columbia Avenue.
 const lifts=[-12,-4,4,12].map(a=>point(0,400+a))
 block(0,400,10,33)
 front('germany',-1,123,120,64,'P2-008')
 front('austria',-1,351,120,64,'P2-009',[0])
 for(const s of sides){
  for(const t of sides){
   block(s*25,t*25,12,12)
   block(s*355,t*806,78,78)
   block(s*368,t*37,63,34)
   block(s*37,t*818,34,63)
   for(let j=1;j<=13;j++)block(s*184,t*48*j,14,4)
   // Main perimeter deck, inner viewing walk, 15 projecting strips per quadrant.
   deck(s*307,t*57,s*357,t*757)
   deck(s*203,0,s*219,t*658)
   deck(s*56,t*757,s*316,t*807)
   deck(0,t*757,s*56,t*783)
   rail(s*203,0,s*203,t*658)
   rail(s*357,t*57,s*357,t*757)
   rail(s*307,t*57,s*357,t*57)
   const offsets=[64,84,132,180,228,276,324,372,420,468,516,564,588,610,650]
   for(const [j,offset] of offsets.entries()){
    const v=t*offset
    fingers.push(['side',x+s*219,y+v])
    decks.push(rect(s*219,v-6,s*307,v+6))
    gallery.push(rect(s*219,v-4.6,s*307,v+4.6))
    for(const sign of sides)rail(s*219,v+sign*5.8,s*307,v+sign*5.8)
    if(j%2===1){post(s*212,v);post(s*311,v)}
   }
   for(const v of [108,252,396,540,636])flight(s*263,t*v,s*307,t*v)
  }
  deck(-295,s*658,295,s*674)
  rail(-203,s*658,203,s*658)
  // The precise projection spacing and stairs are hypotheses. Keep the
  // portal masonry clear at each end and leave wells open between strips.
  for(const a of [-280,-240,-200,-160,-120,-80,-40,40,85,130,175,220,265]){
   fingers.push(['end',x+a,y+s*674])
   decks.push(rect(a-6,s*674,a+6,s*757))
   gallery.push(rect(a-4.6,s*674,a+4.6,s*757))
   for(const t of sides)rail(a+t*5.8,s*674,a+t*5.8,s*757)
   post(a,s*667)
  }
  for(const a of [-260,-180,-100,98,242])flight(a,s*713,a,s*757)
  // Six paired chairs per island as in P2-010. Keep broad lanes either side.
  for(const v of [61,163,221,292,380,464,558,643,738]){
   if(v===380&&s===1)continue
   benches.push([x,y+s*v]);block(0,s*v,4.4,11.2)
  }
  for(const v of [-576,-288,288,576])block(s*97,v,2.2,2.2)
 }
 // Smaller installations. Stands face Columbia Avenue. Their casework and
 // positions within each section are scenic interpretations.
 function stand(s,n,name,near,depth,width,style=0,z=0){
  stands.push([x+s*near,y+n,-s*Math.PI/2,name,depth,width,style,z])
  if(!z)block(s*(near+depth/2),n,depth,width)
 }
 for(const [v,w,name,k] of [[-711,106,'ITALIA',0],[-557,76,'SUISSE',1],[-469,60,'DANMARK',2],
  [-356,135,'CANADA',1],[-235,70,'GREAT BRITAIN',0],[-122,134,'GREAT BRITAIN',3],
  [237,81,'DEUTSCHLAND',1],[485,92,'JAPAN',4],[579,66,'FURS',1],
  [682,66,'GLASS',0],[754,54,'CERAMICS',2]])stand(-1,v,name,25,62,w,k)
 for(const [v,w,name,k] of [[-712,111,'MUSICAL INSTRUMENTS',1],[-236,73,'FRANCE',0],
  [370,82,'SILKS',2],[499,128,'WOOLENS',1],
  [606,55,'TEXTILES',2],[695,75,'PERFUMERY',0],[765,42,'WEIGHTS',3]])stand(1,v,name,25,62,w,k)
 for(const s of sides){
  const inner=s>0?['LIBERAL ARTS','RUSSIA','BELGIQUE','FRANCE','SILVER','COTTON','WOOLENS','DECORATION']:
                  ['ITALIA','BRAZIL','CANADA','GREAT BRITAIN','GERMANY','AUSTRIA','JAPAN','MOSAICS']
  const outer=s>0?['CHINA','RUSSIA','BELGIQUE','FRANCE','FURNITURE','DECORATION','HEATING','CHEMICALS']:
                  ['SPAIN','ARGENTINE REPUBLIC','INDIA','GREAT BRITAIN','GERMANY','AUSTRIA','JAPAN','GLASS']
  for(const t of sides){
   for(const [j,v] of [100,171,257,332,391,472,548,619,696,758].entries()){
    const i=Math.floor(j*4/10),idx=t>0?4+i:3-i
    stand(s,t*v,inner[idx],108,49,45,5+j%3)
   }
   for(const [j,v] of [64,166,307,455,594,735].entries()){
    const i=Math.floor(j*4/6),idx=t>0?4+i:3-i
    if(v<730)stand(s,t*v,outer[idx],229,24,48,5+(j+1)%3)
    stand(s,t*v,outer[idx],275,23,49,5+j%3)
    if(v<730){
     stand(s,t*v,j%2?'RESTAURANT':'CAFÉ',341,20,72,7)
     const galleryName=t<0?(j>=3?'EDUCATION':s<0?'GREAT BRITAIN':'FRANCE'):s<0?'GERMANY':'MANUFACTURES'
     stand(s,t*v,galleryName,341,15,60,5+j%3,level)
    }
   }
  }
 }
 // The four corners return onto the cross avenue. The ground plan
 // fixes the occupants, but the bays and signs are provisional.
 for(const [a,b,name,k] of [[-1,-1,'GREAT BRITAIN',3],[-1,1,'DEUTSCHLAND',1],
                            [1,-1,'FRANCE',0],[1,1,'SILVER & GOLD',2]]){
  stands.push([x+a*99,y+b*29,b>0?0:Math.PI,name,24,110,k,0])
  block(a*99,b*41,110,24)
 }
 // Body clearance at the perimeter of the decks and around upstairs stalls.
 const upperBlocks=stands.filter(q=>q[7]).map(([e,n,a,,d,w])=>[Math.min(e,e-Math.sign(a)*d)-2,n-w/2-2,Math.max(e,e-Math.sign(a)*d)+2,n+w/2+2])
 const ground=[rect(-370,-820,370,820),rect(-16,-870,16,912),rect(-442,-16,467,16)]
 const stops=[]
 function view(label,a,b,z,p,q,h,group,records,note){
  const id='S'+fair.stops.length
  fair.stops.push([id,label,...point(a,b,z+5.5),...point(p,q,h),note])
  fair.interactions.push({id:'coh.inspect.'+id,stop:id,target:'coh.'+group,radius:11,records})
  stops.push(id)
 }
 view('Manufactures',-7,-204,0,6,-98,34,'Columbia_Avenue',['ML-AVENUE','WI-304','WI-305','BF-143','D1-228'],'Columbia Avenue · The Directory gives this aisle a width of 50 feet. Walk north to the chime or turn right toward France.')
 view('Norway',-14,-617,0,25,-602,14,'Exhibit_norway',['P2-011','P2-011-XL','D1-329','D1-330','D1-228'],'Section K · The carved arch frames a raised display of wheels and costumes. Open Archive to compare the photograph.')
 view('Russia',-15,-529,0,26,-494,24,'Exhibit_russia',['P2-007','D1-228'],'Section K · The Russian exhibit included carved furniture, silks and metalwork. Its tower height is estimated.')
 view('Belgium & France',-14,-409,0,23,-342,21,'Exhibit_belgium',['P2-010','D1-107','D1-267','D1-228'],'Section L · Belgium occupied 140 feet of frontage. France continued north toward the central clock.')
 view('Clock tower',6,-123,0,0,0,53,'Meneely_Chime',['ML-TOWER','D1-386','ML-GROUND'],'The Meneely chime stood at the intersection of the two avenues. The tower is inferred from a period illustration.')
 view('Germany',14,93,0,-28,125,18,'Exhibit_germany',['P2-008','D1-121','ML-GERMAN','D1-229'],'Section E · The German gates and fountain group occupied the northwest corner. Their precise positions remain uncertain.')
 view('Tiffany & Gorham',-14,143,0,28,122,15,'Exhibit_jewelry',['P2-006','D1-229'],'Section N · Tiffany and Gorham exhibited among the gold, silver and plated wares. Approach either arch to inspect the cases.')
 view('Austria',14,317,0,-28,349,18,'Exhibit_austria',['P2-009','D1-229'],'Section F · Austria occupied the next section north of Germany. The photograph records its elaborate central entrance.')
 view('Upper gallery',-208,-24,level,0,9,65,'Manufactures_Galleries',['D1-230','ML-GALLERY','ML-ASSEMBLY'],'Above the west aisle · The gallery plan places education toward the south. This deck elevation and flight arrangement are inferred.')
 view('French Republic Room',43,-125,0,75,-125,7,'Exhibit_france',['D1-117','P2-010','D1-118','D1-228'],'France · The red plush room is reconstructed from a written account. The dimensions and display arrangement are estimates.')
 view('Century Clock',50,258,0,80,258,10,'Exhibit_horology',['D1-341','D1-245','D1-229'],'Waterbury Watch Co. · Its advertisement describes a 20-foot clock with 100 moving figures. This version interprets their motion. Use Play to animate it.')
 view('Otis roof elevators',-12,365,0,0,402,23,'Roof_Elevators',['ML-GROUND','D1-238','D1-224'],'Four electric lifts carried visitors to the roof. The plan locates the shafts here. The framing and stationary cars are conjectural.')
 const through=a=>[[65,270,0],point(0,-798),point(a,-798),point(a,0),point(a,801),point(0,801),[65,2048,0]]
 const routes=[
  through(-11),
  [[-375,y,0],point(-201,0),point(-11,0),point(0,0),point(11,0),[530,y,0]],
  through(11),
  [point(-11,351),point(-64,351)],
  [point(-201,0),point(-201,-108),point(-263,-108),point(-307,-108,level),point(-319,-108,level),point(-319,-132,level),point(-208,-132,level),point(-208,-24,level)]
 ]
 for(const [,,e,n,h] of fair.stops.slice(-stops.length))if(e!==x-11&&h===5.5)routes.push([[x-11,n,0],[e,n,0]])
 for(const n of [-602,-498,-125,109,137,258])routes.push([point(-11,n),point(n===-498?96:n===258?71:64,n)])
 for(const s of sides)routes.push([point(-11,258+s*17),point(90,258+s*17)])
 const lights=[-682,-490,-342,-143,0,139,345,551,718].map(v=>[x,y+v,v===0?23:36,'#ffdfaf',v===0?310:1250])
 lights.push([x+48,y-602,21,'#ffedcf',420],[x+69,y-602,19,'#ffdaac',166],[x+65,y+258,18,'#ffe5bb',220],[x+58,y-125,16,'#ffd998',190],[x,y+402,26,'#ffe6b6',465])
 return {center:[x,y],lights,lifts,level,ground,obstacles,admissions,stairs,decks,gallery,upperBlocks,fingers,supports,rails,benches,fronts,stands,stops,routes}
}
FAIR.navigation.manufactures=planManufactures(FAIR)
