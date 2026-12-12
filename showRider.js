// Mounted performers. A generic period parade study in local feet, forward
// +X, up +Y. One shared-material draw per mount with a separate skeleton.
// Wardrobe, horses and poses are illustrative, not identified participants.
const showLegs=[
 // Elbow or hip, carpus or hock, fetlock. The hind hock bends away from the knee.
 {upper:[1.58,3.39],lower:[1.77,1.73],foot:[1.60,.40]},
 {upper:[-1.58,3.61],lower:[-2.18,1.74],foot:[-1.91,.40]}
]
function makeShowRider(T,mats,style=0,wardrobe='review'){
 const id=Math.abs(Math.floor(Number(style)||0)),variant=id%4
 const draft=wardrobe==='draft'||wardrobe==='coach',red=wardrobe==='red'
 const habit=red||wardrobe==='women',courier=wardrobe==='courier'
 const buckskin=wardrobe==='race'&&id===0
 const root=new T.Group(),bones=[],lookup={},pos=[],col=[],indices=[],skin=[],mix=[]
 root.name='ParadePair'
 root.userData.wardrobe=wardrobe
 function bone(key,parent,x,y,z){
  const joint=new T.Bone()
  joint.name='Parade_'+key
  joint.userData.joint=key
  const base=lookup[parent]
  joint.position.set(x-(base?.x||0),y-(base?.y||0),z-(base?.z||0))
  if(base)base.joint.add(joint)
  lookup[key]={x,y,z,joint,index:bones.length}
  bones.push(joint)
 }
 bone('body',null,0,0,0)
 bone('neck','body',1.65,4.42,0)
 bone('tail','body',-2.32,4.27,0)
 bone('rider','body',-.19,4.86,0)
 const sides=[-1,1]
 const hide=red?[0xd9a247,0xe9bb63,0xdbaa5a,0xe0af46][variant]:
  [0x98512e,0x51352b,0xb6aaa0,0x743827,0x3c3330,0xb67a43][id%6]
 const mane=red?(id%3?0xf1d89e:0xd2aa74):[0x42261d,0x251c1b,0x685e59,0x2b1f1b,0x211d20,0xe1c899][id%6]
 const coat=red?0xc3212c:buckskin?0xc09153:habit?[0x3d3057,0x18495d,0x70273f,0x2c5344][variant]:
  [0x314461,0x54463b,0x7b3034,0x33544e][variant]
 const trousers=habit?coat:buckskin?0xab7643:[0xb79870,0x464143,0xc7b99d,0x434752][variant]
 const complexion=[0xc68861,0xa26040,0xcf9671,0xb7764d,0x976144][id%5]
 const hat=red?0x9b1821:habit?0x2e252d:[0xc49d69,0x302723,0x423e41,0xae885c][variant]
 const leather=0x422819,boot=0x271f1c,hoof=0x353231,brass=0xe7ba66
 const cream=0xe9dabc,shadow=0x271f1e,cloth=[0x953e32,0x27506e,0x365761,0x833f30][variant]
 const colors=new Map()
 let bind='body'
 function vertex(v,key,binding){
  if(!colors.has(key))colors.set(key,new T.Color(key))
  const c=colors.get(key)
  pos.push(v.x,v.y,v.z)
  col.push(c.r,c.g,c.b)
  if(Array.isArray(binding)){
   const [a,b,w]=binding
   skin.push(lookup[a].index,lookup[b].index,0,0)
   mix.push(1-w,w,0,0)
  }else{
   skin.push(lookup[binding].index,0,0,0)
   mix.push(1,0,0,0)
  }
 }
 // Swept, elliptical sections (xyz, lateral and depth radii, optional
 // attachment or two-joint blend). Parallel transport keeps limbs untwisted.
 function shape(key,n,p,axis=[0,0,1],horizontal=false){
  const m=pos.length/3,centers=p.map(([x,y,z])=>new T.Vector3(x,y,z))
  let u=new T.Vector3(...axis)
  p.forEach((row,j)=>{
   const t=horizontal?new T.Vector3(0,1,0):
    centers[Math.min(j+1,p.length-1)].clone().sub(centers[Math.max(0,j-1)]).normalize()
   u.addScaledVector(t,-u.dot(t))
   if(u.lengthSq()<.001)u.set(1,0,0).cross(t)
   if(u.lengthSq()<.001)u.set(0,1,0).cross(t)
   u.normalize()
   const v=t.clone().cross(u)
   const r=row[3],d=row[4]??r
   for(let i=0;i<n;i++){
    const a=i*2*Math.PI/n
    vertex(centers[j].clone().addScaledVector(u,r*Math.cos(a)).addScaledVector(v,d*Math.sin(a)),key,row[5]??bind)
    const k=m+j*n+i,l=m+j*n+(i+1)%n
    if(j)indices.push(k-n,l-n,k,l-n,l,k)
    if(i>0&&i<n-1){
     if(!j)indices.push(m,l,k)
     if(j===p.length-1)indices.push(m+j*n,k,l)
    }
   }
  })
 }
 function oval(key,x,y,z,w,h,d,n=6){
  shape(key,n,[[x,y-h,z,d*.32,w*.32],[x,y,z,d,w],[x,y+h,z,d*.39,w*.39]])
 }
 function strap(key,r,p,n=4){
  shape(key,n,p.map(([x,y,z,b])=>[x,y,z,r,r,b]))
 }
 // Barrel, croup, high withers and the sloping chest of a 15-hand horse.
 shape(hide,12,[[-2.63,3.92,0,.42,.46],[-2.38,3.96,0,.83,.81],
  [-1.85,3.94,0,.96,1],[-1.12,3.83,0,.88,.97],[-.36,3.72,0,.97,1.09],
  [.42,3.72,0,1,1.14],[1.12,3.91,0,.93,1.12],[1.67,3.99,0,.85,1.04],
  [2.11,4.01,0,.65,.79],[2.3,4.02,0,.32,.43]])
 bind='neck'
 shape(hide,10,[[1.24,4.04,0,.78,.92,'body'],[1.88,4.48,0,.81,1.02,['body','neck',.4]],
  [2.15,5.01,0,.7,.89],[2.33,5.51,0,.54,.73],[2.61,6.03,0,.42,.61],
  [2.87,6.21,0,.36,.45],[3.19,6.28,0,.25,.23]])
 shape(hide,10,[[2.76,6.23,0,.34,.39],[3.07,6.12,0,.48,.65],[3.42,5.94,0,.44,.55],
  [3.62,5.67,0,.35,.39],[3.92,5.27,0,.28,.26],[4.09,5.12,0,.25,.23]])
 shape(mane,8,[[3.88,5.29,0,.31,.27],[4.06,5.09,0,.35,.29],[4.23,4.95,0,.22,.16]])
 shape(mane,7,[[1.03,4.94,0,.16,.18,'body'],[1.56,5.29,0,.26,.23,['body','neck',.4]],
  [1.88,5.87,0,.24,.2],[2.29,6.41,0,.23,.19],[2.73,6.65,0,.21,.14],
  [3.12,6.66,0,.24,.13],[3.48,6.31,.06,.09,.07]])
 for(let i=0;i<6;i++){
  const x=1.46+i*.213,y=5.13+Math.sin(i*.266)*1.34
  shape(mane,5,[[x,y,-.08,.14,.21],[x+.19,y-.18,-.38,.16,.19],[x+.09,y-.49,-.5,.13,.17],
   [x-.07,y-.7,-.48,.029,.021]])
 }
 if(id%3!==1)strap(cream,id%2?.068:.11,[[3.49,6.32,0],[3.74,6.02,0],[3.91,5.72,0],[4.09,5.44,0]])
 for(const d of sides){
  shape(hide,6,[[2.91,6.43,d*.23,.128,.19],[2.91,6.73,d*.29,.107,.15],
   [3.02,7.04,d*.39,.024,.033]])
  oval(shadow,3.44,6.07,d*.427,.088,.073,.05)
  oval(cream,3.475,6.091,d*.467,.025,.022,.016,4)
  strap(mane,.024,[[3.345,6.11,d*.449],[3.414,6.161,d*.42],[3.51,6.145,d*.39]])
  oval(boot,4.1,5.19,d*.294,.075,.053,.041,5)
  // Cheekpiece, browband, noseband, bit rings and two slack reins.
  strap(leather,.047,[[2.77,6.52,d*.26],[3.08,6.12,d*.49],[3.59,5.72,d*.406],[4,5.11,d*.34]])
  strap(leather,.043,[[3.12,6.26,d*.48],[3.35,6.41,d*.37],[3.51,6.46,d*.24],[3.59,6.45,0]])
  strap(leather,.055,[[3.61,5.25,d*.17],[3.79,5.41,d*.34],[3.98,5.59,d*.21],[4.013,5.62,0]])
  strap(leather,.031,[[2.85,6.39,d*.326],[2.88,5.91,d*.5],[2.98,5.62,d*.46],[3.33,5.53,d*.15]])
  oval(brass,3.95,5.13,d*.355,.091,.096,.062,7)
  strap(brass,.017,Array.from({length:11},(_,j)=>[3.98+.128*Math.cos(.2*Math.PI*j),5.11+.128*Math.sin(.2*Math.PI*j),d*.398]))
  oval(brass,3.13,6.24,d*.5,.067,.067,.05)
  if(draft){
   shape(leather,7,[[3.12,5.89,d*.48,.04,.1],[3.2,6.12,d*.55,.071,.213],[3.17,6.28,d*.54,.036,.154]])
   oval(brass,3.19,6.11,d*.626,.053,.054,.032)
  }else strap(leather,.026,[[3.95,5.14,d*.39],[3.28,5.07,d*.49],[2.44,5.12,d*.74,['neck','rider',.29]],
   [1.77,5.31,d*.76,['neck','rider',.54]],[1.22,5.63,d*.42,['neck','rider',.78]],[.97,5.86,d*.24,'rider']])
 }
 bind='tail'
 shape(mane,8,[[-2.21,4.46,0,.19,.19,'body'],[-2.61,4.39,0,.25,.28],[-2.93,4.03,0,.25,.26],
  [-3.02,3.4,0,.27,.24],[-3.15,2.55,0,.31,.31],[-3.37,1.91,0,.28,.23],[-3.74,1.34,0,.045,.06]])
 for(const d of sides)shape(mane,5,[[-2.75,4.31,d*.12,.11],[-2.94,3.63,d*.236,.14],
  [-3.05,2.83,d*.25,.13],[-3.09,2.15,d*.23,.12],[-3.42,1.58,d*.16,.02]])
 for(const d of sides)for(let i=0;i<2;i++){
  const {upper,lower,foot}=showLegs[i],z=.54*d
  const key=(i?'hind':'fore')+(d>0?'R':'L'),k=key+'Lower',h=key+'Hoof'
  bone(key,'body',...upper,z)
  bone(k,key,...lower,z)
  bone(h,k,...foot,z)
  const half=[key,k,.5],halfHoof=[k,h,.52]
  bind=key
  if(i){
   shape(hide,8,[[-1.81,4.55,z,.32,.52,'body'],[-1.84,4.06,z,.48,.82,['body',key,.16]],
    [-1.66,3.46,z,.44,.78,['body',key,.54]],[-1.53,2.97,z,.34,.49],
    [-1.8,2.51,z,.27,.34],[-2.12,1.97,z,.177,.22],[-2.18,1.74,z,.17,.21,half],
    [-2.14,1.51,z,.129,.14,k]])
  }else{
   shape(hide,8,[[1.41,4.53,z,.27,.44,'body'],[1.66,3.97,z,.42,.59,['body',key,.13]],
    [1.56,3.43,z,.38,.49,['body',key,.51]],[1.59,2.96,z,.27,.32],
    [1.66,2.5,z,.22,.242],[1.75,1.96,z,.137,.159],[1.77,1.73,z,.169,.18,half],
    [1.74,1.51,z,.127,.13,k]])
  }
  bind=k
  const x=foot[0],sock=(id+i+(d>0?1:0))%3!==0
  shape(mane,7,[[lower[0],lower[1]-.07,z,.143,.15,half],[i?-2.14:1.74,1.5,z,.13,.133],
   [x+(i?-.08:.06),.9,z,.104,.12],[x,.51,z,.11,.125]])
  shape(sock?cream:mane,7,[[x+(i?-.072:.054),.85,z,.115,.128],[x,.46,z,.16,.17,halfHoof],
   [x+.066,.28,z,.14,.14,h],[x+.13,.18,z,.15,.18,h]])
  bind=h
  shape(hoof,8,[[x+.1,.23,z,.158,.173],[x+.163,.079,z,.215,.264],[x+.163,0,z,.213,.258]])
 }
 bind='body'
 if(draft){
  // Padded collar, metal hames, shaft loops and breeching. The vehicle
  // owns the shafts and driver lines so there are no disembodied reins.
  for(const d of sides){
   const collar=[[1.57,5.33,0],[1.79,5.11,.57*d],[2.07,4.66,.82*d],[2.30,4.08,.75*d],
    [2.27,3.64,.45*d],[2.24,3.5,0]]
   strap(boot,.169,collar,8)
   strap(0x965938,.063,collar.map(([x,y,z])=>[x+.111,y+.082,z+d*.05]),5)
   strap(brass,.046,[[1.57,5.59,.29*d],[1.8,5.18,.7*d],[2.07,4.67,.99*d],
    [2.34,4.01,.88*d],[2.42,3.68,.55*d]],6)
   oval(brass,1.57,5.6,.29*d,.084,.108,.084)
   strap(leather,.111,[[.34,4.97,0],[.34,4.72,.74*d],[.34,4.25,1.01*d],
    [.32,3.56,1.05*d],[.29,2.91,.72*d],[.29,2.59,0]],6)
   strap(leather,.073,[[-2.76,3.68,0],[-2.55,3.62,.67*d],[-2.09,3.58,.99*d],
    [-1.16,3.48,1.05*d],[.33,3.55,1.134*d],[2.25,4.01,.93*d]],6)
   strap(leather,.065,[[-1.86,4.96,0],[-1.9,4.7,.68*d],[-1.96,4.23,.92*d],[-2.08,3.56,1.01*d]])
   for(const [x,y] of [[.34,3.62],[2.22,4.07],[-2.06,3.57]]){
    oval(brass,x,y,d*(x>2?.96:1.07),.105,.096,.1)
   }
   strap(leather,.049,Array.from({length:11},(_,j)=>[.34,3.43+.26*Math.cos(.2*Math.PI*j),d*(1.26+.22*Math.sin(.2*Math.PI*j))]))
  }
 }else{
 // Blanket, leather seat, raised cantle and pommel.
 shape(cloth,10,[[-1.37,4.41,0,.81,.24],[-1.19,4.46,0,1,.37],
  [.63,4.44,0,1.05,.49],[.88,4.47,0,.9,.31]])
 shape(leather,9,[[-1.14,4.92,0,.57,.22],[-.93,4.84,0,.76,.25],[-.16,4.82,0,.67,.15],
  [.49,4.92,0,.72,.23],[.74,5.04,0,.52,.15]])
 shape(leather,7,[[.52,5.04,0,.14],[.55,5.31,0,.085],[.53,5.35,0,.14]])
 for(const d of sides){
  const z=d
  strap(leather,.101,[[.73,4.69,.69*z],[.7,4.21,.97*z],[.68,3.53,1.01*z],[.66,2.92,.71*z],[.66,2.66,0]],6)
  shape(cloth,10,[[-.44,4.55,.79*z,.144,.82],[-.42,4.29,.951*z,.123,.95],
   [-.43,3.94,.991*z,.098,.94],[-.39,3.75,1.001*z,.078,.89]])
  strap(brass,.032,[[-1.335,4.29,1.018*z],[-1.29,3.96,1.05*z],[-1.2,3.84,1.056*z],
   [-.66,3.82,1.093*z],[.22,3.816,1.076*z]])
  if(!habit&&!courier){
   shape(leather,7,[[-.915,4.59,.979*z,.12,.311],[-.896,4.38,1.047*z,.172,.367],
    [-.87,4.04,1.073*z,.126,.309],[-.875,3.982,1.054*z,.074,.261]])
   strap(boot,.044,[[-.89,4.53,1.135*z],[-.89,4.31,1.219*z],[-.89,4.1,1.179*z]])
   oval(brass,-.89,4.263,1.249*z,.073,.065,.04)
  }
  if(courier){
   // Paired leather pockets hang from the mail carrier's saddle cover.
   for(const [x,width,y] of [[-1.23,.54,4.19],[.96,.32,4.26]]){
    shape(0x6c3923,8,[[x,y-.58,.956*z,.14,width*.79],[x,y-.49,1.04*z,.21,width],
     [x,y+.36,1.024*z,.23,width],[x,y+.49,.967*z,.21,width*.89]])
    shape(0x915030,7,[[x,y-.16,1.259*z,.048,width*.29],[x,y+.046,1.264*z,.063,width*.93],
     [x,y+.36,1.213*z,.076,width*.96],[x,y+.48,1.045*z,.071,width*.96]])
    strap(leather,.041,[[x,y-.42,1.264*z],[x,y+.11,1.339*z],[x,y+.41,1.27*z]])
    oval(brass,x,y-.06,1.333*z,.092,.066,.027)
   }
  }
  strap(leather,.047,[[.58,4.57,.87*z],[.37,3.67,1.08*z],[.23,2.86,1.11*z]])
  // Boots, breeches and stirrup irons stay planted while the rider rises.
  shape(trousers,8,[[-.42,5.12,.2*z,.34,.34,'rider'],[-.11,4.81,.69*z,.33,.34,['rider','body',.36]],
   [.33,4.29,1.01*z,.25,.3,['rider','body',.78]],[.52,3.87,1.1*z,.21,.23],[.4,3.62,1.13*z,.19,.19]],[1,0,0])
  shape(boot,7,[[.48,3.84,1.12*z,.236,.25],[.38,3.48,1.14*z,.195,.23],[.19,2.83,1.16*z,.151,.17],
   [.19,2.64,1.16*z,.14,.17]])
  shape(boot,7,[[.05,2.61,1.16*z,.14,.128],[.34,2.65,1.16*z,.167,.151],[.78,2.69,1.16*z,.129,.09]])
  strap(brass,.037,[[.23,3.02,1.03*z],[.41,2.8,.97*z],[.44,2.49,.99*z],[.44,2.49,1.37*z],[.34,2.87,1.37*z],[.23,3.02,1.03*z]])
 }
 if(habit){
  // Split riding habit draped over the knees. Weights at the waist follow
  // the rider's rise. The hem is anchored to the saddle above the boot.
  for(const d of sides){
   shape(coat,12,[[-.46,2.96,1.212*d,.302,1.274],[-.31,3.47,1.212*d,.316,1.224],
    [-.171,4.1,1.093*d,.38,1.09],[-.32,4.82,.739*d,.387,.806,['body','rider',.49]],
    [-.39,5.31,.34*d,.243,.48,'rider']],[0,0,1],true)
   strap(red?0xf8cf93:0xaca087,.033,Array.from({length:7},(_,i)=>{
    const t=Math.PI*i/6
    return [-.434+1.264*Math.cos(t),3.053,(1.213+.32*Math.sin(t))*d]
   }))
   for(const i of [-1,0,1])strap(coat,.061,[[-.433+.624*i,3.08,(1.51-.045*i*i)*d],
    [-.31+.55*i,3.47,(1.52-.042*i*i)*d],[-.171+.48*i,4.1,(1.46-.048*i*i)*d],[-.23+.26*i,4.57,1.19*d]])
  }
 }
 bind='rider'
 shape(coat,10,[[-.41,4.94,0,.49,.4],[-.36,5.25,0,.48,.43],[-.27,5.72,0,.44,.35],
  [-.22,6.26,0,.61,.41],[-.21,6.77,0,.69,.4],[-.22,6.93,0,.44,.3]])
 shape(leather,9,[[-.29,5.59,0,.466,.393],[-.28,5.74,0,.455,.377]])
 oval(brass,.102,5.68,0,.034,.072,.115)
 shape(cream,8,[[-.2,6.76,0,.41,.333],[-.18,6.99,0,.274,.22]])
 strap(cream,.078,[[.086,6.93,0],[.207,6.64,0],[.189,6.32,0]])
 oval(cloth,.16,6.83,0,.093,.088,.156)
 for(let j=0;j<4;j++)oval(brass,.144+.018*j,5.865+.172*j,0,.04,.036,.037,5)
 for(const d of sides){
  shape(coat,7,[[-.24,6.69,d*.498,.249,.227],[-.19,6.5,d*.625,.238,.242],
   [.04,5.97,d*.657,.191,.207],[.38,5.88,d*.524,.183,.191],[.8,5.91,d*.31,.133,.138]])
  shape(cream,6,[[.77,5.91,d*.34,.145,.143],[.98,5.87,d*.235,.123,.129],[1.106,5.84,d*.194,.079,.098]])
  shape(brass,7,[[.682,5.899,d*.371,.162,.162],[.729,5.904,d*.348,.155,.154]])
  strap(cream,.014,[[-.571,5.99,.24*d],[-.59,6.46,.287*d],[-.537,6.76,.346*d]])
  strap(brass,.026,[[.051,6.84,d*.32],[.188,6.53,d*.187],[.163,6.04,d*.063]])
 }
 shape(complexion,9,[[-.19,6.89,0,.182,.166],[-.176,7.14,0,.2,.176],[-.062,7.15,0,.183,.21],
  [-.115,7.43,0,.281,.329],[-.144,7.73,0,.289,.328],[-.13,7.92,0,.183,.183]])
 shape(complexion,5,[[.175,7.55,0,.051,.048],[.253,7.37,0,.06,.049]])
 strap(0x803e32,.013,[[.137,7.274,-.073],[.162,7.263,0],[.137,7.274,.073]])
 shape(shadow,8,[[-.341,7.27,0,.167,.111],[-.268,7.53,0,.297,.202],[-.18,7.81,0,.308,.288]])
 if(habit){
  oval(shadow,-.477,7.361,0,.179,.206,.224,8)
  strap(coat,.048,[[-.52,7.41,.094],[-.69,7.22,.085],[-.824,7.167,.05]])
 }
 if(buckskin){
  for(const d of sides){
   strap(0x8d6038,.041,[[-.48,6.78,d*.284],[-.16,6.96,d*.412],[.024,6.8,d*.34]])
   for(let i=0;i<5;i++)strap(0xb17b43,.026,[[-.39+.052*i,6.65,.693*d],[-.473+.047*i,6.29,.751*d]])
  }
 }
 for(const d of sides){
  oval(complexion,-.137,7.396,.278*d,.058,.093,.045,5)
  oval(shadow,.163,7.516,.13*d,.016,.024,.054,5)
  strap(shadow,.015,[[.198,7.565,.054*d],[.145,7.59,.161*d],[.098,7.572,.197*d]])
 }
 // Curled felt brims, blocked crowns and contrasting hatbands.
 const w=habit?.52:variant===1?.44:.674
 const brimStart=pos.length
 shape(hat,16,[[-.145,7.64,0,w,w+.1],[-.145,7.704,0,w,w+.1]])
 if(variant!==1)for(let j=brimStart;j<pos.length;j+=3)
  pos[j+1]+=.148*(pos[j+2]/w)**4-.065*(pos[j]+.145)
 shape(hat,11,[[-.149,7.68,0,.361,.417],[-.162,7.94,0,.326,.393],
  [-.184,variant===1?8.17:8.083,0,variant===1?.23:.297,variant===1?.26:.351]])
 shape(variant===1?brass:leather,11,[[-.149,7.708,0,.374,.424],[-.157,7.797,0,.36,.419]])
 }
 const geometry=new T.BufferGeometry()
 geometry.setAttribute('position',new T.Float32BufferAttribute(pos,3))
 geometry.setAttribute('color',new T.Float32BufferAttribute(col,3))
 geometry.setAttribute('skinIndex',new T.Uint16BufferAttribute(skin,4))
 geometry.setAttribute('skinWeight',new T.Float32BufferAttribute(mix,4))
 geometry.setIndex(indices)
 geometry.computeVertexNormals()
 const material=makeShowRider.material??=new T.MeshStandardMaterial({vertexColors:true,roughness:.82,name:'Parade cloth and leather'})
 const mesh=new T.SkinnedMesh(geometry,material)
 mesh.name='HorseAndRider'
 mesh.castShadow=mesh.receiveShadow=true
 root.add(mesh)
 mesh.add(bones[0])
 mesh.updateMatrixWorld(true)
 mesh.bind(new T.Skeleton(bones))
 if(red)mesh.scale.setScalar(.94)
 mesh.computeBoundingSphere()
 mesh.boundingSphere.radius+=1.65
 poseShowRider(root,0)
 return root
}

// Three's standard clone keeps the original skeleton. Bind the new joints
// to the same rest matrices so clones can be posed and exported separately.
function cloneShowRider(group){
 const copy=group.clone(true),src=group.children[0],dst=copy.children[0]
 const names={}
 dst.traverse(j=>{if(j.isBone)names[j.userData.joint]=j})
 const skeleton=src.skeleton.clone()
 skeleton.bones=src.skeleton.bones.map(j=>names[j.userData.joint])
 dst.bind(skeleton,src.bindMatrix)
 return copy
}

// 5.12 ft forward per cycle. Linear stance sweep, then a cubic recovery whose
// endpoint velocities match ground speed. Phase is absolute, in radians.
function poseShowRider(group,phase,step=1){
 const bones=group.children[0].skeleton.bones
 const joints={}
 for(const b of bones)joints[b.userData.joint]=b
 const pi=Math.PI,cos=Math.cos,sin=Math.sin
 const lift=step*(-.087-.094*cos(2*phase))
 joints.body.position.y=lift
 joints.neck.rotation.z=.041*cos(2*phase-.56)
 joints.tail.rotation.set(.08*sin(phase),.118*sin(phase-.42),-.054+.072*cos(2*phase))
 joints.rider.position.y=4.86+.073*(1+sin(2*phase-.46))
 joints.rider.rotation.set(.021*sin(phase),.021*cos(phase),-.035+.037*sin(phase*2+.9))
 for(const d of [-1,1])for(let i=0;i<2;i++){
  const key=(i?'hind':'fore')+(d>0?'R':'L')
  const p=((phase/pi+((d>0?1:0)+i))%2+2)%2,t=p-1
  const rise=p>1?step*sin(pi*t)**2:0
  const reach=step*1.28/group.children[0].scale.x*(p<=1?1-2*p:-1-2*t+12*t*t-8*t*t*t)+(i?.31:-.27)*rise
  const {upper:a,lower:b,foot:c}=showLegs[i]
  const [hip,knee,hoof]=[joints[key],joints[key+'Lower'],joints[key+'Hoof']]
  hip.position.set(a[0]+reach*.34,a[1],.54*d)
  const x=c[0]+reach-hip.position.x,y=c[1]+(i?.65:.89)*rise-a[1]-lift
  const u=Math.hypot(a[0]-b[0],a[1]-b[1]),v=Math.hypot(b[0]-c[0],b[1]-c[1]),w=Math.hypot(x,y)
  const alpha=Math.acos(Math.max(-1,Math.min(1,(u*u+w*w-v*v)/(2*u*w))))
  const theta=Math.atan2(y,x)+(i?-alpha:alpha)
  const phi=Math.atan2(y-u*sin(theta),x-u*cos(theta))
  const upper=theta-Math.atan2(b[1]-a[1],b[0]-a[0])
  const lower=phi-Math.atan2(c[1]-b[1],c[0]-b[0])
  hip.rotation.z=upper
  knee.rotation.z=lower-upper
  hoof.rotation.z=-lower-(i?.61:.88)*rise*(1-.57*t)
 }
 return group
}

// A four-beat running gait with a gathered suspension. The leading hind
// and fore legs land after the trailing legs on their respective beats.
// Cover 13.5 ft per 2π of phase. At 27 ft/s this is two strides per second.
function poseCanter(group,phase){
 const mesh=group.children[0],joints={}
 for(const bone of mesh.skeleton.bones)joints[bone.userData.joint]=bone
 const cycle=phase/(2*Math.PI),stride=13.5/mesh.scale.x,stance=.224
 const {sin,cos}=Math
 const suspension=Math.max(0,cos(phase+.95))**2
 const lift=-.172+.378*suspension-.07*sin(phase-.61)
 joints.body.position.y=lift
 joints.neck.rotation.z=-.123+.092*cos(phase-1.09)
 joints.tail.rotation.set(.087*sin(phase),.125*sin(phase+.22),-.58+.109*cos(phase-.39))
 joints.rider.position.y=4.86+.12*(1+sin(phase-1.28))
 joints.rider.rotation.set(.041*sin(phase),.037*cos(phase),-.339+.087*sin(phase+.31))
 for(const d of [-1,1])for(let i=0;i<2;i++){
  const key=(i?'hind':'fore')+(d>0?'R':'L'),a=joints[key],b=joints[key+'Lower'],c=joints[key+'Hoof']
  const delay=(i?0:.354)+(d>0?.13:0),p=cycle-delay-Math.floor(cycle-delay)
  const t=Math.max(0,(p-stance)/(1-stance)),flex=sin(Math.PI*t)**1.36
  const half=stride*stance*.5
  // Cubic recovery matches speed at both ground contacts.
  const x=p<=stance?half-stride*p:
   half*(2*t*t*(3-2*t)-1)-stride*(1-stance)*t*(1-t)*(1-2*t)+(i?.58:-.54)*flex
  const {upper:A,lower:B,foot:C}=showLegs[i]
  const u=Math.hypot(B[0]-A[0],B[1]-A[1]),v=Math.hypot(C[0]-B[0],C[1]-B[1])
  const height=C[1]-lift+flex*(i?1.21:1.54)
  // Small scapular glide and spreading hindquarters let the legs pass
  // one another in suspension without stretching the lower limb.
  a.position.x=A[0]+x*(i?.275:.313)
  a.position.z=d*(.54+(i?.294:0)*suspension)
  const dx=C[0]+x-a.position.x
  a.position.y=Math.min(A[1],height+Math.sqrt((u+v-.013)**2-dx*dx))
  const dy=height-a.position.y,w=Math.hypot(dx,dy)
  const alpha=Math.acos(Math.min(1,Math.max(-1,(u*u+w*w-v*v)/(2*u*w))))
  const theta=Math.atan2(dy,dx)+(i?-alpha:alpha)
  const phi=Math.atan2(dy-u*sin(theta),dx-u*cos(theta))
  const upper=theta-Math.atan2(B[1]-A[1],B[0]-A[0])
  const lower=phi-Math.atan2(C[1]-B[1],C[0]-B[0])
  a.rotation.z=upper
  b.rotation.z=lower-upper
  c.rotation.z=-lower-(i?.84:1.18)*flex*(1.26-t)
 }
 return group
}
