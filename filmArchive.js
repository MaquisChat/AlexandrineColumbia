// Film is comparative evidence. Preserve the distinction between the recording,
// its digitized copy (including slates), and the interpreted 1893 scenes.
function makeFilmArchive(archive, jump, local){
 const {records,views,acts}=archive
 const panel=document.createElement('dialog')
 panel.id='filmRoom'
 panel.setAttribute('aria-labelledby','filmTitle')
 panel.innerHTML=`
 <form method="dialog"><button autofocus>Close</button></form>
 <small>Moving image archive</small>
 <h2 id="filmTitle">The fair on film</h2>
 <p>These films were made after 1893. None has been verified as a recording of the fair or the Chicago engagement.</p>
 <select aria-label="Film or catalogue entry"></select>
 <div class="filmLayout">
  <div class="projector">
   <video controls playsinline preload="none" aria-label="Archival film"></video>
   <button class="screen">▶ Play excerpt</button>
  </div>
  <div class="reelInfo" aria-live="polite">
   <h3></h3><strong></strong><p class="reelCredit"></p>
   <p class="interpretation"></p>
   <div class="reelLinks"></div>
   <p class="filmStatus" role="status"></p>
  </div>
 </div>
 <div class="filmFoot"><button id="visitReel"></button>
 <a href="films.html" target="_blank" rel="noopener">Illustrated guide ↗</a>
 <a href="films.csv" download>Source list ↓</a></div>`
 document.body.append(panel)
 const el=s=>panel.querySelector(s),pick=el('select'),start=el('.screen'),links=el('.reelLinks'),status=el('.filmStatus')
 const destinations={F01:['C9','Grand Review',1],F02:['S48','Arena'],F03:['S48','Arena'],F04:['S49','Grandstand'],
  F05:['S49','Grandstand'],F06:['S48','Ring'],F07:['S47','Show gate'],F08:['S47','Show gate'],
  F09:['C10','Wheel approach'],F10:['S20','Fine Arts'],F11:['S48','Arena'],F12:['S48','Arena'],
  F13:['C3','Midway'],F14:['S14','Wooded Island'],F15:['S28','Midway entrance']}
 // No remote requests at startup. Each new selection owns its video element
 // so that a late response from a previous reel cannot affect the new one.
 let video=el('video')
 function unload(){
  video.pause()
  video.removeAttribute('src')
  video.load()
 }
 function choose(){
  unload()
  const item=records.find(f=>f.id===pick.value)
  const player=document.createElement('video')
  player.controls=player.playsInline=true
  player.preload='none'
  player.setAttribute('aria-label',item.title)
  video.replaceWith(player)
  video=player
  const still=['F01','F02','F03','F09'].includes(item.id)
  if(still)player.poster='previews/'+item.id+'.jpg'
  el('.projector').hidden=!item.mp4
  start.hidden=!item.mp4
  start.textContent='▶ Play from '+item.cue.split('–')[0]
  el('h3').textContent=item.title
  el('strong').textContent=item.date+' · '+item.place
  el('.reelCredit').textContent=item.collection+' · '+item.cue
  el('.interpretation').textContent=item.notes
  status.textContent=''
  links.replaceChildren()
  function link(url,text){
   const a=document.createElement('a')
   a.href=url;a.target='_blank';a.rel='noopener noreferrer';a.textContent=text+' ↗'
   links.append(a)
  }
  link(item.record,'Record')
  if(item.related)link(item.related,'Related source')
  if(item.mp4)link(item.mp4+'#t='+item.start,'Open MP4')
  function play(){
   start.hidden=true
   const src=local?'references/'+item.id+'.mp4':item.mp4
   status.textContent='Loading film…'
   player.onerror=()=>{
    if(player!==video||!panel.open||!player.hasAttribute('src'))return
    status.textContent=local?'Local film unavailable. Try the archive link.':'Playback unavailable. Try the archive links.'
    start.hidden=false
   }
   player.onplaying=()=>{if(player===video)status.textContent=''}
   player.src=src+'#t='+item.start
   player.play().catch(()=>{
    if(player!==video||!panel.open||player.error)return
    status.textContent='Use the video controls to start playback.'
   })
  }
  start.onclick=play
  const [id,label,act]=destinations[item.id]
  el('#visitReel').textContent='See the 1893 model · '+label
  el('#visitReel').onclick=()=>{panel.close();jump(id,act)}
 }
 pick.onchange=choose
 panel.onkeydown=e=>e.stopPropagation()
 panel.onclose=()=>{if(!panel.open)unload()}
 function show(view,number,requested){
  const first=new Set([...(requested?[requested]:[]),...(acts[number]||[]),...(views[view]||[])])
  pick.replaceChildren()
  function append(label,rows){
   if(!rows.length)return
   const group=document.createElement('optgroup')
   group.label=label
   for(const f of rows)group.append(new Option(f.id+' · '+f.title+' · '+f.date,f.id))
   pick.append(group)
  }
  append('Related to this view',[...first].map(id=>records.find(f=>f.id===id)))
  append('Viewing copies',records.filter(f=>!first.has(f.id)&&f.mp4))
  append('Records and further leads',records.filter(f=>!first.has(f.id)&&!f.mp4))
  choose()
  panel.showModal()
  panel.scrollTop=0
 }
 return {show,get open(){return panel.open}}
}
