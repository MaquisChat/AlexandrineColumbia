// DC-N174, PW-N197 and RM-N137. Local feet from the Midway frontage.
// The painted drum, portico and viewing island are scenic approximations.
function kilaueaExhibit({T,put,at,heading,block,post,face,rect,line,disk,arch,windowPane,gate,title,both,pi,beam,cap,hip,gable}){
 const C=107, R=61.5, half=pi/12, flat=R*Math.cos(half)
 const sheet=(key,...v)=>face(0,key,...v)
 const polar=(a,r,h)=>[r*Math.sin(a),h,C+r*Math.cos(a)]
 // The dodecagon's forward facet has an actual opening through the wall.
 for(let i=0;i<12;i++){
  const a=i*pi/6,low=i===6?14:0
  const p=(s,z,r=R)=>polar(a+s*half,r,z)
  sheet('stone',p(1,low),p(-1,low),p(-1,64),p(1,64))
  if(i!==6)sheet('soffit',p(1,0,R+.06),p(-1,0,R+.06),p(-1,3.8,R+.06),p(1,3.8,R+.06))
  sheet('staff',p(-1,63.5,R+1),p(1,63.5,R+1),p(1,65,R+1),p(-1,65,R+1))
  sheet('soffit',p(-1,63.4),p(1,63.4),p(1,63.4,R+1),p(-1,63.4,R+1))
  sheet('roof',p(-1,65,17),p(1,65,17),p(1,64.9,R+1),p(-1,64.9,R+1))
  sheet('midnight',p(-1,61),p(1,61),[0,61,C])
  if(i%2===0){
   const [x,z,d]=p(-1,60)
   beam(0,C,58,x,d,z,.42,'iron')
  }
 }
 post(0,C,65,17.2,1,'glass',17.2,12)
 post(0,C,66,17.4,3.4,'roof',2,12)
 for(const side of both)block(side*12.5,C-flat,0,7,1,14,'stone')
 // The large advertisements follow several facets. A small stroke alphabet
 // allows the lettering to turn with the wall. Spacing and color inferred.
 const strokes={
  A:'00 26 40|12 32',B:'00 06 36 45 44 33 03|33 42 41 30 00',C:'45 36 16 05 01 10 30 41',
  E:'46 06 00 40|03 33',F:'46 06 00|03 33',G:'45 36 16 05 01 10 30 41 43 23',
  H:'00 06|40 46|03 43',I:'20 26|00 40|06 46',K:'00 06|46 02|13 40',L:'06 00 40',
  N:'00 06 40 46',O:'10 01 05 16 36 45 41 30 10',P:'00 06 36 45 44 33 03',
  R:'00 06 36 45 44 33 03|23 40',S:'45 36 16 05 04 13 33 42 41 30 10 01',
  T:'06 46|26 20',U:'06 01 10 30 41 46',W:'06 10 23 30 46'
 }
 function paint(side,panel,words,z,w,h){
  const a=side*panel*pi/6,c=Math.cos(a),s=Math.sin(a),step=w/words.length
  const map=(x,y)=>[(flat+.18)*s+x*c,y,C-(flat+.18)*c+x*s]
  for(let i=0;i<words.length;i++){
   if(words[i]===' ')continue
   for(const run of strokes[words[i]].split('|')){
    let last
    for(const mark of run.split(' ')){
     const u=(i+.5-words.length/2+(+mark[0]-2)*.16)*step,v=z+h*mark[1]/6
     if(last){
      const [x,y]=last,r=Math.min(step*.09,h*.081)/Math.hypot(u-x,v-y)
      const dx=(y-v)*r,dy=(u-x)*r
      sheet('oak',map(x-dx,y-dy),map(u-dx,v-dy),map(u+dx,v+dy),map(x+dx,y+dy))
     }
     last=[u,v]
    }
   }
  }
 }
 title('PELE GODDESS OF FIRE',0,C-flat-.15,53,29,2.1,'oak')
 for(const k of both){
  paint(k,1,'HAWAII',48,21,6)
  paint(k,1,'KILAUEA',40,25,5)
  paint(k,1,'IN ACTION',31,22,3)
  paint(k,2,'HAWAII',44,24,5)
  paint(k,2,'PALACE OF PELE',37,28,2.3)
  paint(k,2,'BURNING LAKES',32,24,2.3)
  paint(k,2,'OF KILAUEA',24,26,4)
 }
 // Five poles above the lettered wall. Small cloth folds, 44-star cantons.
 for(let i=-2;i<=2;i++){
  const [x,,d]=polar(pi+(i-.5)*pi/6,59,65)
  post(x,d,64,.19,33,'bronze')
  const point=(u,v,f=0)=>[x-u*10,96-u*3-v*7,d+u*7+1.25*Math.sin(9*u)-f]
  for(let j=0;j<13;j++)for(let k=0;k<8;k++){
   const a=k/8,b=a+1/8,t=j/13
   sheet(j<7&&k<4?'midnight':j%2?'staff':'wine',point(a,t),point(b,t),point(b,t+1/13),point(a,t+1/13))
  }
  for(let j=0;j<6;j++)for(let k=0;k<(j%3===0?8:7);k++){
   const a=(k+(j%3===0?.5:1))/8/2,v=(j+.5)*.088
   sheet('staff',point(a-.012,v,.08),point(a,v-.021,.08),point(a+.012,v,.08),point(a,v+.021,.08))
  }
 }
 // Vestibule and paired ticket windows. The side ramps are compressed
 // into shallow plinths to leave a level route through the scenery.
 for(const k of both){
  block(k*22,37,0,26,32,15.5,'ivory')
  for(const u of [15,27]){
   windowPane(k*u,20.87,3.4,6.4,7.2,'umber',2,2)
   block(k*u,20.46,3.1,7.6,1.5,.5,'staff')
   for(const b of both){
    const v=k*u+b*4.7
    rect(v,20.9,3.4,2.2,7.7,'soffit')
    for(let j=0;j<9;j++)rect(v,20.78,3.7+.81*j,2.1,.2,'umber')
   }
  }
  block(k*22,20.8,0,26,1,1.7,'stone')
  for(let j=0;j<3;j++)block(k*21.8,18+j,0,25,1,.24*(j+1),'stone')
  block(k*9.7,37,0,1.5,32,14,'umber')
  for(let i=0;i<6;i++)post(k*8.86,23+i*10.6,0,.25,13.6,'bronze')
  block(k*9.75,65,0,1.5,26,13.5,'midnight')
  block(k*9.4,86.25,0,.94,16.5,1.35,'iron')
  for(const d of [78,82,86,90,94])post(k*9.1,d,.41,.15,3.15,'bronze')
  beam(k*9.1,78,3.52,k*9.1,96,3.52,.14,'bronze')
  block(k*9.6,20,0,1.45,2,13,'stone')
  block(k*30,35,14.7,9,30,2,'staff')
 }
 block(0,35,13,71,30,3.4,'stone')
 block(0,35,16.4,72,31,.72,'staff')
 block(0,35,17,70,29,.8,'soffit')
 for(let i=-8;i<=8;i++){
  const x=i*4
  disk(x,19.86,14.72,.5,'gilt',8)
  for(const k of both)line(x,19.91,13.61,x+k*2,15.82,.25,'soffit')
  face(19.94,'stone',[x-2,17],[x+2,17],[x,18.47])
 }
 for(let j=-10;j<10;j++){
  const u=j*.92
  face(19.6,j%2?'wine':'fabric',[u,11.6,14],[u+.92,11.6,14],[u+.92,13.2],[u,13.2])
 }
 block(0,19.83,10,16,.5,2.1,'umber')
 title('HAWAII  50 CENTS',0,19.4,10.46,14.9,1.17,'ivory')
 block(0,63,13.3,21,30,.8,'iron')
 for(const d of [29,43,57,71]){
  block(0,d,12.7,18,.62,.6,'oak')
  post(0,d,12.08,.58,.63,'bulb')
 }
 // Seated torch bearer above the entrance (the Pele sculpture in DC-N174).
 function form(x,d,z,w,l,h,key,tilt=0){
  const g=new T.SphereGeometry(1,9,6).scale(w,h,l).rotateX(tilt)
  put(g,...at(x,d),z,key,heading)
 }
 function rock(x,d,z,w,l,h,key){
  // Indexed faces keep the material batch compatible with the GLB writer.
  const geom=new T.DodecahedronGeometry(1,0).scale(w,h,l)
  geom.setIndex(Array.from({length:geom.attributes.position.count},(_,i)=>i))
  put(geom,...at(x,d),z,key,heading)
 }
 rock(0,29,19,11,8,3,'shade')
 rock(1,30,22,6,5,3.35,'soffit')
 form(0,29,25.2,3,3,2.8,'patina')
 form(-.45,28.6,29.5,2.26,1.83,4.6,'bronze',.15)
 form(-.63,28.1,31.7,3.04,1.96,2.28,'patina',.17)
 form(-.8,27.7,34,1,1.2,1.5,'bronze')
 form(-1,27.2,36,1.76,1.91,2.2,'patina',.36)
 form(-.84,28.2,37,1.91,2.09,1.74,'bronze')
 form(-1,25.45,35.85,.36,.54,.51,'patina')
 for(const k of both){
  const u=k*1.49
  form(u-1,24.9,25,1.45,4.42,1.56,'bronze')
  beam(u-1,21.3,25,u-1.9,18.5,20,1.04,'patina')
  form(u-1.9,17.72,20,.92,1.72,.67,'patina')
  form(u-.64,25.44,36.4,.27,.22,.18,'bronze')
 }
 beam(1.72,28,32,1.32,25,36.6,.89,'patina')
 beam(1.32,25,36.6,-.69,23.8,41,.73,'patina')
 form(-.68,23.8,41,.77,.72,.86,'patina')
 beam(-3.1,28.8,31.6,-4.12,30,27,.88,'bronze')
 beam(-4.12,30,27,-4.3,27,23.3,.76,'bronze')
 post(-.7,23.8,41,.74,2.4,'bronze',1.45,8)
 for(let i=-1;i<=1;i++)post(-.7+i*.72,23.78,43,.61,3.45-Math.abs(i),'gilt',.02,6)
 for(let j=0;j<5;j++)form(2.7+j*.63,31+j*.43,30+j*.81,1.26,1.1,5.2-j*.47,'bronze',-.64)
 // Open musicians’ canopy on a low octagonal dais. Offset to preserve
 // the straight entrance walk, unlike the stronger overlap in PW-N197.
 const bx=-24,bd=11
 post(bx,bd,0,10.46,1.15,'stone',10.46,8)
 post(bx,bd,1.15,9.5,.69,'soffit',9.5,8)
 post(bx,bd,1.84,7,2.3,'ivory',7,8)
 post(bx,bd,4.14,7.3,.42,'stone',7.3,8)
 for(let j=0;j<8;j++){
  const a=pi*j/4,x=bx+7*Math.sin(a),d=bd+7*Math.cos(a)
  post(x,d,4.52,.29,9.78,'bronze')
  post(x,d,13.44,.37,.79,'gilt',.83)
  for(let i=0;i<5;i++){
   function arc(i){
    const q=i*pi/10,r=8.4*Math.cos(q)
    return [bx+r*Math.sin(a),bd+r*Math.cos(a),17.6+10*Math.sin(q)]
   }
   beam(...arc(i),...arc(i+1),.19,'bronze')
  }
 }
 post(bx,bd,14.2,8.9,2.1,'ivory',9,8)
 post(bx,bd,16.3,9.33,.58,'bronze',9.33,8)
 post(bx,bd,16.88,8.4,.78,'stone',8.4,8)
 cap(bx,bd,17.61,8.34,9.96,'patina')
 post(bx,bd,27.57,.45,1.5,'gilt',.15)
 for(const k of both){
  block(k*22,55,0,26,7,15,'ivory')
  block(k*44,10,-.22,17,18,.35,'lawn')
  for(const x of [k*35.5,k*52.5]){
   for(const d of [1,10,19])post(x,d,0,.1,1.54,'bronze')
   beam(x,1,1.35,x,19,1.35,.063,'bronze')
  }
 }
 // Burridge's lost circular scene, reimagined as a relief landscape:
 // sky and Pacific beyond nested rims, fractured lava and fiery spatter.
 // No surviving painting or measured section is implied by these heights.
 const n=88
 function ridge(r,h,key){
  function point(i,top){
   const t=i*2*pi/n
   return polar(t,r,top? h+Math.sin(3*t)*2+Math.cos(5*t)*.9+Math.sin(i*2.35):13.62)
  }
  for(let i=0;i<n;i++){
   const j=(i+1)%n
   sheet(key,point(i,0),point(j,0),point(j,1),point(i,1))
  }
 }
 for(let j=0;j<n;j++){
  const u=j*2*pi/n,v=(j+1)*2*pi/n
  for(const [lo,hi,key] of [[13,24,'water'],[24,29,'glaze'],[29,36,'vault'],[36,61,'midnight']])
   sheet(key,polar(u,56,lo),polar(v,56,lo),polar(v,56,hi),polar(u,56,hi))
 }
 ridge(54,19.2,'glass')
 ridge(51,16.86,'patina')
 for(let j=0;j<12;j++){
  const t=j*2.4,[x,z,d]=polar(t,48,30+Math.sin(t*7)*3)
  form(x,d,z,4.8,4.6,1.09,'vault')
  form(x+1,d+1,z+1,2.54,3.81,1.49,'vault')
 }
 // Keep a nine-foot half-gap through every layer facing the entry.
 const arc=(i,r,h)=>polar((pi-Math.asin(9.3/r))*(2*i/n-1),r,h)
 for(let i=0;i<n;i++){
  function point(i,j){
   const rough=Math.sin(4.6*i+j)*1.25+Math.cos(i*2.31+j)
   const r=[38,43,49,55][j]+rough
   return arc(i,r,[.4,6.9,13.6,19][j]+rough*(j?.94:.1)+Math.sin(i*.29)*j*.7)
  }
  for(let j=0;j<3;j++){
   const a=point(i,j),b=point(i+1,j),c=point(i+1,j+1),d=point(i,j+1)
   sheet(['velvet','umber','iron'][j],a,b,c)
   sheet(i%4===0?'soffit':['wine','iron','midnight'][j],a,c,d)
  }
  sheet('iron',point(i,3),point(i+1,3),arc(i+1,56,0),arc(i,56,0))
 }
 // An incandescent lake visible between individually raised plates.
 for(let i=0;i<n;i++){
  const z=.33
  sheet('rubyLamp',arc(i,15,z),arc(i+1,15,z),arc(i+1,42,z),arc(i,42,z))
 }
 const fissure=(j,k,r,h)=>arc(j,r+Math.sin(j*3.8+k)*.88,h)
 for(let k=0;k<5;k++)for(let j=0;j<n;j+=2){
  const r=15.8+k*5.05
  if(k>1&&k<4&&Math.abs(j-47)<5)continue
  const gap=.08+.06*Math.sin(j+3*k),h=.59+.4*(1+Math.sin(j*2.1+k*5.31))
  const vertices=[[j+gap,k,r+.23],[j+2-gap,k,r+.23],[j+2-gap,k+1,r+4.9],[j+gap,k+1,r+4.9]]
  const base=vertices.map(p=>fissure(...p,.31))
  const top=vertices.map((p,m)=>fissure(...p,h+.23*Math.sin(j+m*1.7)))
  const key=['iron','velvet','midnight','wine','umber'][(k+j)%5]
  sheet(key,...top)
  for(let m=0;m<4;m++){
   const l=(m+1)%4
   sheet('velvet',base[m],base[l],top[l],top[m])
  }
 }
 // Static jets throw thin luminous arcs above the pool.
 post(7,138,.28,4.9,.45,'bulb',4.42,18)
 for(let j=0;j<22;j++){
  const t=j*2.4,h=3+12*(.5+.5*Math.cos(j*1.48)),r=3+j%6
  const x=7+Math.sin(t)*1.6,d=138+Math.cos(t)*2
  const tip=(q,s)=>[x+Math.sin(t)*r*q+s*(1-q*.95),.53+h*4*q*(1-q),d+Math.cos(t)*r*q]
  for(let i=0;i<8;i++){
   const a=i/8,b=a+.125,w=j%3?.23:.42
   const e=[tip(a,-w),tip(a,w),tip(b,w),tip(b,-w)]
   sheet(j%4?'rubyLamp':'bulb',...e)
   sheet(j%4?'rubyLamp':'bulb',...e.reverse())
  }
  const [u,z,v]=tip(.52,0)
  form(u,v,z+.94,.14,.14,.31,'bulb')
 }
 // Low central observation rock with an open run to the door.
 post(0,C,0,15.6,.46,'iron',15.6,36)
 block(0,70,0,18.6,54,.29,'umber')
 for(let i=0;i<=24;i++){
  const theta=(pi-.686)*(i/12-1)
  const [x,,d]=polar(theta,14.6,0)
  post(x,d,.41,.13,3.11,'bronze')
  if(i){
   const [u,,v]=polar(theta-(pi-.686)/12,14.6,0)
   for(const h of [1.42,3.52])beam(x,d,h,u,v,h,h===3.52?.144:.085,'bronze')
  }
  if(i>0&&i<24&&i%2===0)rock(x*1.13,C+(d-C)*1.13,1,1.87,1.95,1.1+.44*Math.sin(i),'iron')
 }
}
