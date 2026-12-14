// Rendered counterparts to the live camera stops. Only fetch a still if WebGL fails.
const studyPlates={
 B1:'Administration-Portal', B2:'Administration-Rotunda',
 B3:'Administration-Coin', B4:'Administration-Oculus',
 B5:'Electricity-Portal', B6:'Electricity-Franklin',
 B7:'Electricity-Nave', B8:'Electricity-Gallery',
 B9:'Electricity-Bell', B10:'Electricity-Western',
 B11:'Electricity-Westinghouse', B12:'Electricity-Mural',
 B13:'Anthropology-Portal', B14:'Anthropology-Aisle', B15:'Anthropology-Skidegate',
 B16:'Anthropology-Greek', B17:'Anthropology-Casts', B18:'Anthropology-Games',
 B19:'Anthropology-South', B20:'Anthropology-Laboratory', B21:'Anthropology-Overlook',
 B22:'Anthropology-Mammoth', B23:'Anthropology-Octopus',
 B24:'Forestry-Portico', B25:'Forestry-Vestibule', B26:'Forestry-Nave',
 B27:'Forestry-Stockade', B28:'Forestry-Pyramid', B29:'Forestry-Quebec',
 B30:'Forestry-Siam', B31:'Forestry-Woodenware'
}
function studyPlateUrl(id,night){
 if(id.startsWith('B-'))return 'browser-models/grounds/'+id+'.webp'
 const name=studyPlates[id]
 return 'browser-models/views/'+(night&&(id==='B7'||id==='B8')?name.replace('-','-night-'):name)+'.webp'
}
function studyFallback(){
 const requested=studyViews.findIndex(v=>v.id===location.hash.slice(1))
 const arrival=document.getElementById('arrival')
 if(arrival&&requested<0){
  window.arrivalUnavailable()
  if(document.querySelector('#arrival a[href="buildings.html"]'))return
  const button=document.createElement('button')
  button.type='button'
  button.textContent='Building views'
  button.onclick=()=>openGallery(0)
  document.getElementById('stillLight').after(button)
 }else openGallery(Math.max(requested,0))

 function openGallery(start){
  const main=document.createElement('main')
  main.id='studyGallery'
  main.innerHTML=`
   <div class="plateHead"><small>Chicago &nbsp; · &nbsp; 1893</small>
    <div>World’s Columbian Exposition</div>
    <a class="plateIndex" href="buildings.html">All buildings</a>
    <select aria-label="Choose a building view"></select></div>
   <article>
    <a class="plateImage" target="_blank" rel="noopener" title="Open the full image"><img alt=""></a>
    <section aria-live="polite">
     <small></small><h1></h1>
     <p></p><h2>Period sources</h2>
     <div class="plateSources"></div>
    </section>
   </article>
   <div class="plateBar">
    <button type="button" class="plateBack">← Previous</button>
    <span></span>
    <button type="button" class="plateNext">Next →</button>
    <button type="button" class="plateLight" hidden></button>
   </div>
   <div class="plateNote">Blender stills · For the interactive walk, open this link in a browser with WebGL 2 and hardware acceleration.</div>`
  const get=s=>main.querySelector(s),picker=get('select'),toggle=get('.plateLight')
  const sources=new Map([...FAIR.photos,...studyPhotos].map(record=>[record.id,record]))
  if(typeof architectureList!=='undefined')sources.set('D1',architectureList.citations.D1)
  const groups=new Map()
  for(const v of studyViews){
   const title=v.district?architectureList.districts[v.district]:v.description.split(' · ')[0]
   if(!groups.has(title)){
    const opt=document.createElement('optgroup')
    opt.label=title
    groups.set(title,opt)
    picker.append(opt)
   }
   groups.get(title).append(new Option(v.name||v.label,v.id))
  }
  let current=start,night=new URLSearchParams(location.search).get('light')==='night'
  function display(i){
   current=(i+studyViews.length)%studyViews.length
   const v=studyViews[current], [building,caption]=v.district?[v.name,v.description]:v.description.split(' · ')
   picker.value=v.id
   get('section small').textContent=v.district?building:building+' Building'
   get('h1').textContent=v.label
   get('p').textContent=caption
   get('.plateBar span').textContent=(current+1)+' / '+studyViews.length
   toggle.hidden=v.id!=='B7'&&v.id!=='B8'
   toggle.textContent=night?'Day view':'Night view'
   const img=get('img')
   img.alt=building+' · '+v.label+(!toggle.hidden&&night?' at night':'')+' · Blender reconstruction'
   get('.plateImage').href=img.src=studyPlateUrl(v.id,night)
   get('.plateSources').replaceChildren(...v.records.map(id=>{
    const record=sources.get(id),link=document.createElement('a')
    link.textContent=record.title
    link.href=record.record||record.url
    link.title=record.credit||record.title
    link.target='_blank'
    link.rel='noopener'
    return link
   }))
   const url=new URL(location.href)
   url.hash=v.id
   if(!toggle.hidden)url.searchParams.set('light',night?'night':'day')
   try{history.replaceState(null,'',url)}catch{}
   main.scrollTop=0
  }
  picker.onchange=()=>display(studyViews.findIndex(v=>v.id===picker.value))
  get('.plateBack').onclick=()=>display(current-1)
  get('.plateNext').onclick=()=>display(current+1)
  toggle.onclick=()=>{night=!night;display(current)}
  document.addEventListener('keydown',event=>{
   if(event.target===picker||event.altKey||event.ctrlKey||event.metaKey)return
   if(event.key==='ArrowLeft')display(current-1)
   if(event.key==='ArrowRight')display(current+1)
  })
  document.body.replaceChildren(main)
  display(start)
 }
}
