// The programmes WW-PROGRAM, WW-LOC and WW-BLAKELEY name the opening
// tune and Cowboy Band. This brief arrangement and all effects are new.
// No audio context, samples or timers are created until a visitor opts in.
function makeShowSound(){
 const rate=22050,tau=2*Math.PI
 let ctx,enabled=false,active
 const tracks=new Map(),samples=new Map()
 // Reuse short synthesized percussion samples across cues. Each pitch
 // gets its own seeded noise so seeking never changes the performance.
 function impact(hz,tail,noise){
  const step=hz<180?6:hz<560?17:47
  hz=Math.round(hz/step)*step
  const id=hz+':'+tail
  if(samples.has(id))return samples.get(id)
  const data=new Float32Array(Math.ceil(tail*5*rate))
  const w=tau*hz/rate,p=2*Math.cos(w),q=2*Math.cos(2.51*w)
  const decay=Math.exp(-1/(rate*tail))
  let a=0,b=-.63*Math.sin(w),c=0,d=-.43*Math.sin(w*2.51),prev=0
  let level=1,seed=hz
  for(let i=0;i<data.length;i++){
   seed=(Math.imul(seed,1664525)+1013904223)>>>0
   const sample=seed/2147483648-1
   data[i]=level*Math.min(1,i*.037)*(a+c+(sample-prev*.58)*noise)
   const x=p*a-b,y=q*c-d
   b=a;a=x;d=c;c=y;prev=sample
   level*=decay
  }
  samples.set(id,data)
  return data
 }
 function render(number,seconds){
  const buffer=ctx.createBuffer(1,Math.ceil(rate*seconds),rate)
  const mix=buffer.getChannelData(0)
  let seed=1893+number
  function random(){
   seed=(Math.imul(seed,1664525)+1013904223)>>>0
   return seed/4294967296
  }
  if(number===0){
   // Star-Spangled Banner opening, B flat. Each duration is in quarter
   // notes, beginning with a dotted pickup. Cornets over a low brass trio.
   const melody=[[65,.75],[62,.25],[58,1],[62,1],[65,1],[70,1.5],[74,.5],[72,1],
    [70,1],[62,1],[64,1],[65,2],[65,.75],[65,.25],[74,1.5],[72,.5],[70,1],
    [69,1],[67,1],[69,1],[70,1],[70,2]]
   const beat=(seconds-.18)/22
   // Wavetable with a wide brass spectrum. The harmonics bloom after
   // the initial attack and diminish on the tail of each note.
   const wave=new Float32Array(4096),sine=new Float32Array(4096)
   for(let j=0;j<sine.length;j++)sine[j]=Math.sin(tau*j/4096)
   for(let j=0;j<wave.length;j++)for(let k=2;k<=11;k++)
    wave[j]+=1.55*Math.sin(tau*k*j/4096+.23*k)/(k+.067*k*k)
   function horn(t,midi,length,amp,edge){
    const f=440*2**((midi-69)/12),first=Math.round(t*beat*rate)
    const end=Math.min(mix.length,first+Math.round((length*beat+.06)*rate))
    let phase=0
    for(let i=first;i<end;i++){
     const u=(i-first)/rate,left=(end-i)/rate
     const env=Math.min(1,u/.028,left/.087)
     phase+=f/rate*(1-.013*Math.max(0,1-u*26)+.0023*sine[(21513*u)&4095])
     mix[i]+=amp*env*(sine[(phase*4096)&4095]+edge*env*wave[(phase*4096)&4095])
    }
   }
   let t=0
   for(const [m,n] of melody){
    horn(t,m,n,.106,.93)
    horn(t+.012,m-.06,n,.046,.55)
    t+=n
   }
   for(const [i,[bass,a,b]] of [[34,50,53],[34,50,53],[36,48,52],[41,48,53],
     [34,50,53],[41,48,51],[34,50,53]].entries()){
    const q=1+3*i
    horn(q,bass,2.86,.071,.49)
    for(const pitch of [a,b])horn(q+.025,pitch,2.83,.046,.55)
   }
   for(let i=1680;i<mix.length;i++)mix[i]+=.15*mix[i-1680]
  }else{
   // A light pair of hoof sounds, sandy scuff and hollow impact. Offset
   // multiple riders so that a file of horses does not beat in unison.
   function hit(t,strength,hz,tail,noise){
    const first=Math.round(t*rate),data=impact(hz,tail,noise)
    const n=Math.min(mix.length-first,data.length)
    for(let i=0;i<n;i++)mix[first+i]+=data[i]*strength
   }
   const wagon=number===5||number===13
   const walk=number===5||number===19
   const trot=number===1||number===12
   const period=walk?1.02:trot ? .5 : (number===3||number===10) ? .43 : .54
   const steps=walk?[0,.24,.51,.76]:trot?[0,.5]:[0,.15,.34,.52]
   const files=number===4?1:trot?4:3
   for(let j=0;j<files;j++){
    for(let t=j*.145;t<seconds;t+=period*(1+.028*j)){
     const level=.092*(.67+.3*Math.cos(1.17*t+j))/(1+.52*j)
     for(const [k,step] of steps.entries()){
      const at=t+period*step+random()*.017
      const a=level*(k%2 ? .68 : 1)
      hit(at,a,82+random()*46,.046,.48)
      hit(at+.012,a*.79,278+random()*125,.016,1.2)
     }
    }
   }
   if(wagon)for(let t=.13;t<seconds;t+=.091+.062*random()){
    hit(t,.047,53+17*random(),.108,.54)
    hit(t+.038,.021,373+82*random(),.036,.75)
   }
   if(number===19){
    const span=Math.min(4,seconds)
    for(let t=0;t<span;t+=.006+random()*.017){
     const level=.036*Math.min(1,t*1.5,(span-t)*1.35)*random()
     hit(seconds-span+t,level,690+random()*712,.023,2.45)
    }
   }
  }
  const level=number===0 ? .72 : 1.24
  for(let i=0;i<mix.length;i++)mix[i]*=level*Math.min(1,i/330,(mix.length-i)/2450)
  return buffer
 }
 function quiet(){
  if(!active)return
  const {gain,source}=active,now=ctx.currentTime
  gain.gain.cancelScheduledValues(now)
  gain.gain.setTargetAtTime(0,now,.006)
  source.stop(now+.038)
  active=null
 }
 function stop(){quiet();enabled=false}
 function toggle(){
  if(enabled){stop();return false}
  const Audio=window.AudioContext||window.webkitAudioContext
  if(!Audio)return false
  try{
   if(!ctx||ctx.state==='closed')ctx=new Audio()
   enabled=true
   ctx.resume().catch(stop)
  }catch{stop()}
  return enabled
 }
 function update(seconds,cue,running){
  if(!enabled)return
  if(!cue||!running){quiet();return}
  const elapsed=seconds-cue.start
  if(!(elapsed>=0&&elapsed<cue.duration)){quiet();return}
  const key=cue.number+'@'+cue.duration
  if(active&&active.key===key&&Math.abs(ctx.currentTime-active.start-elapsed)<.16)return
  quiet()
  if(!tracks.has(key))tracks.set(key,render(cue.number,cue.duration))
  const source=ctx.createBufferSource(),gain=ctx.createGain(),now=ctx.currentTime
  source.buffer=tracks.get(key)
  source.connect(gain).connect(ctx.destination)
  gain.gain.setValueAtTime(0,now)
  gain.gain.linearRampToValueAtTime(1,now+.023)
  source.start(now,elapsed)
  active={key,source,gain,start:now-elapsed}
 }
 return {toggle,update,stop}
}
