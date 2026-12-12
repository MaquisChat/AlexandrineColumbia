// Study 11. The show map supplies the open-ended plan. The 1893 group
// photograph shows benches, boxed seating, timber posts and high rear
// openings. Bay spacing, rake, trusses, paint and decoration are inferred.
function buildShowStand(kit,show){
 const {T,put,drum,mats}=kit,{at,angle}=show
 const {sin,cos,PI}=Math
 const ivory=0xeadbb9,white=0xfff4d7,gold=0xe2af5d,blue=0x253c58,red=0xa33932
 const shade=0x452e25,oak=0x775038,pine=0xa96f40,light=0xd6a369
 const tin=0x77838b,grey=0x717b82,seam=0x9ca9ac
 const pair=[-1,1]
 let seed=189305
 function random(){
  seed=(Math.imul(1664525,seed)+1013904223)>>>0
  return seed/4294967296
 }

 // All boards and ironwork share a vertex-coloured mesh. Model a bay as
 // a chord between radial frames. This keeps the rake, seats, wall and
 // roof joined right through both tangencies of the western curve.
 const timber={pos:[],rgb:[],indices:[]},roof={pos:[],rgb:[],indices:[]}
 const colors=new Map()
 function face(key,...points){
  const {pos,rgb,indices}=key===tin||key===grey||key===seam?roof:timber
  const base=pos.length/3
  if(!colors.has(key))colors.set(key,new T.Color(key).toArray())
  const color=colors.get(key)
  for(const [x,y,z] of points){
   pos.push(x,z,-y)
   rgb.push(...color)
  }
  for(let i=2;i<points.length;i++)indices.push(base,base+i-1,base+i)
 }
 function beam(a,b,w,h,key){
  const axis=new T.Vector3(...b).sub(new T.Vector3(...a)).normalize()
  const side=new T.Vector3(-axis.y,axis.x,0)
  if(side.lengthSq()<.00001)side.set(1,0,0)
  const up=axis.clone().cross(side).setLength(h/2)
  side.setLength(w/2)
  const corners=([x,y,z])=>[[1,1],[-1,1],[-1,-1],[1,-1]].map(([i,j])=>
   [x+side.x*i+up.x*j,y+side.y*i+up.y*j,z+side.z*i+up.z*j])
  const p=corners(a),q=corners(b)
  for(let i=0;i<4;i++){
   const j=(i+1)%4
   face(key,p[i],q[i],q[j],p[j])
  }
 }
 function badge(point,r){
  const ring=j=>{
   const a=j*PI/5,k=j%2?.46:1
   return point(k*sin(a)*r,k*cos(a)*r,0)
  }
  const center=point(0,0,.21*r)
  for(let j=0;j<10;j++)face(j%2?gold:white,ring(j),ring(j+1),center)
 }
 const stations=[]
 const straight=(sign,y)=>[0,y,sign,0]
 function line(sign,from,to,n){
  for(let i=0;i<=n;i++)stations.push(straight(sign,from+(to-from)*i/n))
 }
 line(-1,330,-160,17)
 for(let i=1;i<28;i++)stations.push([0,-160,-cos(i*PI/28),-sin(i*PI/28)])
 line(1,-160,-18,5)
 const entry=stations.length-1
 line(1,18,330,11)
 const point=([x,y,u,v],r,z)=>[x+r*u,y+r*v,z]
 const crest=r=>r<=282?29+(r-239)*.4:46.2-(r-282)*.17
 const tie=r=>24.7+.165*(r-245)
 const rows=19,run=2.65,rise=1.16
 const tread=i=>[253+i*run,4.56+i*rise]
 const rear=253+rows*run

 // A light lattice of principals, ties, struts and braces. The two
 // outside columns frame the field of view from the first and rear rows.
 function frame(i){
  const station=stations[i]
  const p=(r,z)=>point(station,r,z)
  const bar=(r,z,R,Z,w,h,key)=>beam(p(r,z),p(R,Z),w,h,key)
  for(const r of [245,306]){
   const h=tie(r)
   bar(r,0,r,h,1.16,1.16,ivory)
   bar(r,0,r,3.3,1.46,1.46,red)
   bar(r,3.3,r,3.72,1.65,1.65,light)
   bar(r,h-1.5,r,h,1.9,1.9,oak)
   bar(r,h-.89,r,h-.4,2.2,2.2,gold)
   const d=r<250?1:-1
   bar(r,h-7,r+7*d,tie(r+7*d),.79,.96,ivory)
  }
  bar(242,tie(242),308,tie(308),1.32,1.18,pine)
  bar(239,crest(239)-.65,282,45.55,1.16,1.2,ivory)
  bar(282,45.55,309,crest(309)-.65,1.16,1.2,ivory)
  const nodes=[245,257,270,282,294,306]
  for(let j=0;j<nodes.length;j++){
   const r=nodes[j],next=nodes[j+1]
   bar(r,tie(r),r,crest(r)-.6,.55,.76,pine)
   if(next){
    const h=j<3?tie(r):crest(r)-.85,H=j<3?crest(next)-.85:tie(next)
    bar(r,h,next,H,.51,.71,light)
   }
  }
  // Guyed poles above the forward cornice.
  if(i%3===0||i===entry||i===entry+1||!i||i===stations.length-1){
   const [x,y]=p(241,0),base=crest(241)
   drum(...at(x,y),base,.21,17.1,'umber',.13,6)
   drum(...at(x,y),base+17.1,.38,.68,'gilt',.05,6)
   for(const s of pair)beam(p(241,base+6),p(241+2*s,crest(241+2*s)),.1,.1,oak)
   // Alternating swallowtails ripple in the same world-space breeze.
   const tip=(j,t)=>{
    const u=j/7,d=11.5*u-(j===7?3.3*(1-Math.abs(t)):0)
    return [x+d,y+1.26*sin(7*u)*u+u*2.2,base+14-1.84*u*u+t*(2.66-u*.68)]
   }
   for(let j=0;j<7;j++)for(const s of pair)
    face(s===1?(i%2?blue:red):white,tip(j,0),tip(j+1,0),tip(j+1,s),tip(j,s))
  }
 }
 for(let i=0;i<stations.length;i++)frame(i)

 // Anonymous audience cards. The planes fold forward at the knees and
 // back at the hips. This keeps the seated silhouettes on the benches.
 const viewers=[],uv=[],people=[],tones=[]
 function audience(p,t,r,z,width,scale){
  const k=Math.floor(32*random()),offset=viewers.length/3
  const lean=(random()-.5)*.17
  const brightness=.68+.32*random()
  for(const [j,[h,dr]] of [[0,-1.03],[.33,-.88],[.42,-.06],[1,.08]].entries()){
   for(const side of pair){
    const [x,y,H]=p(t+side*1.12*scale/width,r+dr+lean*side,z+h*4.67*scale)
    viewers.push(x,H,-y)
    uv.push((k%8+(side===1?.997:.003))/8,1-(Math.floor(k/8)+.997-h*.994)/4)
    const value=brightness*(.7+.3*h)
    tones.push(value,value,value)
   }
   const index=offset+j*2
   if(j)people.push(index-2,index-1,index,index,index-1,index+1)
  }
 }

 function bay(i){
  const a=stations[i],b=stations[i+1],gate=i===entry
  const stair=i%3===1&&!gate&&i!==entry-1&&i!==entry+1
  const p=(t,r,z)=>[a[0]+(b[0]-a[0])*t+r*(a[2]+(b[2]-a[2])*t),
   a[1]+(b[1]-a[1])*t+r*(a[3]+(b[3]-a[3])*t),z]
  const width=r=>Math.hypot((b[0]-a[0])+r*(b[2]-a[2]),(b[1]-a[1])+r*(b[3]-a[3]))
  const panel=(r,z,R,Z,key,l=0,u=1)=>face(key,p(l,r,z),p(u,r,z),p(u,R,Z),p(l,R,Z))
  const span=(r,z,w,h,key,l=0,u=1)=>beam(p(l,r,z),p(u,r,z),w,h,key)
  const rake=(t,r,z,R,Z,w,h,key)=>beam(p(t,r,z),p(t,R,Z),w,h,key)
  const upright=(t,r,z,Z,w,key)=>rake(t,r,z,r,Z,w,w,key)

  // Tin roofs reported in the Chicago Tribune, April 27, 1893.
  // The pitch, sheet widths and seams are construction hypotheses.
  for(const [r,R] of [[239,282],[282,309]]){
   for(let j=0;j<9;j++){
    const t=j/9
    panel(r,crest(r),R,crest(R),(j+i)%3?tin:grey,t,t+1/9)
    face(seam,p(t,r,crest(r)),p(t,R,crest(R)),p(t+.004,R,crest(R)+.13),p(t+.004,r,crest(r)+.13))
   }
   panel(r,crest(r)-.36,R,crest(R)-.36,0x684637)
  }
  for(const r of [240,254,268,282,295,307])span(r,crest(r)-1.29,.7,.71,light)
  span(282,46.26,1.5,.48,seam)
  panel(239,crest(239),239,26.68,red)
  span(239,29,.67,.49,white)
  span(239,26.74,.74,.38,gold)
  panel(309,crest(309),309,39.37,red)
  span(309,39.35,.75,.46,ivory)
  span(245,24.55,1.45,1.11,oak)
  span(306,34.56,1.53,1.16,pine)
  for(const [t,u] of [[0,.31],[1,.69]]){
   beam(p(t,245,17.6),p(u,245,24.4),.75,.72,ivory)
   beam(p(t,306,28),p(u,306,34.55),.64,.77,oak)
  }

  // Leave a bright, open clerestory band like the high rectangles in
  // the photograph. The planked rear wall is interrupted at the gate.
  panel(306.6,gate?17.6:0,306.6,33.98,pine)
  panel(306.6,39.36,306.6,41.5,pine)
  for(const [l,u] of [[0,.16],[.48,.52],[.84,1]])
   panel(306.6,33.98,306.6,39.36,oak,l,u)
  for(const z of [34,39.48])span(306.67,z,.91,.63,ivory)
  for(const z of [2.3,16.68,30.32])if(!gate||z>17)span(306.91,z,.54,.85,oak)
  if(!gate){
   upright(.5,306.85,0,34,.72,oak)
   for(const t of [0,1])beam(p(t,306.79,2.4),p(.5,306.79,16.6),.54,.78,oak)
   for(const t of [.25,.75])upright(t,306.77,0,34,.3,light)
  }

  // The deep folds of the bunting are picked out in three broad bands.
  function swag(r,z,drop,depth,l,u){
   const drape=(j,k)=>{
    const t=j/10,s=sin(PI*t),pleat=cos(t*PI*6)
    return p(l+(u-l)*t,r+.44*pleat*s,z-drop*s-(.18+s*.82)*k*depth/3+.1*pleat)
   }
   for(let j=0;j<10;j++)for(const [k,key] of [red,white,blue].entries())
    face(key,drape(j,k),drape(j+1,k),drape(j+1,k+1),drape(j,k+1))
  }
  swag(240,26.9,1.5,2.95,.01,.99)
  badge((x,z,h)=>p(.5+x/width(239),238.98-h,27.93+z),.86)

  if(gate){
   // The 36 ft bay spans the 63rd Street visitor tunnel. No post, stair,
   // threshold or bench intrudes into the opening below the box floor.
   panel(244,17.7,307,17.7,oak)
   panel(244,17.7,244,21,red)
   panel(244,18,262,18,light)
   span(244,17.65,1.7,1.34,ivory)
   span(244,21,1,1,light)
   for(const r of [245,256,269,282,295,306])span(r,16.88,.98,1.19,oak)
   for(const t of [0,1]){
    face(0x90613f,p(t,244,0),p(t,307,0),p(t,307,17.7),p(t,244,17.7))
    const inner=t?-.01:.01
    for(const [z,Z,key] of [[.1,3.8,oak],[3.8,4.25,red],[4.25,4.49,light],[12.7,13,light],[13,13.65,red]])
     face(key,p(t+inner,244,z),p(t+inner,307,z),p(t+inner,307,Z),p(t+inner,244,Z))
    // Recessed panels and star medallions under the front box.
    for(const r of [255,275,295]){
     for(const [d,w,h,key] of [[1.1,6.4,3.54,ivory],[1.2,6.17,3.29,red],[1.3,5.88,3.03,blue]]){
      const a=t+inner*d
      face(key,p(a,r-w,8.6-h),p(a,r+w,8.6-h),p(a,r+w,8.6+h),p(a,r-w,8.6+h))
     }
     for(const s of [-1,0,1])badge((x,z,h)=>p(t+inner*(1.5+h),r+x+s*3.88,8.6+z),s?1.08:2.42)
    }
    for(const r of [245,265,285,306]){
     upright(t,r,0,17.7,1.32,ivory)
     for(const s of pair){
      const R=r+7*s
      if(R>242&&R<307)rake(t,r,10,R,16.5,.84,.9,pine)
     }
    }
    rake(t,244,16.7,307,16.7,1.74,1.2,red)
   }
   for(const t of [.18,.82])rake(t,244,17.23,307,17.23,.65,.78,light)
   for(const r of [253,274,295]){
    const [x,y]=p(.5,r,0)
    drum(...at(x,y),15.25,.55,1.06,'lantern',.78,6)
    drum(...at(x,y),16.3,1.24,.51,'bronze',.41,8)
    drum(...at(x,y),16.8,.14,.92,'umber',.14,5)
   }
   // Centre viewing box with a second tier of chairs over the access.
   panel(262,18,262,23,oak)
   panel(262,23,305,26.7,pine)
   for(let j=0;j<3;j++){
    const r=247+j*4,z=19.48+j*1.11
    panel(r,18,r,z,oak)
    panel(r,z,r+1.12,z,oak)
    panel(r+1.12,z,r+1.12,z+1.24,red)
    for(let k=0;k<8;k++)if(random()<.62)audience(p,.24+k*.074,r+.56,z-1.47,width(r),1)
   }
   swag(242.8,21.15,1,1.92,.04,.96)
   swag(308.25,23.24,2.4,2.82,.04,.96)
   span(307.3,23.8,1.42,1,ivory)
   span(307.3,17.57,1.2,.94,light)
   for(const t of [.02,.98]){
    upright(t,307.25,0,23.92,1.05,ivory)
    upright(t,307.25,0,4.4,1.38,red)
    upright(t,307.25,14.3,16.6,1.42,oak)
    upright(t,307.25,16.6,17.32,1.64,gold)
   }
   return
  }

  // The boxed apron has a separate, lower rake. The arched backs of
  // the first row of chairs follow the group photograph.
  const ranges=stair?[[0,.395],[.605,1]]:[[0,1]]
  for(const [l,u] of ranges){
   panel(244,0,244,2.23,oak,l,u)
   panel(244,2.23,249,2.23,light,l,u)
   panel(249,2.23,249,3.39,oak,l,u)
   panel(249,3.39,253,3.39,light,l,u)
   panel(253,3.39,253,4.56,oak,l,u)
   panel(244,2.23,244,4.27,red,l,u)
   span(244,4.38,.5,.28,ivory,l,u)
   span(244,2.21,.55,.31,light,l,u)
   span(244,1.47,.48,.28,ivory,l,u)
   for(let j=1;j<=3;j++){
    const center=l+j*(u-l)/4
    badge((x,z,h)=>p(center+x/width(244),243.7-h,3.22+z),.59)
   }
   const n=Math.floor((u-l)*width(246)/2.75)
   const occupied=random()<.49
   for(let j=0;j<n;j++){
    const t=l+(u-l)*(j+.5)/n
    upright(t,244.07,1.54,4.4,.21,gold)
    const w=1.06/width(247)
    panel(245.96,3.71,247.41,3.71,oak,t-w,t+w)
    panel(246.04,2.23,246.04,3.71,shade,t-w*.9,t+w*.9)
    const bow=(k,scale)=>p(t+w*scale*cos(k*PI/5),247.35,4.57+scale*1.04*sin(k*PI/5))
    for(let k=0;k<5;k++)face(shade,bow(k,1),bow(k,.78),bow(k+1,.78),bow(k+1,1))
    for(const s of pair)panel(247.35,3.65,247.35,4.57,shade,t+w*s*.77,t+w*s)
    if(occupied&&random()<.65)audience(p,t,246.99,2.25,width(247),.97+.06*random())
   }
   panel(250.17,4.85,251.31,4.85,oak,l,u)
   panel(251.31,4.85,251.54,5.92,pine,l,u)
   if(!stair){
    rake(.5,244,4.44,253,6.67,.31,.32,ivory)
    for(const r of [244,249,253])upright(.5,r,2.23,4.48+(r-244)*.25,.33,pine)
   }
  }

  // Bleachers and groups of late arrivals. Avoid entirely even spacing
  // by varying the occupied rows and the size of each party independently.
  const density=.25+random()*.37
  for(let j=0;j<rows;j++){
   const [r,z]=tread(j)
   for(const [l,u] of ranges){
    panel(r,z,r+run,z,0x815133,l,u)
    panel(r+run,z,r+run,z+rise,shade,l,u)
    panel(r+1.1,z+1.43,r+2.24,z+1.43,light,l,u)
    panel(r+1.1,z+1.21,r+1.1,z+1.43,pine,l,u)
    panel(r+2.24,z+1.53,r+2.36,z+2.22,oak,l,u)
    if(random()<density){
     const available=(u-l)*width(r)-2.2
     const n=Math.min(Math.floor(available/2.13),1+Math.floor(random()*6))
     const start=l+(1.1+(available-n*2.13)*random())/width(r)
     for(let k=0;k<n;k++)audience(p,start+(k+.5)*2.13/width(r),r+1.77,z+.03,width(r),.91+random()*.16)
    }
   }
  }
  panel(rear,4.56+rows*rise,306.6,4.56+rows*rise,light)
  if(stair){
   // The treads are two half-risers per row. These scenic flights
   // terminate inside the box line and lie beyond the visitor path.
   const [l,u]=[.395,.605]
   function steps(r,z,d,dz,n){
    for(let j=0;j<n;j++){
     const h=z+j*dz,x=r+j*d
     panel(x,h,x,h+dz,oak,l,u)
     panel(x,h+dz,x+d,h+dz,light,l,u)
    }
   }
   steps(244,0,9/8,.57,8)
   steps(253,4.56,run/2,rise/2,rows*2)
   for(const t of [l,u]){
    const high=4.56+rows*rise
    face(oak,p(t,244,0),p(t,244,2.23),p(t,253,4.56),p(t,253,3.4))
    face(shade,p(t,253,3.4),p(t,253,4.56),p(t,rear,high),p(t,rear,high-1.16))
    rake(t,244,3.68,253,7.86,.28,.29,ivory)
    rake(t,253,7.86,rear,high+3.3,.28,.29,ivory)
    upright(t,244,0,3.68,.34,pine)
    for(const j of [0,5,10,15,19]){
     const [r,z]=tread(j)
     upright(t,r,z-.5,z+3.3,.36,pine)
    }
   }
  }
 }
 for(let i=0;i<stations.length-1;i++)bay(i)

 // Board the exposed ends and return a guardrail above the rake.
 for(const station of [stations[0],stations[stations.length-1]]){
  const p=(r,z)=>point(station,r,z)
  const highest=4.56+rows*rise
  face(pine,p(244,0),p(244,2.23),p(rear,highest),p(rear,0))
  face(pine,p(rear,0),p(rear,highest),p(306.6,highest),p(306.6,0))
  for(let i=0;i<=14;i++){
   const r=244+i*4.22,h=2.23+(highest-2.23)*(r-244)/(rear-244)
   beam(p(r,0),p(r,h+3.44),.61,.56,oak)
  }
  for(const h of [.25,3.34])beam(p(244,2.23+h),p(rear,highest+h),.49,.47,ivory)
  beam(p(244,1.3),p(307,1.3),.71,.74,oak)
 }

 for(const [key,{pos,rgb,indices},roughness,metalness] of [
  ['showTimber',timber,.91,0],['showTin',roof,.55,.27]
 ]){
  const g=new T.BufferGeometry()
  g.setAttribute('position',new T.Float32BufferAttribute(pos,3))
  g.setAttribute('color',new T.Float32BufferAttribute(rgb,3))
  g.setIndex(indices)
  g.computeVertexNormals()
  mats[key]=new T.MeshStandardMaterial({name:key,vertexColors:true,side:T.DoubleSide,roughness,metalness})
  put(g,...at(0,0),0,key,angle)
 }

 const patrons=new T.BufferGeometry()
 patrons.setAttribute('position',new T.Float32BufferAttribute(viewers,3))
 patrons.setAttribute('color',new T.Float32BufferAttribute(tones,3))
 patrons.setAttribute('uv',new T.Float32BufferAttribute(uv,2))
 patrons.setIndex(people)
 patrons.computeVertexNormals()
 mats.showAudience=new T.MeshStandardMaterial({name:'showAudience',map:audienceSheet(),
  vertexColors:true,side:T.DoubleSide,alphaTest:.4,roughness:.94})
 put(patrons,...at(0,0),0,'showAudience',angle)

 // Paint 32 independent costume studies onto a single cutout sheet.
 // These generic seated figures have no historical identities.
 function audienceSheet(){
  const canvas=document.createElement('canvas')
  canvas.width=canvas.height=1024
  const c=canvas.getContext('2d')
  const coats=['#334252','#593933','#425653','#8a7050','#282e3c','#493b42','#654f47','#a48b64']
  const dresses=['#f1e5ca','#8b3542','#b29464','#626899','#3c665e','#c48463','#735273','#d6c0a6']
  const skins=['#daa078','#9c6548','#eca888','#edc79f','#bb8664','#f5c69d','#b37d60']
  const dark='#31282a',lace='#fff0cd'
  function oval(x,y,a,b,fill){
   c.fillStyle=fill
   c.beginPath();c.ellipse(x,y,a,b,0,0,PI*2);c.fill()
  }
  function poly(fill,...points){
   c.fillStyle=fill;c.beginPath()
   for(let j=0;j<points.length;j+=2)c.lineTo(points[j],points[j+1])
   c.closePath();c.fill()
  }
  function shade(x,y,a,b){
   const g=c.createLinearGradient(x-a,y,x+a,y)
   g.addColorStop(0,'#211a2755');g.addColorStop(.5,'#fff9dd11');g.addColorStop(1,'#14122399')
   oval(x,y,a,b,g)
  }
  for(let i=0;i<32;i++){
   c.save()
   c.translate(64+i%8*128,Math.floor(i/8)*256)
   const skirt=i%2===0,hat=i%5,cloth=(skirt?dresses:coats)[Math.floor(i/2)%8]
   const skin=skins[(i*5+2)%7],shirt=i%3?lace:'#c8c7c7',straw=hat===1||hat===4
   const finish=straw?'#d4b374':dark
   const tilt=random()*12-6
   for(const s of pair){
    oval(s*15+tilt,239,12,10,dark)
    if(!skirt){
     const x=s*19
     poly(cloth,x-12,154,x+12,154,x+9+tilt,233,x-10+tilt,233)
     poly('#201a2e66',x,156,x+12,156,x+9+tilt,233,x+tilt,233)
    }
   }
   if(skirt){
    poly(cloth,-28,138,28,138,49+tilt,224,32,230,-27,230,-47+tilt,224)
    for(const s of [-2,-1,1,2])poly('#2d182b40',s*9,158,s*18+tilt,226,s*14+tilt,226)
   }
   oval(0,114,31,54,cloth)
   poly(cloth,-29,100,29,100,28,151,-28,151)
   shade(0,112,31,52)
   poly(shirt,-14,73,0,skirt?95:118,14,73)
   if(!skirt){
    poly(dark,-5,81,4,81,2,90,5,107,0,113,-5,107,-2,90)
    for(const s of pair)poly('#f3e9cd35',16*s,74,23*s,89,14*s,90,18*s,97,0,121)
   }
   for(const s of pair){
    const x=s*(skirt?31:28)
    oval(x,93,skirt?15:11,20,cloth)
    poly(cloth,x-10,90,x+10,90,x+10+s*3,133,11*s,154,5*s,140,22*s,121)
    poly('#18182455',x,100,x+11*s,100,x+9*s,133,14*s,154,10*s,147,29*s,130)
    poly(shirt,13*s,135,19*s,145,10*s,151,6*s,141)
    oval(5*s,146,9,6,skin)
   }
   c.translate(tilt,0)
   oval(0,66,10,13,skin)
   oval(-2,49,22,24,dark)
   oval(0,54,16,19,skin)
   shade(0,54,16,19)
   for(const s of pair)oval(6*s,50,1.8,1.3,dark)
   oval(0,63,4,1.2,'#713c2f')
   if(!skirt&&i%3===0)oval(0,60,9,3,dark)
   if(skirt||hat!==0){
    const h=skirt?20:straw?17:24
    oval(0,37,skirt?36:29,6,finish)
    poly(finish,-20,37,-18,37-h,18,37-h,20,37)
    oval(0,37-h,18,4,finish)
    poly(straw?dark:cloth,-20,28,20,28,20,35,-20,35)
    if(skirt){
     oval(-17,22,6,8,lace)
     oval(-23,26,5,6,'#9e4649')
     oval(-17,30,6,4,'#d1a653')
    }
   }
   c.restore()
  }
  const texture=new T.CanvasTexture(canvas)
  texture.colorSpace=T.SRGBColorSpace
  texture.name='Seated visitors'
  return texture
 }
}
