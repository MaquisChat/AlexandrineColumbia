// This index is also usable on devices without a 3D graphics context.
{
 const $=id=>document.getElementById(id)
 const {districts,citations}=architectureList
 const regions={...districts,original:'Administration and Electricity'}
 const fold=s=>s.normalize('NFD').replace(/[\u0300-\u036f’'\-]/g,'').toLowerCase()
 const views=[...architectureList.views,...studyViews.map(v=>{
  const [name,description]=v.description.split(' · ')
  return {...v,district:'original',name:name+' · '+v.label,description}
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
   entries.set(view.id,{a,view,terms:fold([view.name,view.label,view.description,...view.records].join(' '))})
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
  $('caption').textContent=view.description
  $('enter').href='./#'+view.id
  $('night').href='./?light=night#'+view.id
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
