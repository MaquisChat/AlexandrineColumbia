// This index is also usable on devices without a 3D graphics context.
{
 const $=id=>document.getElementById(id)
 const {districts}=architectureList
 const citations={...architectureList.citations,...Object.fromEntries(studyPhotos.map(p=>[p.id,p]))}
 const regions={...districts,original:'Administration and Electricity',anthropology:'Anthropology Building',forestry:'Forestry Building'}
 const fold=s=>s.normalize('NFD').replace(/[\u0300-\u036f’'\-]/g,'').toLowerCase()
 const views=[...architectureList.views,...studyViews.map(v=>{
  const [name,description]=v.description.split(' · ')
  const ownGroup=Object.hasOwn(regions,v.building)
  return {...v,district:ownGroup?v.building:'original',name:ownGroup?v.label:name+' · '+v.label,description}
 })]
 const entries=new Map()
 for(const [key,title] of Object.entries(regions)){
  $('area').add(new Option(title,key))
  for(const view of views.filter(v=>v.district===key).sort((a,b)=>a.name.localeCompare(b.name,'en'))){
   const a=document.createElement('a'),img=new Image(),name=document.createElement('h3'),label=document.createElement('span')
   img.alt=''
   img.loading='lazy'
   img.decoding='async'
   img.src=studyPlateUrl(view.id,false)
   name.textContent=view.name
   label.textContent=view.building?title:view.label
   a.append(img,name,label)
   a.href='#'+view.id
   a.onclick=()=>{if(location.hash===a.hash)window.scrollTo(0,0)}
   $('catalog').append(a)
   entries.set(view.id,{a,view,terms:fold([view.name,view.label,view.description,view.building||'',...view.records].join(' '))})
  }
 }
 function filter(){
  let n=0
  const query=fold($('find').value.trim()),area=$('area').value
  for(const {a,view,terms} of entries.values()){
   a.style.display=(!area||view.district===area)&&terms.includes(query)?'block':'none'
   if(a.style.display==='block')n++
  }
  $('count').textContent=n+' of '+entries.size+' views'
  $('none').hidden=n>0
 }
 function display(){
  const id=location.hash.slice(1)
  if(id==='browse'&&$('hero').hasAttribute('src'))return
  const {view,a}=entries.get(id)||entries.get('B-transportation')
  document.querySelector('#catalog a[aria-current]')?.removeAttribute('aria-current')
  a.setAttribute('aria-current','true')
  $('hero').src=$('large').href=studyPlateUrl(view.id,false)
  $('hero').alt=view.name+' · Blender reconstruction'
  $('district').textContent=regions[view.district]+' · 1893'
  $('name').textContent=view.name
  $('caption').textContent=['B-anthropology','B-forestry'].includes(id)?
   'Earlier exterior study. '+view.description+' The full tour uses the larger footprint from the plans.':view.description
  // The primary link goes straight to the walking route in the fair.
  const detailed=view.id==='B-manufactures'
  $('detailTour').hidden=$('plateGuide').hidden=!detailed
  if(detailed){
   $('detailTour').href='./#manufactures-entrance'
   $('plateGuide').href=$('manufacturesGuide').href
  }
  $('enter').textContent=detailed?'West arch':'Explore in 3D'
  $('enter').href='./#'+view.id
  const tour=$('hallTour')
  const hall=view.building||view.id.slice(2)
  const stops=studyViews.filter(v=>v.building===hall)
  tour.hidden=!stops.length
  if(stops.length){
   const i=stops.findIndex(v=>v.id===view.id)
   tour.href='#'+stops[(i+1)%stops.length].id
   tour.textContent=i<0?'Tour the full building':i===stops.length-1?'Return to entrance':'Next hall view'
  }
  $('night').href='./?light=night#'+(detailed?'manufactures-entrance':view.id)
  const title=document.createElement('small')
  title.textContent='Period sources'
  $('sources').replaceChildren(title)
  for(const key of view.records){
   const item=citations[key]
   const link=document.createElement('a')
   link.textContent=key==='M1'?'Map':key==='D1'?'Directory':key
   link.title=item.title
   link.setAttribute('aria-label',key+' · '+item.title)
   link.href=item.record
   link.target='_blank'
   link.rel='noopener'
   $('sources').append(link)
  }
  if(id!=='browse')window.scrollTo(0,0)
 }
 $('find').oninput=$('area').onchange=filter
 window.addEventListener('hashchange',display)
 display()
 filter()
}
