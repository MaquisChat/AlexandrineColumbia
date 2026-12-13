// Agriculture and Machinery. D1 plates 436, 445, 492, 500–501 and
// photographs P2-018, 022, 024, 025 and nine Shepp plates cited below.
// Both allotment plans read north down.
// All distances below are feet, relative to the centre of the main lot.
function buildIndustrialHall(kit,room){
 const {T,put,mats,pennant}=kit,{at,angle,kind,w,d}=room
 const ag=kind==='agriculture',W=w/2,D=d/2,pair=[-1,1],pi=Math.PI
 const {sin,cos,sqrt}=Math
 const white=0xfffcf0,staff=0xf2ebdc,stone=0xd6cbb7,shadow=0xa59986
 const iron=0x39484d,bronze=0x3e6059,brass=0xc09448,gold=0xe5b95a
 const slate=0x667478,glass=0x374751,blue=0x283c58,red=0x903931
 const light=0xc9dfdc,sky=0x90adb5,oak=0x70422a,pine=0xc08b53
 const wheat=0xe7b654,cream=0xf7dfac,corn=0xc07c27,green=0x486249
 const colors=new Map(),batches={}
 const origin=(x,y,z)=>[x,y,z]
 let point=origin
 function frame(x=0,y=0,a=0){
  const c=cos(a),s=sin(a)
  point=(u,v,z)=>[x+c*u-s*v,y+s*u+c*v,z]
 }
 function face(k,...pts){
  const key=(k===light||k===sky)?'hallSkylights':(k===brass||k===iron||k===bronze||k===gold)?'hallMetal':'hallSurfaces'
  const {p,c,f}=batches[key]??={p:[],c:[],f:[]},i=p.length/3
  if(!colors.has(k))colors.set(k,new T.Color(k).toArray())
  for(const [x,y,z] of pts){
   const [e,n,h]=point(x,y,z)
   p.push(e,h,-n)
   c.push(...colors.get(k))
  }
  for(let j=2;j<pts.length;j++)f.push(i,i+j-1,i+j)
 }
 function flush(){
  for(const [key,{p,c,f}] of Object.entries(batches)){
   const g=new T.BufferGeometry()
   g.setAttribute('position',new T.Float32BufferAttribute(p,3))
   g.setAttribute('color',new T.Float32BufferAttribute(c,3))
   g.setIndex(f)
   g.computeVertexNormals()
   mats[key]??=new T.MeshStandardMaterial({name:key,side:T.DoubleSide,vertexColors:true,
    roughness:key==='hallMetal'?.5:.86,metalness:key==='hallMetal'?.28:0,
    emissive:key==='hallSkylights'?0x475a62:0})
   put(g,...at(0,0),0,key,angle)
   delete batches[key]
  }
 }
 function strip(x,y,z,w,h,k){
  face(k,[x-w/2,y,z],[x+w/2,y,z],[x+w/2,y,z+h],[x-w/2,y,z+h])
 }
 function slab(x,y,z,w,d,k){
  face(k,[x-w/2,y-d/2,z],[x+w/2,y-d/2,z],[x+w/2,y+d/2,z],[x-w/2,y+d/2,z])
 }
 function block(x,y,z,w,d,h,k=staff){
  const x1=x-w/2,x2=x+w/2,a=y-d/2,b=y+d/2,t=z+h
  strip(x,a,z,w,h,k);strip(x,b,z,w,h,k)
  slab(x,y,z,w,d,k);slab(x,y,t,w,d,k)
  for(const u of [x1,x2])face(k,[u,a,z],[u,b,z],[u,b,t],[u,a,t])
 }
 // Crossed webs for distant steel members, square section for principal ties.
 function web(a,b,r,k=iron){
  const [x,y,z]=a,[u,v,h]=b
  const length=Math.hypot(u-x,v-y)
  const A=length?-(v-y)*r/length:r,B=length?(u-x)*r/length:0
  face(k,[x-A,y-B,z],[x+A,y+B,z],[u+A,v+B,h],[u-A,v-B,h])
  if(length>Math.abs(h-z))
   face(k,[x,y,z-r],[x,y,z+r],[u,v,h+r],[u,v,h-r])
  else{
   const c=length?B:0,s=length?-A:r
   face(k,[x-c,y-s,z],[x+c,y+s,z],[u+c,v+s,h],[u-c,v-s,h])
  }
 }
 function turn(x,y,profile,n=12){
  for(let i=0;i<n;i++){
   const pt=(j,[z,r])=>[x+r*cos(j*2*pi/n),y+r*sin(j*2*pi/n),z]
   for(let j=1;j<profile.length;j++){
    const a=profile[j-1],b=profile[j]
    if(!b[1])face(b[2],pt(i,a),pt(i+1,a),pt(i,b))
    else face(b[2],pt(i,a),pt(i+1,a),pt(i+1,b),pt(i,b))
   }
  }
 }
 function shaft(x,y,z,h,r,ornate=false){
  turn(x,y,[[z,1.28*r],[z+.97*r,1.28*r,stone],[z+r*1.23,r,white],
   [z+h-1.52*r,.84*r,white],[z+h-.31*r,1.33*r,stone],[z+h,1.33*r,white]],ornate?10:6)
  if(ornate)for(const t of [-1,0,1])
   face(white,[x+t*.55*r,y+.62*r,z+h-1.55*r],[x+(t-.4)*r,y+1.2*r,z+h-.4*r],
    [x+(t+.4)*r,y+1.2*r,z+h-.4*r])
 }
 function statue(x,y,z,h,k=white){
  turn(x,y,[[z,.19*h],[z+h*.48,.086*h,k],[z+h*.76,.14*h,k],[z+h*.81,.068*h,k],
   [z+h*.94,.083*h,k],[z+h,0,k]],5)
  for(const s of pair)web([x+s*.12*h,y,z+h*.74],[x+s*.24*h,y+h*.06,z+h*(s>0?.92:.5)],.05*h,k)
 }
 function flag(x,y,z){
  const [a,b]=point(x,y,z)
  pennant(...at(a,b),z)
 }
 // One sign sheet per building also travels in the GLB export.
 const sheet=document.createElement('canvas')
 sheet.width=1024;sheet.height=1024
 const pen=sheet.getContext('2d'),tiles=new Map(),signKey=kind+'Tablets'
 const map=new T.CanvasTexture(sheet)
 map.colorSpace=T.SRGBColorSpace
 mats[signKey]=new T.MeshStandardMaterial({name:signKey,map,side:T.DoubleSide,roughness:.92})
 function sign(text,x,y,z,width,height,pale=false){
  if(!tiles.has(text)){
   const id=tiles.size,X=(id%2)*512,Y=Math.floor(id/2)*64
   tiles.set(text,[X,Y])
   pen.fillStyle=pale?'#f2ebd8':'#482922';pen.fillRect(X,Y,512,64)
   pen.strokeStyle=pale?'#8c7554':'#ffce70';pen.lineWidth=2;pen.strokeRect(X+4,Y+4,504,56)
   pen.font='bold 42px Georgia,serif';pen.textBaseline='middle';pen.textAlign='center'
   pen.fillStyle=pale?'#57442f':'#fff1c2'
   pen.fillText(text.split('').join(' '),X+256,Y+34,480)
  }
  const [X,Y]=tiles.get(text),g=new T.PlaneGeometry(width,height),uv=g.attributes.uv
  for(let j=0;j<4;j++)uv.setXY(j,(X+1+510*uv.getX(j))/1024,1-(Y+63-62*uv.getY(j))/1024)
  const [a,b]=point(x,y,z),[u,v]=point(x+1,y,z)
  put(g,...at(a,b),z+height/2,signKey,angle+pi+Math.atan2(v-b,u-a))
 }
 function arch(x,y,z,r,h,n=9){
  const b=z+h-r
  strip(x,y,z,2*r,h-r,glass)
  for(let i=0;i<n;i++){
   const a=pi*i/n,t=pi*(i+1)/n
   const at=(q,d=0)=>[x+(r+d)*cos(q),y+.06+d*.42,b+(r+d)*sin(q)]
   face(glass,[x,y,b],at(a),at(t))
   face(white,at(a),at(a,1.16),at(t,1.16),at(t))
  }
  strip(x,y+.26,b-.39,2*r,.78,stone)
  for(const s of pair)strip(x+s*r*.34,y+.31,z,.42,h-.67,stone)
 }
 function pediment(x,y,z,w,h){
  const a=[x-w/2,y,z],b=[x+w/2,y,z],m=[x,y,z+h]
  face(stone,a,b,m)
  web(a,m,1.04,white);web(b,m,1.04,white)
  block(x,y,z-1.6,w+2.4,3.6,1.6,white)
  for(let j=-2;j<=2;j++)statue(x+j*w*.096,y+.55,z,h*(.78-.19*Math.abs(j)))
 }

 // P2-018. Alternating solid piers and groups of upper round-headed
 // lights above the lower colonnade. P2-025 shows the opposite order
 // on the Palace of Mechanic Arts, with low arches below tall shafts.
 function arcade(half,s){
  const outer=half-82,inner=72,m=(outer+inner)*.5*s,length=outer-inner
  const count=ag?(half>300?9:3):Math.round(length/17),step=length/count
  block(m,-16,0,length,8,61)
  block(m,-6,0,length,13,2,stone)
  block(m,-9,59,length,21,6,staff)
  block(m,-8,61.4,length,22,1.5,white)
  block(m,-2,ag?28:18,length,19,2.36,stone)
  if(!ag)block(m,-6,0,length,11,18)
  for(let j=0;j<count;j++){
   const x=s*(inner+step*(j+.5)),edge=x-s*step/2
   if(ag){
    block(x,-7,30.3,step,13,28.7)
    arch(x,-.27,32,step*.372,22)
    strip(x,-11.7,2,step*.74,25.9,glass)
    for(const t of pair)shaft(x+t*step*.25,-2,2,26,1.16)
    if(j%3===0){
     block(edge,-5,1,8,16,56)
     block(edge,1,53.4,10,6,5.6,stone)
     statue(edge,-2,65,10)
    }
   }else{
    arch(x,-.32,0,step*.348,14.95,7)
    shaft(edge,-1,20,39,1.63)
    strip(x,-11.79,22,step*.81,32,glass)
    strip(x,-11.5,36,step*.84,.64,stone)
    for(const t of pair)strip(x+t*step*.16,-11.41,22,.41,32,stone)
    strip(x,-.1,20,step,2.72,stone)
   }
   for(let n=0;n<4;n++)strip(x+step*(n-1.5)/4,1.82,57.82,1.78,1.23,white)
  }
 }
 // Bell towers above the two principal entrances on the north and east.
 function tower(x,y){
  for(const [z,r,h] of [[85,14,3],[109,13,3],[127,10,3],[141,7,2]]){
   block(x,y,z,2*r,2*r,h,white)
   const H=z===85?21:z===109?15:11
   if(z<141){
    block(x,y,z+h,r,r,H,shadow)
    for(const a of pair)for(const b of pair)shaft(x+a*r*.69,y+b*r*.69,z+h,H,r*.13)
   }
  }
  turn(x,y,[[143,7],[152,3.2,slate],[154,3.6,stone],[159,1.2,brass]],8)
  statue(x,y,159,9,bronze)
 }
 function portal(principal,north){
  const gap=ag?32:21
  for(const s of pair){
   const x=s*(72+gap)/2
   block(x,-13,0,72-gap,24,65)
   block(x,-13,0,72-gap,26,5.6,stone)
   if(ag){
    block(s*53,-17,65,38,36,11)
    for(const u of [35.4,49,65])shaft(s*u,3,3,50,2.5,true)
    for(const u of [42,57]){
     strip(s*u,-.74,5.6,8.46,29,glass)
     strip(s*u,-.73,37,9,10,stone)
    }
    flag(s*65,-6,76)
   }else{
    for(const u of [26,41,56])shaft(s*u,3,0,51,2.42,true)
    for(const u of [33,49])strip(s*u,-.82,1,9.1,37,glass)
    if(principal)tower(54*s,-14)
   }
  }
  block(0,-9,ag?53:51,144,30,ag?12:14)
  block(0,-10,56,148,36,2.3,stone)
  block(0,-9,63,147,36,2,white)
  for(let i=-15;i<=15;i++)strip(i*4.5,8.55,61.7,2.32,1.45,stone)
  if(ag||principal){
   block(0,-13,65,140,32,ag?8:20,staff)
   block(0,-13,ag?72:83,144,34,2.3,white)
   pediment(0,8.68,65,ag?87:97,ag?14:16)
   sign(ag?'AGRICULTURE':'PALACE OF MECHANIC ARTS',0,8.1,58.4,ag?48:79,4,true)
   for(const t of pair)statue(t*42,3,ag?74.3:85.3,10)
  }
  if(!north)block(0,-19,0,gap*2,6,ag?53:51,shadow)
 }
 const sides=[[0,D,0,W],[0,-D,pi,W],[W,0,-pi/2,D],[-W,0,pi/2,D]]
 for(const [x,y,a,h] of sides){
  frame(x,y,a)
  portal(y===D||x===W,y===D)
  for(const s of pair){
   arcade(h,s)
   const u=s*(h-41)
   block(u,-7,0,82,14,66)
   block(u,-7,58,84,23,6,white)
   block(u,-7,ag?0:18,82,17,2.3,stone)
   for(let j=-1;j<=1;j++){
    if(!ag)arch(u+j*17, .24,0,6.8,15)
    strip(u+j*16,.31,ag?2:21,11,ag?45:29,glass)
   }
   for(const t of pair)for(const dx of [7.8,24,31.65])
    shaft(u+t*dx,3,ag?2:20,ag?54:37,2.45,true)
   if(ag)pediment(u,5,64,73,14)
   else sign('PALACE OF MECHANIC ARTS',u,4.6,59,54,4.45,true)
  }
 }
 point=origin
 for(const sx of pair)for(const sy of pair){
  const x=sx*(W-41),y=sy*(D-41)
  block(x,y,64,82,82,8)
  block(x,y,72,85,85,2,stone)
  if(ag){
   block(x,y,74,67,67,9)
   block(x,y,82,69,69,2.4,white)
   turn(x,y,[[84.4,32],[91,24,stone],[96,11,white],[96,0,white]],16)
   for(let i=0;i<3;i++)statue(x+4*cos(i*pi*2/3),y+4*sin(i*pi*2/3),96,13)
   turn(x,y,[[108,1],[110,4,brass],[113,4.6,brass],[116,3.4,brass],[117,0,brass]],10)
  }else{
   turn(x,y,[[74,33],[87,33,staff],[89,34,stone],[98,31,white],[109,23,white],[115,8,white],
    [117,8,stone],[125,5.7,shadow],[128,7,white],[133,0,slate]],20)
   for(let j=0;j<16;j++){
    const c=cos(j*pi/8),s=sin(j*pi/8)
    web([x+33*c,y+33*s,74],[x+33*c,y+33*s,89],1.6,stone)
    if(j%4===2)turn(x+44*c,y+44*s,[[74,5.2],[91,5.2,white],[93,6,stone],[101,0,white]],8)
   }
  }
 }

 // Leave a real aperture over the north vestibule on D1-500/501.
 // Map the four square corners outside the rotunda to the drum.
 if(ag){
  const y=190
  for(let j=0;j<32;j++){
   const arc=(k,r,z)=>[r*cos(k*pi/16),y+r*sin(k*pi/16),z]
   const rim=k=>arc(k,54/Math.max(Math.abs(cos(k*pi/16)),Math.abs(sin(k*pi/16))),62)
   face(slate,rim(j),rim(j+1),arc(j+1,50,62),arc(j,50,62))
   face(staff,arc(j,50,62),arc(j+1,50,62),arc(j+1,50,94),arc(j,50,94))
   face(light,arc(j,49.4,72),arc(j+1,49.4,72),arc(j+1,49.4,87),arc(j,49.4,87))
   web(arc(j,49,67),arc(j,49,92),.67,brass)
   for(let k=0;k<9;k++){
    const p=(i,j)=>arc(i,50*cos(pi*j/18),96+34*sin(pi*j/18))
    if(k===8)face(light,p(j,k),p(j+1,k),[0,y,130])
    else face(k%3?light:sky,p(j,k),p(j+1,k),p(j+1,k+1),p(j,k+1))
    web(p(j,k),p(j,k+1),.47,iron)
    if(k%2===0)web(p(j,k),p(j+1,k),.32,brass)
   }
  }
  turn(0,y,[[62,50],[64,52,stone],[67,52,staff],[68,50,stone]],32)
  turn(0,y,[[89,50],[92,53,stone],[96,53,white],[96,50,brass]],32)
  turn(0,y,[[130,5],[132,5,brass],[134,1,stone]],12)
  statue(0,y,134,13,bronze)
  slab(0,246,62,108,4,slate)
  for(const s of pair)slab(s*225,189,62,342,122,slate)
  for(let i=0;i<6;i++){
   const a=-248+64*i
   for(const t of pair){
    const edge=a+32+t*32
    face(slate,[-396,edge,62],[396,edge,62],[396,a+32,73],[-396,a+32,73])
    for(const x of [-395,395])face(sky,[x,edge,62],[x,a+32,62],[x,a+32,73])
    face(light,[-375,a+32+t*9,70.16],[375,a+32+t*9,70.16],[375,a+32+t*21,66.04],[-375,a+32+t*21,66.04])
    // Interior and exterior skins keep the narrow skylight bands visible.
    face(light,[-375,a+32+t*9,69.75],[375,a+32+t*9,69.75],[375,a+32+t*21,65.64],[-375,a+32+t*21,65.64])
    for(let x=-360;x<=360;x+=20)web([x,edge,62],[x,a+32,73],.25,iron)
   }
  }
 }else{
  // Three 125 ft iron spans, interrupted by the three 125 ft square
  // domed bays described on D1 p. 441. Continuous raised roof monitors.
  for(const s of pair){
   slab(0,s*217.75,61,844,60.5,slate)
   slab(s*399,0,61,48,375,slate)
  }
  for(const y of [-125,0,125]){
   const arc=(x,a)=>[x,y+62.5*cos(a),62+35*sin(a)]
   for(const s of pair){
    const x=s*376,u=s*62.5
    for(let j=0;j<16;j++){
     const a=j*pi/16,b=(j+1)*pi/16
     face(slate,arc(u,a),arc(x,a),arc(x,b),arc(u,b))
     face(sky,[x,y,61],arc(x,a),arc(x,b))
     if(y||j<4||j>11)web(arc(x,a),[x,y+62.5*cos(a),61],.69,iron)
     web(arc(x,a),arc(x,b),1,white)
     for(let k=1;k<=6;k++)web(arc(u+s*50*k,a),arc(u+s*50*k,b),.39,iron)
    }
    for(const t of pair){
     const v=y+t*17
     strip((x+u)/2,v,95,313.5,7,sky)
     for(let j=0;j<=20;j++)web([u+s*j*15.65,v,94],[u+s*j*15.65,v,102],.36,stone)
     face(slate,[x,v,102],[u,v,102],[u,y,105],[x,y,105])
     web([x,v,102],[u,v,102],.8,white)
    }
   }
   for(let i=0;i<16;i++){
    const p=(j,z,r=62.5)=>{
     const c=cos(j*pi/8),s=sin(j*pi/8),a=r===62.5?r/Math.max(Math.abs(c),Math.abs(s)):r
     return [c*a,y+s*a,z]
    }
    face(staff,p(i,62),p(i+1,62),p(i+1,94),p(i,94))
    face(slate,p(i,94),p(i+1,94),p(i+1,113,26),p(i,113,26))
    web(p(i,94),p(i,113,26),.51,iron)
    face(sky,p(i,113,26),p(i+1,113,26),p(i+1,120,26),p(i,120,26))
    web(p(i,113,26),p(i,120,26),.67,white)
    face(slate,p(i,120,26),p(i+1,120,26),[0,y,130])
   }
   statue(0,y,130,9,bronze)
  }
 }
 flush()
 room.enter()

 // The backs of the three secondary doors frame the long axial views.
 // Clerestory and shutter patterns here are conjectural.
 for(const [x,y,a,h] of sides){
  frame(x,y,a+pi)
  for(const s of pair){
   for(let i=0;i<2;i++){
    const u=s*(39+i*21)
    arch(u,25.74,33,8.1,22,8)
    if(i===1||y!==D)shaft(u-10.4*s,27,0,56,1.5)
    if(i===1||y!==D){
     strip(u,25.8,2,16,19,oak)
     for(const dx of [-6,-2,2,6])strip(u+dx,25.95,3,3.6,16.8,glass)
     for(const z of [8,13])strip(u,26,z,16,.41,pine)
    }
   }
   const n=h>300?12:6
   const pitch=(h-148)/n
   for(let i=0;i<n;i++){
    const u=s*(73+pitch*(i+.5))
    strip(u,20.23,31,pitch*.74,21,sky)
    for(const dx of [-.18,0,.18])strip(u+dx*pitch,20.48,31,.62,21,stone)
    for(const z of [38,45])strip(u,20.6,z,pitch*.77,.83,white)
   }
  }
  if(y!==D){
   for(let i=-3;i<=3;i++){
    strip(i*5.3,23,0,5.2,22,oak)
    for(const z of [2,11])strip(i*5.3,23.1,z,4,8,pine)
    strip(i*5.3,23.18,11.3,3.7,7.4,glass)
   }
   for(const s of pair)shaft(s*20,26,.1,56,1.9,true)
   arch(0,23.3,32,16,22,12)
   block(0,25,23,144,4,2,stone)
   block(0,25,26,144,3.2,3.4,white)
   for(let i=-11;i<=11;i++){
    const u=i*6
    face(i%2===0?red:blue,[u-3,27,28],[u+3,27,28],[u,27,22])
    face(gold,[u-1.8,27.1,28],[u+1.8,27.1,28],[u,27.1,25])
   }
  }
  block(0,25,56,144,4,2.4,stone)
 }
 point=origin
 // Upper galleries remain scenic. Keep both ground-floor walks clear.
 for(const s of pair){
  const v=ag?150:212.5
  for(const t of pair){
   const width=ag?316:360
   block(t*(width/2+60),s*v,24,width,ag?138:50,2.1,oak)
   for(const z of [25.2,29.2])web([60*t,s*(ag?81:187.5),z],[t*(60+width),s*(ag?81:187.5),z],.62,brass)
   for(let i=0;i<16;i++){
    const x=t*(60+width*i/16)
    web([x,s*(ag?81:187.5),25],[x,s*(ag?81:187.5),29.2],.34,brass)
   }
  }
  block(s*(W-38),0,24,39,ag?162:375,2,oak)
 }
 if(ag){
  for(let j=0;j<12;j++){
   const a=(j+.5)*pi/6,x=50*cos(a),y=190+50*sin(a)
   if(Math.abs(x)<16)continue
   shaft(x,y,0,62,2.8,true)
   if(y<190){
    block(x*.89,190+(y-190)*.89,0,5.6,5.6,4,stone)
    statue(x*.89,190+(y-190)*.89,4,12)
   }
  }
  // Lighter trusses over the central court and the surrounding galleries.
  for(let i=-7;i<=7;i++){
   const x=i*50
   for(let j=0;j<6;j++){
    const y=-248+j*64
    web([x,y,57],[x,y+64,57],.69)
    for(const s of pair){
     web([x,y+32,72],[x,y+32+s*32,61],.86)
     web([x,y+32,72],[x,y+32+s*21,57],.53)
    }
    web([x,y+32,72],[x,y+32,57],.42)
   }
   if(i)for(const y of [-196,-81,81,193]){
    if(Math.abs(x)<80&&y>100)continue
    shaft(x,y,0,57,1.12)
   }
  }
  for(let j=0;j<=6;j++)web([-380,-248+j*64,60],[380,-248+j*64,60],1.1)
 }else{
  for(const y of [-187.5,-62.5,62.5,187.5]){
   for(let x=-375;x<=375;x+=50){
    block(x,y,0,3.12,3.12,64,iron)
    block(x,y,0,4.25,4.25,4,stone)
    for(const s of pair)web([x,y,45],[x+9*s,y,58],1.28,iron)
   }
   block(0,y,57,750,2.48,2.6,iron)
  }
  for(const [j,y] of [-125,0,125].entries()){
   for(let x=-375;x<=375;x+=50){
    const pt=(i,k)=>[x,y+62.5*cos(i*pi/10),59+35*sin(i*pi/10)-k]
    for(let i=0;i<10;i++){
     web(pt(i,0),pt(i+1,0),.85)
     web(pt(i,6),pt(i+1,6),.76)
     web(pt(i,0),pt(i+1,6),.48)
     web(pt(i,0),pt(i,6),.37)
    }
   }
   // Traveling cranes and platforms on D1 p. 442.
   const u=[-110,124,215][j]
   for(const t of pair){
    const v=y+t*58
    block(0,v,44,748,2.8,2,iron)
    block(u+4*t,y,46,1.4,118,5.4,red)
    web([u+4*t,y-59,51.5],[u+4*t,y+59,51.5],.58,brass)
   }
   block(u,y,51,12,118,.63,pine)
   block(u,y+24,40,18,19,6.3,red)
   for(const t of pair)web([u+3*t,y+24,40],[u,y+24,26],.19,iron)
   block(u,y+24,25,3,4,1.6,brass)
  }
 }
 // Display islands. Working frontages are shortened to retain the clear
 // cross aisles. Compare the allotments on D1 pp. 445 and 500 directly.
 function island(name,x,y,a,width,depth,index){
  frame(x,y,a)
  const height=ag?2/3:.49,paint=[green,red,blue,bronze][index%4]
  block(0,0,0,width,depth,height,pine)
  const l=width/2-1,r=depth/2-1
  for(const s of pair){
   block(s*l,0,height,.53,depth-1,ag?2.34:2,paint)
   for(const z of [1.18,ag?3:2.5])web([-l,s*r,z],[l,s*r,z],.17,brass)
   for(let j=-5;j<=5;j++)web([l*j/5,s*r,height],[l*j/5,s*r,ag?3:2.5],.13,paint)
  }
  if(name){
   const high=ag?16+index%4:20
   const d=Math.min(30,l*1.55)
   const front=r-(ag?4:1)
   for(const s of pair){
    block(s*d*.5,front,height,.64,1,high,paint)
    block(s*d*.5,front,high-1.5,1.38,1.7,1.6,brass)
   }
   block(0,front,high,d+2,1.36,4.22,paint)
   block(0,front,high+4.22,d+3,1.81,.56,brass)
   sign(name,0,front+.77,high+.34,d+1,3.56)
  }
 }
 function cask(x,y,z,r=2){
  turn(x,y,[[z,r*.84],[z+r*.31,r*.92,pine],[z+r*.44,r*.94,iron],[z+r*1.28,r,oak],
   [z+r*2.04,r*.93,pine],[z+r*2.21,r*.91,iron],[z+r*2.5,r*.84,oak],[z+r*2.5,0,pine]],8)
 }
 function sheaf(x,y,z,k){
  turn(x,y,[[z,2.6],[z+4,1.18,wheat],[z+4.82,1.26,red],[z+8.6,3.1,k],[z+9.65,1.8,wheat],[z+9.76,0,k]],8)
  for(let j=0;j<9;j++){
   const a=j*2*pi/9
   web([x+cos(a),y+sin(a),z+4.8],[x+3.65*cos(a),y+3.65*sin(a),z+9.55+j%3],.19,wheat)
  }
 }
 // Shepp, PH-MINNESOTA through PH-ONTARIO. Keep the plan's allotments
 // and model the photographed fronts. Heights and unseen returns are inferred.
 function arcBand(x,y,z,r,t,k,start=0,span=pi,n=16){
  const p=(i,R)=>[x+R*cos(start+i*span/n),y,z+R*sin(start+i*span/n)]
  for(let i=0;i<n;i++)face(k,p(i,r),p(i,r+t),p(i+1,r+t),p(i+1,r))
 }
 function rosette(x,y,z,r,k){
  for(let j=0;j<12;j++){
   const p=(i,s)=>[x+r*s*cos(i*pi/6),y,z+r*s*sin(i*pi/6)]
   face(j%2?k:wheat,p(j-.5,.51),p(j,1),p(j+.5,.51),[x,y+.36,z])
  }
 }
 function seedCases(x,y,w,tiers){
  for(let i=0;i<tiers;i++){
   const z=2.3+i*1.74,v=y-i*1.56,n=Math.floor(w/1.52)-i
   block(x,v,i?z-1.74:.67,w,1.6,i?1.74:1.63,oak)
   strip(x,v+.82,z-.19,w,.2,gold)
   for(let j=0;j<n;j++){
    const a=x+(j-(n-1)/2)*1.52,k=[corn,green,cream,red,pine][(j+i*3)%5]
    turn(a,v,[[z,.54],[z+1,.54,k],[z+1.24,.26,light],[z+1.51,.26,stone],[z+1.6,0,white]],6)
    strip(a,v+.51,z+.29,.43,.4,cream)
   }
  }
 }
 function minnesota(){
  for(const s of pair){
   block(17*s,0,.67,2,39,12,oak)
   for(let j=-2;j<=2;j++){
    const v=j*7.5
    block(17*s,v,.67,3,1.5,12.4,wheat)
    if(j<2)web([17*s,v,4],[17*s,v+7.5,12],.28,corn)
   }
   block(17*s,19,.67,3.7,4,12.4,oak)
   for(const z of [1,4,10,13])block(17*s,19,z,4.36,4.57,.45,wheat)
   strip(17*s,21.02,4.7,2.9,5,cream)
   rosette(17*s,21.14,7.2,1.32,corn)
   turn(7*s,19,[[.67,1.8],[1.6,1.8,oak],[2,1.28,wheat],[10,1.28,oak],[12,2.31,wheat],[12.4,2.31,corn]],10)
   for(let j=0;j<26;j++){
    const p=(t,d)=>[7*s+1.32*cos(t*pi/8),19+1.32*sin(t*pi/8),2+t*.25+d]
    face(wheat,p(j,0),p(j+1,0),p(j+1,1.78),p(j,1.78))
   }
   sheaf(11*s,-9,1,corn)
   seedCases(12*s,11,8,3)
  }
  for(const x of [-12,0,12]){
   const r=x?4.34:6.25
   for(let j=0;j<5;j++)arcBand(x,19+j*.24,12,r+j*.33,.34,[oak,cream,corn,wheat,oak][j])
   for(let j=1;j<16;j++){
    const u=x+r*cos(j*pi/16),z=12+r*sin(j*pi/16)
    face(oak,[u-.37,19,z],[u+.37,19,z],[u,19,z-1.14])
   }
   rosette(x,20,14+r,1.35,corn)
   web([x,19,13+r],[x,19,16+r],.13,oak)
   for(const s of pair)face(bronze,[x,19,15+r],[x+s*2.12,19,16.6+r],[x,19,16+r])
  }
  block(0,-15,.67,30,2,13,oak)
  sign('MINNESOTA',0,-13.9,10,18,3,true)
  seedCases(0,-6,14,4)
 }
 function ohio(){
  function column(x,y,h,r){
   turn(x,y,[[.67,1.4*r],[2,1.4*r,oak],[2.4,r,gold],[h*.55,r,corn],[h*.6,r,cream],
    [h-1.5,r*.86,green],[h-1,r*.86,cream],[h-.51,1.35*r,gold],[h,1.4*r,brass]],8)
   strip(x+.28*r,y+.94*r,2.4,.14,h-3.9,light)
  }
  for(const s of pair){
   for(let j=0;j<5;j++)column(s*(2+j*3.6),12,13,1)
   for(let j=0;j<6;j++)column(s*16,7-4.75*j,13,.87)
   for(const a of [16,20])for(const b of [14,17.5,21])column(s*a,b,7,.58)
   block(s*18,17.5,7,6.5,9,.71,oak)
   block(s*18,17.5,7.71,6.9,9.4,.3,gold)
   sheaf(s*10,-7,.67,wheat)
  }
  block(0,0,13,35,31,1.55,oak)
  for(const z of [13,14.55])block(0,0,z,36,32,.32,cream)
  for(let j=-15;j<=15;j++)block(j*1.1,15.7,13.45,.54,.79,.94,gold)
  for(const s of pair){
   face(blue,[-18,s*15,14.8],[18,s*15,14.8],[0,s*15,20])
   face(corn,[18*s,-16,14.8],[18*s,16,14.8],[0,16,20],[0,-16,20])
   web([18*s,16,14.8],[0,16,20],.39,cream)
   turn(16*s,12,[[14.8,1.2],[17,.72,wheat],[21,1.52,corn],[23,0,wheat]],7)
  }
  statue(0,15.42,14.74,4.5)
  block(0,0,20,.26,.26,7,oak)
  sign('OHIO',3.4,.15,23,7,3.6,true)
  for(let i=0;i<4;i++){
   const y=21-i*2,z=1.63+i
   block(0,y,.67,28,2,z-.67,oak)
   for(let j=-6;j<=6;j++)slab(2*j,y,z+.03,1.86,1.91,[cream,corn,wheat,green][(j+6+i)%4])
  }
  seedCases(0,-11,11,3)
 }
 function pennsylvania(){
  block(0,18,.67,15,3,13,oak)
  strip(0,19.56,4.6,13,8.9,blue)
  for(const s of pair){
   block(11.5*s,18,.67,8,2,8.4,green)
   block(15.6*s,0,.67,1.5,40,3,oak)
   for(const z of [3.2,8.8])rosette(11.5*s,19.3,z,2.1,corn)
   for(let j=0;j<5;j++)rosette(7.42*s,19.74,3.9+j*1.7,.83,cream)
   for(const t of pair)web([11.5*s,19.2,7],[11.5*s+t*3.8,19.2,1.5],.15,wheat)
   turn(15.6*s,18,[[.67,1.2],[10,.92,corn],[11,1.6,wheat],[13,.68,green],[16,0,wheat]],8)
   // Pale seedwork supporting the shield.
   web([s*2.4,19.75,7.55],[s*4.7,19.75,6.7],.64,cream)
   web([s*3.75,19.75,7.1],[s*3,19.75,9.56],.41,cream)
   web([s*3,19.75,9.53],[s*2.36,19.75,9.24],.32,cream)
   for(const u of [2.84,4.51])web([u*s,19.75,7.1],[(u+.7)*s,19.75,5.4],.19,cream)
   web([0,19.6,16.4],[9*s,19.6,11.7],.41,wheat)
   rosette(6*s,19.66,11.9,1.97,cream)
   seedCases(s*9,-4,11,4)
  }
  arcBand(0,19.64,6,6,.72,wheat)
  face(wheat,[-2,19.86,9.3],[2,19.86,9.3],[1.8,19.86,6.3],[0,19.86,5.2],[-1.8,19.86,6.3])
  strip(0,19.91,7.15,3.7,.72,red)
  rosette(0,19.88,10.35,1.31,cream)
  for(let j=-2;j<=2;j++)rosette(j*2.9,19.6,2.86,1.39,corn)
  face(corn,[-2.2,20,16.25],[2.2,20,16.25],[1.3,20,12.65],[-1.3,20,12.65])
  rosette(0,20.1,14.4,1.24,cream)
  block(0,18,13.66,4,3.4,2.7,oak)
  turn(0,18,[[16.3,1],[17,2,stone],[17.83,.61,white],[19,.86,white],[19.48,0,white]],9)
  block(0,-17,.67,29,1,14,oak)
  sign('PENNSYLVANIA',0,-16.4,10,23,3)
 }
 function wisconsin(){
  for(const s of pair){
   block(s*15,0,11,1.48,37,3.3,oak)
   for(const y of [-17,0,17])block(s*15,y,.67,1.26,1.29,14,wheat)
   web([s*15,17.8,8],[s*11,17.8,11],.44,pine)
   for(const y of [-17,0,17])web([s*15,y,8],[s*15,y>0?y-4:y+4,11],.41,pine)
   seedCases(s*9.7,14,11,4)
   seedCases(s*9.7,-6,11,4)
   rosette(s*15,18.5,12.3,2.34,cream)
  }
  block(0,17,11,31,1.4,3.2,oak)
  for(const z of [10.9,14.2,16.6])block(0,17,z,32,1.84,.31,wheat)
  for(let i=-15;i<15;i++)for(const s of pair)
   web([i+.5-s*.72,17,14.44],[i+.5+s*.72,17,16.6],.093,cream)
  sign('WISCONSIN',0,17.82,11.41,22,2.6)
  seedCases(0,17,7,3)
 }
 function ontario(){
  for(const s of pair){
   block(17*s,0,14,1,40,2.8,green)
   for(const y of [-19,0,19])for(let i=0;i<3;i++){
    const z=.67+i*4.6
    turn(17*s,y,[[z,1.5],[z+1.8,.82,wheat],[z+2.3,.88,red],[z+4.6,1.65,corn]],8)
   }
   for(const y of [-11,13])seedCases(28*s,y,13,4)
   seedCases(12*s,17,8,3)
   sheaf(s*28,2,.67,corn)
   flag(17*s,19,17)
  }
  for(const s of pair)for(const y of [-19,0,19])block(17*s,y,14.41,3.5,3.5,.46,wheat)
  block(0,0,16.4,36,40,.9,corn)
  for(let j=-40;j<=40;j++)web([j*.43,19,17.25],[j*.44,19,18.3+.24*(j%3)],.17,wheat)
  block(0,19,14.8,35,2,2,green)
  sign('ONTARIO CANADA',0,20.04,14.94,24,1.82,true)
  arcBand(0,19,0,14.5,2.35,green,.17,pi-.34,24)
  arcBand(0,19.1,0,14.1,.48,wheat,.17,pi-.34,24)
  turn(0,0,[[.67,7],[2.1,7,oak],[2.55,6,wheat],[11,5,green],[12,6.1,corn],[12,0,oak]],12)
  for(let i=0;i<12;i++){
   const a=i*pi/6,x=4.6*cos(a),y=4.6*sin(a)
   turn(x,y,[[12,.78],[13.7,.78,cream],[14,.38,stone],[14.4,0,white]],6)
   web([x*1.35,y*1.35,2.2],[x*1.15,y*1.15,11.2],.27,wheat)
  }
  seedCases(0,8,13,2)
 }
 function grainExhibit(name,x,y,w,d,i,reverse=false){
  const h=2/3,r=d/2-2
  const photographed={MINNESOTA:minnesota,OHIO:ohio,PENNSYLVANIA:pennsylvania,WISCONSIN:wisconsin,CANADA:ontario}[name]
  if(photographed){
   frame(x,y,reverse?pi:0)
   block(0,0,0,w,d,h,pine)
   photographed()
   return
  }
  island(name,x,y,reverse?pi:0,w,d,i)
  const k=[corn,cream,wheat,pine][i%4]
  // Eight inch plinths, three foot counters and pyramidal displays.
  block(0,r-1.6,h,w-5,3.24,3-h,oak)
  block(0,r-1.6,2.85,w-4,3.74,.24,brass)
  for(let j=-4;j<=4;j++){
   const u=j*(w-9)/9
   block(u,r-1.6,3.1,(w-11)/9,2.68,.45,green)
   block(u,r-1.6,3.56,(w-13)/9,2.42,.36,[corn,wheat,cream,pine][(j+4+i)%4])
  }
  if(name==='GERMANY'){
   for(let j=-2;j<=2;j++)for(let m=0;m<2;m++)cask(j*6,2-m*6,h,2.55)
   for(const s of pair)turn(s*7,-9,[[h,4],[11,4,brass],[14,1.1,brass],[21,1.1,iron]],10)
  }else{
   for(const s of pair)sheaf(s*(w*.34),1,h,k)
   if(i%3===0){
    for(let j=0;j<6;j++){
     const n=18-j*2.6
     block(0,-3,h+2*j,n,n,2,j%2?wheat:k)
     block(0,-3,h+2*j+1.75,n+.54,n+.54,.25,red)
    }
   }else{
    const bands=[[h,9],[1.5,9,oak],[2,8,brass]]
    for(let j=0;j<7;j++){
     bands.push([3.2+j*1.8,7.41-j*.83,j%2?k:wheat],[3.75+j*1.8,7.7-j*.83,j%2?cream:gold])
    }
    bands.push([16,0,k])
    turn(0,-2,bands,10)
   }
  }
  for(const s of pair){
   block(s*(w*.44),-d*.36,h,2,2,17,oak)
   block(s*(w*.44),-d*.36,16.6,3,3,1.8,brass)
  }
  block(0,-d*.36,18.4,w*.92,3,.6,oak)
  for(const t of pair)web([t*w*.44,-d*.36,18.7],[0,-d*.36,22],.48,brass)
 }
 function wheel(x,y,z,r,k,n=16){
  const p=(j,a,d=0)=>[x+a*cos(2*pi*j/n),y+d,z+a*sin(2*pi*j/n)]
  for(let j=0;j<n;j++){
   face(k,p(j,r,.71),p(j+1,r,.71),p(j+1,r-.85,.71),p(j,r-.85,.71))
   face(iron,p(j,r,-.71),p(j+1,r,-.71),p(j+1,r,.71),p(j,r,.71))
   face(k,p(j,r,-.71),p(j+1,r,-.71),p(j+1,r-.85,-.71),p(j,r-.85,-.71))
   if(j%2===0)web([x,y,z],p(j,r-.4),.39,k)
  }
  block(x,y,z-1.02,2.14,2.74,2.04,brass)
 }
 // Shepp, PH-ALLIS, PH-SCHICHAU, PH-COMPOUND and PH-TRIPLE.
 // Stationary exhibit silhouettes. Drum axes run along the aisle for
 // the triple gas engine, across it for the two large drive wheels.
 function drum(x,y,z,r,d,k,across=false,hole=0,spokes=0){
  const n=spokes?spokes*3:16
  const p=(j,R,h=0)=>{
   const u=R*cos(2*pi*j/n),v=R*sin(2*pi*j/n)
   return across?[x+h,y+u,z+v]:[x+u,y+h,z+v]
  }
  for(let j=0;j<n;j++){
   for(const R of hole?[r,hole]:[r])
    face(k,p(j,R,-d/2),p(j+1,R,-d/2),p(j+1,R,d/2),p(j,R,d/2))
   for(const h of [-d/2,d/2]){
    if(hole)face(k,p(j,r,h),p(j+1,r,h),p(j+1,hole,h),p(j,hole,h))
    else face(k,p(j,r,h),p(j+1,r,h),p(j,0,h))
   }
   if(spokes&&j%3===0)web([x,y,z],p(j,hole),r*.052,k)
  }
 }
 function allis(){
  for(const y of [-8,8]){
   block(0,y,.49,39,6,1.84,slate)
   block(0,y,2.33,39,6.3,.36,iron)
   block(10,y,2.69,10,5.8,5.84,iron)
   block(10,y,8.54,10.3,6,.47,slate)
   block(-8,y,2.69,6,5.5,7.8,iron)
   drum(16,y,5.84,2.81,4.6,iron,true)
   drum(18.4,y,5.84,2.42,.47,slate,true)
   drum(2,y,5.85,.44,8,stone,true)
   web([-8,y,10.6],[-1.9,y,5.85],.53,slate)
   for(const x of [6,14]){
    turn(x,y,[[8.5,.76],[10,.76,stone],[10.4,1,cream],[12,1,white]],10)
    drum(x,y,12,.91,6.8,white)
   }
   drum(10,y,12,.97,10,white,true)
   rosette(10,y+2.99,5.85,1.1,brass)
  }
  drum(-8,0,10.6,9.91,4,iron,false,8.76,10)
  drum(-8,0,10.6,1.62,22.6,slate)
  drum(-8,11.55,10.6,1.21,.67,brass)
  for(const x of [6,14]){
   drum(x,0,12,.91,17,white)
   for(const y of [-5,0,5])drum(x,y,12,1.14,.48,stone)
  }
  // The flat belt leaves both rims tangentially.
  const dx=(9.91-2.24)/13,dz=sqrt(1-dx*dx)
  for(const s of pair){
   const rim=(x,r,y)=>[x-dx*r,y,10.6+s*dz*r]
   face(oak,rim(-8,9.91,-1.88),rim(-8,9.91,1.88),rim(-21,2.24,1.88),rim(-21,2.24,-1.88))
  }
  drum(-21,0,10.6,2.24,4,slate)
  drum(-21,0,10.6,.78,8.8,brass)
  for(const s of pair)block(-21,s*3.6,.5,2.25,1,10.4,iron)
 }
 function marine(){
  block(2,0,.49,30,16,3.5,stone)
  block(2,0,3.99,30,16.5,.77,iron)
  block(2,0,17,28,12,6.9,slate)
  for(const z of [17,23.9])block(2,0,z,28.6,12.6,.36,iron)
  sign('F. SCHICHAU',1,6.09,19.22,6,2)
  for(const x of [-7,2,11]){
   for(const y of [-5,5]){
    for(const s of pair)web([x+4*s,y,4.7],[x+s*1.54,y,17],.32,slate)
    turn(x,y,[[5,.51],[13,.51,stone],[13.36,1.6,iron],[16.9,1.6,bronze],[17,2,brass]],8)
    block(x,y+.7,5.24,5,.57,4.5,iron)
   }
   for(const u of [-4.5,4.5])web([x+u,6,17],[x+u,6,24],.11,shadow)
   drum(x,6.4,11.2,.63,.44,brass)
  }
  for(let j=0;j<4;j++){
   const x=7+j*1.48
   drum(x,6.4,16,.73,.88,iron)
   drum(x,6.89,16,.59,.15,white)
   web([x,7,16],[x+.27,7,16.35],.055,iron)
  }
  for(let j=-2;j<=3;j++)web([j*5,8,4.7],[j*5,8,10.5],.12,iron)
  for(const z of [7.45,10.4])web([-13,8,z],[17,8,z],.15,slate)
  drum(0,0,6.5,1.14,42,slate,true)
  drum(-17,0,6.5,5.4,4,iron,true,4.36,8)
  for(let j=0;j<24;j++)block(-17,5.54*cos(j*pi/12),6.1+5.54*sin(j*pi/12),3.6,.87,.89,slate)
 }
 function compound(){
  block(0,0,.49,35,19,2,stone)
  block(0,0,2.49,34,18,.75,iron)
  drum(4,-2,12.14,11.15,5,iron,false,9.83,8)
  drum(4,0,12.14,1.73,15,slate)
  drum(4,7.6,12.14,1.42,.7,bronze)
  const t=Math.acos((11.24-.69)/18)
  for(let i=-5;i<=5;i++){
   const y=i*.42-2
   for(const s of pair)web([4+11.24*cos(t),y,12.14+s*11.24*sin(t)],
    [22+.69*cos(t),y,12.14+s*.69*sin(t)],.144,oak)
   const p=j=>[4+11.24*cos(t+j*(pi-t)/8),y,12.14+11.24*sin(t+j*(pi-t)/8)]
   for(let j=0;j<16;j++)web(p(j),p(j+1),.136,slate)
  }
  drum(22,-2,12.14,.6,5,brass)
  for(const y of [-5,1])web([22,y,.49],[22,y,12.14],.54,slate)
  for(const x of [-8,13]){
   block(x,5,3.24,8.5,8,6.6,bronze)
   drum(x,5,9.84,4.25,8,bronze)
   drum(x,9.32,7.65,3.4,.8,iron)
   drum(x,9.9,7.65,2.44,.46,slate)
   drum(x,10.4,7.65,.85,1,brass)
   for(let j=0;j<12;j++)block(x+2.88*cos(j*pi/6),9.9,7.43+2.88*sin(j*pi/6),.4,.32,.4,stone)
   drum(x,10.5,12,1.15,.33,brass,false,.97,6)
   drum(x,9.89,12,.18,1.56,slate)
  }
  web([-8,7.95,7.65],[4,7.95,12.14],.7,slate)
  web([4,7.95,12.14],[13,7.95,7.65],.53,iron)
 }
 function triple(){
  block(0,0,.49,19,13,1.86,iron)
  block(0,0,2.35,19.4,13.4,.35,slate)
  drum(0,2.32,7,1,29,slate,true)
  for(const s of pair){
   drum(s*11,2.32,7,6.42,1.73,iron,true,5.62,6)
   drum(s*11,2.32,7,1.52,2.42,slate,true)
   block(s*8.4,2.32,2.66,1.34,3,5.5,bronze)
  }
  for(const x of [-5.6,0,5.6]){
   for(const s of pair){
    web([x+2*s,3.6,3],[x+1.55*s,.5,13.36],.26,slate)
    web([x+2*s,-4,3],[x+1.55*s,.5,13.36],.26,slate)
    web([x+s*1.56,.5,13],[x+s*1.56,.5,18.4],.17,brass)
   }
   turn(x,.5,[[9,.56],[12.63,.56,stone],[13,1.56,iron],[13.49,1.9,slate],
    [16.74,1.88,bronze],[17,2,brass],[17.67,1.35,slate],[17.74,0,iron]],10)
   web([x,2.32,7],[x,.5,10.47],.5,stone)
   web([x,.5,17.64],[x,-2,20.45],.36,iron)
   drum(x,2.37,15,.6,1.3,brass)
   drum(x,2.32,7,1.5,2.48,iron,true)
  }
  drum(0,-2,20.45,.45,13.5,slate,true)
  drum(0,.5,18.4,.2,15,brass,true)
 }
 function machine(x,y,a,type,i){
  const k=[bronze,red,iron,green][i%4]
  const photographed=y>0&&({ALLIS:allis,GERMANY:marine,'GREAT BRITAIN':x===156?compound:triple})[type]
  island(photographed?'':type,x,y,a,48,37,i)
  if(photographed){
   photographed()
   // Retain the plan labels on the low rail to keep the sightline clear.
   block(0,17.5,.94,14,.35,1.8,oak)
   sign(type,0,17.72,1,13.86,1.68)
   return
  }
  block(0,0,.55,35,18,1.4,iron)
  block(0,0,1.95,34,17,.34,brass)
  if(type==='PRINTING PRESSES'||type==='BABCOCK'||type==='GOSS'){
   for(const v of [-7,7]){
    for(const u of [-13,0,13])block(u,v,2.28,2.4,1.7,9,k)
    block(0,v,10.8,32,2,1.8,k)
   }
   for(let j=-3;j<=3;j++){
    web([j*4,-7,11],[j*4,7,11],1.23,j%2?iron:cream)
    web([j*4,-7,6],[j*4,7,6],1.46,iron)
   }
   slab(0,0,12.2,23,12,white)
   wheel(9,9.4,8,5.66,red)
   wheel(-5,9.4,8,4.53,iron)
  }else{
   const pumps=type==='PUMPS'||type==='F. E. MYERS'
   for(const v of [-7,7]){
    block(-7,v,2.29,12,1.43,2.36,k)
    for(const s of pair)web([-7+s*5,v,4.5],[-7,v,10.2],.95,k)
   }
   wheel(-7,6.2,11.1,pumps?6.6:9.64,k,20)
   wheel(-7,-6.2,11.1,pumps?6.6:9.64,k,20)
   block(-7,0,10.31,1.6,21,1.6,iron)
   block(7,0,2.32,15,9,4.8,k)
   for(let j=0;j<(pumps?3:2);j++){
    const x=3+j*(pumps?5:8),h=pumps?16:12,r=pumps?1.88:3.14
    turn(x,0,[[6,r],[7.41,r+.6,brass],[8,r,iron],[h,r,k],[h+.8,r+.25,brass],[h+1.11,0,iron]],10)
    web([x,0,h+1],[x,0,h+4],.28,brass)
    web([x,0,h+4],[x,-8,h+4],.27,brass)
   }
   web([-6,7.7,7.7],[12,7.7,7.9],.44,brass)
   block(8,7,7.29,11,2.27,1.19,iron)
  }
  for(const u of [-18,18]){
   block(u,-12,1.3,.78,.78,13.54,k)
   web([u,-12,11.43],[u-(u>0?5:-5),-12,14.75],.28,iron)
  }
  block(0,-12,14.53,37,.45,.44,iron)
  wheel(-6,-12,14.75,2.16,iron,10)
 }

 if(ag){
  // D1-500. Great Britain and Canada face Germany and Argentina on
  // the north half. The American state lots occupy the southern half.
  const lots=[
   ['GERMANY',-74,48,106,51],['ARGENTINE REP.',-193,48,84,51],
   ['JAPAN',-352,48,53,49],['GREAT BRITAIN',59,48,79,51],
   ['CANADA',189,48,77,51],['FRANCE',315,48,108,51],
   ['AUSTRIA',-113,116,39,42],['BRAZIL',-205,119,79,67],
   ['MEXICO',-351,122,54,62],['AUSTRALIA',168,120,58,58],
   ['ALGERIA',280,133,50,56],['DENMARK',350,103,37,38],
   ['PENNSYLVANIA',33,-42,37,48],['ILLINOIS',79,-42,38,48],
   ['OHIO',132,-42,44,48],['KENTUCKY',185,-42,37,48],
   ['INDIANA',236,-42,37,48],['NEW YORK',293,-42,45,48],
   ['IOWA',-38,-41,42,47],['NEBRASKA',-86,-41,37,47],
   ['MICHIGAN',-134,-41,38,47],['WISCONSIN',-187,-41,37,47],
   ['MINNESOTA',-234,-41,40,47],['RUSSIA',-348,-57,55,82],
   ['CALIFORNIA',-38,-123,42,61],['KANSAS',-115,-151,74,32],
   ['WYOMING',39,-116,41,33],['COLORADO',103,-157,66,33]
  ]
  for(const [i,[name,x,y,w,d]] of lots.entries())grainExhibit(name,x,y,w,d,i,y>0)
  point=origin
  // Secondary gallery and rear rows are scenic infill.
  for(const s of pair)for(let j=0;j<6;j++){
   const x=s*(70+49*j)
   for(const y of [-191,193]){
    if(Math.abs(x)<102&&y>0)continue
    block(x,y,0,38,24,3,oak)
    for(let k=-1;k<=1;k++)sheaf(x+11*k,y,3,j%2?corn:wheat)
    block(x,y,26,39,17,3,pine)
    for(const t of pair)block(x+t*13,y,29,6,6,6,cream)
   }
  }
 }else{
  // The detailed iron gate and 50 ft obelisks are described by the
  // Directory's account of the German exhibit, lines 14257–62.
  for(const s of pair){
   const x=103+s*29
   turn(x,18.5,[[0,5],[4,5,iron],[6,3.3,brass],[47,1.61,s>0?slate:iron],[50,0,brass]],4)
   turn(103+s*12,19,[[0,4],[3,4,iron],[4,3,brass],[27,2.7,iron],[29,4,brass],[34,0,iron]],10)
  }
  for(let i=-9;i<=9;i++)web([103+i,19,0],[103+i,19,22-i*i*.05],.16,iron)
  for(const z of [2,10,15])web([91,19,z],[115,19,z],.37,brass)
  block(103,19,23,27,2,4.5,iron)
  frame(103,19,pi);sign('GERMANY',0,1.11,23.36,26,3.75,true)
  const north=['NATIONAL METER','ALLIS','PUMPS','GOSS','BABCOCK','PRINTING PRESSES']
  const south=['STEAM ENGINES','CRANE','F. E. MYERS','GAS ENGINES','PUMPS','BELTING']
  for(const s of pair)for(let j=0;j<6;j++){
   const x=s*(46+j*55)
   if(x!==101)machine(x,37,pi,s<0?north[j]:['GERMANY','','GREAT BRITAIN','BELGIUM','GREAT BRITAIN','CANADA'][j],j)
   machine(x,-37,0,s<0?south[j]:['FRANCE','PUMPS','RUSSIA','AUSTRIA','BELGIUM','CANADA'][j],j+2)
  }
  for(const s of pair)for(const t of pair)for(let j=0;j<6;j++){
   const x=t*(49+j*56),y=s*162
   point=origin
   block(x,y,0,43,21,1.5,oak)
   block(x,y,1.5,34,13,3.4,iron)
   wheel(x+7,y-6*s,11,8.7,j%2?green:red)
   block(x+7,y,10.2,1.6,17,1.6,brass)
   block(x-8,y,4.9,11,8,6.2,j%2?bronze:iron)
   web([x-9,y-8*s,10],[x+7,y-8*s,8],.39,brass)
   block(x,s*89,0,41,25,1.54,oak)
   for(const u of pair){
    const a=x+8*u
    turn(a,s*89,[[1.54,5],[3,5,iron],[4,4,brass],[10+j,4,j%2?bronze:red],[12+j,0,iron]],8)
   }
   block(x,s*89,12+j,23,2,2,iron)
  }
 }
 flush()
}
