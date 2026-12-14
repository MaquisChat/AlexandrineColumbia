// Indexed finishes for the Blender studies. A vertex texture lookup keeps
// the linked modules intact and avoids one draw per Blender material slot.
function makeStudyFinishes(T,materials,building){
 const electric=building==='electricity'
 const southern=building==='anthropology'||building==='forestry'
 const turn=southern?(building==='anthropology' ? .6260275645612475 : .6060275645612475):0
 const origin=building==='manufactures'?new T.Vector3(65,0,-1138.5):
  building==='anthropology'?new T.Vector3(846,4,2039):
  building==='forestry'?new T.Vector3(1126.86,0,2002.16):
  electric?new T.Vector3(-832,0,-645):new T.Vector3(-1050,0,0)
 origin.multiplyScalar(.3048)

 // The static GLB carries the daytime finishes. Evening colors follow the
 // Blender lighting rigs, with the brightest glass toned down for sRGB.
 const night={
  Light:[0xffca7b,2.5],Skyglass:[0xffca7b,1.1],Clear:[0xffca7b,.64],Glass:[0xffca7b,.27],
  Lamp:[0xffbe73,5],Opal:[0xffe0ab,1.85],Crystal:[0xd5efff,.95],Amber:[0xffae43,1.9],Emerald:[0x38c7a1,1.5],
  Daylight:[0x38496c,.23],Murallight:[0xffe1aa,2],Ruby:[0xd41418,2.3],Sapphire:[0x164bff,2.3]
 }
 const styles={Parquet:1,Scagliola:2,Glass:3,Skyglass:3,Clear:3}
 const circuits=['Ruby','Pearl','Sapphire']
 const count=materials.length
 const data=new Float32Array(count*12)
 for(const [i,m] of materials.entries()){
  const p=m.pbrMetallicRoughness
  const [group,name]=m.name.split(' · ')
  const circuit=group==='Tower of Light'?circuits.indexOf(name):-1
  const [r,g,b]=p.baseColorFactor??[1,1,1]
  const metal=p.metallicFactor??1
  const style=circuit>=0?5+circuit:(styles[name]??(metal>.45?4:0))
  const day=new T.Color().fromArray(m.emissiveFactor??[0,0,0])
  day.multiplyScalar(m.extensions?.KHR_materials_emissive_strength?.emissiveStrength??1)
  if(name==='Daylight')day.multiplyScalar(.36)
  // Slight warm fill from the Court and the hall lamps. Distribute
  // clipped highlights on the narrow tower across its reflective backing.
  let glow=new T.Color(r,g,b).multiply(new T.Color(1,.67,.39)).multiplyScalar(.06)
  if(circuit>=0)glow=day.clone().multiplyScalar(1/.35)
  else if(night[name])glow=new T.Color(night[name][0]).multiplyScalar(night[name][1])
  data.set([r,g,b,p.roughnessFactor??1],4*i)
  data.set([day.r,day.g,day.b,metal],4*(count+i))
  data.set([glow.r,glow.g,glow.b,style],4*(2*count+i))
 }
 const table=new T.DataTexture(data,count,3,T.RGBAFormat,T.FloatType)
 table.needsUpdate=true
 const uniforms={
  studyPalette:{value:table},studyOrigin:{value:origin},studyNight:{value:0},
  studyTurn:{value:new T.Vector2(Math.cos(turn),Math.sin(turn))},
  studyCircuits:{value:new T.Vector3()},studyBounce:{value:new T.Vector3()}
 }
 const material=new T.MeshStandardMaterial({name:building+' · study',side:T.DoubleSide})
 material.customProgramCacheKey=()=>'alexandrine-study-1'
 material.onBeforeCompile=shader=>{
  Object.assign(shader.uniforms,uniforms)
  const surface=`
   uniform float studyNight;
   flat varying vec4 studyBody;
   flat varying vec4 studyLamp;
   varying vec4 studyPoint;
  `
  shader.vertexShader=surface+`
   attribute float finish;
   uniform highp sampler2D studyPalette;
   uniform vec3 studyOrigin,studyCircuits;
   uniform vec2 studyTurn;
  `+shader.vertexShader.replace('#include <project_vertex>',`
   #include <project_vertex>
   int slot=int(finish);
   studyBody=texelFetch(studyPalette,ivec2(slot,0),0);
   vec4 daylight=texelFetch(studyPalette,ivec2(slot,1),0);
   vec4 evening=texelFetch(studyPalette,ivec2(slot,2),0);
   if(evening.w>=5.)evening.rgb*=studyCircuits[int(evening.w)-5];
   studyLamp=vec4(mix(daylight.rgb,evening.rgb,studyNight),daylight.w);
   // Recover meter coordinates after instancing, also for the reflected camera.
   studyPoint=vec4(mvPosition.xyz*mat3(viewMatrix)+cameraPosition-studyOrigin,evening.w);
   studyPoint.xz=mat2(studyTurn,vec2(-studyTurn.y,studyTurn.x))*studyPoint.xz;
  `)
  shader.fragmentShader=surface+`
   uniform vec3 studyBounce;
   float studyHash(vec2 p){
    vec3 q=fract(p.xyx*vec3(.1031,.1030,.0973));
    q+=dot(q,q.yzx+33.33);
    return fract((q.x+q.y)*q.z);
   }
  `+shader.fragmentShader
   .replace('#include <color_fragment>',`
    #include <color_fragment>
    diffuseColor.rgb*=studyBody.rgb;
    vec3 site=studyPoint.xyz;
    float style=studyPoint.w;
    if(abs(style-1.)<.5){
     // Parquet uses the same plank spacing as the procedural Blender floor.
     vec2 p=site.xz*1.8/vec2(3.12,.29);
     vec2 fade=fwidth(p);
     p.x+=.5*mod(floor(p.y),2.);
     vec2 edge=.5-abs(fract(p)-.5);
     vec2 seam=smoothstep(vec2(0.),vec2(.003,.025)+fade*.4,edge);
     float board=.85+.35*studyHash(floor(p));
     float grain=.04*sin(p.y*53.+p.x*2.+.9*sin(p.y*27.+p.x));
     float wood=(board+grain)*(.74+.26*seam.x*seam.y);
     diffuseColor.rgb*=mix(wood,1.,smoothstep(.04,.48,fade.y));
    }else if(abs(style-2.)<.5){
     vec2 p=vec2(site.x+.4*site.z,site.y);
     float vein=sin(5.*p.x+9.*p.y+2.*sin(3.*p.x-2.*p.y)+.6*sin(13.*p.y));
     diffuseColor.rgb=mix(diffuseColor.rgb,vec3(.53,.31,.16),.38*smoothstep(.74,1.,vein));
    }
   `)
   .replace('#include <roughnessmap_fragment>','float roughnessFactor=studyBody.a;')
   .replace('#include <metalnessmap_fragment>','float metalnessFactor=studyLamp.a;')
   .replace('#include <emissivemap_fragment>',`
    totalEmissiveRadiance=studyLamp.rgb;
    if(style>2.5&&style<4.5){
     // Analytic sky reflection to keep glass and metal legible without a cubemap.
     vec3 viewDir=normalize(vViewPosition);
     float h=(reflect(-viewDir,normal)*mat3(viewMatrix)).y;
     float rim=pow(1.-clamp(dot(viewDir,normal),0.,1.),4.);
     vec3 sky=mix(vec3(.49,.33,.19),vec3(.55,.73,.94),smoothstep(-.08,.35,h));
     sky=mix(sky,vec3(.26,.16,.08),studyNight);
     vec3 tint=style<3.5?vec3(.06+.31*rim):diffuseColor.rgb*(.62+.23*rim)*metalnessFactor;
     totalEmissiveRadiance+=sky*tint;
    }
    float radial=dot(site.xz,site.xz);
    float shaft=(1.-smoothstep(2.,7.,radial))*smoothstep(6.,9.,site.y)*(1.-smoothstep(20.,24.,site.y));
    totalEmissiveRadiance+=diffuseColor.rgb*studyBounce*(shaft+.14/(1.+radial*.026));
   `)
 }

 // blender/electricity/lighting.py, frames 1, 33, 65, 97, 129, 161 and 193.
 // Equal horizontal Bezier handles. Only four vertical offsets are nonzero.
 const levels=[[6,3.4,7],[11,.27,.63],[.42,7,.7],[.34,.23,14],[6,4,6],[.42,6,.51]]
 const offsets=[[0,0,0],[0,0,0],[-.08,0,.07],[0,0,0],[0,1.4425,-3.3725],[0,0,0]]
 function update(lighting,seconds){
  const power=lighting==='night'?1:lighting==='dusk'?.58:0
  uniforms.studyNight.value=power
  if(!electric)return
  const phase=seconds%8*24/32
  const i=Math.floor(phase),j=(i+1)%6,t=phase-i,u=1-t
  const lamps=uniforms.studyCircuits.value
  for(let c=0;c<3;c++){
   const a=levels[i][c],b=levels[j][c]
   lamps.setComponent(c,a+(b-a)*t*t*(3-2*t)+3*u*t*(u*offsets[i][c]-t*offsets[j][c]))
  }
  const {x:r,y:w,z:b}=lamps
  uniforms.studyBounce.value.set(.66*r+w+.008*b,.007*r+.83*w+.07*b,.009*r+.58*w+b)
   .multiplyScalar(.033*power)
 }
 return {material,update,dispose(){table.dispose();material.dispose()}}
}
