// Lighting and atmosphere studies based on D1 pp. 197–199. Coordinates in local feet.
function createAtmosphere({T,scene,renderer,sun,skyLight,reflection,model,mats,ft}){
 const clock={value:0}, power={value:0}
 const uniforms={zenith:{value:new T.Color()},horizon:{value:new T.Color()},sunColor:{value:new T.Color()},
  sunDir:{value:new T.Vector3()},night:{value:0},cloud:{value:0}}
 const sky=new T.Mesh(new T.SphereGeometry(2100,32,16),new T.ShaderMaterial({
  side:T.BackSide,depthWrite:false,uniforms,
  vertexShader:`
   varying vec3 ray;
   void main(){
    ray=position;
    gl_Position=projectionMatrix*viewMatrix*vec4(position+cameraPosition,1.);
   }`,
  fragmentShader:`
   uniform vec3 zenith,horizon,sunColor,sunDir;
   uniform float night,cloud;
   varying vec3 ray;
   float hash(vec2 v){
    vec3 p=fract(v.xyx*.1031);p+=dot(p,p.yzx+33.33);
    return fract((p.x+p.y)*p.z);
   }
   float noise(vec2 q){
    vec2 a=floor(q),w=fract(q);w=w*w*(3.-2.*w);
    return mix(mix(hash(a),hash(a+vec2(1,0)),w.x),mix(hash(a+vec2(0,1)),hash(a+1.),w.x),w.y);
   }
   void main(){
    vec3 d=normalize(ray);
    float h=max(d.y,0.);
    vec3 col=mix(horizon,zenith,1.-exp(-h*3.9));
    vec2 uv=d.xz/(.11+h)*1.6;
    float banks=.56*noise(uv)+.27*noise(uv*2.4)+.12*noise(uv*6.)+.05*noise(uv*16.);
    float dotSun=max(0.,dot(d,sunDir));
    float mist=smoothstep(.48,.78,banks)*smoothstep(.01,.20,h);
    col=mix(col,mix(horizon,vec3(1.,.93,.85),.4),mist*cloud);
    col+=sunColor*(.25*pow(dotSun,8.)+.65*pow(dotSun,180.)+1.8*smoothstep(.99990,.99996,dotSun));
    vec2 stars=d.xz/(1.+d.y)*440.;
    float pin=smoothstep(.994,1.,hash(floor(stars)))*(1.-smoothstep(.03,.25,length(fract(stars)-.5)));
    col+=night*smoothstep(.07,.4,h)*pin*.72;
    gl_FragColor=vec4(col,1.);
    #include <colorspace_fragment>
   }`
 }))
 sky.frustumCulled=false
 sky.renderOrder=-99
 scene.add(sky)
 // Paired basin rows, loggia outlines, dome colonnade, fountain tiers and street lamps.
 const sockets=[], strengths=[], tags=[]
 let tag=0
 const tagBuilding=value=>{tag=value}
 const detail={value:new T.Vector2()}
 function point(x,y,h,weight=1){sockets.push(x*ft,h*ft,-y*ft);strengths.push(weight);tags.push(tag)}
 function ring(x,y,z,r,count,a=0,span=Math.PI*2){
  for(let i=0;i<count;i++)point(x+r*Math.cos(a+i*span/count),y+r*Math.sin(a+i*span/count),z)
 }
 for(const s of [-1,1]){
  for(let x=-416;x<530;x+=6){
   if(x<25||x>106){point(x,147.6*s,-5,.8);point(x,149*s,.6)}
  }
  for(let x=-563;x<=-420;x+=6)point(x,s*186,3)
  for(let k=0;k<=17;k++){
   const a=1.67+k*.048
   for(const z of [-5,-1])point(-550+149*Math.cos(a),s*149*Math.sin(a),z)
  }
  for(let x=-355;x<530;x+=95)point(x,156*s,15,3.2)
  for(let x=-320;x<=458;x+=7)point(x,286*s,61)
  tag=s>0?2:0
  for(let x=-1000;x<=-650;x+=7)point(x,(s>0?287:310)*s,59)
  tag=0
  for(let y=52;y<=300;y+=6)point(766,s*y,56)
  for(let y=0;y<24;y++)point(768,20*s,y*1.05)
  for(let j=0;j<=10;j++){
   const a=j*Math.PI/20
   point(767,s*21*Math.cos(a),25+21*Math.sin(a))
  }
 }
 for(const z of [-5,-1])ring(530,0,z,149,80,-Math.PI/2,Math.PI)
 tag=1
 for(const z of [67,116])ring(-1050,0,z,88,92)
 for(let i=0;i<24;i++){
  const a=i*Math.PI/12
  for(let j=0;j<17;j++){
   const b=j*Math.PI/40,r=62*Math.cos(b)
   point(-1050+r*Math.cos(a),r*Math.sin(a),146+70*Math.sin(b),.8)
  }
 }
 tag=0
 for(const [z,r] of [[-2,83],[2,81],[5.8,82]])ring(-680,0,z,r,90)
 tag=1
 for(let i=-16;i<=16;i++)point(-918,i*8,65)
 tag=0
 // Amber incandescent rows, brighter white arc standards and five
 // suspended coronas. One shared socket list for WebGL and Blender.
 addFairLamps({T,point,ring,model,ft,mats,power,tagBuilding})
 const hall=FAIR.navigation.manufactures
 for(const [e,n,h] of naveGlobes(hall.center))point(e,n,h,2)
 for(const side of [-1,1])for(const v of [381,400,419])
  point(hall.center[0]+side*38,hall.center[1]+v,hall.roof.level+10,2)
 // Align each short column of illuminated haze with its modeled drum.
 // SH-056 and WI-309 support the display. The bearings are illustrative.
 const shafts=new T.Group()
 shafts.name='Promenade light in haze'
 scene.add(shafts)
 const mist=new T.ShaderMaterial({
  uniforms:{power},transparent:true,depthWrite:false,blending:T.AdditiveBlending,
  vertexShader:`
   varying float glow;
   void main(){
    vec4 p=modelViewMatrix*vec4(position,1.);
    float facing=max(dot(normalize(normalMatrix*normal),normalize(-p.xyz)),0.);
    glow=pow(1.-uv.y,3.)*sqrt(facing);
    gl_Position=projectionMatrix*p;
   }`,
  fragmentShader:`
   uniform float power;
   varying float glow;
   void main(){ gl_FragColor=vec4(.72,.83,1.,glow*power*.33); }`
 })
 for(const [x,y,z,a] of hall.roof.lamps){
  const length=740*ft,tilt=.24
  const dir=new T.Vector3(Math.cos(a)*Math.cos(tilt),Math.sin(tilt),-Math.sin(a)*Math.cos(tilt))
  const socket=new T.Vector3(x*ft,(z+4.97)*ft,-y*ft).addScaledVector(dir,2.16*ft)
  point(socket.x/ft,-socket.z/ft,socket.y/ft,4.5)
  const haze=new T.Mesh(new T.CylinderGeometry(31*ft,2.05*ft,length,24,16,true),mist)
  haze.quaternion.setFromUnitVectors(new T.Vector3(0,1,0),dir)
  haze.position.copy(socket).addScaledVector(dir,length*.5)
  shafts.add(haze)
 }
 // A single draw call of luminous points. They are display effects, not navigation geometry.
 const bulbs=new T.BufferGeometry()
 bulbs.setAttribute('position',new T.Float32BufferAttribute(sockets,3))
 bulbs.setAttribute('weight',new T.Float32BufferAttribute(strengths,1))
 bulbs.setAttribute('lampSite',new T.Float32BufferAttribute(tags,1))
 const lights=new T.Points(bulbs,new T.ShaderMaterial({
  uniforms:{power,detail},transparent:true,blending:T.AdditiveBlending,depthWrite:false,
  vertexShader:`
   attribute float weight,lampSite; uniform vec2 detail; varying float lampIntensity,arc;
   void main(){
    vec4 p=modelViewMatrix*vec4(position,1.);
    arc=step(1.85,weight);
    if((lampSite==1.&&detail.x==1.)||(lampSite==2.&&detail.y==1.))p.z=10.;
    p.z+=.23*arc;
    gl_Position=projectionMatrix*p;
    gl_PointSize=clamp(930.*weight/max(-p.z,1.),3.5+arc*2.,weight>4.?98.:44.);
    lampIntensity=mix(.68,1.,smoothstep(0.,1.,weight))*min(1.,(420.+arc*125.)/max(-p.z,1.));
   }`,
  fragmentShader:`
   uniform float power; varying float lampIntensity,arc;
   void main(){
    float r=length(gl_PointCoord-.5)*2.;
    vec3 hue=mix(vec3(1.,.51,.15),vec3(.60,.78,1.),arc);
    vec3 c=hue*exp(-r*4.5)+vec3(1.,.94,.80)*(1.-smoothstep(.06,.235,r));
    gl_FragColor=vec4(c,power*lampIntensity*(1.-smoothstep(.8,1.,r)));
   }`
 }))
 lights.name='FeteLights'
 scene.add(lights)
 // Pools below the six suspended opal globes and four corner lamps.
 mats.deckBoards.onBeforeCompile=s=>{
  s.uniforms.power=power
  s.vertexShader='varying vec3 deckPosition;\n'+s.vertexShader.replace('#include <begin_vertex>','#include <begin_vertex>\ndeckPosition=position;')
  s.fragmentShader='varying vec3 deckPosition; uniform float power;\n'+s.fragmentShader.replace('#include <emissivemap_fragment>',`
   #include <emissivemap_fragment>
   vec2 q=abs(vec2(deckPosition.x,-deckPosition.z)/.3048-vec2(65.,1138.5));
   vec2 d=vec2(q.x-38.,abs(q.y-400.)-19.*step(9.5,abs(q.y-400.)));
   vec2 corner=q-vec2(64.,539.);
   float lamp=exp(-dot(d,d)/93.)+.7*exp(-dot(corner,corner)/74.);
   totalEmissiveRadiance += diffuseColor.rgb*vec3(.80,.72,.56)*power*lamp;
  `)
 }
 // Warm falloff projected onto the pavement under the repeating lamp standards.
 mats.paving.onBeforeCompile=s=>{
  s.uniforms.power=power
  s.vertexShader='varying vec3 courtPosition;\n'+s.vertexShader.replace('#include <begin_vertex>','#include <begin_vertex>\ncourtPosition=position;')
  s.fragmentShader='varying vec3 courtPosition; uniform float power;\n'+s.fragmentShader.replace('#include <emissivemap_fragment>',`
   #include <emissivemap_fragment>
   vec2 p=courtPosition.xz/.3048;
   vec2 delta=vec2(mod(p.x+355.+47.5,95.)-47.5,abs(p.y)-156.);
   if(p.x>-401. && p.x<548.) totalEmissiveRadiance += vec3(.32,.155,.048)*power*exp(-dot(delta,delta)*.0026);
  `)
 }
 // The two principal lit subjects named in D1. Limit the reach to avoid spilling across the court.
 function beam(from,to,powerAtNight,angle){
  const lamp=new T.SpotLight(0xffe0ae,0,0,angle,.8,2)
  const enu=([x,y,z])=>[x*ft,z*ft,-y*ft]
  lamp.position.set(...enu(from))
  lamp.target.position.set(...enu(to))
  lamp.distance=lamp.position.distanceTo(lamp.target.position)*1.6
  scene.add(lamp,lamp.target)
  return level=>lamp.intensity=powerAtNight*level
 }
 // Approximate facade floodlighting seen on Jackson's print N1.
 const drumWash=beam([-863,0,75],[-1050,0,127],13500,.55)
 const fountainBeam=beam([-910,0,45],[-680,0,12],20000,.44)
 const republicBeam=beam([-790,275,110],[530,0,60],1150000,.038)
 // Modulate projected coordinates, retaining the architecture in each reflection.
 reflection.material.onBeforeCompile=s=>{
  s.uniforms.tide=clock
  s.fragmentShader='uniform float tide;\n'+s.fragmentShader
    .replace('vec4 base = texture2DProj( tDiffuse, vUv );',`
     vec2 q=vUv.xy/vUv.w;
     float ripple=sin(q.y*461.+tide*2.+sin(q.x*47.))+.47*sin(q.y*839.-tide*1.7+q.x*21.);
     vec4 base=texture2D(tDiffuse,q+vec2(.0008,.003)*ripple);
    `)
    .replace('#include <tonemapping_fragment>','gl_FragColor.a=.57;\n#include <tonemapping_fragment>')
 }
 function apply(mode,fairOpen=true){
  const a={...FAIR.lighting[mode]}
  if(!fairOpen)a.electric=0
  for(const field of ['zenith','horizon','sunColor'])uniforms[field].value.set(a[field])
  uniforms.cloud.value=a.cloud
  uniforms.night.value=Number(mode==='night')
  const [e,n,h]=a.sunENU
  sun.position.set(e,h,-n).normalize().multiplyScalar(540)
  uniforms.sunDir.value.copy(sun.position).normalize()
  sun.color.set(a.sunColor)
  sun.intensity=a.sunStrength
  skyLight.color.set(a.fill)
  skyLight.groundColor.set(a.bounce)
  skyLight.intensity=a.ambient
  scene.fog.color.set(a.horizon)
  scene.fog.density=a.haze
  power.value=a.electric
  lights.visible=shafts.visible=power.value>0
  mats.opal.emissive.set(0xeff8ff).multiplyScalar(3.6*a.electric)
  mats.deckBoards.emissive.set(0xf8b578).multiplyScalar(.018*a.electric)
  drumWash(a.electric)
  fountainBeam(a.electric)
  republicBeam(a.electric)
  renderer.shadowMap.needsUpdate=true
  mats.glass.emissive.set(0xffbc68).multiplyScalar(.26*a.electric)
  mats.lantern.emissive.set(0xffcc73).multiplyScalar(2*a.electric)
  mats.gold.emissive.set(0xffae47).multiplyScalar(.095*a.electric)
  mats.staff.emissive.set(0xffdcad).multiplyScalar(.042*a.electric)
  mats.trim.emissive.set(0xffdcad).multiplyScalar(.062*a.electric)
 }
 return {apply,studyLamps:(admin,hall)=>detail.value.set(Number(admin),Number(hall)),advance:t=>clock.value=t,lamps:{positionsMetersThree:sockets,weights:strengths}}
}
