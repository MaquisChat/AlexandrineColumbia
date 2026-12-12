// Columbian Fountain, at the head of the Grand Basin. Local dimensions in
// feet. P2-024-L (side), P2-115-L (stern), D1 p.198 (figures and attributes).
// The silhouette and the spacing are studies, not recovered casting drawings.
function buildBarge({T,box,put,drum},fx){
 const pi=Math.PI,both=[-1,1],cos=Math.cos,sin=Math.sin,batches={}
 const stone='stone',white='staff',light='trim',warm='ivory'
 const block=(x,y,z,w,d,h,m=white,a=0)=>box(x+fx,y,z,w,d,h,m,a)
 const disk=(x,y,z,r,h,m=white,t=r,n=20)=>drum(x+fx,y,z,r,h,m,t,n)
 // Batch the small carvings by finish. Work in east/north/up coordinates
 // until packing positions, retaining indices, smooth normals and UVs.
 let X=0,Y=0,C=1,S=0
 function frame(x=0,y=0,a=0){X=x;Y=y;C=cos(a);S=sin(a)}
 function rings(n,layers,point,m,caps=true){
  const b=batches[m]??={p:[],uv:[],i:[]},start=b.p.length/3
  for(let j=0;j<layers;j++)for(let i=0;i<n;i++){
   const [x,y,z]=point(2*pi*i/n,j,i)
   b.p.push(X+C*x-S*y,z,-Y-S*x-C*y)
   b.uv.push(i/n,j/(layers-1))
   const t=start+j*n+i,u=start+j*n+(i+1)%n
   if(j)b.i.push(t-n,u-n,t,u-n,u,t)
   if(caps && i>0 && i<n-1){
    if(!j)b.i.push(start,u,t)
    if(j===layers-1)b.i.push(start+j*n,t,u)
   }
  }
 }
 // Horizontal sections [east,north,elevation,radius X,radius Y].
 function loft(path,m=white,n=8,fold=0){
  rings(n,path.length,(a,j,i)=>{
   const [x,y,z,r,h=r]=path[j],k=1+(i%2?fold:-fold)
   return [x+r*cos(a)*k,y+h*sin(a)*k,z]
  },m)
 }
 function gem(x,y,z,r,d,h,m=white,n=7){
  loft([[x,y,z-h,.12*r,.12*d],[x,y,z-.64*h,.78*r,.78*d],
   [x,y,z,r,d],[x,y,z+.64*h,.78*r,.78*d],[x,y,z+h,.12*r,.12*d]],m,n)
 }
 // Continuous swept profiles with transported cross sections. These allow
 // bent elbows, hocks, fins and curling tails without balls at each joint.
 function sweep(p,m=white,n=6,axis=[0,1,0]){
  const V=T.Vector3
  const centers=p.map(([x,y,z])=>new V(x,y,z))
  let u=new V(...axis)
  const bases=p.map((row,j)=>{
   const t=new V().subVectors(centers[Math.min(j+1,p.length-1)],centers[Math.max(j-1,0)]).normalize()
   u=u.clone().addScaledVector(t,-t.dot(u))
   if(u.lengthSq()<.001)u.set(0,0,1).cross(t)
   if(u.lengthSq()<.001)u.set(1,0,0).cross(t)
   u.normalize()
   return [u,t.clone().cross(u)]
  })
  rings(n,p.length,(a,j)=>{
   const [x,y,z,r,h=r]=p[j],[u,v]=bases[j],i=r*cos(a),k=h*sin(a)
   return [x+i*u.x+k*v.x,y+i*u.y+k*v.y,z+i*u.z+k*v.z]
  },m)
 }
 const line=(a,b,r,t=r,m=white,n=6)=>sweep([[...a,r],[...b,t]],m,n)
 const mix=(a,b,t)=>a.map((x,i)=>x+(b[i]-x)*t)
 function arm(a,b,c,k=1,m=white){
  sweep([[...a,.51*k],[...mix(a,b,.27),.55*k],[...b,.34*k],
   [...mix(b,c,.29),.41*k],[...mix(b,c,.84),.235*k],[...c,.35*k],
   [...mix(b,c,1.11),.22*k]],m,6)
 }
 function head(x,y,z,k=1,wind=0,a=0){
  const f=cos(a),g=sin(a)
  const face=(i,j,h)=>[x+(i*f-j*g)*k,y+(i*g+j*f)*k,z+h*k]
  loft([[x+.12*k*f,y+.12*k*g,z-k*.9,.39*k,.38*k],[x,y,z-.47*k,.72*k,.68*k],
   [x,y,z+.28*k,.78*k,.71*k],[x,y,z+.79*k,.59*k,.58*k],[x,y,z+k,.16*k]],light,8)
  line(face(.62,0,.21),face(.88,0,-.22),.135*k,.14*k,white,5)
  for(const d of both){
   sweep([[...face(.74,d*.06,.04),.09*k],[...face(.7,d*.29,.14),.092*k],
    [...face(.47,d*.52,.07),.04*k]],white,4)
   line(face(.68,d*.18,-.029),face(.57,d*.37,-.065),.054*k,.031*k,warm,4)
  }
  line(face(.7,-.16,-.39),face(.7,.16,-.39),.06*k,.061*k,white,5)
  gem(x-.24*k*f,y-.24*k*g,z+.37*k,.77*k,.77*k,.75*k,stone,7)
  if(wind){
   sweep([[x-.51*k,y,z+.33*k,.48*k],[x-1.16*k,y,z+.46*k,.5*k],
    [x-1.68*k,y+.23*k,z+.1*k,.4*k],[x-wind,y+.28*k,z+.32*k,.06*k]],stone)
   if(wind>2)for(const d of both)sweep([[x-.24*k,y+d*.58*k,z+.52*k,.23*k],[x-.91*k,y+d*.46*k,z+.2*k,.32*k],
    [x-1.21*k,y+d*.48*k,z-.61*k,.28*k],[x-1.79*k,y+d*.56*k,z-.78*k,.18*k],
    [x-2.42*k,y+d*.61*k,z-.52*k,.035*k]],light,5)
  }
 }
 // Drawn sections along the keel. A flared stern, rising rails and the
 // S curve of the projecting prow are visible together in plate 24.
 const stations=[[-32,.85,14.6],[-30,4.6,14.2],[-27,6.8,13.7],[-23,7.9,12.1],
  [-18,9.3,10.63],[-13,10,10.33],[-6,10.45,10.2],[0,10.57,10.2],
  [7,10.35,10.2],[13,9.96,10.2],[18,9.32,10.3],[23,8.33,10.86],
  [27,6.95,11.79],[30,5.07,13.21],[32,3.08,14.44],[34,.86,15.09]]
 const strakes=[[2.95,.62,1.07],[3.73,.81,1.04],[5.8,.9,.98],[8,.94,.86],[9.4,1,.78],[10.2,1,1]]
 const perimeter=[...stations.map(([x,w,z])=>[x,-w,z]),...stations.slice().reverse()]
 rings(perimeter.length,strakes.length,(a,j,i)=>{
  const [x,w,z]=perimeter[i],[h,b,l]=strakes[j]
  return [x*l,w*b,h+(z-10.2)*(j/(strakes.length-1))**2]
 },stone,false)
 // Stitch opposite edges at each station so the curved deck does not
 // triangulate into a straight ramp between the high stem and stern.
 const hull=batches[stone],n=stations.length,last=n*2-1,top=2*n*(strakes.length-1)
 for(let j=1;j<n;j++){
  const k=last-j
  hull.i.push(top+j-1,top+j,top+k, top+k,top+k+1,top+j-1, j-1,k,j, k,j-1,k+1)
 }
 for(const side of both){
  for(const [z,r,b,m] of [[-1.12,.26,.99,warm],[-.57,.38,1,white],[.04,.22,1.02,light]])
   sweep(stations.map(([x,w,h])=>[x,w*b*side,h+z,r]),m,6,[0,0,1])
  for(const x of [-29,-25,24,27,30,32]){
   const path=stations.find(([t])=>t>=x),i=stations.indexOf(path),p=stations[i-1]
   const [,w,z]=mix(p,path,(x-p[0])/(path[0]-p[0]))
   gem(x,side*w,z-.53,.51,.36,.52,light,6)
  }
  // The prow rises in a volute beside Victory's foot.
  sweep([[29,side*4.1,12.5,.46],[32.9,side*2.1,14.3,.65],[34.55,.86*side,15.9,.57],
   [33.53,.82*side,16.51,.37],[32.97,.8*side,15.91,.16]],light)
 }
 sweep([[31.9,0,14.19,2.18,1.31],[35.1,0,15.54,1.12,.89],[38.2,0,15.69,.08,.22]],white,8)
 // Wide steering blade projecting aft at the waterline in plate 115.
 sweep([[-27,0,17,.85],[-30.5,0,12,1.2],[-33.3,0,8,.77],[-36,0,4.8,.42,2.45],
  [-41,0,3.71,.32,.8]],light,8)
 // Eight allegories on shield consoles. The hands are points on the oar
 // axis, so the anatomical pose stays connected when changing the rake.
 for(const side of both)for(let i=0;i<4;i++){
  const x=(i-1.5)*7.21,y=side*(10.24-.24*Math.abs(i-1.5)),z=11.33
  block(x,y,10.12,7.2,4.78,1.02,stone)
  block(x,y,11.05,7.25,5.12,.28,light)
  loft([[x,y,6.65,.38,.6],[x,y,7.68,1.57,1.17],[x,y,9.62,2.38,2.1],[x,y,10.29,2.59,2.09]],white)
  gem(x,y+side*1.62,8.95,1.36,.44,1.26,warm)
  for(const d of both)line([x,y+side*1.94,8.04],[x+d*.8,y+side*1.96,9.47],.073,.16,light,5)
  sweep([[x-3.46,y+2.5*side,12,.2],[x-1.91,y+2.55*side,10.68,.22],
   [x,y+2.56*side,10.3,.26],[x+1.91,y+2.55*side,10.68,.22],[x+3.46,y+2.5*side,12,.2]],light)
  const tilt=[1.24,.87,1.53,1.76][i],u=x+tilt
  loft([[x-.66,y,z,2.02,1.43],[x-.92,y,z+1.72,1.73,1.4],[x-.35,y,z+3.67,1.39,1.12],
   [x,y,z+5.44,1.24,1.51],[x+.42,y,z+6.42,.93,1.12]],stone,16,.127)
  for(const d of both){
   sweep([[x+.24,y+d*.71,z+5.98,.66],[x+.49+d*.74,y+d*.72,z+3.49,.67],
    [x+d*1.14,y+d*.63,z+.65,.38],[x+d*1.14+1.14,y+d*.63,z+.38,.36]],white)
   sweep([[x+.17,y+d*1.08,z+5.87,.37],[x-1.27,y+d*1.1,z+4.18,.48],
    [x-2.51,y+d*1.46,z+3.71,.31],[x-3.26,y+d*1.16,z+4.16,.06]],light)
  }
  loft([[x,y,z+5.4,1.24,1.32],[x+.39,y,z+6.74,.91,1.11],[u-.4,y,z+8.17,1.12,1.47],
   [u,y,z+9.12,.85,1.69],[u+.09,y,z+9.69,.58,.68],[u+.22,y,z+10.57,.42,.44]],white)
  loft([[x-.18,y,z+5.42,1.64,1.53],[x+.11,y,z+5.89,1.44,1.56],[x+.32,y,z+6.38,1.2,1.31]],light,10)
  sweep([[u+.11,y+1.38*side,z+9.18,.34],[u-1.01,y+1.03*side,z+8.91,.41],
   [u-1.63,y-.24*side,z+8.09,.34],[x-1.05,y-1.21*side,z+6.83,.29],
   [x+.07,y-1.15*side,z+5.94,.34]],light)
  head(u+.35,y,z+10.97,1,2.9,.29*side)
  const handle=[u+3.48,y-.75*side,z+9.28],tip=[x-12.9,37.1*side,3.43]
  const onOar=t=>mix(handle,tip,t)
  line(handle,onOar(.76),.19,.26,white,7)
  for(const t of [.19,.73])line(onOar(t),onOar(t+.012),.32,.34,light)
  sweep([[...onOar(.74),.24],[...onOar(.79),.65,.24],[...onOar(.87),.73,.21],
   [...onOar(.97),1.19,.19],[...tip,1.03,.16]],light,8,[1,0,0])
  arm([u,y-side*1.23,z+9.1],[u+1.45,y-1.51*side,z+8.39],onOar(.022),.88)
  arm([u,y+side*1.32,z+9.1],[u-.25,y+2.07*side,z+7.04],onOar(.142),.88)
 }
 // Stepped dais, garlands and shields. Motifs indicate relief scale only.
 for(const [h,r,t,d,m] of [[10,7.03,7.47,1.9,stone],[11.9,7.39,6.17,1,white],
  [12.9,5.89,5.44,4.4,stone],[17.3,5.44,6.22,.69,light],[17.99,6.26,6.26,.8,stone],
  [18.79,6.25,6.98,.64,white],[19.43,6.98,6.98,.58,light],[20,4.66,4.51,4.67,white],
  [24.67,4.5,5.59,.67,stone],[25.34,5.64,5.64,.49,light],[25.83,5.29,5.12,1.24,white]])
  disk(0,0,h,r,d,m,t,24)
 for(let i=0;i<24;i++){
  const a=i*pi/12
  gem(6.35*cos(a),6.35*sin(a),18.48,.4,.4,.67,light,5)
 }
 for(let i=0;i<4;i++){
  frame(0,0,i*pi/2)
  loft([[5.61,0,13.17,.29,.1],[5.61,0,14.42,.48,1.23],[5.44,0,16.66,.42,1.76],
   [5.46,0,16.94,.42,1.74]],white)
  for(let j=-2;j<=2;j++)line([5.94,j*.34,14.16+.23*Math.abs(j)],[5.9,j*.49,16.04],.066,.108,warm,5)
  sweep([[3.7,-3.7,23.84,.25],[4.7,-2.4,22.46,.47],[4.76,0,22,.54],
   [4.7,2.4,22.46,.47],[3.7,3.7,23.84,.25]],stone)
  // Small robed attendants, kneeling at each corner of the seat.
  frame(0,0,pi/4+i*pi/2)
  loft([[5.47,0,20,1.18,1.2],[5.68,.39,20.92,.97,.93],[5.83,.25,22.23,.66,.76],
   [5.62,0,23.32,.68,.99],[5.49,0,23.87,.48,.6]],white,10,.09)
  gem(5.45,0,24.36,.71,.69,.86,light)
  for(const d of both)sweep([[5.74,d*.62,23.34,.33],[5.61,d*1.16,22.79,.27],[4.76,d*1.48,23.3,.24]],white)
 }
 frame()
 // Throned Columbia, globe, fillet and oblique torch. The mantle curls
 // round the chair back where it is visible from the Administration steps.
 block(-.6,0,27,5.3,6.82,3.91,stone)
 block(-.46,0,30.91,5.85,7.97,.57,light)
 block(-3.04,0,30.95,.8,7.84,4.7,white)
 // Raised cartouche and shell, deliberately legible from the west bank.
 for(const z of [27.36,30.73,35.41])block(-3.46,0,z,.48,7.69,.33,light)
 for(const z of [28.94,33.15])gem(-3.51,0,z,.54,1.74,1.43,light,12)
 loft([[-4.07,0,31.98,.1,.05],[-4.05,0,32.69,.26,.82],[-4.04,0,33.94,.21,1.24]],warm,8)
 for(let j=-3;j<=3;j++){
  sweep([[-3.98,0,27.79,.16],[-4.04,j*.31,28.85,.21],[-3.76,j*.5,30.08-.079*j*j,.14]],white)
 }
 for(const d of both){
  block(-3.06,d*3.75,27.13,1.06,1.01,8.79,stone)
  for(const z of [27.43,30.71,35.39])block(-3.06,d*3.75,z,1.32,1.28,.34,light)
  for(const z of [27.47,31.39])sweep([[-3.62,d*.31,z+.19,.13],[-3.57,d*1.77,z+.63,.16],
   [-3.66,d*2.93,z+1.56,.22],[-3.62,d*2.78,z+2.43,.22],[-3.61,d*2.01,z+2.33,.19],
   [-3.74,d*2.26,z+1.84,.13]],light)
  gem(-3.06,d*3.75,36.11,.65,.65,.68,light)
  sweep([[-3.13,d*3.49,35.45,.53],[-1.54,d*3.64,34.14,.47],[1.13,d*3.59,33.97,.61],
   [1.85,d*3.65,33.49,.39],[1.49,d*3.58,31.05,.27]],light)
 }
 gem(4.96,0,26.66,2.25,2.26,1.85,stone,14)
 loft([[3.15,0,27.45,1.88,2.3],[3.52,0,28.61,2.02,2.62],[3.61,0,30.8,2.04,2.69],
  [3.22,0,32.64,2.2,2.67],[1.18,0,33.37,3.33,2.3]],stone,22,.12)
 for(const d of both){
  sweep([[-.32,d*1.07,32.16,1.36],[2.17,d*1.36,32.51,1.51],[4.22,d*1.57,32.38,1.14],
   [4.58,d*1.43,30.21,.96],[4.85,d*1.23,28.61,.62],[5.89,d*1.15,28.4,.72,.47]],white,10)
  for(let j=0;j<3;j++){
   const y=d*(.42+j*.77)
   sweep([[.09,y*.81,33.35,.38],[2.96,y,33.57,.36],[4.77,y,32.95,.43],
    [5.41,y+.29*d,30.55,.28],[4.63,y+.26*d,28.54,.12]],light)
  }
 }
 loft([[-.53,0,31.64,2.26,2.43],[-.18,0,33.6,1.46,1.84],[.12,0,35.34,1.47,1.89],
  [.3,0,36.97,1.87,2.4],[.08,0,37.96,1.38,2.65],[.14,0,38.71,.87,1.11],
  [.34,0,39.8,.72,.79]],white,14,.048)
 head(.48,0,40.59,1.41,3.46)
 for(let i=0;i<3;i++)sweep([[-.12,2.33,37.88-i*.09,.31],[1.51,1.43-.16*i,37.44-i*.49,.34],
  [2.06-.21*i,-.1,36.9-i*.59,.33],[1.46-.12*i,-1.48+.12*i,37.07-i*.54,.35],
  [-.12,-2.24,37.73-i*.23,.26]],light)
 loft([[-.19,0,33.27,1.73,2.12],[-.16,0,33.76,1.69,2.02],[-.07,0,34.18,1.57,1.95]],stone,16)
 disk(.17,0,41.09,1.18,.37,light,1.36,14)
 for(let j=0;j<7;j++){
  const a=(j-3)*.49
  line([.13+cos(a)*1.05,sin(a)*1.05,41.21],[.22+cos(a)*1.39,sin(a)*1.39,42.51-.18*Math.abs(j-3)],.23,.04,light)
 }
 arm([.03,-2.11,37.81],[.27,-5.2,36.72],[-2.84,-3.73,35.77],1.53)
 arm([.16,2.21,37.79],[.52,5.58,37.11],[.88,8.09,39.91],1.58)
 sweep([[-.42,2.18,37.79,.91,.29],[-2.65,.22,36.73,.77,.29],[-4.19,-2.93,36.41,1.1,.32],
  [-6.17,-4.12,35.21,.98,.32],[-7.22,-4.72,33.26,.84,.21],[-6.41,-5.07,31.58,.67,.16],
  [-7.12,-5.68,30.71,.12,.08]],light,8,[0,0,1])
 line([-.59,3.43,27.18],[1,8.48,41.06],.115,.18,stone,8)
 sweep([[.96,8.29,40.57,.27],[1.11,8.6,41.3,.94],[1.19,8.71,41.62,.98]],light,12)
 sweep([[1.19,8.71,41.47,.65],[1.16,8.81,42.34,.73],[.71,8.89,43.12,.42],
  [.87,9.15,44.05,.027]],white,8)
 // Victory at the stem. Layered vanes on the outspread wings, trumpet
 // at the lips and an open wreath carried in the other hand.
 disk(28.8,0,12.16,3.64,2.17,stone,3.34,14)
 disk(28.8,0,14.33,3.74,.48,light,3.74,14)
 loft([[28.26,0,14.78,2.4,1.64],[28.13,.23,17.64,2.43,1.59],[28.72,.36,20.56,1.62,1.71],
  [29.23,.16,22.45,1.08,1.33],[29.67,0,24.71,1.22,1.77],[30.01,0,25.7,.66,.78],
  [30.13,0,26.56,.51,.56]],white,16,.117)
 sweep([[29.13,-.86,20.98,.84],[31.64,-1.05,18.86,.73],[31.38,-1.13,15.5,.43],
  [32.37,-1.11,15.13,.47,.3]],light,8)
 head(30.21,0,27.32,1.14,3.25)
 for(const d of both){
  for(let j=0;j<3;j++)sweep([[29.81,d*(.62+.47*j),23.63,.29],[29.32-.62*j,d*1.26,21.13,.41],
   [28.72-.91*j,d*1.62,18.93,.36],[27.11-1.02*j,d*1.43,16.96,.29],
   [26.37-1.01*j,d*1.26,16.09+.34*j,.067]],light)
 }
 arm([29.63,1.37,24.53],[31.76,1.71,25.14],[33.68,.12,27.49],1.11)
 arm([29.9,-1.26,24.41],[30.01,-2.52,22.35],[32.88,-3.67,21.89],1.16)
 sweep([[30.94,0,27.08,.13],[38.05,0,27.87,.19],[39.69,0,28.04,.48],
  [40.65,0,28.14,1.09],[40.97,0,28.18,1.12]],light,14)
 line([40.99,0,28.18],[41.04,0,28.18],.91,.94,warm,14)
 sweep(Array.from({length:25},(_,i)=>[34.4+1.55*cos(i*pi/12),-3.67+1.08*sin(i*pi/12),21.91-.64*sin(i*pi/12),.31]),white)
 for(const d of both){
  sweep([[29.51,d*.92,24.38,.84],[27.97,d*2.47,25.23,.73],[25.44,d*4.65,26.73,.54],
   [22.49,d*5.65,27.63,.45],[21.21,d*5.69,28.66,.12]],white,8)
  for(let j=0;j<11;j++){
   const t=j/10
   sweep([[29.12,d*(1.26+t),24.79-1.98*t,.48],[26.89+.81*t,d*(3.66+.52*t),25.73-3.08*t,.65,.76],
    [23.6+3.31*t,d*5.1,26.62-5.31*t,.48,.56],[20.94+5.74*t,d*(5.83-.44*t),28.03-7.88*t,.037]],j%3===0?light:white,7)
  }
 }
 // Hoary Time leans away from the tiller at the stern.
 disk(-26.68,0,13.12,4.21,1.26,stone,4.68,16)
 disk(-26.68,0,14.38,4.82,.55,light,4.82,16)
 for(const d of both){
  sweep([[-26.31,d*.68,21.68,.85],[-26.13+d*1.38,d*.89,18.43,.73],
   [-26.56+d*1.77,d,17.27,.63],[-27.42+d*2.36,d,15.55,.37],
   [-26.16+d*2.27,d,15.21,.45,.27]],white,8)
 }
 loft([[-26.5,0,20.26,1.27,1.37],[-26.4,0,21.49,1.32,1.6],[-26.82,0,22.97,1.06,1.27],
  [-27.34,0,24.67,1.32,1.91],[-27.36,0,25.19,1.02,2.08],[-27.41,0,26.17,.64,.8]],white,10)
 head(-27.36,0,26.97,1.18,0,.15)
 for(const d of both)for(let j=0;j<3;j++){
  const y=d*(.36+.27*j)
  sweep([[-27.58,y,27.83-.11*j,.29],[-28.16,y*1.21,27.29,.29],[-28.22,y*1.04,26.25,.28],
   [-28.83-j*.29,y*1.18,25.89,.22],[-28.91-j*.31,y*1.11,26.28,.089]],light)
  sweep([[-26.7,y*.62,26.51,.23],[-26.36,y*.81,25.91,.21],[-26.36+.13*j,y*.65,25.02-.17*j,.068]],light)
 }
 loft([[-26.94,0,19.64,1.84,1.53],[-26.71,0,20.37,1.67,1.72],
  [-26.43,0,21.41,1.38,1.68],[-26.52,0,21.78,1.29,1.52]],stone,16,.12)
 for(const d of both)sweep([[-27.16,1.37*d,21.31,.29],[-28.22,1.36*d,19.93,.49],
  [-28.59,1.68*d,18.11,.45],[-29.77,2.02*d,17.83,.36],[-30.44,1.87*d,18.32,.15]],light)
 sweep([[-26.68,0,26.57,.67],[-26.46,.04,25.96,.71],[-26.15,.33,24.85,.24]],stone,10)
 sweep([[-25.32,-.41,21.76,1,.51],[-26.58,-1.77,21.15,1.16,.38],[-28.44,-1.93,20.64,.88,.36],
  [-29.2,-1.89,18.56,.68,.31],[-30.48,-1.27,17.57,.21]],stone,8,[0,0,1])
 arm([-27.37,1.41,25.16],[-24.71,1.28,24.81],[-22.18,.85,24.18],1.18)
 arm([-27.29,-1.68,24.96],[-29.15,-2.12,22.92],[-27.04,-1.46,21.29],1.19)
 line([-29.23,-2.53,19.91],[-20.19,1.82,25.37],.26,.18,light)
 line([-29.18,-2.49,19.94],[-30.75,0,12.24],.27,.46,stone)
 for(const d of both){
  for(let j=0;j<7;j++){
   const a=j*.31
   sweep([[-26.68-4.31*cos(a),4.31*sin(a)*d,13.37,.23],
    [-26.68-4.62*cos(a),4.62*sin(a)*d,13.84,.37],
    [-26.68-4.57*cos(a),4.57*sin(a)*d,14.27,.32]],light,6)
  }
  sweep([[-31.76,0,13.91,.42],[-30.62,d*3.62,14.01,.39],[-28.29,d*6.17,13.82,.42],
   [-26.57,d*6.69,13.38,.31],[-25.16,d*7.08,12.62,.22]],light)
  sweep([[-31.78,d*.27,13.69,.32],[-30.87,d*2.21,12.37,.46],[-30.31,d*3.07,12.94,.38],
   [-30.37,d*2.85,13.48,.27],[-30.67,d*2.52,13.04,.13]],white)
 }
 // Four paired groups alternate with spray paths. Sea-horses have a
 // serpentine hindbody, curled fin, raised forelegs and a flowing mane.
 for(const side of both)for(const j of [1,3]){
  const a=j*pi/8*side,x=61*cos(a),y=61*sin(a)
  const heading=side*(j===1?.23:-.38)
  for(const d of both){
   const u=x-4.66*sin(heading)*d,v=y+4.66*cos(heading)*d
   const turn=heading+.23*d,high=d*side===1,up=high?1.24:0
   frame(u,v,turn)
   block(u,v,3.18,13.96,7.16,.78,'soffit',turn)
   loft([[0,0,3.83,7.57,3.65],[0,0,4.28,6.94,3.48],[0,0,4.64,5.69,2.76]],stone,16,.067)
   sweep([[-4.46,0,5.06,1.27,1.08],[-2.38,0,5.63,1.79,1.83],[.45,0,6.45,1.94,2.01],
    [2.21,0,7.65,1.91,2.39],[3.13,0,9.27,1.72,2.04],[3.16,0,10.65+up*.6,1.28,1.69],
    [3.43,0,12.18+up,.97,1.16],[4.16,0,12.94+up,.93,1.04]],white,11)
   sweep([[3.51,0,12.72+up,.82,.8],[4.33,0,12.79+up,1.02,1.17],[5.17,0,12.41+up,.81,1.09],
    [5.78,0,11.63+up,.61,.62],[6.36,0,11.18+up,.72,.65],[6.83,0,10.99+up,.42,.4]],light,10)
   for(const k of both){
    const raised=k*d>0?1:0
    sweep([[2.1,k*1.31,7.69,1.03],[3.28,k*1.53,7.81,.88],[4.33,k*1.68,8.21+.71*raised,.51],
     [5.16,k*1.78,8.83+raised,.46],[5.89,k*1.84,8.72+raised,.39],[6.74,k*1.73,7.29+1.13*raised,.28],
     [7.05,k*1.68,7.13+1.16*raised,.32],[7.53,k*1.71,6.63+1.31*raised,.45]],white,7)
    sweep([[4.21,k*.49,13.12+up,.35],[4.13,k*.62,13.88+up,.32],[3.82,k*.68,14.63+up,.039]],light,6)
    gem(5.07,k*.82,12.7+up,.17,.109,.18,warm,5)
    gem(6.43,k*.62,11.35+up,.15,.085,.14,warm,5)
    sweep([[4.57,k*.46,13.48+up,.42],[3.52,k*.76,13.71+up,.61],[2.39,k*.98,12.71+up,.68],
     [2.11,k*1.11,11.47+up*.71,.71],[1.42,k*1.28,10.73+up*.38,.38],[.67,k*1.37,10.91,.062]],stone,7)
    for(let b=0;b<3;b++){
     sweep([[3.34-.27*b,k*.92,13.52+up-.79*b,.21],[2.53-.29*b,k*1.29,13.33+up-.84*b,.25],
      [1.72-.31*b,k*1.39,12.31+up-.91*b,.22],[1.11-.41*b,k*1.1,12.28+up-.94*b,.032]],light,5)
    }
   }
   // Split caudal fin and trailing flutes.
   sweep([[-2.32,0,5.58,1.68,1.46],[-4.17,0,5.49,1.52,1.13],[-5.63,.21*d,4.92,1.13,.89],
    [-6.84,.67*d,4.84,.71,.63],[-7.92,.87*d,5.42,.54,.48],[-8.52,.78*d,6.79+up,.31,.37]],white,9)
   for(const k of both)sweep([[-8.36,.79*d,6.38+up,.32],[-8.42,k*.87+.71*d,7.2+up,.65,.33],
    [-8.7,k*1.43+.66*d,7.43+up,.51,.3],[-9.37,k*2.27+.64*d,7.76+up,.028]],light,7)
   // Riders recline and turn. The varied poses are inferred from both
   // plates, which do not resolve each rider's face or individual gesture.
   const lean=high?-1.28:-.41
   loft([[-1.14,0,6.56,1.53,1.79],[-1.13,0,7.72,1.64,1.88],[-1.49,0,8.77,1.22,1.54],
    [-1.61,0,9.14,.99,1.14]],stone,12,.14)
   for(const k of both){
    sweep([[-1.39,k*.78,7.91,.77],[-.64,k*1.49,7.35,.72],[.27,k*1.96,6.77,.58],
     [.03,k*2.24,5.76,.48],[-.46,k*2.31,4.78,.31],[.39,k*2.32,4.42,.32]],white,7)
   }
   const l=-1.72+lean
   loft([[-1.48,0,8.49,1.09,1.13],[-1.63+lean*.51,0,9.79,.9,1.02],[l+.37,.19*d,10.9,1.04,1.4],
    [l,.26*d,11.69,.86,1.52],[l-.16,.28*d,12.09,.47,.69],[l-.16,.3*d,12.71,.43,.47]],white)
   head(l-.19,.34*d,13.18,.93,1.98,d*.41)
   sweep([[l,1.38*d,11.58,.28],[l+1.06,.76*d,11.02,.32],[l+1.29,-.43*d,10.71,.32],
    [-1.42,-1.01*d,9.44,.31],[-1.28,-1.12*d,8.93,.32]],light)
   sweep([[-1.28,-1.12*d,8.93,.3],[-2.49,-1.37*d,8.33,.34],[-3.52,-1.14*d,8.62,.31],
    [-4.32,-1.17*d,8.46,.25],[-5.19,-1.34*d,7.84,.06]],stone,6)
   arm([l+.19,-1.04*d,11.57],[l+1.97,-1.91*d,10.8],[1.27,-1.45*d,9.92],.84)
   if(high)arm([l,1.27*d,11.72],[l-.52,2.51*d,13.56],[l+.83,2.86*d,15.98],.87)
   else arm([l,1.41*d,11.55],[l-1.67,2.56*d,10.5],[l-3.64,3.48*d,10.91],.84)
   // Thin reins over the rippling mane.
   sweep([[1.27,-1.44*d,9.87,.096],[3.54,-1.72*d,9.93+up*.62,.087],
    [5.88,-.73*d,11.18+up,.095]],stone,5)
  }
 }
 // Low reclining groups and small standing attendants in the western water.
 for(const d of both){
  frame(-56,22.7*d,-d*.72)
  loft([[0,0,3.12,6.78,2.47],[0,0,3.95,6.31,2.12]],stone,14)
  sweep([[-5.96,0,4.14,.71],[-4.11,0,4.11,.94],[-2.44,0,4.56,1.06],
   [-.52,0,4.73,1.48],[1.1,0,5.72,1.32],[1.98,0,7.03,1.72,.83],[2.37,0,7.74,.58,.42]],white,9)
  head(2.44,0,8.17,.83,1.72)
  for(const j of both){
   arm([1.94,j*1.11,6.94],[3.28,j*1.34,6.43],[4.46,j*.49,8.78],.71)
   sweep([[-4.97,0,4.24,.69],[-5.87,j*.84,4.9,.67],[-6.74,j*1.43,5.16,.07]],light,7)
  }
  gem(4.41,0,8.93,.89,.77,1.41,light)
  head(4.42,0,10.51,.62)
  frame(-43,43*d,.46*d)
  loft([[0,0,3.12,2.27,1.69],[.51,0,4.17,1.44,1.15],[1.02,0,5.27,.77,.82],
   [1.37,0,6.61,.89,.99],[1.5,0,7.17,.49,.51]],white,10,.16)
  head(1.65,0,7.72,.74)
  for(const j of both)arm([1.27,j*.67,6.52],[2.09,j*1.08,7.03],[2.32,j*.46,8.72],.5)
 }
 frame()
 // Projecting coping and west balustrade. Keep the original 84 ft
 // working radius and the r=73, z=3.24 spray origins clear.
 function rim(profile,m,start=0,sweep=2*pi,n=80){
  put(new T.LatheGeometry(profile.map(([r,z])=>new T.Vector2(r,z)),n,start,sweep),fx,0,0,m)
 }
 for(let j=0;j<6;j++){
  const z=-7+2*j,r=84-j
  rim([[r-.1,z-.61],[r+.14,z-.43],[r+.22,z-.17],[r+.12,z+.03],[r-.34,z+.11]],white,0,pi,40)
 }
 rim([[78,3],[78.02,3.32],[78.41,3.59],[79.13,3.59],[79.34,3.35],[78.99,2.84]],light)
 rim([[78.64,-.17],[82.81,-.14],[83.03,.59],[83.03,2.84],[83.26,3.11],[83.19,3.48],[78.42,3.42]],stone,pi,pi,48)
 rim([[81.11,5.58],[82.87,5.58],[83,5.96],[82.93,6.24],[81.2,6.24],[81.08,5.58]],light,pi,pi,48)
 for(let i=2;i<119;i++){
  const a=pi*i/120,x=-82*sin(a),y=82*cos(a)
  if(i%15===0){
   block(x,y,3.4,2.51,2.45,2.91,white,a)
   block(x,y,6.31,2.85,2.77,.33,light,a)
  }else loft([[x,y,3.42,.63],[x,y,3.78,.57],[x,y,4.38,.29],[x,y,5.16,.53],[x,y,5.66,.38]],white,6)
 }
 // Fluted columns carrying eagles, visible either side of the barge.
 for(const side of both){
  const y=80*side
  for(const [z,w,h,m] of [[0,9,3.67,stone],[3.67,8.51,.72,light],[4.39,7.26,.56,white],
   [4.95,6.32,3.91,stone],[8.86,7.14,.57,light],[9.43,6.87,.51,white]])
   block(0,y,z,w,w,h,m)
  for(const i of both){
   gem(i*3.14,y,6.84,.47,1.26,1.21,white)
   gem(0,y+i*3.14,6.84,1.32,.47,1.22,white)
  }
  disk(0,y,9.94,3.11,.78,white,2.45,20)
  disk(0,y,10.72,2.58,.62,light,2.58,20)
  loft([[0,y,11.34,2.19],[0,y,18.53,2.12],[0,y,35.13,1.74]],white,48,.047)
  for(const [z,h,r,t,m] of [[35.13,.48,1.99,1.99,light],[35.61,2.81,1.78,2.95,stone],
   [38.42,.41,3.16,3.16,light],[38.83,.61,2.96,3.38,white],
   [39.44,.55,2.71,2.44,stone],[39.99,2.27,2.27,1.49,white],[42.26,.33,1.79,1.79,light]])
   disk(0,y,z,r,h,m,t,18)
  for(let i=0;i<12;i++){
   const a=i*pi/6
   sweep([[1.79*cos(a),y+1.79*sin(a),35.84,.32],[2.2*cos(a),y+2.2*sin(a),36.95,.53],
    [3.08*cos(a),y+3.08*sin(a),37.81,.72],[3.42*cos(a),y+3.42*sin(a),37.48,.23]],light,6)
  }
  gem(0,y,42.97,1.03,1.03,.94,stone)
  sweep([[-2.79,y,43.39,.33,.15],[-1.14,y,44.58,1.16,.7],[.27,y,45.67,1.47,1.27],
   [1.04,y,46.79,1.04,1.17],[1.4,y,47.51,.64,.57]],white,10)
  gem(1.74,y,47.47,.86,.64,.69,light)
  sweep([[2.21,y,47.58,.32],[2.74,y,47.41,.29],[2.94,y,47.08,.05]],stone)
  for(const i of both){
   line([0,y+i*.41,43.37],[-.46,y+i*.64,44.87],.27,.47,light)
   for(let j=0;j<6;j++){
    const k=j*.34
    sweep([[.72,y+i*.88,46.86-k,.49],[-.91,y+i*(1.26-.19*k),46.33-k,.54,.43],
     [-2.58+.37*k,y+i*(1.39-.32*k),45.29-k,.39,.32],
     [-3.76+.84*k,y+i*(1.33-.3*k),44.96-k,.046]],j%2?white:light)
   }
  }
 }
 for(const [m,b] of Object.entries(batches)){
  const g=new T.BufferGeometry()
  g.setAttribute('position',new T.Float32BufferAttribute(b.p,3))
  g.setAttribute('uv',new T.Float32BufferAttribute(b.uv,2))
  g.setIndex(b.i)
  g.computeVertexNormals()
  put(g,fx,0,0,m)
 }
}
