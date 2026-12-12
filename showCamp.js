// 1893 Wild West locator, "CAMP" and tent marks outside the lower stands.
// Programme item 5 supplies the wagon train. All individual placements,
// canvas patterns, stores and horse lines are interpretive, in local feet.
function buildShowCamp(kit,show){
 const {T,put,box,drum}=kit,{at,angle}=show
 const pi=Math.PI,sides=[-1,1],grade=-.15 // Top of the perimeter pad in wildWest.js.
 // Each unit has its own frontage, towards local -Y.
 function unit(x,y,a){
  const c=Math.cos(a),s=Math.sin(a)
  const point=(u,v)=>at(x+c*u-s*v,y+s*u+c*v)
  const place=(g,u,v,z,m)=>put(g,...point(u,v),grade+z,m,angle+a)
  const board=(u,v,z,w,d,h,m)=>box(...point(u,v),grade+z,w,d,h,m,angle+a)
  function spar(u,v,z,U,V,Z,w,m){
   const axis=new T.Vector3(U-u,Z-z,v-V)
   const g=new T.BoxGeometry(w,axis.length(),w)
   g.applyQuaternion(new T.Quaternion().setFromUnitVectors(new T.Vector3(0,1,0),axis.normalize()))
   place(g,(u+U)/2,(v+V)/2,(z+Z)/2,m)
  }
  function surface(m,p,indices){
   const g=new T.BufferGeometry()
   g.setAttribute('position',new T.Float32BufferAttribute(p,3))
   g.setAttribute('uv',new T.Float32BufferAttribute(new Float32Array(2*p.length/3),2))
   g.setIndex(indices)
   g.computeVertexNormals()
   place(g,0,0,0,m)
  }
  // Canvas forms use the scene's double-sided cloth and chalk colours.
  function canvas(m,panels){
   const p=[],indices=[]
   for(const panel of panels){
    const start=p.length/3
    for(const [u,v,z] of panel)p.push(u,z,-v)
    for(let j=2;j<panel.length;j++)indices.push(start,start+j-1,start+j)
   }
   surface(m,p,indices)
  }
  function guy(u,v,z,U,V){
   spar(u,v,z,U,V,.48,.058,'umber')
   board(U,V,-.1,.17,.17,.88,'oak')
  }
  function barrel(u,v){
   const section=(z,r,t,h,m)=>drum(...point(u,v),grade+z,r,h,m,t,9)
   section(0,.84,.99,1.35,'clay')
   section(1.35,.99,.84,1.35,'clay')
   section(.3,.91,.93,.14,'iron')
   section(2.26,.93,.91,.14,'iron')
   section(2.69,.77,.77,.04,'planks')
  }
  function bench(u,v,w,h){
   board(u,v,h-.17,w,1.3,.17,'planks')
   for(const k of sides)board(u+k*w*.38,v,0,.19,1.17,h-.17,'umber')
  }
  function bale(u,v,z){
   board(u,v,z,3.8,1.9,1.65,'planks')
   for(const k of sides)board(u+k*1.06,v,z-.01,.09,1.94,1.69,'soffit')
  }
  return {board,place,spar,canvas,surface,guy,barrel,bench,bale}
 }
 // Open wall tents and longer dining flies. The ridge and eaves sag
 // between supports, and the entrance curtains fold back around ties.
 function wall(frame,i,fly){
  const {board,canvas,guy,bench,barrel}=frame
  const w=fly?10:7+i%3,d=fly?11:8+i%3,h=fly?8:6.5,H=h+w*.61
  const cloth=['stone','staff','trim','staff'][i%4]
  const roof=[],ends=[]
  board(0,0,H-.58,.24,2*d+.7,.25,'umber')
  for(const k of sides){
   const v=k*d
   board(0,v,0,.23,.23,H+.48,'oak')
   for(const u of [-w,w])board(u,v,0,.16,.16,h+.14,'umber')
   const rise=(t,b)=>[k*w*t,b*d,H-(H-h)*t-(1-Math.abs(b))*.32-Math.sin(pi*t)*.24]
   for(const b of [-1,0])for(const t of [0,.5])
    roof.push([rise(t,b),rise(t+.5,b),rise(t+.5,b+1),rise(t,b+1)])
   for(const b of sides)guy(k*w,b*d,h,k*(w+3.5),b*(d+2.5))
   if(!fly){
    for(const t of sides)ends.push([[k*w,0,0],[k*w,t*d,0],[k*w,t*d,h],[k*w,0,h-.32]])
    ends.push([[-w,v,h],[w,v,h],[0,v,H]])
    const corner=(u,z,fold=0)=>[k*u,-d-fold,z]
    // Tied curtains, with a narrow strip of the reverse showing.
    ends.push([corner(w*.78,3,.63),corner(w*.55,0,.24),corner(w,0),corner(w,h),corner(1.4,h)])
    canvas('stone',[[corner(1.4,h),corner(w*.78,3,.63),corner(w*.55,0,.24),corner(w*.66,3,1.02)]])
    board(k*w*.78,-d-.72,2.95,w*.24,.69,.13,'soffit')
   }else{
    // Lappets on the long edges of the fly.
    for(let j=0;j<10;j++){
     const start=-d+2*d*j/10,end=start+2*d/10
     const hem=v=>[k*w,v,h-.32*(1-Math.abs(v/d))]
     canvas(j%2?'staff':'wine',[[hem(start),hem(end),[k*w,end,h-.8],[k*w,(start+end)/2,h-1.13],[k*w,start,h-.8]]])
    }
    board(k*w,0,0,.18,.18,h-.27,'umber')
    guy(k*w,0,h-.32,k*(w+3.5),0)
   }
  }
  canvas(cloth,roof)
  if(fly){
   for(const v of [-5,4]){
    board(0,v,2.65,13,3,.2,'planks')
    for(const k of sides){
     board(k*5,v,0,.32,2.4,2.65,'umber')
     bench(0,v+k*2.77,12,1.57)
    }
   }
   barrel(8,8)
  }else{
   ends.push([[-w,d,0],[w,d,0],[w,d,h],[-w,d,h]])
   canvas(cloth,ends)
   // A cot, folded blanket, trunk and step.
   bench(1,d-2,6.5,1.4)
   board(1,d-2,1.4,6.5,2.45,.32,'ivory')
   board(-1,d-2,1.72,2.5,2.45,.17,i%2?'wine':'midnight')
   board(w-2,1,0,2.5,4,2,'clay')
   board(w-2,1,2,2.7,4.1,.2,'oak')
   if(i%3===1)barrel(w-1.5,-d-1.5)
   else bench(3.8,-d-1.46,4.8,1.56)
  }
 }
 // Twelve gores on a low skirt, with a central pole, open door and hood.
 function bell(frame,i){
  const {board,canvas,guy,bench}=frame
  const r=7+i%3,H=1.46*r,h=2.8,cloth=i%2?'stone':'staff'
  const rim=(k,d,z)=>[d*Math.sin(k*pi/6),-d*Math.cos(k*pi/6),z]
  const panels=[]
  for(let k=0;k<12;k++){
   const p=(t,z)=>rim(t,r-(z-h)*(r-.35)/(H-h),z)
   if(k%2===1)guy(...p(k,h),...rim(k,r+4,0).slice(0,2))
   if(k>0&&k<11){
    panels.push([rim(k,r-.28,0),rim(k+1,r-.28,0),p(k+1,h),p(k,h)])
    panels.push([p(k,h),p(k+1,h),p(k+1,H),p(k,H)])
   }else panels.push([p(k,6.6),p(k+1,6.6),p(k+1,H),p(k,H)])
   panels.push([p(k,H),p(k+1,H),[0,0,H+.39]])
  }
  for(const k of sides){
   const e=rim(k,r,2.8),t=rim(k,r-(6.6-h)*(r-.35)/(H-h),6.6)
   const corner=[k*2.5,-r-1.5,6.24]
   panels.push([e,t,corner,[k*2.5,-r-1.5,0],rim(k,r-.28,0)])
   panels.push([t,corner,[0,-r-1.5,6.68],rim(0,r-(6.6-h)*(r-.35)/(H-h),6.6)])
   board(k*2.5,-r-1.5,0,.15,.15,6.49,'umber')
  }
  board(0,0,0,.26,.26,H+.75,'oak')
  canvas(cloth,panels)
  bench(0,3.5,5.5,1.62)
 }
 // Static, unsaddled horses. Sections run from the ground upwards,
 // with radii across the back and along the animal's forward axis.
 function horse({surface,place,spar},u,i){
  const hide=['clay','stone','umber','oak'][i%4],mane=hide==='oak'?'iron':'oak'
  const v=.2+.17*(i%3),turn=.28*Math.sin(i)
  function form(m,n,x,sections){
   const p=[],ix=[]
   sections.forEach(([z,f,w,d,lean=0],j)=>{
    for(let k=0;k<n;k++){
     const t=2*pi*k/n,b=j*n+k,e=j*n+(k+1)%n
     p.push(u+x+lean+w*Math.sin(t),z,f-v+d*Math.cos(t))
     if(j)ix.push(b-n,e-n,b,b,e-n,e)
     if(k>0&&k<n-1){
      if(!j)ix.push(0,e,b)
      if(j===sections.length-1)ix.push(j*n,b,e)
     }
    }
   })
   surface(m,p,ix)
  }
  form(hide,10,0,[[2.65,.37,.38,1.12],[3,0,.84,2.12],[3.81,-.15,1.1,2.66],
   [4.45,-.24,.92,2.61],[4.86,-.28,.54,2.04],[4.98,-.22,.18,1.9]])
  form(hide,8,0,[[3.86,1.33,.84,.95],[4.65,1.73,.86,1.14],[5.48,2.3,.59,.84,turn*.45],
   [6.16,2.83,.42,.54,turn],[6.46,2.98,.27,.23,turn]])
  form(mane,5,0,[[4.88,.88,.14,.22],[5.48,1.55,.21,.29,turn*.45],[6.17,2.41,.2,.37,turn],[6.57,2.96,.17,.24,turn]])
  form(hide,8,turn,[[4.93,4.06,.2,.16],[5.19,3.98,.35,.43],[5.68,3.58,.39,.54],
   [6.1,3.22,.5,.54],[6.52,3.02,.31,.32]])
  form(mane,6,turn,[[4.8,4.09,.19,.16],[5.02,4.05,.35,.39],[5.21,4.01,.31,.37]])
  form(mane,6,0,[[.72,-3.31,.07,.1,turn],[1.42,-3.14,.26,.22,turn],[3.22,-2.86,.3,.28],
   [4.04,-2.61,.23,.37],[4.52,-2.35,.12,.22]])
  for(const k of sides){
   const x=k*.54,t=k*.18*Math.cos(i)
   for(const back of [true,false]){
    const f=back?-1.94+t:1.7-t
    form('iron',6,x,[[0,f+.1,.24,.36],[.25,f+.08,.21,.27],[.38,f,.16,.2]])
    const joints=back?[[1.69,-2.2,.19,.25],[2.78,-1.56,.33,.51],[3.73,-1.7,.52,.86],[4.53,-1.75,.28,.55]]:
     [[1.76,1.78,.18,.2],[2.91,1.6,.3,.36],[3.69,1.55,.42,.61],[4.54,1.47,.29,.39]]
    form(hide,6,x,[[.28,f,.18,.21],[.54,f-.06,.15,.15],[1.4,back?-2.15:1.73,.12,.14],...joints])
   }
   form(hide,5,turn+k*.24,[[6.37,2.94,.16,.21],[6.68,2.96,.12,.15,k*.07],[6.98,3.12,.03,.03,k*.13]])
   place(new T.SphereGeometry(.09,6,4),u+turn+k*.445,v-3.43,6.08,'iron')
   spar(u+turn+k*.42,v-3.11,6.28,u+turn+k*.32,v-4,5.16,.065,'umber')
  }
  spar(u+turn,v-4.29,5.23,u+turn+.41,-3.67,4.2,.072,'soffit')
  spar(u+turn+.41,-3.67,4.2,u+.92,-4,4,.072,'soffit')
 }
 function picket(frame,i){
  const {board,spar,bale,barrel}=frame
  for(const u of [-12,0,12])board(u,-4,0,.51,.51,4.84,'umber')
  board(0,-4,3.81,25,.52,.5,'oak')
  for(const k of sides){
   spar(12*k,-4,3.48,6*k,-4,2.8,.12,'soffit')
   spar(6*k,-4,2.8,0,-4,3.48,.12,'soffit')
   board(12*k,8,0,.44,.44,4.63,'umber')
   for(const z of [1.6,3.52])board(k*12,2,z,.27,12,.29,'clay')
  }
  board(0,8,3.52,24,.27,.29,'clay')
  // Slatted trough, a few stacked, twine-bound bales and a water cask.
  board(-5,-7,0,10,2.6,2.14,'umber')
  board(-5,-7,2.14,9.55,2.27,.035,'glass')
  for(const u of [-9,-5,-1])board(u,-7,0,.31,2.88,2.14,'oak')
  for(const u of [4,8])bale(u,-7,.01)
  bale(5.2,-7,1.66)
  barrel(11,-6.9)
  horse(frame,-5,i)
  if(i%3)horse(frame,6,i+1)
 }
 function wagon(frame,i){
  const {board,place,spar,canvas}=frame
  const body=i%2?'clay':'wine'
  const side=2.48,z=4.72
  board(0,0,2.62,5,12,.4,'oak')
  for(const k of sides){
   board(k*side,0,2.98,.19,12,z-2.98,body)
   board(0,k*5.93,2.98,4.9,.2,1.51,'umber')
   for(const v of [-5.85,-2,2,5.85])board(k*2.59,v,2.7,.18,.3,2.25,'oak')
   const r=k<0?2.35:1.84,v=k*4.1
   board(0,v,r-.17,7,.34,.34,'iron')
   board(0,v,r,4.66,.53,2.67-r,'umber')
   for(const u of [-3.23,3.23]){
    place(new T.TorusGeometry(r-.1,.112,4,16).rotateY(pi/2),u,v,r,'iron')
    place(new T.CylinderGeometry(.3,.3,.72,8).rotateZ(pi/2),u,v,r,body)
    for(let j=0;j<6;j++){
     const dy=(r-.095)*Math.cos(j*pi/6),dz=(r-.095)*Math.sin(j*pi/6)
     spar(u,v-dy,r-dz,u,v+dy,r+dz,.151,'clay')
    }
   }
  }
  board(0,6,4.32,5.4,1.47,.35,'planks')
  spar(0,4,2.41,0,13,.23,.31,'oak')
  board(0,12.6,.23,5.82,.32,.23,'umber')
  // Leave the ends open to see the load. Taper the fabric between bows.
  function bow(k,v){
   const t=k*pi/8,r=2.64-.12*Math.abs(Math.sin((v+6)*pi/3))
   return [r*Math.cos(t),v,z+1.94+r*Math.sin(t)]
  }
  const panels=[]
  for(let j=0;j<8;j++){
   const v=1.5*j-6,V=v+1.5
   for(const k of [0,8]){
    const u=k===0?side:-side
    panels.push([[u,v,z],[u,V,z],bow(k,V),bow(k,v)])
   }
   for(let k=0;k<8;k++)panels.push([bow(k,v),bow(k+1,v),bow(k+1,V),bow(k,V)])
  }
  canvas(i%3?'staff':'stone',panels)
  for(const v of [-6,6])for(let k=0;k<8;k++)spar(...bow(k,v),...bow(k+1,v),.105,'umber')
  board(0,-2.6,3,3.6,4.2,2.25,'planks')
 }
 // The two rows face a clear walking lane at x = -368.
 // The western rows step back from the semicircular seating.
 // T wall tent, F dining fly, B bell tent, P picket, W wagon.
 let serial=0
 function row(x,y,step,facing,order){
  for(const type of order){
   const i=serial++,a=type==='W'? .3*Math.sin(i):facing
   const frame=unit(x,y,a+.022*Math.sin(i*2.14))
   if(type==='W')wagon(frame,i)
   if(type==='P')picket(frame,i)
   if(type==='B')bell(frame,i)
   if(type==='T'||type==='F')wall(frame,i,type==='F')
   y-=step
  }
 }
 row(-399,350,36,pi/2,'FTTBBPTTPFTTTBBTPTWWWT')
 row(-336,347,37,-pi/2,'BBTTPFTBWBTPFTTBB')
 row(-328,-282,41,-pi/2,'TTTWP')
 row(-284,-355,46,pi/2,'BPF')
 row(-239,-416,34,-pi/2,'TB')
 row(-191,-448,0,pi,'B')
 row(314,-301,37,-pi/2,'PFTBT')
 row(274,-374,38,pi/2,'WWP')
 row(231,-418,32,pi/2,'BT')
 row(189,-448,0,pi,'T')
}
