// Attach source records after the derived rooms and interactions exist.
// Some rooms share the same records array with their navigation entry.
function addAlbumViews(fair){
 const byStop={
  S1:['OV-024','OV-026','BC-016','BC-026'],S2:['OV-027','BC-032'],S3:['OV-017'],S4:['BC-026','OV-027'],
  S5:['OV-017','OV-019'],S6:['OV-024','BC-026'],S7:['OV-026'],S8:['BC-032','OV-027'],
  S11:['OV-038'],S14:['OV-033','OV-061'],S15:['OV-061'],S18:['OV-044'],S20:['BC-061','OV-061'],
  S22:['OV-076'],S28:['BC-107'],S31:['BC-107'],S32:['OV-103'],S33:['OV-107'],S34:['BC-107','BC-113'],
  S35:['OV-021','BC-032'],S37:['OV-007'],S38:['OV-010'],S51:['BC-018','BC-019'],S52:['BC-025'],
  S58:['OV-044'],S61:['BC-061']
 }
 for(const action of fair.interactions){
  const {stop}=action
  const records=action.records??=[]
  for(const id of byStop[stop]||[])if(!records.includes(id))records.push(id)
 }
 fair.detailViews.push({id:'C10',label:'Wheel · east approach',
  eye:[-3936.3884,4462.4592,5.5],target:[-4038.0687,4432.3575,24],vfov:37,
  records:['W1-1','W1-2','P2-105','BC-107'],
  description:'Passenger cars above the Midway. Open Films to see the original wheel after its move to North Clark Street.'})
}
addAlbumViews(FAIR)

// Keep normal 1893 navigation and the swept historic comparisons separate.
// Each history layer is built once on first use. No duplicate fair is retained.
function makeHistory({T,model,mats,ft,visitors,camera,canvas,change,invalidate,reframe,ready,university}){
 const $=s=>document.querySelector(s),all=FAIR.history.phases
 const standard=all.filter(p=>!p.landscape)
 let phases=standard,campus=false
 const original=model.children.slice(),layers=new Map()
 const audience=model.getObjectByName('Wild_West_Grandstand_showAudience')
 const shells=['Administration','Manufactures','Roof_Promenade','Agriculture','Machinery','Mines','Music_Hall','Casino',
  'Transportation','Terminal','Womans_Building','Horticulture','Fisheries','Illinois','Government','Electricity',
  'Peristyle','Columbian_Fountain','Republic','State_Pavilions','Foreign_Pavilions','South_Grounds',
  'Stock_Grounds','Lakefront','West_Grounds','North_Grounds','Railway_Yard','Great_Pier','Avenues','Midway','Ferris_Wheel']
 const recurring=['Jackson_Park','Fine_Arts','Fine_Arts_Annexes','Park_Trees','Wooded_Island','German_Building','La_Rabida']
 let current=FAIR.history.default
 const onDay=()=>phases.find(p=>p.id===current)?.special
 const open=()=>current===FAIR.history.default||!!onDay()
 const presentToday=p=>(!p.fairDays||p.fairDays.includes(current))&&!(current==='opening-day'&&p.area==='Ferris Wheel')
 const activePeople=()=>visitors.people.filter(presentToday)
 function layer(build){
  if(!layers.has(build)){
   const group=build({T,model,mats,ft},FAIR.grounds)
   model.add(group)
   layers.set(build,group)
  }
  return layers.get(build)
 }
 function winter(){
  const ice=new T.Mesh(new T.PlaneGeometry(1392*ft,301*ft),new T.MeshStandardMaterial({color:0xc8d6d6,roughness:.68}))
  ice.name='Basin_ice'
  ice.rotation.x=-Math.PI/2
  ice.position.set(-10*ft,-7.77*ft,0)
  ice.receiveShadow=true
  return ice
 }
 function apply(){
  const selected=all.find(p=>p.id===current)
  const background=selected.landscape||current
  university.select(selected)
  const keep=new Set(recurring)
  if(background==='works'){
   keep.clear()
   keep.add('Jackson_Park')
  }
  if(['closed','january'].includes(background))for(const key of shells)keep.add(key)
  if(background==='january')for(const key of ['Peristyle','Music_Hall','Casino','Midway'])keep.delete(key)
  if(background==='july')for(const key of ['Transportation','Government','Republic','Columbian_Fountain'])keep.add(key)
  if(background==='salvage')keep.add('Republic')
  if(['closed','january','july','salvage'].includes(background))keep.add('Ground')
  if(background==='museum')for(const key of ['German_Building','La_Rabida'])keep.delete(key)
  // Retain the proposed survivor through the park timeline.
  keep.add('Midway_Oak')
  for(const g of original){
   if(g.name==='University_of_Chicago')continue
   const days=g.userData.fairDays
   g.visible=days?days.includes(background):open()||keep.has(g.name)
   if(background==='opening-day'&&['Ferris_Wheel','Wheel_Visitors'].includes(g.name))g.visible=false
  }
  if(audience)audience.visible=$('#allPeople').checked
  model.getObjectByName('Wild_West_Review').visible=open()&&$('#allPeople').checked
  for(const g of layers.values())g.visible=false
  if(background==='works')layer(buildConstruction).visible=true
  if(background==='january')layer(winter).visible=true
  if(['january','july','salvage'].includes(background)){
   const ruins=layer(buildClearance)
   ruins.visible=true
   ruins.getObjectByName('January_Losses').visible=background!=='salvage'
   ruins.getObjectByName('July_Losses').visible=background!=='january'
  }
  if(['park','jubilee','museum'].includes(background)){
   const park=layer(buildRestoredPark)
   park.visible=true
   park.getObjectByName('Centennial_Statue').visible=background!=='park'
  }
 }
 document.body.insertAdjacentHTML('beforeend',`
 <section id="historyPanel" hidden aria-label="Timeline and people">
  <div class="campusModes" role="group" aria-label="Timeline subject">
   <button id="fairMode" aria-pressed="true">Fairgrounds</button>
   <button id="campusMode" aria-pressed="false">University of Chicago</button>
  </div>
  <div class="chronTitle"><strong id="epoch"></strong><button id="closeHistory" aria-label="Close timeline">×</button></div>
  <div class="dates"><button id="earlier" aria-label="Earlier period">‹</button>
   <input type="range" id="period" aria-label="Historical period" min="0" step="1">
   <button id="later" aria-label="Later period">›</button></div>
  <div class="tickLabels" aria-hidden="true"></div>
  <div id="campusTools" hidden>
   <select id="campusView" aria-label="University viewpoint"></select>
   <div class="campusLookup">
    <select id="campusLot" aria-label="Find a building in this period"></select>
    <a id="campusRecord" target="_blank" rel="noopener" hidden>Record ↗</a>
   </div>
   <div id="campusContext"></div>
  </div>
  <div class="dayPicker"><select id="fairDays" aria-label="Special days at the fair">
   <option value="fair">Special days · 1893</option>
  </select><button id="dayFocus" hidden>Event view</button></div>
  <p><span id="epochNote"></span> <a target="_blank" rel="noopener" id="periodSource">Source</a></p>
  <div class="perspectives"><select id="periodView" aria-label="Comparison viewpoint">
    <option value="">Compare views…</option><option value="court">Grand Basin</option>
    <option value="midway">Midway</option><option value="fineArts">Fine Arts</option>
    <option value="republic">Monument site</option><option value="roof">Roof works</option><option value="east">Eastern court</option><option value="map">Whole park</option>
  </select><button id="resetFair">1893 fair</button><button id="periodPhotos">Photos</button></div>
  <div id="peopleControls">
   <label><input type="checkbox" checked id="allPeople"> All people</label>
   <output id="population"></output>
   <div id="individualControls">
    <select id="visitorList" aria-label="Choose a visitor"></select>
    <button id="toggleVisitor"></button>
   </div>
   <p>Select a visitor or tap one in the scene. The Wild West audience and cast follow the master switch.</p>
  </div>
  <p id="flyNote" hidden>Illustrative landscape · Fly to explore. Tour destinations return to the 1893 fair.</p>
 </section>
 <button id="historyBadge" hidden></button>`)
 const panel=$('#historyPanel'),slider=$('#period'),everyone=$('#allPeople'),list=$('#visitorList')
 const badge=$('#historyBadge'),buttons=$('#historyToggle')
 $('#periodPhotos').onclick=()=>$('#study').click()
 const calendar=$('#fairDays')
 for(const p of phases)if(p.special)calendar.add(new Option(p.date.slice(0,-5)+' · '+p.title,p.id))
 calendar.onchange=()=>set(phases.findIndex(p=>p.id===calendar.value))
 $('#dayFocus').onclick=()=>change(phases[+slider.value],true)
 const views=FAIR.grounds.university.views
 const campusView=$('#campusView')
 for(const v of views)campusView.add(new Option(v.label,v.id))
 const campusLot=$('#campusLot'),campusRecord=$('#campusRecord')
 const sites=FAIR.grounds.university.buildings.filter(b=>b.id!=='ground').sort((a,b)=>a.name.localeCompare(b.name))
 function lookup(){
  const b=sites.find(b=>b.id===campusLot.value)
  campusRecord.hidden=!b
  if(!b)return
  campusRecord.href=b.catalog?.url||b.source
  campusRecord.title=b.catalog?b.catalog.id+' · '+b.catalog.view:b.name
 }
 function listBuildings(){
  const selected=campusLot.value
  campusLot.replaceChildren(new Option('Find a building…',''))
  for(const b of sites){
   const stage=b.stages[current]
   if(!stage)continue
   const work=stage==='base'?' · foundations':['shell','second','third','roofed'].includes(stage)?' · works':''
   campusLot.add(new Option(b.name+work,b.id))
  }
  if(sites.some(b=>b.id===selected&&b.stages[current]))campusLot.value=selected
  lookup()
 }
 campusLot.onchange=()=>{
  lookup()
  const b=sites.find(b=>b.id===campusLot.value)
  if(b)reframe(b)
 }
 campusView.onchange=()=>reframe(campusView.value)
 $('#campusMode').onclick=()=>reframe('university')
 $('#fairMode').onclick=()=>{if(campus)reframe('court')}
 function scale(){
  slider.max=phases.length-1
  slider.value=phases.findIndex(p=>p.id===current)
  const ticks=$('.tickLabels')
  ticks.replaceChildren()
  const seen=new Set()
  for(const [i,{date}] of phases.entries()){
   const year=date.slice(-4)
   if(seen.has(year)||!(campus?['1892','1894','1904','1918','1933']:['1892','1895','1918','1933']).includes(year))continue
   seen.add(year)
   const label=document.createElement('span')
   label.style.left=i*100/(phases.length-1)+'%'
   label.textContent=year
   ticks.append(label)
  }
 }
 function focusCampus(id){
  const next=!!id
  if(next){campusView.value=id;campusLot.value='';lookup()}
  if(next===campus)return
  const fallback=all.find(p=>p.id===current).landscape
  if(!next&&fallback)set(phases.findIndex(p=>p.id===fallback))
  campus=next
  phases=campus?all:standard
  scale()
  describe()
 }
 scale()
 const groups=new Map()
 for(const p of visitors.people){
  if(!groups.has(p.area)){
   const g=document.createElement('optgroup')
   g.label=p.area
   groups.set(p.area,g)
   list.append(g)
  }
  const option=new Option(p.id+' · '+p.area+' · '+p.label,p.id)
  groups.get(p.area).append(option)
 }
 function refresh(){
  const p=visitors.people.find(v=>v.id===list.value)
  const active=activePeople()
  $('#population').textContent=active.filter(v=>v.visible).length+' / '+active.length+' visitors'
  $('#toggleVisitor').textContent=p.visible?'Hide':'Show'
  $('#toggleVisitor').setAttribute('aria-label',(p.visible?'Hide ':'Show ')+p.id)
  $('#individualControls').hidden=!everyone.checked
 }
 function togglePerson(id){
  visitors.toggle(id)
  list.value=id
  refresh()
  invalidate()
 }
 list.onchange=refresh
 $('#toggleVisitor').onclick=()=>togglePerson(list.value)
 everyone.onchange=()=>{
  visitors.setAll(everyone.checked)
  apply()
  refresh()
  invalidate()
 }
 function present(visible){
  if(visible){ready();panel.scrollTop=0}
  panel.hidden=!visible
  buttons.setAttribute('aria-expanded',String(visible))
  badge.hidden=(!campus&&current===FAIR.history.default)||visible
 }
 function describe(){
  const i=+slider.value,phase=phases[i]
  const subject=campus?phase.campus:phase
  $('#campusMode').setAttribute('aria-pressed',String(campus))
  $('#fairMode').setAttribute('aria-pressed',String(!campus))
  if(campus)listBuildings()
  $('#campusTools').hidden=!campus
  $('.dayPicker').hidden=campus
  $('#campusContext').textContent=phase.landscape?
   'Surroundings · '+standard.find(p=>p.id===phase.landscape).date+' landscape':
   phase.special?'Fairgrounds · '+phase.title:''
  slider.setAttribute('aria-valuetext',phase.date+' · '+subject.title)
  $('#epoch').textContent=phase.date+' · '+subject.title
  $('#epochNote').textContent=campus?subject.note:phase.description
  $('#periodSource').href=campus?subject.source:phase.url
  $('#periodSource').title=campus?'University of Chicago · '+subject.title:phase.source
  $('#earlier').disabled=i===0
  $('#later').disabled=i===phases.length-1
  $('#resetFair').disabled=current===FAIR.history.default
  calendar.value=phase.special?phase.id:'fair'
  $('#dayFocus').hidden=!phase.special
  for(const [area,opt] of groups){
   opt.hidden=opt.disabled=!presentToday(visitors.people.find(v=>v.area===area))
  }
  if(list.selectedOptions[0]?.parentElement.disabled)list.selectedIndex=0
  refresh()
  $('#flyNote').hidden=open()||campus
  $('#peopleControls').hidden=campus||!open()
  badge.textContent=campus?phase.date+' · University':phase.special?phase.title+' · '+phase.date.slice(0,-5):phase.date+' · Timeline'
  badge.hidden=(!campus&&current===FAIR.history.default)||!panel.hidden
  for(const el of document.querySelectorAll('[data-year]'))el.textContent=open()?'1893':phase.date
  document.body.classList.toggle('past',!open())
 }
 function set(i){
  const phase=phases[i]
  if(!phase||phase.id===current)return
  current=phase.id
  slider.value=i
  apply()
  describe()
  change(phase,open())
 }
 buttons.onclick=()=>present(panel.hidden)
 $('#closeHistory').onclick=()=>present(false)
 badge.onclick=()=>present(true)
 $('#earlier').onclick=()=>set(+slider.value-1)
 $('#later').onclick=()=>set(+slider.value+1)
 slider.oninput=()=>set(+slider.value)
 $('#resetFair').onclick=()=>set(phases.findIndex(p=>p.id===FAIR.history.default))
 $('#periodView').onchange=e=>{if(e.target.value)reframe(e.target.value);e.target.value=''}
 function leave(){
  if(!open())set(phases.findIndex(p=>p.id===FAIR.history.default))
  focusCampus(null)
  present(false)
 }
 const ray=new T.Raycaster()
 let down
 canvas.addEventListener('pointerdown',e=>{
  down=!panel.hidden&&open()&&everyone.checked&&e.isPrimary?[e.clientX,e.clientY]:null
 })
 canvas.addEventListener('pointerup',e=>{
  if(!down||panel.hidden||Math.hypot(e.clientX-down[0],e.clientY-down[1])>5)return
  down=null
  const box=canvas.getBoundingClientRect()
  ray.setFromCamera({x:2*(e.clientX-box.left)/box.width-1,y:1-2*(e.clientY-box.top)/box.height},camera)
  const hit=ray.intersectObjects(visitors.meshes.filter(m=>m.visible&&m.parent.visible),false)[0]
  const p=visitors.pick(hit)
  if(p)togglePerson(p.id)
 })
 panel.onkeydown=e=>{
  if(e.key==='Escape')present(false)
  if(e.target.matches('select,input')||e.key==='Escape')e.stopPropagation()
 }
 describe()
 refresh()
 function state(){
  return {period:current,people:everyone.checked,hiddenVisitors:activePeople().filter(p=>!p.visible).map(p=>p.id)}
 }
 return {state,leave,present,activePeople,focusCampus,get campus(){return campus},get phase(){return phases[+slider.value]},get open(){return !panel.hidden},get fair(){return open()},
  get cast(){return open()&&everyone.checked},
  restore(id,show=true){
   if(!campus&&all.some(p=>p.id===id&&p.landscape))reframe('university')
   const i=phases.findIndex(p=>p.id===id)
   if(i!==-1){set(i);present(show)}
  }}
}
