// Parallel reading order for scenes and printed numbers lacking a filmed take.
function makePlaybill(programme,watch,read,film){
 const sheet=document.querySelector('#playbill')
 const list=sheet.querySelector('ol')
 const rowByNumber=new Map()
 function button(parent,label,action){
  const b=document.createElement('button')
  b.textContent=label
  b.onclick=()=>{sheet.close();action()}
  parent.append(b)
  return b
 }
 const sources=[
  ['WW-PROGRAM','Newberry'],['WW-LOC','Library of Congress'],['WW-BLAKELEY','Allen County'],
  ['WW-OPEN','Tribune · April 27'],['WW-MAY','Tribune · May 8']
 ]
 for(const [id,label] of sources)button(sheet.querySelector('#billSources'),label,()=>read(id))
 const rows=[...programme.cues,...programme.archiveOnly.map(([number,title,note])=>({number,title,note}))]
 for(const item of rows.sort((a,b)=>a.number-b.number)){
  const li=document.createElement('li')
  const name=document.createElement('strong'),note=document.createElement('span')
  name.textContent=(item.number?item.number+' · ':'')+item.title
  note.textContent=item.note
  li.append(name,note)
  if(item.duration){
   const play=button(li,'▶  '+item.duration+'s',()=>watch(item))
   play.setAttribute('aria-label','Watch '+item.title)
  }else li.className='printed'
  if(FAIR.filmArchive.acts[item.number]){
   const reel=document.createElement('button')
   reel.className='billFilm'
   reel.textContent='Later film ↗'
   reel.setAttribute('aria-label','Film references for '+item.title)
   reel.onclick=()=>film(item.number)
   li.append(reel)
  }
  list.append(li)
  rowByNumber.set(item.number,li)
 }
 sheet.onkeydown=e=>e.stopPropagation()
 return {
  show(cue){
   for(const [number,li] of rowByNumber)li.classList.toggle('current',cue.number===number)
   sheet.showModal()
   sheet.scrollTop=0
  },
  get open(){return sheet.open}
 }
}
