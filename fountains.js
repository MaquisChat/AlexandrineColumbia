// Browser effect only. D1 lines 21134–21171, 21188–21189 describe 304 jets
// across the paired basins, a peak of 150 ft and concealed changing lights.
// No nozzle plan survives in our sources. Layout and choreography are studies.
function createFountains(T, scene, ft) {
  const root = new T.Group()
  root.name = 'Court fountain effects'
  root.scale.setScalar(ft)
  scene.add(root)

  // No integration history. Every drop remembers the pressure at its launch.
  // This lets a camera operator revisit any time without replaying the show.
  const uniforms = T.UniformsUtils.clone(T.UniformsLib.fog)
  uniforms.seconds = {value: 0}
  uniforms.lightMix = {value: 0}
  uniforms.resolution = {value: 720}
  const shader = new T.ShaderMaterial({
    uniforms, transparent: true, depthWrite: false, fog: true,
    vertexShader: `
      #include <fog_pars_vertex>
      uniform float seconds, lightMix, resolution;
      attribute vec4 arc;   // total x,z throw, nominal apex in feet, bank
      attribute vec4 seed;  // time phase, cross spread, radial spread, size
      varying vec4 tint;
      void main(){
        const float g=32.174;
        float speed=sqrt(2.*g*arc.z);
        float age=fract(seconds*g/(2.*speed)+seed.x)*2.*speed/g;
        float birth=seconds-age;
        bool memorial=arc.w<0.;
        float phase=memorial ? 0. : arc.w;
        float pulse=sin(birth*.79+phase);
        float pressure=memorial ? 1. : .90+.10*pulse;
        float rise=pressure*speed;
        float t=age*g/(2.*rise);
        float altitude=age*(rise-.5*g*age);
        float mist=step(.87,seed.w);
        vec2 drift=seed.yz*(1.+arc.z*.025)*(1.+mist);
        vec3 p=position;
        p.xz+=t*(arc.xy+drift);
        p.y+=altitude;
        vec4 mvPosition=modelViewMatrix*vec4(p,1.);
        gl_Position=projectionMatrix*mvPosition;
        if(t>1.) gl_Position=vec4(2.,2.,2.,1.);

        // Pixel diameter from the real projection, including the reflected view.
        float width=(.42+sqrt(arc.z)*.125)*(.64+.67*seed.w);
        float pixels=.5*resolution*projectionMatrix[1][1]*width*length(modelViewMatrix[0].xyz)/max(.1,-mvPosition.z);
        gl_PointSize=clamp(pixels*mix(1.,4.7,mist),1.2,42.);
        float opacity=mix(.57,.06,mist)*clamp(pixels,.16,1.);
        float hue=.5+.5*sin(.41*seconds+phase*1.68+t*.46);
        vec3 light=mix(vec3(.025,.52,1.),vec3(1.,.125,.052),hue);
        light=mix(light,vec3(1.,.81,.46),memorial ? 1. : .38*abs(pulse));
        vec3 foam=mix(vec3(.46,.74,.86),vec3(1.),.28+.72*seed.w);
        tint=vec4(mix(foam,light*1.25,lightMix),opacity);
        #include <fog_vertex>
      }
    `,
    fragmentShader: `
      #include <fog_pars_fragment>
      varying vec4 tint;
      void main(){
        vec2 v=gl_PointCoord*2.-1.;
        float r2=dot(v,v);
        if(r2>1.) discard;
        float falloff=1.-r2;
        gl_FragColor=vec4(tint.rgb,tint.a*falloff*falloff);
        #include <tonemapping_fragment>
        #include <colorspace_fragment>
        #include <fog_fragment>
      }
    `
  })

  let state = 1893
  function random(){
    state = (Math.imul(1664525,state) + 1013904223) >>> 0
    return state / 4294967296
  }

  function basin(east,north,grade,electric){
    const starts=[], arcs=[], seeds=[]
    function ring(count,radius,landing,apex,bank,samples){
      for(let j=0;j<count;j++){
        const a=(j+(electric?0:.5))*2*Math.PI/count
        const c=Math.cos(a), s=Math.sin(a)
        const maxHeight=apex*(.94+.06*Math.cos(4*a))
        for(let k=0;k<samples;k++){
          starts.push(radius*c,0,radius*s)
          arcs.push((landing-radius)*c,(landing-radius)*s,maxHeight*(1-.043*random()),bank)
          seeds.push((k+random())/samples,random()*2-1,random()*2-1,random())
        }
      }
    }
    if(electric){
      // 152 jets per pool. Different trajectories break up the outer curtain.
      ring(8,  1,  6,150,0, 300)
      ring(24, 4, 15, 78,1, 180)
      ring(48,10, 23, 34,2, 105)
      ring(48,17,  8, 18,3,  78)
      ring(24,24, 13,  8,4,  54)
    }else{
      // Keep the sculpture legible. Low streams fall inside the circular rim.
      ring(16,73,53, 4,-1,62)
    }
    const geom=new T.BufferGeometry()
    geom.setAttribute('position',new T.Float32BufferAttribute(starts,3))
    geom.setAttribute('arc',new T.Float32BufferAttribute(arcs,4))
    geom.setAttribute('seed',new T.Float32BufferAttribute(seeds,4))
    geom.boundingSphere=new T.Sphere(new T.Vector3(0,electric?75:2,0),84)
    const spray=new T.Points(geom,shader)
    spray.position.set(east,grade,-north)
    spray.name=electric?'Electric spray '+north:'Columbian spray'
    const viewport=new T.Vector4()
    spray.onBeforeRender=renderer=>{
      uniforms.resolution.value=renderer.getCurrentViewport(viewport).w
      shader.uniformsNeedUpdate=true
    }
    root.add(spray)
  }
  basin(-625,-210,2.54,true)
  basin(-625, 210,2.54,true)
  basin(-680,   0,3.24,false)
  return {
    update(seconds,mode,enabled=true){
      root.visible=enabled
      uniforms.seconds.value=seconds
      uniforms.lightMix.value=mode==='night' ? 1 : mode==='dusk' ? .54 : 0
    }
  }
}
