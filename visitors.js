// Anonymous visitors. P2-028, 076, 097, 103 and 111 show the changing
// silhouette of the crowd, parasols, straw hats, pairs and resting groups.
// Poses, hues, attendance and placement are illustrative. No photo cutouts.
// Feet, facing east at angle 0. Right is local +Z in Three.
function buildCourtVisitors({T,start,current,ft}){
 const pi=Math.PI,tau=2*pi,{sin,cos}=Math
 const people=[],meshes=[],groups=[],owners=new Map()
 // Paint generic facial features once. The rest of the sheet is white so
 // the same vertex-colour material also carries the clothing and props.
 const canvas=document.createElement('canvas')
 canvas.width=1024;canvas.height=512
 const c=canvas.getContext('2d')
 c.fillStyle='white';c.fillRect(0,0,1024,512)
 function stroke(path,color,width){
  c.strokeStyle=color;c.lineWidth=width;c.lineCap='round';c.stroke(new Path2D(path))
 }
 for(let j=0;j<4;j++){
  c.save();c.translate((j%2)*512+256,(j>>1)*224)
  c.fillStyle=j===2?'#76695b':'#483938'
  c.fill(new Path2D('M0 0H256V148Q195 180 123 137L88 116Q109 29 0 37Q-109 29 -88 116L-123 137Q-195 180 -256 148V0Z'))
  for(const sign of [-1,1]){
   c.save();c.scale(sign,1)
   stroke('M13 96Q28 84 48 94','#624639',j===0?4:6)
   stroke('M17 109Q28 103 40 108','#fffcee',8)
   stroke('M27 105L27 110','#35242a',9)
   stroke('M15 108Q26 98 43 108','#3f3031',3)
   stroke('M15 121Q36 125 48 120','#ffded7',6)
   stroke('M9 110Q8 125 12 135','#d9b5a4',3)
   c.restore()
  }
  stroke('M-10 138 Q0 144 10 138','#ac786b',4)
  stroke('M-18 158 Q0 169 18 158','#bb786d',6)
  stroke('M-18 158 Q0 161 18 158','#774749',3)
  if(j>1)for(const s of [-1,1]){
   c.save();c.scale(s,1)
   stroke('M0 147Q13 141 29 155 Q39 163 43 152',j===2?'#897665':'#443331',10)
   c.restore()
  }
  c.restore()
 }
 const map=new T.CanvasTexture(canvas)
 map.colorSpace=T.SRGBColorSpace;map.name='Illustrated features';map.anisotropy=4
 const cloth=new T.MeshStandardMaterial({name:'Visitors',map,vertexColors:true,roughness:.89,side:T.DoubleSide})
 const colors=new Map()
 function visitor(def,id){
  const {x,y,z=0,angle=0,pose='look',style='coat'}=def
  let seed=Math.imul(id+1,2654435761)
  const rnd=()=>((seed=(Math.imul(seed,1664525)+1013904223)>>>0)/4294967296)
  const choose=list=>list[Math.floor(rnd()*list.length)]
  const dress=style==='dress',sit=pose==='sit',walk=pose==='walk'
  const size=def.scale??(sit?1:dress ? .926+.066*rnd():.966+.078*rnd())
  const build=.88+.21*rnd(),turn=def.turn??(rnd()-.5)*(walk ? .51:1.05)
  const bow=pose==='guide' ? .31:pose==='point'?-.15:.09*(rnd()-.5)
  const shift=sit?-1.06:0,lean=sit ? .17:walk ? .08:(rnd()-.5)*.129
  const side=choose([1,-1]),stride=side*(walk ? .58:.128*rnd())
  const ivory=0xfff0d6,ink=0x2b2730,shoe=0x392823,brass=0xd6ad66
  const skin=def.skin??choose([0xd8996b,0xad6e4a,0x84503a,0xe6af89,0xcf9066,0xe1ab85,0xb87d58,0xe9ba99])
  const face=dress?0:choose([1,1,2,3,3]),hair=face===2?0x72675c:choose([0x4b3027,0x704633,0x352925])
  const dark=choose([0x293344,0x332f36,0x3c3533,0x493f41,0x2c3539,0x574f46,0x454452])
  const accent=choose([0x863f44,0x405366,0x793449,0x4c5958,0x8a643d,0x412d3d])
  const skirt=choose([dark,dark,dark,accent,0x4b5952,0x95876d,0xd8c8af])
  const top=dress?choose([skirt,skirt,0xeee1c9,ivory,0xd2c1a9,0xc6cccc]):choose([dark,dark,dark,dark,0xb3a58c,0x776457])
  const trouser=choose([top,dark,0x66615f,0x8e8379])
  const hat=choose([ink,dark,dark,0xe2c487,0xeed5a0,0xb29970])
  const pos=[],uv=[],rgb=[],tri=[]
  let head=false
  function point(a,b,d,color,tint=1,u=.5,v=.027){
   if(head){
    const h=b-5.08
    const f=a*cos(bow)+h*sin(bow)
    b=5.08+h*cos(bow)-a*sin(bow)
    a=lean+.035+f*cos(turn)+d*sin(turn)
    d=d*cos(turn)-f*sin(turn)
   }
   pos.push((x+(a*cos(angle)+d*sin(angle))*size)*ft,(z+b*size)*ft,
    (-y+(-a*sin(angle)+d*cos(angle))*size)*ft)
   if(!colors.has(color))colors.set(color,new T.Color(color))
   const col=colors.get(color)
   rgb.push(col.r*tint,col.g*tint,col.b*tint);uv.push(u,v)
   return pos.length/3-1
  }
  // Shape sections in order. The optional axis follows the elbow and
  // wrist. Most garments keep horizontal rings for a clean hanging hem.
  function shape(color,n,rows,mode=''){
   const m=pos.length/3,faceMap=mode==='face',pitch=faceMap?n+1:n
   for(const [j,[a,b,d,r,depth=r]] of rows.entries()){
    const prev=rows[Math.max(j-1,0)],next=rows[Math.min(j+1,rows.length-1)]
    const phi=mode==='arm'?Math.atan2(next[0]-prev[0],next[1]-prev[1]):0
    for(let k=0;k<pitch;k++){
     const t=tau*k/n-(faceMap?pi:0),h=depth*cos(t)
     const tint=mode==='fold'&&k%2 ? .72:mode==='silk'&&k%2 ? .81:1
     const u=faceMap?((face%2)*512+2+k*508/n)/1024:.5
     const v=faceMap?1-((face>>1)*224+[202,161,115,78,28,8][j])/512:.027
     const i=point(a+h*cos(phi),b-h*sin(phi),d+r*sin(t),color,tint,u,v)
     if(k===n)continue
     const l=i+1-(k+1===pitch?pitch:0)
     if(j)tri.push(i-pitch,i,l-pitch,i,l,l-pitch)
     if(k>0&&k<n-1&&(!j||j===rows.length-1)){
      if(!j)tri.push(m,i,l)
      else tri.push(i-k,l,i)
     }
    }
   }
  }
  function oval(color,x,y,z,w,h,d,n=6){
   shape(color,n,[[x,y-h,z,.36*d,.36*w],[x,y,z,d,w],[x,y+h,z,.38*d,.38*w]])
  }
  function patch(color,...p){
   const m=pos.length/3
   for(const q of p)point(...q,color)
   for(let j=2;j<p.length;j++)tri.push(m,m+j-1,m+j)
  }
  // The long ranks on special days use simpler silhouettes than the nearest
  // visitors. The seated launch passengers keep their full poses.
  if(def.distant){
   if(dress)shape(skirt,8,[[0,.09,0,.86,.83],[0,.3,0,.93,.8],[0,3.25,0,.4,.34]],'fold')
   else for(const s of [-1,1])shape(trouser,5,[[.13,0,.266*s,.21,.36],[0,.31,.25*s,.19],[0,2.7,.25*s,.24]])
   shape(top,7,[[0,dress?3:2.4,0,.53,.41],[0,4.34,0,.72,.39],[0,4.66,0,.25,.22]])
   for(const s of [-1,1])shape(top,4,[[.26,2.98,.57*s,.14],[.15,3.63,.68*s,.16],[0,4.45,.6*s,.22]])
   head=true
   oval(skin,0,5,0,.31,.4,.26)
   shape(hat,8,[[0,5.32,0,.58,.62],[0,5.4,0,.6,.62],[0,5.41,0,.34],[0,5.69,0,.29]])
   return {pos:new Float32Array(pos),uv:new Float32Array(uv),rgb:new Float32Array(rgb),tri:new Uint16Array(tri)}
  }
  const leg=.282*build
  for(const s of [-1,1]){
   const toe=sit?1.22+.12*s:stride*s
   const knee=sit?1.16:toe*.52+.11
   const d=leg*s
   if(!dress)shape(trouser,6,[[toe,sit ? .4:.16,d,.194,.235],[toe,sit ? .62:.37,d,.211,.23],
    [knee,1.62,d,.228,.27],[0,2.9+shift,d,sit ? .282:.173,sit ? .34:.187]])
   oval(shoe,toe+.147,sit ? .426:.139,d,.413,.131,.17,6)
  }
  if(dress){
   const rim=sit ? .371:.153
   const hem=sit ? .47:walk?-.17:-.11
   const depth=sit?1.23:walk?1.19:.93
   shape(skirt,16,[[hem,rim,0,.99,depth],[hem,rim+.28,0,1,depth],
    [sit ? .54:-.113,sit?1.66:1.49,0,.784,sit?1.01:.72],
    [sit ? .45:-.1,2.89+shift,0,.575,sit ? .92:.513],[0,3.4+shift,0,.395,.315]],'fold')
   shape(accent,16,[[hem,rim+.09,0,1.013,depth+.017],[hem,rim+.155,0,1.023,depth+.023]])
  }
  const width=build*(dress ? .48:.598)
  const trunk=dress?[[0,3.25,0,.395,.294],[0,3.47,0,.433,.32],[lean,4.08,0,width+.06,.41],
    [lean,4.49,0,.589,.327],[lean,4.69,0,.238,.214]]:
   [[sit ? .18:0,sit?2.78:2.43,0,width+.065,sit ? .6:.475],[0,3.46,0,width-.028,.374],
    [lean,4.27,0,.671,.395],[lean,4.5,0,.684,.313],[lean,4.66,0,.26,.22]]
  shape(top,10,trunk.map(([a,b,...q])=>[a,b+shift,...q]))
  if(dress)shape(accent,12,[[0,3.22+shift,0,.475,.428],[0,3.4+shift,0,.459,.359]])
  const high=4.6+shift
  shape(ivory,7,[[lean,high-.09,0,.27,.26],[lean,high+.19,0,.223,.213]])
  const front=lean+.406
  if(!dress)for(const s of [-1,1]){
   patch(ivory,[front,high-.67,0],[front+.01,high-.18,.18*s],[front,high-.18,0])
   patch(ink,[front+.022,high-.71,0],[front+.02,high-.25,.335*s],[front,high,.185*s])
  }
  for(const s of [-1,1])patch(accent,[front+.047,high-.22,0],[front+.016,high-.13,s*.157],[front+.04,high-.317,s*.164])
  if(!dress)for(let k=0;k<3;k++)oval(brass,.399+lean*(.418-.171*k),high-.83-k*.27,0,.026,.034,.032,4)
  // Paired gestures, guidebooks, canes and ribbed parasols.
  for(const s of [-1,1]){
   const a=s*side,arm=width+.114
   let elbow=[lean-.05,3.68+shift,s*arm],wrist=[.2,2.97+shift,s*(arm-.062)]
   if(walk){elbow[0]-=.192*a;wrist[0]-=.453*a}
   if(sit){elbow[0]=.19;wrist=[.831,2.104,s*.391]}
   if(pose==='guide')wrist=[.874,3.88,s*.42]
   if(a===1){
    if(pose==='parasol')wrist=[.587,4.07,s*.665]
    if(pose==='cane')wrist=[.679,2.985,s*.715]
    if(pose==='point'){
     elbow=[lean+.81,4.46,s*.74];wrist=[lean+1.617,4.657,s*.685]
    }
   }else if(!sit&&!walk&&pose!=='guide'&&id%3===0)wrist=[.49,3.52,s*.161]
   const shoulder=[lean,4.425+shift,s*(width+.016)]
   const mix=(u,v,t)=>u.map((x,i)=>x+(v[i]-x)*t)
   const puff=dress ? .294:.216
   shape(top,6,[[...mix(wrist,elbow,.084),.104],[...elbow,.156],[...mix(shoulder,elbow,.264),puff],
    [...shoulder,puff*.85],[lean,4.529+shift,s*(width-.056),.113]],'arm')
   shape(ivory,6,[[...wrist,.111],[...mix(wrist,elbow,.106),.111]],'arm')
   oval(skin,...mix(elbow,wrist,1.137),.14,.141,.095,5)
   if(a===1&&pose==='cane'){
    shape(shoe,5,[[.814,.003,s*.765,.033],[.76,1.3,s*.75,.04],[.73,3.04,s*.715,.043]])
    oval(brass,.733,3.04,s*.717,.137,.065,.056)
   }
   if(a===1&&pose==='parasol'){
    const canopy=choose([ink,dark,accent,0xe9dcc2])
    shape(shoe,5,[[.698,3.797,s*.665,.026],[.559,4.69,s*.659,.032],[.184,7.008,s*.64,.027]])
    shape(canopy,16,[[.303,6.13,s*.64,1.62],[.253,6.555,s*.64,1.218],[.188,6.886,s*.64,.062]],'silk')
    shape(accent,16,[[.314,6.079,s*.64,1.621],[.301,6.159,s*.64,1.616]])
    oval(brass,.179,7.02,s*.64,.058,.107,.058,5)
   }
   if(a===1&&pose==='point')shape(skin,4,[[lean+1.696,4.682,s*.685,.05],[lean+1.981,4.768,s*.68,.042]],'arm')
  }
  if(pose==='guide')for(const s of [-1,1]){
   const v=s*.469
   patch(ivory,[.86,3.781,0],[.841,3.813,v],[1.201,4.27,v],[1.188,4.19,0])
   for(let j=0;j<4;j++)patch(ink,[1.006+j*.046,3.951+j*.059,s*.072],
    [.99+j*.046,3.993+j*.059,s*.37],[1+j*.046,4.005+j*.059,s*.37],[1.017+j*.046,3.966+j*.059,s*.072])
  }
  // A turned head with a modeled nose, swept hair, brim and crown.
  head=true
  const base=pos.length
  shape(skin,12,[[.069,4.799,0,.14,.18],[.045,4.918,0,.217,.259],
   [.009,5.079,0,.263,.327],[0,5.238,0,.27,.336],[-.022,5.419,0,.244,.286],[-.04,5.54,0,.18,.167]],'face')
  patch(skin,[.311,5.185,0],[.414,5.011,0],[.32,4.994,.068])
  patch(skin,[.311,5.185,0],[.414,5.011,0],[.32,4.994,-.068])
  for(const s of [-1,1])oval(skin,-.03,5.056,s*.26,.057,.086,.042,4)
  if(dress)oval(hair,-.323,5.198,0,.166,.187,.192)
  const brim=dress ? .575:hat===ink ? .397:.511
  const round=hat===ink&&!dress
  shape(hat,10,[[0,5.325,0,brim,brim+.043],[0,5.364,0,brim,brim+.043],
   [-.02,5.378,0,.316,.362],[-.032,5.546,0,.304,.355],[-.038,round?5.707:5.64,0,round ? .167:.283,round ? .202:.331]])
  shape(accent,10,[[-.019,5.376,0,.326,.37],[-.029,5.481,0,.314,.366]])
  if(dress){
   oval(accent,-.201,5.496,.289,.164,.145,.116,5)
   oval(ivory,-.352,5.65,.197,.147,.171,.082,5)
  }
  if(sit)for(let i=base+1;i<pos.length;i+=3)pos[i]+=shift*size*ft
  return {pos:new Float32Array(pos),uv:new Float32Array(uv),rgb:new Float32Array(rgb),tri:new Uint16Array(tri)}
 }

 // Rebuild just one local mesh on an edit. No invisible vertices survive
 // in the export and raycasts use the same triangle ranges as the draw.
 function rebuild(group){
  const {mesh,members}=group
  const alive=members.filter(m=>m.info.visible)
  let n=0,count=0
  for(const {data} of alive){n+=data.pos.length/3;count+=data.tri.length}
  const xyz=new Float32Array(n*3),rgb=new Float32Array(n*3),uv=new Float32Array(n*2)
  const indices=n<65536?new Uint16Array(count):new Uint32Array(count)
  let v=0,k=0
  group.ranges=[]
  for(const {data,info} of alive){
   xyz.set(data.pos,v*3);rgb.set(data.rgb,v*3);uv.set(data.uv,v*2)
   for(const index of data.tri)indices[k++]=index+v
   v+=data.pos.length/3
   group.ranges.push([k/3,info])
  }
  const g=new T.BufferGeometry()
  g.setAttribute('position',new T.BufferAttribute(xyz,3))
  g.setAttribute('color',new T.BufferAttribute(rgb,3))
  g.setAttribute('uv',new T.BufferAttribute(uv,2))
  g.setIndex(new T.BufferAttribute(indices,1));g.computeVertexNormals()
  mesh.geometry.dispose()
  mesh.geometry=g;mesh.visible=alive.length>0
  // Pair IDs with exclusive triangle ends so a filmmaker can isolate
  // the same individuals from the exported indexed mesh without a rig.
  mesh.parent.userData.visitors=alive.map(({info})=>info.id)
  mesh.parent.userData.visitorFaceEnds=group.ranges.map(([end])=>end)
 }
 function add(name,area,refs,rows){
  start(name,refs)
  const mesh=new T.Mesh(new T.BufferGeometry(),cloth)
  mesh.name=name+'_Visitors'
  mesh.castShadow=mesh.receiveShadow=true
  current().userData.details='Interpretive visitor groups, poses and attire'
  current().add(mesh)
  const group={mesh,members:[]}
  meshes.push(mesh);groups.push(group)
  for(const row of rows){
   const i=people.length+1,id='V'+String(i).padStart(3,'0')
   const {x,y,z=0,pose='look',style='coat'}=row
   const label={look:'Sightseer',walk:'Strolling',sit:'Seated',point:'Pointing',guide:'Reading a guide',parasol:'Parasol',cane:'Walking stick'}[pose]
   const info={id,label,area,x,y,z,pose,style,visible:true}
   const member={info,group,data:visitor(row,i)}
   owners.set(id,member);people.push(info);group.members.push(member)
  }
  rebuild(group)
 }
 function pick(hit){
  const group=groups.find(g=>g.mesh===hit?.object)
  return group?.ranges.find(([last])=>last>hit.faceIndex)?.[1]??null
 }
 function set(id,visible){
  const m=owners.get(id)
  if(!m)return false
  if(m.info.visible!==visible){m.info.visible=visible;rebuild(m.group)}
  return visible
 }
 function toggle(id){return set(id,!owners.get(id)?.info.visible)}
 function setAll(visible){
  for(const g of groups)if(g.members.some(m=>m.info.visible!==visible)){
   for(const m of g.members)m.info.visible=visible
   rebuild(g)
  }
 }
 // The straight banks and bridge rails sit inside non-walkable margins.
 // Leave the principal camera axes open, including the line to Columbia.
 const refs=['BC-016','OV-017','P2-028','P2-076','P2-097','P2-103','P2-111']
 const clothes={p:'parasol',s:'sit',t:'point',c:'cane',w:'walk',g:'guide',l:'look'}
 function stand(rows,x,y,z,angle,spec,space=3.04){
  for(const [j,mark] of [...spec].entries()){
   const code=mark.toLowerCase(),side=(j-(spec.length-1)/2)*space
   const f=code==='s'?0:.64*sin(j*3.9+x+y)
   const yaw=code==='s' ? .05:code==='w' ? .108:.58
   rows.push({x:x+f*cos(angle)+side*sin(angle),y:y+f*sin(angle)-side*cos(angle),z,
    angle:angle+yaw*cos(y-x+1.74*j),pose:clothes[code],style:mark===code?'coat':'dress'})
  }
 }
 for(const s of [-1,1]){
  const rows=[],sign=s<0?'South':'North',a=-s*pi/2
  for(const [x,y,spec] of s<0?
    [[-392,155,'Ll'],[-366,158,'c'],[-310,156,'ltP'],[-240,156,'lg'],[-185,158,'PL'],
     [-80,156,'l'],[-24,157,'tcL'],[18,156,'P'],[106,157,'Gl'],[177,155,'L'],
     [245,157,'cLl'],[317,156,'Pt'],[365,158,'lL'],[421,156,'g'],[493,156,'Lcl']]:
    [[-375,156,'lGP'],[-288,155,'t'],[-222,157,'cl'],[-158,156,'LcP'],[-126,156,'l'],
     [-46,155,'tP'],[29,157,'lL'],[152,157,'gl'],[199,157,'P'],[274,158,'lLl'],
     [368,156,'ct'],[468,156,'Pgl']])stand(rows,x,y*s,0,a,spec)
  for(const [x,dir,spec] of [[-329,1,'wW'],[-96,-1,'w'],[156,1,'Ww'],[445,-1,'w']])
   stand(rows,x,157*s,0,dir>0?0:pi,spec,2.9)
  for(const [x,spec] of [[-302,'Ss'],[12,s<0?'s':'SS'],[138,'S'],[452,s<0?'sS':'s']])
   stand(rows,x,191.94*s,0,a,spec,2.91)
  add('Visitors_'+sign,sign+' promenade',refs,rows)
 }
 const bridge=[]
 for(const s of [-1,1]){
  for(const [x,spec] of [[-554,'Ll'],[-514,s<0?'cPt':'t'],[-472,'g'],[-429,'Pl']])
   stand(bridge,x,s*191,.36,-s*pi/2,spec)
  for(const [x,spec] of [[-547,'l'],[-452,'cL']])
   stand(bridge,x,s*286,.36,s*pi/2,spec)
 }
 add('Visitors_Bridges','Canal bridges',refs,bridge)
 const fountain=[],east=[]
 for(const [degrees,spec] of [[-54,'cP'],[-39,'t'],[-18,'lL'],[15,'tPc'],[28,'Gl'],[45,'l'],[64,'cLl']]){
  const a=degrees*pi/180
  stand(fountain,-680-85.3*cos(a),-85.3*sin(a),0,a,spec)
 }
 for(const [degrees,spec] of [[-83,'Pl'],[-68,'l'],[-51,'cg'],[-35,'Ltc'],[-11,'L'],
    [6,'lP'],[23,'t'],[45,'ll'],[51,'P'],[72,'tLc']]){
  const a=degrees*pi/180
  stand(east,530+156.5*cos(a),156.5*sin(a),0,a+pi,spec)
 }
 add('Visitors_Fountain','Columbian Fountain',refs,fountain)
 add('Visitors_Republic','Republic overlook',refs,east)
 // The Fine Arts landing's stone deck extends well beyond the walk.
 // Stand a little back from the shore, clear of the south-door axis.
 if(typeof FAIR!=='undefined'&&FAIR.grounds){
  const {routes,angle}=FAIR.grounds
  const [x,y]=routes.find(r=>r.name==='Fine Arts landing').points[1]
  const quay=[]
  for(const [u,v,bearing,spec] of [[-29,18,1.86,'Plt'],[27,14,1.14,'lG']])
   stand(quay,x+u*cos(angle)-v*sin(angle),y+u*sin(angle)+v*cos(angle),-.055,angle+bearing,spec)
  add('Visitors_Arts','Fine Arts landing',['OV-061','P2-059','P2-060','P2-076'],quay)
 }
 return {people,meshes,add,set,toggle,setAll,pick}
}
