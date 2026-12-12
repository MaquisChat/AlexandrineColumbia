// Compact controls are selected once so a rotation or an attached keyboard
// cannot swap layouts in mid-gesture. Query flags allow testing on hybrids.
const touchMode=(()=>{
 const override=new URLSearchParams(location.search).get('touch')
 const enabled=override===null?matchMedia('(pointer: coarse)').matches||
  (navigator.maxTouchPoints>0&&matchMedia('(max-width: 1100px)').matches):override==='1'
 document.documentElement.classList.toggle('touch',enabled)
 return enabled
})()

// Share one drag path across mouse, pen and touch. Each control owns one
// contact. The movement stick can stay down while another finger looks.
function bindViewPointers(canvas,turn,resetKeys){
 const active=new Map()
 function reset(){
  for(const contact of active.values())contact.cancel()
  resetKeys()
 }
 function checkCapture(){
  // A pending capture can disappear without a lostpointercapture event.
  // Never keep integrating a stick after its contact has gone away.
  for(const [id,contact] of active)if(!contact.el.hasPointerCapture(id))contact.cancel()
 }
 function hold(el,update,release,look=false){
  let owner=null
  function cancel(){
   if(owner===null)return
   const id=owner
   owner=null
   active.delete(id)
   el.classList.remove('held')
   release()
   if(el.hasPointerCapture(id))el.releasePointerCapture(id)
  }
  el.onpointerdown=e=>{
   if(e.button!==0||owner!==null)return
   e.preventDefault()
   try{el.setPointerCapture(e.pointerId)}
   catch(error){
    if(error.name==='NotFoundError')return // Already ended before delivery.
    throw error
   }
   if(!el.hasPointerCapture(e.pointerId))return
   // A swipe takes over from the Look stick, and vice versa.
   if(look)for(const contact of active.values())if(contact.look)contact.cancel()
   owner=e.pointerId
   active.set(owner,{el,cancel,look,type:e.pointerType})
   el.classList.add('held')
   update(e)
  }
  el.onpointermove=e=>{
   if(e.pointerId!==owner)return
   if(!el.hasPointerCapture(owner)||!(e.buttons&1))return cancel()
   update(e)
  }
  el.onlostpointercapture=e=>{if(e.pointerId===owner&&!el.hasPointerCapture(owner))cancel()}
  el.oncontextmenu=e=>e.preventDefault()
 }
 // If the browser retargets the release to another element it still reaches
 // the window first. A new primary contact also ends any stale gesture.
 for(const event of ['pointerup','pointercancel']){
  window.addEventListener(event,e=>active.get(e.pointerId)?.cancel(),true)
 }
 window.addEventListener('pointerdown',e=>{
  for(const [id,contact] of active){
   if(id===e.pointerId||(e.isPrimary&&contact.type===e.pointerType))contact.cancel()
  }
 },true)
 for(const event of ['pagehide','blur','resize'])window.addEventListener(event,reset)
 document.addEventListener('visibilitychange',reset)
 let swipe=null
 hold(canvas,e=>{
  if(swipe)turn((e.clientX-swipe.x)*.004,(e.clientY-swipe.y)*.004)
  swipe={x:e.clientX,y:e.clientY}
 },()=>swipe=null,true)
 return {hold,reset,checkCapture}
}

function createTouchExplorer({groups,go,watchReview,controls,state,setQuality,toggleReflection}){
 const {hold,reset}=controls
 const $=s=>document.querySelector(s)
 const paths={
  map:'M3 5 9 3l6 2 6-2v16l-6 2-6-2-6 2z M9 3v16 M15 5v16',
  menu:'M3 6h18M3 12h18M3 18h18',close:'M5 5l14 14M19 5 5 19',
  down:'m6 9 6 6 6-6',up:'m6 15 6-6 6 6',
  move:'M12 3v18M3 12h18M9 6l3-3 3 3M9 18l3 3 3-3M6 9l-3 3 3 3M18 9l3 3-3 3',
  look:'M2 12Q12 -3 22 12Q12 27 2 12ZM15 12a3 3 0 1 1-6 0 3 3 0 1 1 6 0',
  fly:'M2 9 22 3l-7 18-3-8z M12 13l10-10',
  walk:'M16 4a1.5 1.5 0 1 1-3 0 1.5 1.5 0 1 1 3 0 M5 13l2-4 5-2 4 5 4 1M12 7l-2 7 5 3 1 5M10 14l-2 5-5 2',
  fast:'m4 6 6 6-6 6m9-12 6 6-6 6',
  full:'M3 9V3h6m6 0h6v6m0 6v6h-6m-6 0H3v-6',
  restore:'M9 3v6H3M15 3v6h6M3 15h6v6m12-6h-6v6',
  book:'M12 6Q7 3 2 5v14q5-2 10 1 5-3 10-1V5q-5-2-10 1v14',
  hide:'M3 4l18 16M4 9l-2 3q5 7 12 6M10 6q6-1 12 6l-2 3',
  camera:'M3 7h5l2-3h4l2 3h5v13H3zM16 13a4 4 0 1 1-8 0 4 4 0 1 1 8 0'
 }
 const icon=key=>'<svg aria-hidden="true" viewBox="0 0 24 24"><path d="'+paths[key]+'"/></svg>'
 const pad=(id,key,label)=>'<div class="pad"><div id="'+id+'" class="stick" role="group" aria-label="'+label+
  ' joystick"><span>'+icon(key)+'</span></div><div class="padLabel">'+label+'</div></div>'
 document.body.insertAdjacentHTML('beforeend',`
 <section id="touchHud" aria-label="Explore the fair">
  <div class="touchBar">
   <button id="touchMap">${icon('map')}Map</button>
   <label id="where">
    <span>CHICAGO · <i data-year>1893</i></span>
    <span class="destination"><b></b>${icon('down')}</span>
    <select id="places" aria-label="Go to a viewpoint"></select>
   </label>
   <button id="touchMenu" aria-label="Explore menu" aria-haspopup="dialog">${icon('menu')}</button>
  </div>
  <button id="watchReview" hidden>Watch Wild West</button>
  <div id="thumbs">
   ${pad('moveStick','move','Move')}
   <div class="travel">
    <button id="touchFly"></button>
    <button id="speed" aria-pressed="false">${icon('fast')}Fast</button>
   </div>
   <div class="rightPad">
    <div id="altitude">
     <button id="descend" aria-label="Fly down">${icon('down')}</button>
     <button id="ascend" aria-label="Fly up">${icon('up')}</button>
    </div>
    ${pad('lookStick','look','Look')}
   </div>
  </div>
 </section>
 <button id="restoreHud" aria-label="Show controls" hidden>${icon('restore')}</button>
 <button id="closeArchive" aria-label="Close archive">${icon('close')}</button>
 <dialog id="exploreMenu" aria-labelledby="menuTitle">
  <div class="menuHead"><h2 id="menuTitle">Explore the fair</h2>
   <button id="closeMenu" autofocus aria-label="Close menu">${icon('close')}</button>
  </div>
  <div class="menuBody">
   <div class="twoAcross">
    <button id="expand">${icon('full')}<span>Full screen</span></button>
    <button id="hideHud">${icon('hide')}Hide controls</button>
   </div>
   <div class="twoAcross">
    <button id="touchHistory">Timeline &amp; people</button>
    <button id="touchFilms" aria-haspopup="dialog">Films</button>
   </div>
   <div class="sectionLabel">Lighting</div>
   <div id="sunOptions"><button>Day</button><button>Dusk</button><button>Night</button></div>
   <label class="qualityRow">Graphics<select id="quality">
     <option value="low">Low</option><option value="balanced">Balanced</option><option value="high">High</option>
   </select></label>
   <div class="twoAcross">
    <button id="effects"></button>
    <button id="mirror" aria-pressed="false">Reflections</button>
   </div>
   <div class="placeDetails">
    <h3></h3><p id="touchNote"></p>
    <div class="twoAcross">
     <button id="touchArchive">${icon('book')}Archive</button>
     <button id="touchStill">${icon('camera')}Save still</button>
    </div>
   </div>
   <details><summary>Camera and exports</summary>
    <div class="twoAcross">
     <button id="touchSave">Save camera</button><button id="touchGame">Game data</button>
    </div>
    <p>The complete 3D model is about 185 MB. Exporting it needs extra memory and may close the tab on smaller devices.</p>
    <button id="touchExport">Export GLB</button>
   </details>
   <details><summary>Touch guide</summary>
    <p>Move with the left stick. Drag the scene or hold the right stick to look around. Tap Level view when looking steeply up or down to face the horizon. Tap the title to jump to another viewpoint.</p>
    <p>Tap Fly and hold the arrows to change height. Walk returns you to the ground or gallery. If you are outside the marked walks, you return to the Court approach.</p>
    <p>Low reduces resolution and turns shadows off. High adds sharper shadows and basin reflections. If your browser cannot enter full screen, the viewer hides the controls instead.</p>
   </details>
  </div>
 </dialog>
 <div id="touchMessage" role="status"></div>`)
 const hud=$('#touchHud'),menu=$('#exploreMenu'),places=$('#places')
 const input={x:0,y:0,lookX:0,lookY:0,up:0,down:0,fast:false}
 // Radial displacement keeps diagonal and single-axis speeds equal.
 function stick(selector,a,b,look=false){
  const pad=$(selector),knob=pad.querySelector('span')
  hold(pad,e=>{
   const rect=pad.getBoundingClientRect(),range=rect.width*.32
   if(!range)return
   const dx=e.clientX-rect.left-rect.width/2,dy=e.clientY-rect.top-rect.height/2
   const distance=Math.hypot(dx,dy),radius=Math.min(distance/range,1)
   const gain=Math.max(0,(radius-.1)/.9)/Math.max(distance,.001)
   input[a]=dx*gain
   input[b]=dy*gain
   knob.style.transform='translate('+input[a]*range+'px,'+input[b]*range+'px)'
  },()=>{
   input[a]=input[b]=0
   knob.style.transform=''
  },look)
 }
 stick('#moveStick','x','y')
 stick('#lookStick','lookX','lookY',true)
 hold($('#ascend'),()=>input.up=1,()=>input.up=0)
 hold($('#descend'),()=>input.down=1,()=>input.down=0)
 $('#thumbs .travel').prepend($('#levelView'))
 $('#speed').onclick=()=>{
  input.fast=!input.fast
  $('#speed').setAttribute('aria-pressed',input.fast)
 }
 for(const [title,entries] of groups){
  const group=document.createElement('optgroup')
  group.label=title
  for(const [id,label] of entries)group.append(new Option(label,id))
  places.append(group)
 }
 places.onpointerdown=reset
 places.onchange=()=>{places.blur();go(Number(places.value))}
 function sync(){
  const {index,flying}=state()
  $('#watchReview').hidden=!state().atShow
  places.value=String(index)
  const label=places.selectedOptions[0]?.textContent||'Fairgrounds'
  $('#where .destination b').textContent=label
  $('#where .destination b').classList.toggle('longName',label.length>13)
  $('#exploreMenu h3').textContent=label
  $('#altitude').hidden=!flying
  $('#touchFly').innerHTML=flying?icon('walk')+'Walk':icon('fly')+'Fly'
 }
 $('#touchMap').onclick=()=>$('#map').click()
 $('#touchFly').onclick=()=>$('#fly').click()
 $('#closeArchive').onclick=()=>$('#study').click()
 let timer
 function message(text){
  const out=$('#touchMessage')
  clearTimeout(timer)
  out.textContent=text
  timer=setTimeout(()=>out.textContent='',3200)
 }
 function focusView(active){
  reset()
  clearTimeout(timer)
  $('#touchMessage').textContent=''
  hud.hidden=active
  $('#restoreHud').hidden=!active
 }
 const full=()=>document.fullscreenElement||document.webkitFullscreenElement
 function fullscreenLabel(){
  $('#expand span').textContent=full()?'Exit full screen':'Full screen'
 }
 $('#restoreHud').onclick=()=>focusView(false)
 $('#hideHud').onclick=()=>{menu.close();focusView(true)}
 $('#expand').onclick=async()=>{
  menu.close()
  const root=document.documentElement
  const request=root.requestFullscreen||root.webkitRequestFullscreen
  try{
   if(full())await (document.exitFullscreen||document.webkitExitFullscreen).call(document)
   else if(request)await request.call(root)
   else throw new Error()
  }catch{
   focusView(true)
   message('Full screen unavailable. Tap the corner to restore controls.')
  }
 }
 for(const event of ['fullscreenchange','webkitfullscreenchange']){
  document.addEventListener(event,()=>{fullscreenLabel();focusView(false)})
 }
 function refresh(){
  const {lighting,quality,reflections,running}=state()
  $('#quality').value=quality
  $('#mirror').setAttribute('aria-pressed',reflections)
  $('#effects').textContent=running?'Pause effects':'Play effects'
  $('#touchNote').textContent=$('#note').textContent
   .replace('Press M','Tap Map').replace('press G','choose Gallery from the viewpoint list')
  for(const b of menu.querySelectorAll('#sunOptions button')){
   b.setAttribute('aria-pressed',b.textContent.toLowerCase()===lighting)
  }
  fullscreenLabel()
 }
 for(const b of menu.querySelectorAll('#sunOptions button')){
  b.onclick=()=>{$('[data-light="'+b.textContent.toLowerCase()+'"]').click();refresh()}
 }
 $('#quality').onchange=e=>{setQuality(e.target.value);refresh()}
 $('#watchReview').onclick=watchReview
 $('#effects').onclick=()=>{$('#play').click();refresh()}
 $('#mirror').onclick=()=>{toggleReflection();refresh()}
 $('#touchArchive').onclick=()=>{menu.close();$('#study').click()}
 for(const [link,action] of [['#touchHistory','#historyToggle'],['#touchFilms','#showFilms'],['#touchStill','#still'],['#touchSave','#save'],['#touchGame','#world'],['#touchExport','#export']]){
  $(link).onclick=()=>{menu.close();$(action).click()}
 }
 $('#touchMenu').onclick=()=>{
  reset()
  refresh()
  menu.showModal()
  menu.scrollTop=0
 }
 $('#closeMenu').onclick=()=>menu.close()
 menu.onclick=e=>{
  const r=menu.getBoundingClientRect()
  if(e.target===menu&&(e.clientX<r.left||e.clientX>r.right||e.clientY<r.top||e.clientY>r.bottom))menu.close()
 }
 menu.onkeydown=e=>e.stopPropagation()
 menu.onclose=reset
 sync()
 return {input,sync,focusView,menu,message}
}
