// Named days are playable snapshots. All other geography uses the summer model.
// Positions are camera compositions in feet, not archival calibrations.
function planFairDays(fair){
 const {phases}=fair.history,normal=phases.find(p=>p.id==='fair')
 const lot=name=>{
  const [,x,y,,,angle]=fair.grounds.lots.find(l=>l[0]===name)
  const at=hallFrame({x,y,angle})
  return (u,v,h)=>[...at(u,v),h]
 }
 const il=lot('Illinois'),festival=lot('Choral Building')
 const days=[]
 function day(id,date,title,description,records,eye,target,vfov){
  const plate=fair.photos.find(p=>p.id===records[0])
  days.push({id,date:date+' 1893',title,description,source:plate.credit,url:plate.record,records,
   special:true,view:{eye,target,vfov}})
 }
 day('opening-day','May 1','Opening Day',
  'From the platform at Administration, President Cleveland set the fair in motion. Flags unfurled and fountains played. The platform, seating and crowd are reconstructed. The finished Ferris wheel is hidden for this early date.',
  ['DAY-BF96','DAY-BF97','P2-023'],[-773,-64,21],[-912,0,25],45)
 day('independence-day','July 4','Independence Day',
  'At noon two standards opened east of Administration as the crowd sang “The Star-Spangled Banner.” Bancroft describes a peace banner and a worn flag with twelve stars. The designs and placement here are estimates.',
  ['DAY-BF968','P2-023'],[-755,75,31],[-888,0,46],53)
 day('illinois-day','August 24','Illinois Day',
  'Flags and streamers covered the Illinois Building. Red, white and blue drapery hung from its balconies. The reviewing stand faced the parade. The decorations here follow Bancroft’s written account.',
  ['DAY-BF808','P2-047'],il(58,-277,25),il(-25,-68,38),48)
 day('douglass-day','August 25','“Colored American Day”',
  'Black families gathered outside Festival Hall in the morning. Frederick Douglass spoke in the afternoon and Joseph Douglass played violin. The title follows the 1893 programme. The crowd represents the gathering, with no named likenesses.',
  ['DAY-TRIB','M1'],festival(83,-152,14),festival(1,-90,15),49)
 day('chicago-day','October 9','Chicago Day',
  'Plate 18 shows crowds lining the Agriculture terrace, flags above the façade and a launch beneath a striped canopy. The model samples the crowd and estimates the boat’s position. See the Grand Plaza and Manufactures in Photos.',
  ['BC-018','DAY-DC304','DAY-DC98','BC-032','DAY-BF809','DAY-BF808'],[147,66,5],[95,-284,41],36)
 day('marine-day','October 25','Marine Day',
  'A four-division flotilla circled Wooded Island and passed through the Grand Basin. Bancroft lists launches, rowboats and gondolas. This still arrangement samples those craft. The launch design comes from the Chicago Day photograph.',
  ['DAY-BF969','DAY-BF970','BC-018'],[120,116,20],[8,-13,-1],41)
 // The undated summer visit remains the default between opening and July 4.
 phases.splice(phases.indexOf(normal),1,days[0],normal,...days.slice(1))
 for(const [i,p] of days.entries()){
  p.camera='C'+(11+i)
  fair.detailViews.push({id:p.camera,label:p.title+' · '+p.date.slice(0,-5),...p.view,records:p.records,description:p.description,day:p.id})
 }
}
planFairDays(FAIR)

function buildFairDays(kit,visitors){
 const {T,put,box,drum,rod,mats,start,current}=kit
 const pi=Math.PI,tau=2*pi,{sin,cos}=Math
 const info=id=>FAIR.history.phases.find(p=>p.id===id)
 function group(name,ids){
  const refs=[...new Set(ids.flatMap(d=>info(d).records))]
  start('Occasion_'+name,refs)
  current().userData.fairDays=ids
  current().userData.details='Interpretation of a dated view or contemporary description. Dimensions estimated.'
  current().visible=false
 }
 function guests(name,ids,rows){
  for(const row of rows)if(row.pose!=='sit'){row.distant=true;row.pose='look'}
  visitors.add('Occasion_'+ids.join('_')+'_visitors',name,[...new Set(ids.flatMap(d=>info(d).records))],rows)
  const g=current()
  g.userData.fairDays=ids
  g.visible=false
  for(const p of visitors.people.slice(-rows.length))p.fairDays=ids
 }
 // Small folds give the cloth an actual silhouette above the cornices.
 function standard(key,stars){
  const sheet=document.createElement('canvas')
  sheet.width=512;sheet.height=288
  const ctx=sheet.getContext('2d')
  ctx.fillStyle='#fff4da';ctx.fillRect(0,0,512,288)
  ctx.fillStyle='#ab343c'
  for(let i=0;i<13;i+=2)ctx.fillRect(0,i*288/13,512,288/13+.5)
  ctx.fillStyle='#263b5c';ctx.fillRect(0,0,209,155)
  ctx.fillStyle='#fff7de'
  // The field of the older flag is described in DAY-BF968. Its star
  // arrangement is unknown. The ordinary 1893 flag has 44 stars.
  function star(x,y,r){
   ctx.beginPath()
   for(let k=0;k<10;k++){
    const size=k%2?r*.4:r
    ctx.lineTo(x+size*sin(pi*k/5),y+size*cos(pi*k/5+pi))
   }
   ctx.closePath();ctx.fill()
  }
  if(stars===12){
   for(let i=0;i<12;i++)star(104+57*sin(i*tau/12),77+57*cos(i*tau/12),11)
  }else for(let j=0;j<6;j++){
   const n=j===0||j===5?8:7
   for(let i=0;i<n;i++)star((i+.5)*209/n,(j+.5)*155/6,9)
  }
  const tex=new T.CanvasTexture(sheet)
  tex.colorSpace=T.SRGBColorSpace
  mats[key]=new T.MeshStandardMaterial({name:key,map:tex,roughness:.88,side:T.DoubleSide})
 }
 standard('flag1893',44)
 standard('flagJuly',12)
 for(const [k,v] of [['scarlet',0xa33639],['navyCloth',0x213d60],['boatPaint',0x153d38]]){
  mats[k]=new T.MeshStandardMaterial({name:k,color:v,roughness:.8,side:T.DoubleSide})
 }
 function flag(x,y,z,height,length,angle=.1,material='flag1893'){
  const r=Math.max(.048,height*.005)
  drum(x,y,z,r,height,'bronze',r*.66,7)
  put(new T.SphereGeometry(r*1.8,7,4),x,y,z+height,'gilt')
  const g=new T.PlaneGeometry(length,length*.56,16,4),p=g.attributes.position
  for(let i=0;i<p.count;i++){
   const u=Math.max(0,p.getX(i)/length+.5),v=p.getY(i)/length
   p.setXYZ(i,length*u,length*(v-u*.125+.04*sin(9*u)*u),length*(.058*sin(u*10+v+sin(x))*Math.sqrt(u)))
  }
  g.computeVertexNormals()
  put(g,x,y,z+height-.33*length,material,angle)
 }
 function bunting(at,count,space,z,depth){
  for(let k=0;k<count;k++){
   let last
   for(let j=0;j<=12;j++){
    const a=pi*j/12,p=at(space*(k-(count-1)/2-.5*cos(a)),0)
    const h=z-depth*sin(a)
    if(last)for(const [i,key] of ['scarlet','fabric','navyCloth'].entries())
     rod(...last[0],last[1]-i*.78,...p,h-i*.78,.5,.5,key)
    last=[p,h]
   }
  }
 }
 let seed=808
 const rand=()=>((seed=(1664525*seed+1013904223)>>>0)/4294967296)
 function line(rows,at,angle,x,y,n,space=2.8,skin){
  for(let j=0;j<n;j++){
   const [e,b]=at(x+(j-(n-1)/2)*space,y+rand()*.84)
   rows.push({x:e,y:b,angle:angle+rand()*.65-.32,style:rand()<.5?'coat':'dress',
    pose:rand()<.09?'point':rand()<.13?'guide':'look',skin:skin&&rand()<.88?skin[Math.floor(rand()*skin.length)]:undefined})
  }
 }
 const plaza=['opening-day','independence-day']
 group('Opening',['opening-day'])
 const platform=[]
 // Leave the walk down the middle of the plaza clear.
 for(const s of [-1,1]){
  box(-896,s*37,0,23,46,4.6,'oak')
  box(-896,s*37,4.6,24,47,.42,'planks')
  for(let j=0;j<8;j++)box(-884+j*.15,s*(63-j*.8),0,10,1.3,.61*(j+1),'oak')
  for(let j=0;j<4;j++)for(let i=0;i<10;i++){
   const x=-889-j*4,y=s*(17+4*i)
   box(x,y,5,1.65,1.92,1.48,'umber')
   box(x-.72,y,6.4,.23,1.92,1.7,'wine')
   if(j<2&&(i+j)%5!==0)platform.push({x,y,z:5,angle:0,pose:'sit',style:i%4?'coat':'dress'})
  }
  bunting((u,v)=>[-883+v,37*s+u],4,11.3,4.6,2.45)
  flag(-899,s*64,0,42,14,.95)
 }
 guests('Opening platform',['opening-day'],platform)
 group('Independence',['independence-day'])
 for(const s of [-1,1])flag(-877,s*41,0,87,36,1.12,s>0?'fabric':'flagJuly')
 const audience=[]
 for(const s of [-1,1])for(let i=0;i<3;i++)line(audience,(u,v)=>[v,u],pi,s*29,-867+i*4,13)
 guests('Grand Plaza',plaza,audience)
 const lot=name=>{
  const [,x,y,,,angle]=FAIR.grounds.lots.find(r=>r[0]===name)
  return {a:angle,at:hallFrame({x,y,angle})}
 }
 const il=lot('Illinois'),drape=['illinois-day','chicago-day']
 group('Illinois',drape)
 for(const s of [-1,1]){
  bunting((x,y)=>il.at(x+141*s,y-59),8,18,40,6.8)
  for(let j=0;j<5;j++)flag(...il.at((71+33*j)*s,-55),45,21,10,il.a+.17,['flag1893','scarlet','navyCloth'][j%3])
  flag(...il.at(51*s,-77),72,31,15,il.a)
 }
 bunting((x,y)=>il.at(x,y-83),5,22,60,9.5)
 group('Review',['illinois-day'])
 for(let i=0;i<4;i++)box(...il.at(-62,-115+i*3),0,73,3.1,(i+1)*1.12,'planks',il.a)
 bunting((x,y)=>il.at(x-62,-105+y),6,12,5,2.4)
 const illinois=[]
 for(const s of [-1,1])line(illinois,il.at,il.a-pi/2,132*s,-100,21)
 guests('Illinois Day',drape,illinois)
 const festival=lot('Choral Building'),gathering=[]
 for(const s of [-1,1])for(let i=0;i<3;i++)
  line(gathering,festival.at,festival.a+pi/2,33*s,-110-i*4,14,2.98,[0x583528,0x84503a,0xb87d58,0x6b3b29])
 guests('Festival Hall',['douglass-day'],gathering)
 const chicago=['chicago-day']
 group('Chicago',chicago)
 for(const s of [-1,1]){
  flag(70+s*84,-254,0,62,23,2.78)
  for(let j=0;j<7;j++)flag(70+s*(81+46*j),-306,75,24,11,2.8,['flag1893','scarlet','navyCloth','fabric'][j%4])
 }
 const bank=[]
 for(const s of [-1,1])for(const y of [-163,-167,-213,-217]){
  line(bank,(u,v)=>[u,v],pi/2,70+s*54,y,25,2.85)
  line(bank,(u,v)=>[u,v],pi/2,70+s*136,y,22,2.75)
 }
 // Swept sections of a dark-hulled electric launch, after BC-018. Water is
 // eight feet below grade. Keep the mesh and the passengers in one frame.
 function craft(x,y,a,len,w,canopy,paint,rows){
  const at=hallFrame({x,y,angle:a}),z=-8
  const block=(u,v,h,b,d,t,k)=>box(...at(u,v),z+h,b,d,t,k,a)
  const rail=(p,q,b,k)=>rod(...at(p[0],p[1]),z+p[2],...at(q[0],q[1]),z+q[2],b,b,k)
  const length=24,g=new T.SphereGeometry(1,length,12),p=g.attributes.position
  for(let i=0;i<p.count;i++){
   const h=p.getY(i),u=p.getX(i)
   p.setXYZ(i,u*len/2,Math.min(h*.68,0)*w+u*u*1.18,p.getZ(i)*w/2)
  }
  g.computeVertexNormals()
  put(g,x,y,z+2.42,paint,a)
  for(const s of [-1,1]){
   let last
   for(let j=0;j<=24;j++){
    const u=cos(pi*j/24),v=sin(pi*j/24)
    const m=[u*len/2,s*v*w/2,2.44+u*u*1.18]
    if(last)rail(last,m,.135,'gilt')
    last=m
   }
  }
  for(let i=-3;i<=3;i++)block(i*len/10,0,2.56,1.22,w*.67,.26,'planks')
  if(canopy){
   const span=len*.68
   for(let j=-3;j<=3;j++)for(const s of [-1,1])rail([j*span/6,s*w*.36,2.47],[j*span/6,s*w*.36,9],.079,'bronze')
   for(let j=0;j<33;j++){
    const u=span*((j+.5)/33-.5),k=j%2?'navyCloth':'fabric'
    block(u,0,9.02,span/33+.016,w,.15,k)
    for(const s of [-1,1])block(u,s*w*.5,8.15+.16*cos(tau*j/5.5),span/33+.018,.12,1-.16*cos(tau*j/5.5),k)
   }
   flag(...at(-len*.414,0),z+3,6.4,3.95,a+pi)
   if(rows)for(let j=-3;j<=3;j++)for(const s of [-1,1]){
    const [e,n]=at(j*len/10,s*w*.18)
    rows.push({x:e,y:n,z:z+2.46,angle:a+pi/2*s,pose:'sit',style:(j+s)%3?'coat':'dress'})
   }
  }else for(let i=-1;i<=1;i++)for(const s of [-1,1])
   rail([i*len*.2,0,3.1],[i*len*.2+2,s*w,1.3],.109,'oak')
 }
 craft(134,-18,-.02,51,9,true,'boatPaint',bank)
 guests('Chicago Day',chicago,bank)
 const marine=['marine-day'],passengers=[]
 group('Marine',marine)
 for(const [j,n] of [-82,-27,27,79].entries())for(let i=-1;i<=1;i++){
  const can=(j+1)%3===0||j===0&&i===0
  craft(i*82+16*(j%2),n+i*8,.04*sin(i+j),can?48:j===1?35:22,can?8:j===1?5.4:6,can,
   can?'boatPaint':j===1?'midnight':'oak',passengers)
 }
 guests('Marine Day',marine,passengers)
}
