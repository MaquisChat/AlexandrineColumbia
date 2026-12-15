// The map shares the model's footprints and routes. Undo the local Court
// alignment to put the M1 north arrow at the top of the sheet.
function makeAtlas({fair,onVisit,onFly,onArchive,halls=[],destinations=[],onStudy}){
 const {land,water,islands,lots,routes,midway,pier}=fair.grounds
 const radians=Math.PI/180, c=Math.cos(22*radians), s=Math.sin(22*radians)
 const project=([e,n])=>[c*e-s*n,-s*e-c*n]
 const along=([e,n],a,u,v)=>[e+u*Math.cos(a)-v*Math.sin(a),n+u*Math.sin(a)+v*Math.cos(a)]
 const rectangle=(e,n,w,d,a=0)=>[[-1,-1],[-1,1],[1,1],[1,-1]].map(([u,v])=>along([e,n],a,u*w/2,v*d/2))
 const extent=[...land,...rectangle(...pier)].map(project)
 const bounds=i=>[Math.min(...extent.map(p=>p[i])), Math.max(...extent.map(p=>p[i]))]
 const [left,right]=bounds(0),[top,bottom]=bounds(1)
 const dlg=document.createElement('dialog')
 dlg.id='atlas'
 dlg.setAttribute('aria-labelledby','atlas-heading')
 dlg.innerHTML=`
<style>
#atlas{--ink:#183e43;--gold:#b58438;--paper:#fff8e8;--rust:#ad422a;width:min(1220px,96vw);height:min(890px,94dvh);max-width:none;max-height:none;border:1px solid #c29e5d;background:var(--paper);color:var(--ink);padding:0;box-shadow:0 20px 100px #07111796;border-radius:5px;font:14px/1.35 system-ui}
#atlas[open]{display:grid;grid-template-rows:auto minmax(0,1fr)}
#atlas::backdrop{background:#071d24a8}
#atlas button{font:inherit;line-height:1.25;cursor:pointer;pointer-events:auto;border-radius:3px;color:inherit;background:none;border:0;padding:0}
#atlas button:focus-visible{outline:3px solid #d58f3b;outline-offset:-3px}
#atlas .mast{display:flex;align-items:center;gap:12px;background:#143b41;color:var(--paper);padding:13px 18px;border-bottom:3px double #dcbe83}
#atlas .mast>svg{width:44px;height:44px;color:#eac783}
#atlas h2{margin:0 auto 0 0;font:normal 26px/1.13 Georgia,serif}
#atlas h2 b{display:block;font:650 10px/1.55 system-ui;letter-spacing:.19em;color:#f5d490}
#atlas .mast button{font-size:13px;border:1px solid #ffffff66;padding:9px 12px}
#atlas .mast button.flymap{background:#f4ddae;color:#143b41;border-color:#f4ddae}
#atlas .mast button:hover{color:var(--ink);background:var(--paper)}
#atlas .mast .dismiss{font-size:22px;line-height:1;border:0;padding:7px 10px}
#atlas .paper{display:grid;grid-template-columns:minmax(0,1fr) clamp(244px,25vw,310px);min-height:0}
#atlas .sheet{position:relative;overflow:hidden;isolation:isolate;background:#f0e5c8;min-height:0;touch-action:none;cursor:grab}
#atlas .sheet:active{cursor:grabbing}
#atlas .sheet svg{display:block;width:100%;height:100%;user-select:none}
#atlas .cartouche{position:absolute;transform:translate(-50%,-50%);pointer-events:none;width:270px;text-align:center;font:italic 19px Georgia,serif;color:#214549;letter-spacing:.04em}
#atlas .cartouche b{display:block;text-transform:uppercase;font:24px/1.15 Georgia,serif;letter-spacing:.13em}
#atlas .cartouche span{display:flex;align-items:center;gap:10px;justify-content:center;margin:6px auto 0;font:650 10px system-ui;letter-spacing:.19em;color:#885d29}
#atlas .cartouche span:before,#atlas .cartouche span:after{content:"";width:45px;height:3px;border-top:1px solid #ab8249;border-bottom:1px solid #ab8249}
#atlas .sheet .regions{font:italic 15px Georgia,serif;fill:var(--ink);letter-spacing:1.4px;paint-order:stroke;stroke:#f6ebd1;stroke-width:4;pointer-events:none}
#atlas .pins button{position:absolute;font:650 11px system-ui;font-variant-numeric:tabular-nums;border-radius:50%;color:#fffbed;border:1px solid #fff9df;background:#16474d;box-shadow:0 1px 3px #152d37a6;transform:translate(-50%,-50%)}
#atlas .pins button.near{background:var(--rust)}
#atlas .pins button.lit,#atlas .pins button:hover{background:#bc4126;z-index:1;box-shadow:0 0 0 3px #ffefbf;transform:translate(-50%,-50%) scale(1.12)}
#atlas .inset{position:absolute;box-shadow:0 0 0 3px #f0e5c8,0 0 0 4px #91743f;border:1px solid #a38049;overflow:hidden;background:var(--paper);pointer-events:none}
#atlas .inset .engraving{height:calc(100% - 36px);background:#f0e5c8;border-bottom:1px solid #a38049}
#atlas .inset .caption{display:flex;align-items:center;padding:0 11px;height:36px;gap:11px;white-space:nowrap}
#atlas .inset .caption b{font-size:10px;letter-spacing:.14em;font-weight:700;color:#89643b}
#atlas .inset .caption span{font:16px Georgia,serif;overflow:hidden;text-overflow:ellipsis}
#atlas .tip{position:absolute;pointer-events:none;z-index:2;transform:translate(-50%,-100%);background:#143b41;color:#fff9e7;border:1px solid #e3c48b;padding:6px 10px;font-size:13px;max-width:190px;text-align:center;width:max-content;box-shadow:0 1px 6px #132a2b3b;border-radius:3px}
#atlas .tools{position:absolute;left:14px;bottom:14px;background:var(--paper);border:1px solid #866a3d75;display:flex;box-shadow:0 1px 5px #162b3230}
#atlas .tools button{width:37px;height:36px;font:21px system-ui}
#atlas .tools button+button{border-left:1px solid #866a3d55;border-radius:0}
#atlas .tools button:hover{background:#f0d8a7}
#atlas .tools button.fit{font-size:13px;width:55px}
#atlas .tools button:disabled{color:#bcb59e}
#atlas .key{position:absolute;bottom:65px;left:16px;display:grid;gap:6px;font:12px system-ui;pointer-events:none;text-shadow:0 0 5px var(--paper),0 0 5px var(--paper)}
#atlas .key span{display:flex;align-items:center;gap:9px}
#atlas .key i{display:inline-block;width:17px;height:3px;background:#b48139}
#atlas .key span:first-child i{width:12px;margin:0 3px;height:12px;border-radius:50%;background:#d75131;box-shadow:0 0 0 2px var(--paper)}
#atlas .measure{border-bottom:2px solid currentColor;display:block;font:11px system-ui;text-align:center;padding-top:3px}
#atlas .guide{display:flex;flex-direction:column;min-height:0;border-left:1px solid #b4996e;background:#fff9ea}
#atlas .guide h3{font:normal 21px Georgia,serif;margin:0;padding:16px 17px 3px}
#atlas .guide .hint{font-size:12px;color:#536364;padding:0 17px 13px;border-bottom:1px solid #e2cfac}
#atlas .directory{overflow:auto;overscroll-behavior:contain;padding:0 10px 12px;scrollbar-width:thin;scrollbar-color:#c8af83 transparent}
#atlas .directory h4{display:flex;align-items:center;gap:9px;margin:17px 7px 6px;text-transform:uppercase;font:700 10px system-ui;letter-spacing:.13em;color:#7e5729}
#atlas .directory h4:after{content:'';height:1px;flex:1;background:#d5bd9a}
#atlas .directory button{display:flex;align-items:center;width:100%;padding:7px;text-align:left;gap:10px;font-size:14px}
#atlas .directory button span{font-size:11px;font-weight:650;line-height:22px;flex:0 0 22px;border-radius:100%;text-align:center;background:var(--ink);color:var(--paper)}
#atlas .directory button.near span,#atlas .directory button.lit span{background:var(--rust)}
#atlas .directory button.near{font-weight:600}
#atlas .directory button.lit,#atlas .directory button:hover{background:#f4e5c7}
#atlas .credit{padding:10px 17px;border-top:1px solid #e2cfac;font:italic 13px Georgia,serif;color:#5d574a}
@media(max-width:760px) and (orientation:portrait){
 #atlas .paper{grid-template-columns:minmax(0,1fr);grid-template-rows:55% 45%}
 #atlas .guide{border:0;border-top:1px solid #b4996e}
 #atlas .directory{display:grid;grid-template-columns:repeat(2,minmax(0,1fr));column-gap:5px}
 #atlas .directory h4{grid-column:1 / -1;margin:11px 5px 4px}
 #atlas .directory button{font-size:13px;padding:7px 4px;gap:6px}
 #atlas .guide h3{padding:10px 14px 1px;font-size:18px}
 #atlas .guide .hint{padding:0 14px 8px}
 #atlas .credit{font-size:12px;padding:6px 14px}
}
@media(max-width:720px),(max-height:500px){
 #atlas{width:100vw;height:100vh;height:100dvh;border:none;border-radius:0;overscroll-behavior:none}
 #atlas .mast{gap:5px;padding:calc(4px + env(safe-area-inset-top)) calc(5px + env(safe-area-inset-right)) 4px calc(10px + env(safe-area-inset-left))}
 #atlas .paper{padding:0 env(safe-area-inset-right) env(safe-area-inset-bottom) env(safe-area-inset-left)}
 #atlas .mast>svg{display:none}
 #atlas h2{font-size:18px}
 #atlas h2 b{font-size:9px}
 #atlas .mast button{font-size:12px;padding:6px;white-space:nowrap}
 #atlas .mast .dismiss{padding:5px 8px}
 #atlas .pins button{font-size:10px}
 #atlas .rose{transform:translate(24px,32px) scale(.65)}
 #atlas .tools{left:9px;bottom:9px}
 #atlas .tools button{height:32px;width:32px}
 #atlas .key{bottom:62px;left:12px;font-size:11px;gap:4px}
 #atlas .key .measure{display:none}
 #atlas .sheet .regions{font-size:12px;letter-spacing:.5px}
}
@media(max-width:360px){
 #atlas .mast{gap:3px}
 #atlas h2{font-size:16px}
 #atlas .directory{padding:0 4px 12px;column-gap:0}
 #atlas .directory button{font-size:12px;gap:4px}
 #atlas .guide h3{display:none}
 #atlas .guide .hint{padding:8px 10px}
}
@media(max-height:500px) and (orientation:landscape){
 #atlas .paper{grid-template-columns:minmax(0,1fr) clamp(165px,34%,244px)}
 #atlas .directory{padding:0 6px 12px}
 #atlas .directory button{font-size:13px;gap:6px;padding:5px}
 #atlas .directory h4{margin:10px 5px 4px}
}
@media(pointer:coarse){
 #atlas .mast button,#atlas .directory button,#atlas .tools button{min-height:44px;touch-action:manipulation}
 #atlas .mast .dismiss,#atlas .tools button{min-width:44px}
 #atlas .directory{touch-action:pan-y}
 #atlas .pins button{font-size:11px}
 #atlas .sheet{-webkit-user-select:none;user-select:none}
}
@media(max-height:430px){#atlas .guide h3,#atlas .key,#atlas .credit{display:none}#atlas .guide .hint{padding:10px}}
</style>
<div class="mast">
 <svg viewBox="-22 -22 44 44" fill="none" stroke="currentColor" stroke-width="1.15" aria-hidden="true">
  <circle cy="-3" r="17"/><circle cy="-3" r="14"/><circle cy="-3" r="2"/>
  ${Array.from({length:12},(_,i)=>'<path transform="rotate('+30*i+' 0 -3)" d="M0 -5 V-17 M-1 -20h2"/>').join('')}
  <path d="M-13 19H13 M-9 19L0 -3L9 19"/>
 </svg>
 <h2 id="atlas-heading"><b>CHICAGO · 1893</b>Fairgrounds</h2>
 <button class="source">1893 map</button><button class="flymap">Aerial view</button>
 <button class="dismiss" aria-label="Close map" autofocus>×</button>
</div>
<div class="paper">
 <div class="sheet">
  <svg xmlns="http://www.w3.org/2000/svg" role="img" aria-label="Jackson Park and the Midway Plaisance, north at top">
   <defs>
    <pattern id="map-sea" patternUnits="userSpaceOnUse" width="28" height="8">
     <rect width="28" height="8" fill="#b4d3cf"/>
     <path d="M0 2h12 M16 6h12" stroke="#639899" stroke-width=".55" opacity=".45"/>
    </pattern>
   </defs>
   <g class="plate" id="atlas-drawing"></g><g class="regions" text-anchor="middle"></g><path class="leaders" fill="none" stroke="#143b41" stroke-width="1.2"/>
   <g class="here">
    <circle r="13" fill="#cf4723" opacity=".2"/><circle r="6" stroke="#fff9ea" stroke-width="2" fill="#cc4021"/>
    <path d="M0 -20L-6 -10 0 -12 6 -10Z" fill="#cc4021" stroke="#fff9ea" stroke-width="1.2"/>
   </g>
   <g class="rose" transform="translate(38,50)" fill="#204349" stroke="#204349" stroke-width=".8" opacity=".92">
    <circle r="15" fill="#f6ebd1"/><path d="M0 -24L6 -2 0 -6 -6 -2Z M0 19L5 2 0 6 -5 2Z"/>
    <path d="M-19 0L-1 -4 0 0 -1 4Z M19 0L1 -4 0 0 1 4Z" fill="#f6ebd1"/>
    <text y="-28" text-anchor="middle" stroke="none" font-family="Georgia,serif" font-size="14">N</text>
   </g>
  </svg>
  <div class="pins" aria-hidden="true"></div><div class="tip" hidden></div>
  <div class="key"><span><i></i>Your position</span><span><i></i>Walking route</span><div class="measure"></div></div>
  <div class="cartouche" hidden>World’s Columbian<b>Exposition</b><span>JACKSON PARK</span></div>
  <div class="inset" hidden aria-hidden="true">
   <svg class="engraving" xmlns="http://www.w3.org/2000/svg"><use href="#atlas-drawing"/><g><circle r="11" fill="#16474d" stroke="#fff8e8" stroke-width="1.5"/><text text-anchor="middle" y="4" style="font:650 11px system-ui" fill="#fff8e8"></text></g></svg>
   <div class="caption"><b>DETAIL</b><span></span></div>
  </div>
  <div class="tools"><button class="out" aria-label="Zoom out">−</button><button class="in" aria-label="Zoom in">+</button><button class="fit" aria-label="Fit entire fair">Fit</button></div>
 </div>
 <div class="guide">
  <h3>Destinations</h3><div class="hint">Choose a number or name to visit.</div>
  <div class="directory"></div>
  <div class="credit">Approximate plan · Rand McNally, 1893</div>
 </div>
</div>`
 document.body.append(dlg)
 const $=sel=>dlg.querySelector(sel)
 const sheet=$('.sheet'), directory=$('.directory'), tip=$('.tip')
 const touch=matchMedia('(pointer: coarse)')
 const path=pts=>'M'+pts.map(p=>project(p).map(v=>Math.round(v)).join(',')).join('L')
 const shape=(pts,fill,edge,w=8)=>'<path d="'+path(pts)+'Z" fill="'+fill+'" stroke="'+edge+'" stroke-width="'+w+'"/>'
 const mid=(u,v)=>along(midway.origin,midway.angle,u,v)
 const midLots=midway.lots.map(([,u,v,d,f])=>[mid(u,d),mid(v,d),mid(v,f),mid(u,f)])
 // Outline the lake by extending the land's eastern boundary to the edge
 // of the sheet. The Midway is surrounded by paper, not open water.
 const landXY=land.map(project)
 // Start where the north and south boundaries meet the shore.
 const farEdge=y=>landXY.reduce((best,p,i)=>Math.abs(y-p[1])<5&&(best===-1||p[0]>landXY[best][0])?i:best,-1)
 const first=farEdge(top),last=farEdge(bottom)
 const belt=landXY.concat(landXY)
 const side=(i,j)=>belt.slice(i,j>i?j+1:j+landXY.length+1)
 let east=side(first,last)
 if(east.some(p=>p[0]<left+5))east=side(last,first).reverse()
 const shore=east.map(p=>p.join(',')).join('L')
 const sea='<path d="M'+shore+' L'+(east.at(-1)[0]+4300)+' '+(bottom+6500)+' H'+(right+10000)+' V'+(top-6500)+' H'+(east[0][0]-1900)+'Z" fill="url(#map-sea)"/>'
 // Draw the documented footprints without overwriting the earlier game lots.
 const houses=[...lots.map(([name,e,n,w,d,a])=>{
  const study=halls.find(h=>h.building===name.toLowerCase())
  return study?rectangle(...study.origin.slice(0,2),...study.footprint,study.angle):rectangle(e,n,w,d,a)
 }),...midLots]
 // The fair map is always the summer 1893 plan, including construction.
 const school=fair.grounds.university
 const campus=(school?.buildings||[]).filter(b=>b.id!=='ground'&&b.stages.fair)
 const quads=school?shape([mid(1290,300),mid(2185,300),mid(2185,1644),mid(1290,1644)],'#d8dfb9','#738268',7)+
  campus.map(b=>shape(rectangle(...mid(b.x,b.y),b.w,b.d,midway.angle),
   b.id==='field'?'#dce1bc':b.stages.fair==='built'?'#af8872':'#d7bb98','#765949',5)).join(''):''
 const show=showFrame(fair.grounds.wildWest),{at,curve,arena}=show
 const [n,w,south,e]=show.bounds
 const bank=r=>[at(r,330),...curve(r),at(-r,330)]
 const grounds=shape([at(n,w),at(south,w),at(south,e),at(n,e)],'#e9d4a6','#99603a')+
  shape([...bank(arena.stand[1]),...bank(arena.stand[0]).reverse()],'#bf7644','#77442d',6)+
  shape(bank(arena.radius),'#f6e6bf','#bb8448',6)+
  shape(rectangle(...at(340,0),36,160,show.angle),'#ac4632','#77442d',5)
 const roads=[...routes,{points:fair.route,width:35}]
 const ways=roads.map(({points})=>path(points)).join(' ')
 $('.plate').innerHTML=sea+shape(land,'#e7e8c1','#547b69',12)+
  water.map(poly=>shape(poly,'url(#map-sea)','#7b9f8e')).join('')+
  islands.map(poly=>shape(poly,'#bfce9d','#668974')).join('')+
  shape(rectangle(...pier),'#fff6de','#96714c')+grounds+
  quads+houses.map(poly=>shape(poly,'#e6bc83','#936d45',7)).join('')+
  shape(rectangle(...midway.wheel,252,32,midway.angle),'#e2a766','#835732',6)+
  shape(rectangle(...midway.wheel,50,110,midway.angle),'#a2693b','#835732',6)+
  '<path d="'+ways+'" fill="none" stroke="#fff9df" stroke-width="47" stroke-linejoin="round"/>'+
  '<path d="'+ways+'" fill="none" stroke="#b48139" stroke-width="17" stroke-linejoin="round"/>'
 const places=[]
 const groups=['Midway Plaisance','Court of Honor','North grounds','Lagoon & island','Lakefront & pier','South grounds','Wild West · outside the fair','Exhibition interiors']
 for(const [i,[id,title,e,n]] of fair.stops.entries()){
  const hall=fair.navigation.manufactures.stops
  const roof=id===fair.navigation.manufactures.roof.stops[0]
  if(hall.includes(id)&&id!==hall[0]&&!roof)continue
  if(i<11&&![1,7,8].includes(i))continue
  const [x,y]=project([e,n])
  const [mx,my]=project(midway.origin)
  let zone=5
  if(roof||fair.navigation.publicHalls.stops.includes(id)||fair.navigation.photoTour.some(p=>p.stop===id))zone=7
  else if(show.stops.includes(id))zone=6
  else if(x<mx+midway.length+5&&Math.abs(y-my)<330)zone=0
  else if(i<11||id===hall[0]||['Terminal Station','Golden Door'].includes(title))zone=1
  else if(['Lakefront','Great Pier','La Rabida'].includes(title))zone=4
  else if(y<my-320)zone=2
  else if(y<-400)zone=3
  places.push({i,id,title:i===1?'Court of Honor':title,x,y,zone})
 }
 for(const [id,title,[east,north],zone=5] of destinations){
  const [x,y]=project([east,north])
  places.push({id,title,x,y,zone,i:fair.stops.length+places.length,study:true})
 }
 places.sort((a,b)=>a.zone-b.zone||a.i-b.i)
 let focus=null,here=null,pos=[0,0],yaw=0
 // An enlarged excerpt in the blank margin follows the hovered or focused
 // destination. It uses the same SVG geometry as the full map.
 const inset=$('.inset'), engraving=$('.engraving')
 function detail(){
  if(inset.hidden)return
  const p=focus||here||places.find(p=>p.title==='Ferris Wheel')||places[0]
  const w=engraving.clientWidth,h=engraving.clientHeight
  const mag=3.6
  const x=w/2-mag*(ox+p.x*scale),y=h/2-mag*(oy+p.y*scale)
  $('.engraving use').setAttribute('transform','translate('+x+' '+y+') scale('+mag+')')
  $('.engraving g').setAttribute('transform','translate('+w/2+' '+h/2+')')
  $('.engraving text').textContent=places.indexOf(p)+1
  $('.caption span').textContent=p.title
 }
 const highlight=place=>{
  if(focus)for(const b of [focus.pin,focus.row])b.classList.remove('lit')
  focus=place
  detail()
  tip.hidden=true
  if(!place)return
  for(const b of [place.pin,place.row])b.classList.add('lit')
  if(place.pin.hidden)return
  tip.textContent=place.title
  tip.hidden=false
  const margin=tip.offsetWidth/2+5
  tip.style.left=Math.min(sheet.clientWidth-margin,Math.max(place.sx,margin))+'px'
  tip.style.top=(place.sy<tip.offsetHeight+20?place.sy+tip.offsetHeight+17:place.sy-17)+'px'
 }
 const take=action=>()=>{dlg.close();action()}
 for(const [j,p] of places.entries()){
  if(p.zone!==places[j-1]?.zone){
   const label=document.createElement('h4')
   label.textContent=groups[p.zone]
   directory.append(label)
  }
  p.pin=document.createElement('button')
  p.pin.textContent=j+1
  p.pin.tabIndex=-1
  p.pin.setAttribute('aria-label',p.title)
  $('.pins').append(p.pin)
  p.row=document.createElement('button')
  const num=document.createElement('span')
  num.textContent=j+1
  p.row.append(num,p.title)
  directory.append(p.row)
  for(const el of [p.pin,p.row]){
   el.onclick=take(()=>p.study?onStudy(p.id):onVisit(p.i))
   el.onpointerenter=el.onfocus=()=>highlight(p)
   el.onpointerleave=el.onblur=()=>highlight(null)
  }
 }
 let zoom=1,panX=0,panY=0,scale,ox,oy
 function locate(){
  const x=ox+pos[0]*scale,y=oy+pos[1]*scale
  $('.here').setAttribute('transform','translate('+x+' '+y+') rotate('+(-22-yaw/radians)+')')
  const now=places.find(p=>Math.hypot(p.x-pos[0],p.y-pos[1])<20)
  if(now===here)return
  for(const target of [here,now])if(target)for(const b of [target.row,target.pin])b.classList.toggle('near',target===now)
  here=now
  detail()
 }
 function draw(){
  if(!dlg.open)return
  const w=sheet.clientWidth,h=sheet.clientHeight
  scale=zoom*Math.min((w-42)/(right-left),(h-46)/(bottom-top))
  panX=Math.max(-w*(zoom-1)/2,Math.min(w*(zoom-1)/2,panX))
  panY=Math.max(-h*(zoom-1)/2,Math.min(h*(zoom-1)/2,panY))
  ox=w/2-(right+left)*scale/2+panX
  oy=h/2-(bottom+top)*scale/2+panY
  $('.plate').setAttribute('transform','translate('+ox+' '+oy+') scale('+scale+')')
  $('.out').disabled=zoom<=1
  $('.in').disabled=zoom>=6
  const distance=[2000,1000,500,250,100].find(d=>d*scale<=130)||100
  $('.measure').textContent=distance+' ft'
  $('.measure').style.width=distance*scale+'px'
  locate()
  // At Fit the symbols share a small sheet. Zoom in for larger buttons,
  // or use the full-height tap rows in the directory at any scale.
  const short=Math.min(w,h)
  const size=touch.matches
   ?Math.min(36,Math.round((short<310?24:28)+5*(zoom-1)))
   :short<490?20:24
  const controls=$('.tools')
  const rightEdge=controls.offsetLeft+controls.offsetWidth+size/2,topEdge=controls.offsetTop-size/2
  const labels=[],occupied=[[ox+pos[0]*scale,oy+pos[1]*scale]]
  for(const p of places){
   const x=ox+scale*p.x,y=oy+scale*p.y
   p.pin.hidden=x<0||x>w||y<0||y>h
   if(p.pin.hidden)continue
   // Offset overlapping symbols and connect them to the model coordinates.
   let sx=x,sy=y
   for(let k=0;k<128;k++){
    const covered=(sx<rightEdge&&sy>topEdge)||(touch.matches&&sx<42+size/2&&sy<50+size/2)
    if(!covered&&sx>size/2&&sy>size/2&&sx<w-size/2&&sy<h-size/2&&!occupied.some(([a,b])=>Math.hypot(a-sx,b-sy)<size+3))break
    const r=(1+Math.floor(k/16))*(size+4)
    sx=x+r*Math.sin(k*Math.PI/8)
    sy=y-r*Math.cos(k*Math.PI/8)
   }
   p.sx=sx;p.sy=sy
   occupied.push([sx,sy])
   if(sx!==x||sy!==y)labels.push('M'+x+','+y+'L'+sx+','+sy)
   Object.assign(p.pin.style,{left:sx+'px',top:sy+'px',width:size+'px',height:size+'px'})
  }
  $('.leaders').setAttribute('d',labels.join(' '))
  const [mx,my]=project(mid(midway.length/2,0))
  const names=[['Midway Plaisance',mx,my,Math.max(38,scale*474)],['Lake Michigan',right-870,top+(bottom-top)*.30,0]]
  const cartouche=$('.cartouche')
  const room=ox+(mx+midway.length/2)*scale
  cartouche.hidden=zoom!==1||room<355||oy+my*scale<180||oy+(my-1644)*scale<(oy+my*scale-58)/2+65
  Object.assign(cartouche.style,{left:(room+48)/2+'px',top:(oy+my*scale-58)/2+'px'})
  const iw=Math.min(355,room-55)
  const ih=Math.min(iw*.65,h-oy-my*scale-222)
  inset.hidden=zoom!==1||w<610||iw<225||ih<136||occupied.some(([x,y])=>x<iw+38&&y>h-ih-181&&y<h-150)
  if(!inset.hidden){
   Object.assign(inset.style,{left:'22px',bottom:'165px',width:iw+'px',height:ih+'px'})
  }
  $('.regions').innerHTML=names.map(([title,u,v,dy])=>{
   const x=ox+u*scale,y=oy+v*scale+dy,r=title.length*(w<520?3.6:4.4)
   if(x<r||x>w-r||y<12||y>h-12||(x<r+45&&y<58)||occupied.some(([a,b])=>Math.abs(a-x)<r+12&&Math.abs(b-y)<22))return ''
   return '<text x="'+x+'" y="'+y+'">'+title+'</text>'
  }).join('')
  highlight(focus)
 }
 function magnify(factor,x=0,y=0,dx=0,dy=0){
  const next=Math.max(1,Math.min(6,zoom*factor))
  panX=x+dx+(panX-x)*next/zoom
  panY=y+dy+(panY-y)*next/zoom
  zoom=next
  draw()
 }
 // Keep the original pin as capture target so a stationary tap still
 // activates it. Once a pan or pinch begins, discard its synthetic click.
 const contacts=new Map()
 let moved=false
 sheet.onpointerdown=e=>{
  if(e.target.closest('.tools')||e.button!==0)return
  const pin=e.target.closest('.pins button')
  if(!contacts.size)moved=false
  if(pin&&e.pointerType==='mouse')return
  contacts.set(e.pointerId,{x:e.clientX,y:e.clientY})
  if(contacts.size>1){moved=true;highlight(null)}
  const target=pin||sheet
  target.setPointerCapture(e.pointerId)
 }
 sheet.onpointermove=e=>{
  const p=contacts.get(e.pointerId)
  if(!p)return
  const dx=e.clientX-p.x,dy=e.clientY-p.y
  if(!moved&&e.pointerType!=='mouse'&&Math.hypot(dx,dy)<8)return
  if(!moved)highlight(null)
  moved=true
  const other=Array.from(contacts.values()).find(q=>q!==p)
  if(other){
   const r=sheet.getBoundingClientRect()
   const span=(x,y)=>Math.max(12,Math.hypot(x-other.x,y-other.y))
   const ratio=span(e.clientX,e.clientY)/span(p.x,p.y)
   magnify(ratio,(p.x+other.x-r.width)/2-r.left,(p.y+other.y-r.height)/2-r.top,dx/2,dy/2)
  }else magnify(1,0,0,dx,dy)
  p.x=e.clientX;p.y=e.clientY
 }
 sheet.onpointerup=sheet.onpointercancel=sheet.onlostpointercapture=e=>{contacts.delete(e.pointerId)}
 sheet.addEventListener('click',e=>{
  if(moved&&e.detail&&e.target.closest('.pins button')){
   e.preventDefault()
   e.stopPropagation()
  }
 },true)
 dlg.addEventListener('close',()=>contacts.clear())
 sheet.onwheel=e=>{
  e.preventDefault()
  const r=sheet.getBoundingClientRect()
  magnify(e.deltaY>0?.8:1.25,e.clientX-r.left-r.width/2,e.clientY-r.top-r.height/2)
 }
 const reset=()=>{zoom=1;panX=panY=0;draw()}
 $('.fit').onclick=reset
 $('.in').onclick=()=>magnify(1.5)
 $('.out').onclick=()=>magnify(2/3)
 $('.source').onclick=take(onArchive)
 $('.flymap').onclick=take(onFly)
 $('.dismiss').onclick=()=>dlg.close()
 dlg.onclick=e=>{if(e.target===dlg)dlg.close()}
 dlg.onkeydown=e=>{
  if(!dlg.open)return
  e.stopPropagation()
  if(e.code==='KeyM'&&!e.repeat)dlg.close()
  if(e.key==='+'||e.key==='=')magnify(1.5)
  if(e.key==='-')magnify(2/3)
 }
 new ResizeObserver(draw).observe(sheet)
 return {
  open(){if(!dlg.open){highlight(null);dlg.showModal();directory.scrollTop=0;reset()}},
  close:()=>dlg.close(),
  update(e,n,r=0){pos=project([e,n]);yaw=r;if(dlg.open)locate()}
 }
}
