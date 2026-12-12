// P2-030 establishes the silhouette and repeating lozenges. P2-031 shows
// three steps, Ionic capitals, pendant glass and tiered sample cases.
// All dimensions here are estimates from those views, in local feet.
function makeElectricTower({T,box,drum,rod,oval,put,pillar,dome},x,y){
 const turn=2*Math.PI
 const at=(radius,a)=>[x+radius*Math.cos(a),y+radius*Math.sin(a)]
 function band(z,r,h,material,upper=r,sides=48){
  drum(x,y,z,r,h,material,upper,sides)
 }
 function globe(cx,cy,z,r,h,key){
  put(new T.SphereGeometry(1,8,5).scale(r,h,r),cx,cy,z,key)
 }

 // Steps and circular case. The small samples are representative forms.
 for(let j=0;j<3;j++){
  band(j*.54,20.88-j,.46,'umber')
  band(j*.54+.46,21-j,.08,'gilt')
 }
 band(1.62,8.7,2.25,'ivory',8.5,12)
 band(3.87,8.75,.22,'iron',8.75,12)
 band(4.09,6.2,5.91,'oak',6.2,12)
 for(let j=0;j<4;j++)band(4.2+1.4*j,8.3,.13,'gilt',8.3,12)
 for(let j=0;j<12;j++){
  const angle=j*turn/12
  drum(...at(8.1,angle),4,.095,4.7,'iron',.095,6)
  for(let k=0;k<3;k++){
   const z=4.33+1.4*k
   drum(...at(7.5,angle+.17),z,.53,1.01,'glaze',.13,8)
   globe(...at(7.5,angle+.37),z+.45,.42,.45,k===2?'bulb':'ivory')
  }
  drum(...at(7.47,angle+.25),8.53,.3,1.18,'glaze',.57,8)
 }
 band(10,6.2,10,'bronze')
 band(10,6.45,.25,'gilt')

 // Column ring and opposed volutes facing the aisle.
 for(let j=0;j<12;j++){
  const a=turn*(j+.5)/12
  const [cx,cy]=at(16.1,a)
  drum(cx,cy,1.62,1.5,.42,'ivory',1.47,16)
  drum(cx,cy,2.04,1.27,.27,'gilt',1.22,16)
  drum(cx,cy,2.31,1.07,15.69,'trim',.91,16)
  drum(cx,cy,18,1,.58,'gilt',1.36,16)
  box(cx,cy,18.58,2.5,3,.42,'iron',a)
  for(const dir of [-1,1]){
   const u=cx+Math.cos(a)-dir*1.12*Math.sin(a)
   const v=cy+Math.sin(a)+dir*1.12*Math.cos(a)
   const coil=new T.TorusGeometry(.31,.105,4,10).rotateY(Math.PI/2)
   put(coil,u,v,18.53,'gilt',a)
  }
  // Cluster of crystal drops, varied cord lengths under the dark soffit.
  for(let m=0;m<4;m++){
   const [px,py]=at(m===3?11.7:15.6,a+(m+1)*turn/48)
   const z=16-.47*((j+3*m)%4)
   drum(px,py,z,.048,19-z,'iron',.048,5)
   drum(px,py,z-.3,.25,.3,'gilt',.15,8)
   const key=['bulb','aquaLamp','bulb','rubyLamp'][m]
   globe(px,py,z-.6,.47,.48,key)
   if(m!==3)drum(px,py,z-1.93,.023,1.26,key,.45,8)
  }
 }
 band(19,17.7,.58,'iron')
 band(19.58,18.1,.25,'gilt')
 band(19.83,17.8,2.5,'ivory')
 band(22.33,18.45,.52,'bronze')
 band(22.85,18.8,.42,'gilt')
 for(let j=0;j<96;j++){
  const a=turn*j/96
  box(...at(17.99,a),21.9,.68,.46,.48,'gilt',a)
 }
 put(new T.SphereGeometry(1,48,9,0,turn,0,Math.PI/2).scale(17.9,8.3,17.9),x,y,23.27,'ivory')
 for(let j=0;j<24;j++){
  const rib=new T.TorusGeometry(1,.008,4,9,Math.PI/2).scale(17.94,8.4,17.94)
  put(rib,x,y,23.27,'gilt',turn*j/24)
 }
 band(31,6.85,.68,'gilt')
 band(31.68,6.4,1.75,'ivory',5.8)
 band(33.43,6.1,.57,'bronze')

 // Concentric facets form a dark diamond fret over an illuminated shaft.
 // Batch the repeated lights per material. Each stud is an octahedron.
 const batches={}
 function append(key,verts,indices){
  const batch=batches[key]??={v:[],i:[]}
  const offset=batch.v.length/3
  for(const [r,a,z] of verts)batch.v.push(r*Math.cos(a),z,-r*Math.sin(a))
  for(const index of indices)batch.i.push(offset+index)
 }
 function stud(r,a,z,size,key){
  const theta=size/r
  append(key,[[r+size,a,z],[r-size,a,z],[r,a-theta,z],[r,a,z-size],[r,a+theta,z],[r,a,z+size]],
   [0,2,3,0,3,4,0,4,5,0,5,2,1,3,2,1,4,3,1,5,4,1,2,5])
 }
 const start=34, pitch=2.2, rows=24, panel=turn/12
 band(start,5.02,rows*pitch,'iron',5.02,48)
 for(let j=0;j<12;j++){
  const a=panel*j
  drum(...at(5.02,a),start,.1,rows*pitch,'gilt',.1,6)
  for(let k=0;k<rows;k++){
   const z=start+(k+.5)*pitch, center=a+.5*panel
   const r=5.24,half=.47*pitch
   append((k+j)%3===0?'aquaLamp':'bulb',
    [[r,center,z-half],[r,center+.445*panel,z],[r,center,z+half],[r,center-.445*panel,z]],
    [0,1,2,0,2,3])
   stud(5.26,center,z,.32,'iron')
   stud(5.48,center,z,.16,(j+k)%2?'rubyLamp':'gilt')
   stud(5.16,a,z,.16,'bulb')
   stud(5.16,a,z-half,.13,'aquaLamp')
  }
 }

 // Banded capital and open wire finial. Keep the top clear of the roof.
 band(86.8,5.55,.62,'gilt')
 band(87.42,5.25,1.8,'ivory')
 band(89.22,5.6,.48,'gilt')
 band(89.7,5.5,3,'bronze',7.6)
 band(92.7,7.9,.67,'gilt')
 band(93.37,7.3,1.63,'iron',6.35)
 band(95,6.58,.38,'gilt')
 for(let j=0;j<36;j++){
  const a=j*turn/36
  stud(5.32,a,88.32,.38,j%2?'rubyLamp':'aquaLamp')
  stud(7.58,a,92.52,.23,'bulb')
  stud(7.18,a,93.87,.21,'bulb')
 }
 for(const [key,{v,i}] of Object.entries(batches)){
  // No separate texture atlas required. Keep attributes compatible with the group.
  const geom=new T.BufferGeometry()
  geom.setAttribute('position',new T.Float32BufferAttribute(v,3))
  geom.setAttribute('uv',new T.Float32BufferAttribute(new Float32Array(v.length/3*2),2))
  geom.setIndex(i)
  geom.computeVertexNormals()
  put(geom,x,y,0,key)
 }
 band(95.38,3.6,.7,'iron',2.9)
 band(96,1.24,1,'gilt',.8)
 globe(x,y,99.2,2.2,2.9,'bulb')
 for(let j=0;j<4;j++){
  const ring=new T.TorusGeometry(1,.025,4,26).scale(3.05,3.95,3.05)
  put(ring,x,y,100,'gilt',j*turn/8)
 }
}
