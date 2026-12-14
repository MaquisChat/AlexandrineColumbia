"""Package a portable floor plan, Blender views and facsimiles of the Forestry sources."""

import argparse
from base64 import b64encode
import hashlib
from html import escape
from io import BytesIO
import json
from pathlib import Path
from PIL import Image


# Camera, visitor stop, title, subject in local feet, primary comparison and alternates.
TOUR = [
    ('North entrance', 'B-forestry', 'A building made of specimens', (0, 249),
     'RM-N45 COL-FOR CHI-FOR CG-N10 F-77 D1-1108',
     'Count the thirteen bays across the end of the hall. At sixteen feet each they give a width of 208 feet. The same spacing along the sides gives 528 feet, agreeing with the 1892 construction guide. The Directory gives a smaller 200 by 500 feet.'),
    ('North elevation', 'B-forestry', 'An American flag over the gable', (0, 200),
     'COL-FOR RM-N45 CHI-FOR W-183 PW-N98',
     'Notice the open lattice along the pitched roof and the strip of windows below the peak. A photograph and a colored plate agree on this outline. The artist’s warm tones informed the model. The precise shades of the wood and the order of the flags remain uncertain.'),
    ('Portico', 'B24', 'Three trees to a column', (-101, 220),
     'CHI-FOR RM-N45 T-282 PI-240 BANK-290 D1-1107 W-184',
     'A visitor could read a tree’s name and origin on its trunk. Each group joined one broad trunk and two smaller ones under a woven frieze. The bark stayed on. White and Igleheart count ninety groups. Following the porch grid around all four corners gives ninety-two in the model. The species order is unknown.'),
    ('Nave', 'B26', 'Under the long skylight', (0, 107),
     'W-184 SH-317 BANK-291 D1-1108 NUT-43',
     'Look above the exhibits for the row of crossed braces below the high windows. A pendant hangs against the luminous roof strip. The shape of the trusses and extent of the glazing are estimates. The photograph gives a clearer sense of their proportions than the floor plan can.'),
    ('Stockade', 'B27', 'Australia’s polished stockade', (-21, 23),
     'W-185 NUT-42 NUT-44 NUT-43',
     'Visitors could compare two finishes on a single plank. White and Igleheart describe boards nine feet tall, polished only for the first six feet. The Nutshell lists a red cedar log six feet across and nine feet long. The spacing of the planks and the enclosure’s footprint are reconstructed.'),
    ('Center pyramid', 'B28', 'The redwood at the crossroads', (0, 0),
     'DC-N32 PW-N126 NUT-45 NUT-43 T-285',
     'Two photographs show the half disk of a California redwood, a small glazed case and sections of other trees. The Nutshell gives a diameter of fourteen feet. The fragment of a Canadian sign behind the display suggests the front faced north. The bamboo poles have been shortened to clear the modeled roof.'),
    ('Quebec', 'B29', 'A doorway built from logs', (-19, -70),
     'SH-317 D1-1108 NUT-43 W-187',
     'Follow the row of samples along the right edge of the photograph. Each has a flat, pale face cut into the bark. The two large trunks form a gateway into Quebec’s display. The plans locate Canada, but the position of this gateway within its plot is inferred.'),
    ('Siam', 'B30', 'A curved display court', (-19, -126),
     'SH-315 NUT-44 D1-1108 W-187',
     'Find the Connecticut sign behind the long table on the left. It places this view of Siam, now Thailand, near the main aisle looking toward the west wall. The model follows the curve of the platform, the draped panel and the cases. The carving and emblem are simplified.'),
    ('Woodenware', 'B31', 'Household goods at the south end', (23, -218),
     'D1-1109 W-187 F-77 D1-1111 D1-1108',
     'The official catalogue grouped mosses, resins and medicinal herbs with objects made of timber. Class 110 lists pails, tubs and platters. White and Igleheart place the manufactured goods near the south end. The rows of shelves and the individual objects here illustrate those accounts.'),
    ('Vestibule', 'B25', 'Polished pine by the lake', (60, 0),
     'T-283 W-184 D1-1108 D1-1107 COL-FOR',
     'At the east entrance the Southern Lumber Manufacturers’ Association showed what its woods could look like indoors. Two accounts describe polished yellow pine and cypress. The colored plate’s caption instead mentions white pine. The model follows the first two sources, with an inferred pattern of panels.'),
]

# Percentages of the upright facsimile shown in the comparison frame.
# The magnifier always opens the whole page, including captions and margins.
DETAIL = {
    'RM-N45': (16, 12, 94, 82), 'CHI-FOR': (10, 0, 93, 100),
    'COL-FOR': (0, 7, 100, 83), 'W-184': (13, 26, 92, 70),
    'DC-N32': (12, 5, 88, 79), 'PW-N126': (14, 6, 86, 76),
    'SH-315': (11, 6, 93, 87), 'SH-317': (15, 7, 93, 90),
    'D1-1108': (6, 12, 92, 68), 'NUT-43': (10, 1, 88, 99),
    'PI-240': (8, 34, 94, 80), 'BANK-290': (10, 68, 95, 96),
    'NUT-42': (6, 71, 96, 95), 'NUT-44': (5, 3, 96, 25),
    'NUT-45': (5, 67, 96, 90), 'W-185': (5, 69, 91, 90),
    'W-187': (4, 74, 91, 89), 'D1-1109': (0, 40, 92, 68),
    'T-282': (9, 48, 67, 89), 'T-283': (2, 5, 97, 40),
    'D1-1107': (1, 9, 94, 28), 'CG-N10': (3, 35, 48, 56),
}


def embed(path, limit, clockwise=False):
    with Image.open(path) as source:
        source.load()
        page = source.transpose(Image.Transpose.ROTATE_270) if clockwise else source
        if source.format == 'WEBP' and max(page.size) <= limit and not clockwise:
            data = path.read_bytes()
        else:
            page.thumbnail((limit, limit), Image.Resampling.LANCZOS)
            buf = BytesIO()
            page.convert('RGB').save(buf, 'WEBP', quality=87, method=3)
            data = buf.getvalue()
        return dict(src='data:image/webp;base64,' + b64encode(data).decode(),
                    w=page.width, h=page.height)


def assemble(folders, sources):
    refs = {}
    for row in json.loads(Path(__file__).with_name('sources.json').read_text(encoding='utf8')):
        code = row['id']
        scan = sources / row['file']
        if hashlib.sha256(scan.read_bytes()).hexdigest() != row['sha256']:
            raise ValueError(f'Checksum mismatch for {scan}')
        limit = 3200 if code in {'D1-1108', 'M1'} else 2000
        photo = embed(scan, limit, code in {'D1-1108', 'SH-317'})
        refs[code] = dict(**row, **photo, crop=DETAIL.get(code, (0, 0, 100, 100)))
    stops = []
    for name, link, title, (x, y), codes, note in TOUR:
        file = f'Forestry · {name}.webp'
        frame = next((folder / file for folder in folders if (folder / file).is_file()), None)
        if frame is None:
            raise FileNotFoundError(file)
        if set(codes.split()) - refs.keys():
            raise ValueError(f'Unknown source for {name}')
        stops.append(dict(name=name, title=title, id=name.lower().replace(' ', '-'),
                          x=x, y=y, link=link, keys=codes.split(), note=note, **embed(frame, 2200)))
    return refs, stops


def record(row):
    code, title, credit, url, file = [escape(row[k]) for k in ('id','title','credit','record','url')]
    return (f'<li><button data-page="{code}">{code}</button><div><a target="_blank" rel="noopener" '
            f'href="{url}">{title}</a><small>{credit}</small></div>'
            f'<a target="_blank" rel="noopener" href="{file}">Original</a></li>')


def main():
    parser = argparse.ArgumentParser(description=__doc__)
    parser.add_argument('--renders', type=Path, action='append', required=True,
                        help='Folder containing Forestry · NAME.webp. Repeat for multiple folders.')
    parser.add_argument('--sources', type=Path, required=True)
    parser.add_argument('--out', type=Path, required=True)
    args = parser.parse_args()
    pages, stops = assemble(args.renders, args.sources)
    data = json.dumps([pages, stops], ensure_ascii=False, separators=(',', ':')).replace('<', r'\u003c')
    html = (TEMPLATE.replace('__COUNT__', str(len(pages)))
            .replace('__SOURCES__', '\n'.join(map(record, pages.values())))
            .replace('__DATA__', data))
    args.out.parent.mkdir(exist_ok=True, parents=True)
    args.out.write_text(html, encoding='utf8')
    print(f'{len(stops)} views and {len(pages)} source pages in {args.out}')


TEMPLATE = r'''<!doctype html>
<html lang="en">
<meta charset="utf-8">
<meta name="viewport" content="width=device-width, initial-scale=1">
<title>The Forestry Building · Chicago 1893</title>
<style>
:root{--ink:#153d32;--rust:#934422;--line:#cecabe;--paper:#fbfaf6;--leaf:#e5ebe4}
*{box-sizing:border-box}
body{margin:0;color:var(--ink);background:var(--paper);font:1rem/1.5 system-ui,sans-serif}
main,header div,footer div{width:min(92vw,1260px);margin:auto}
header,footer,dialog{background:#133a30;color:#fffaf0}
header div,nav,footer div,.bar,#glass>div:first-child{display:flex;align-items:center;justify-content:space-between;gap:1rem}
header div,footer div{padding:1.1rem 0;font-size:.9375rem}
header small,.kicker{font-size:.8125rem;letter-spacing:.12em;text-transform:uppercase;font-weight:650}
header small{color:#f8da9c}
h1,h2,h3,p,figure,ul{margin:0}
h1,h2,h3,summary{font:normal 2rem/1.08 Georgia,serif;letter-spacing:-.025em}
h1{font-size:clamp(2.2rem,4.3vw,3.8rem)}
h2{font-size:clamp(1.7rem,2.7vw,2.55rem)}
a{color:inherit;text-underline-offset:4px;text-decoration-thickness:1px}
a:hover{text-decoration-thickness:2px}
.mast{padding:1.5rem 0 1.1rem;border-bottom:1px solid var(--line)}
.mast p{font:italic 1.25rem Georgia,serif;color:var(--rust)}
#comparison{padding:1.15rem 0}
.kicker{color:var(--rust);display:block;margin-bottom:.28rem}
button,select{font:inherit;cursor:pointer;color:inherit;background:none;border:1px solid var(--line);padding:.5rem .85rem;min-height:43px;border-radius:3px}
nav{gap:.5rem}
header nav{gap:1.4rem}
button:hover,select:hover{border-color:currentColor}
button[aria-pressed=true]{color:white;background:var(--ink);border-color:var(--ink)}
:focus-visible{outline:3px solid #d0762c;outline-offset:3px}
select{background:var(--paper);min-width:0}
.pair,.notes{display:grid;grid-template-columns:1fr 1fr;gap:1.5rem}
figure{min-width:0}
.frame{display:block;width:100%;padding:0;border:0;position:relative;border-radius:0;background:#e5e1d6;aspect-ratio:3/2}
.frame:hover{outline:2px solid var(--ink);outline-offset:2px}
.frame img,.frame>svg{display:block;width:100%;height:100%;object-fit:contain}
.frame:after{content:"Enlarge";position:absolute;right:.5rem;bottom:.5rem;color:white;background:#123a30e0;font:.875rem system-ui;padding:.28rem .55rem;border-radius:2px}
figcaption{font-size:.9375rem;margin-top:.5rem}
figcaption b{color:var(--rust)}
.notes{margin:1.25rem 0 2rem}
.notes p{font:1.23rem/1.48 Georgia,serif;max-width:58ch}
#live{display:inline-block;margin-top:.75rem;font:600 .9375rem system-ui;color:var(--rust)}
#choices{display:flex;flex-wrap:wrap;gap:.36rem;margin:.48rem 0}
#choices button,.records button{font-size:.9rem;padding:.38rem .57rem}
small{font-size:.875rem}
section,details{border-top:1px solid var(--line);padding:1.6rem 0}
section>p,details>p{margin:.75rem 0;max-width:84ch}
#sheet{position:relative;margin:1.2rem 0 2rem}
#map{display:block;width:100%;height:auto}
#sheet a{position:absolute;transform:translate(-50%,-50%);display:grid;place-items:center;border:2px solid white;box-shadow:0 1px 4px #0007;background:var(--ink);color:white;border-radius:50%;width:clamp(1.5rem,2.6vw,2.15rem);aspect-ratio:1;text-decoration:none;font-weight:700}
#sheet a:hover,#sheet a[aria-current]{background:var(--rust)}
#tiles{display:grid;grid-template-columns:repeat(auto-fill,minmax(190px,1fr));gap:1rem}
#tiles a{font:1.15rem/1.3 Georgia,serif;text-decoration:none}
#tiles img{display:block;margin-bottom:.5rem;aspect-ratio:3/2;width:100%;object-fit:cover}
#tiles a[aria-current] img,#tiles a:hover img{outline:3px solid var(--rust);outline-offset:2px}
#tiles b{font:.875rem system-ui;color:var(--rust)}
summary{cursor:pointer}
.records{list-style:none;padding:0}
.records li{padding:.8rem 0;display:grid;align-items:center;grid-template-columns:6.7rem 1fr auto;gap:1rem;border-top:1px solid var(--line)}
.records small{display:block;margin-top:4px}
footer{margin-top:1rem}
dialog{border:0;width:98vw;height:96dvh;max-width:none;max-height:none;padding:.9rem}
dialog[open]{display:flex;flex-direction:column;gap:.7rem}
dialog::backdrop{background:#06261fe8}
#loupe{overflow:auto;flex:1;min-height:0;display:flex;background:#081f19}
#loupe img{display:block;flex:none;margin:auto}
#caption{font:1.32rem Georgia,serif}
@media(max-width:850px){
 .bar,.pair,.notes{display:grid;grid-template-columns:1fr;gap:1rem}
 .mast p{font-size:1rem}.mast{gap:.45rem}
 #choose{flex:1;max-width:none}
 #comparison nav,dialog nav{font-size:.9375rem;gap:.35rem}
 nav button,nav select{padding:.4rem .6rem}
 #tiles{grid-template-columns:repeat(2,1fr)}
 .notes p{font-size:1.125rem}
 .records li{grid-template-columns:5.7rem 1fr;gap:.5rem}
 .records li>a{grid-column:2}
 header div,footer div,#glass>div:first-child{flex-wrap:wrap;gap:.6rem}
 header nav{gap:1rem}
 #scrollmap{overflow-x:auto}
 #sheet{min-width:660px}
}
</style>
<header><div><small>Alexandrine Columbia</small>
<nav aria-label="Guide"><a href="#plan">Floor plan</a><a href="#tiles">Views</a><a href="#register" id="archive">Sources</a></nav></div></header>
<main>
<div class="mast bar"><h1>The Forestry Building</h1><p>Chicago · World’s Columbian Exposition · 1893</p></div>
<div class="bar" id="comparison"><div aria-live="polite"><span class="kicker" id="counter"></span><h2 id="title"></h2></div>
<nav aria-label="Tour"><button id="prev">Previous</button><select id="choose" aria-label="Tour stop"></select><button id="next">Next</button></nav></div>
<div class="pair">
<figure><button class="frame" id="render" aria-label="Enlarge the Blender view"><img id="still" alt=""></button>
<figcaption><b>Blender reconstruction</b> · <span id="camera"></span></figcaption></figure>
<figure><button class="frame" id="page" aria-label="View the full source page"></button>
<figcaption><b id="code"></b> · <a id="original" target="_blank" rel="noopener"></a></figcaption></figure>
</div>
<div class="notes"><div><p id="note"></p><a id="live" target="_blank" rel="noopener"></a></div><div><span class="kicker">Compare evidence</span>
<div id="choices"></div><small id="credit"></small></div></div>
<section id="plan"><h2>Find a view on the floor plan</h2>
<p>Choose a number to visit a display. North is on the right and the lake lies along the lower edge. The markers indicate approximate subjects on the 1893 plan. Select <a href="https://archive.org/details/officialdirector00worl/page/1108/mode/1up" target="_blank" rel="noopener">the original page</a> to read the official key online.</p>
<div id="scrollmap" tabindex="0" aria-label="Scrollable plan"><div id="sheet"></div></div>
<div id="tiles"></div></section>
<section><h2>Reading the collection</h2>
<p>The organizers grouped much of the timber by exhibitor. A country or state label alone tells us little about where the tree grew or who harvested it. Some captions give prejudiced accounts of the communities represented. The photographs are most helpful for studying the arrangement of displays.</p>
<p>The reconstructed building sits twelve feet closer to the lake than the earlier model to leave room for the neighboring Anthropology stairs. Individual species, finishes and positions within the plots remain uncertain.</p></section>
<details id="register"><summary>Source register · __COUNT__ records</summary>
<p>Choose a source code to read the full page offline. The titles and original files link to the collections online.</p>
<ul class="records">__SOURCES__</ul></details>
<noscript>The interactive plates need JavaScript. The catalogue links above work without it.</noscript>
</main>
<footer><div><span>World’s Columbian Exposition · 1893</span><a href="#comparison">Back to views</a></div></footer>
<dialog id="glass" aria-labelledby="caption"><div><span id="caption"></span>
<nav aria-label="Image controls"><button id="smaller" aria-label="Zoom out">−</button><button id="fit">Fit</button>
<button id="larger" aria-label="Zoom in">+</button><button id="close">Close</button></nav></div>
<div id="loupe" tabindex="0" aria-label="Scrollable facsimile"><img id="large" alt=""></div></dialog>
<script>
const [pages,stops]=__DATA__
const el=id=>document.getElementById(id), glass=el('glass'), loupe=el('loupe')
let index=0, current, zoom=1

// The viewBox selects a detail without deleting the source page margins.
function detail(page){
 const [l,t,r,b]=page.crop
 const ns='http://www.w3.org/2000/svg'
 const svg=document.createElementNS(ns,'svg'), photo=document.createElementNS(ns,'image')
 const x=l*page.w/100, y=t*page.h/100, w=(r-l)*page.w/100, h=(b-t)*page.h/100
 const crop=document.createElementNS(ns,'svg')
 svg.setAttribute('viewBox',[x,y,w,h].join(' '))
 crop.setAttribute('viewBox',[x,y,w,h].join(' '))
 for(const [k,v] of Object.entries({x,y,width:w,height:h,overflow:'hidden'}))crop.setAttribute(k,v)
 photo.setAttribute('width',page.w)
 photo.setAttribute('height',page.h)
 photo.setAttribute('href',page.src)
 crop.append(photo)
 svg.append(crop)
 return svg
}
function size(n){
 const center=(s,c,d)=>(s+c*.5)/(d||1)
 const x=center(loupe.scrollLeft,loupe.clientWidth,loupe.scrollWidth)
 const y=center(loupe.scrollTop,loupe.clientHeight,loupe.scrollHeight)
 zoom=Math.min(10,Math.max(1,n))
 const fit=Math.min(loupe.clientWidth/current.w,loupe.clientHeight/current.h)
 el('large').width=Math.round(current.w*fit*zoom)
 el('large').height=Math.round(current.h*fit*zoom)
 loupe.scrollTo(loupe.scrollWidth*x-loupe.clientWidth*.5,loupe.scrollHeight*y-loupe.clientHeight*.5)
 el('smaller').disabled=zoom===1
 el('larger').disabled=zoom===10
}
function enlarge(item){
 current=item
 el('caption').textContent=el('large').alt=item.title
 el('large').src=item.src
 glass.showModal()
 size(1)
 loupe.focus()
}
el('smaller').onclick=()=>size(zoom/1.55)
el('larger').onclick=()=>size(zoom*1.55)
el('fit').onclick=()=>size(1)
el('close').onclick=()=>glass.close()
window.addEventListener('resize',()=>{if(glass.open)size(zoom)})
document.querySelectorAll('[data-page]').forEach(b=>b.onclick=()=>enlarge(pages[b.dataset.page]))

function compare(code){
 const item=pages[code]
 el('code').textContent=code
 el('original').textContent=item.title
 el('original').href=item.record
 el('credit').textContent=item.credit
 el('page').replaceChildren(detail(item))
 el('page').onclick=()=>enlarge(item)
 for(const b of el('choices').children)b.setAttribute('aria-pressed',b.textContent===code)
}
function visit(i){
 index=(i+stops.length)%stops.length
 const s=stops[index]
 el('counter').textContent='View '+(index+1)+' of '+stops.length
 el('choose').selectedIndex=index
 el('title').textContent=el('still').alt=s.title
 el('camera').textContent=s.name
 el('still').src=s.src
 el('render').onclick=()=>enlarge(s)
 el('note').textContent=s.note
 el('live').href='https://alexandrine-columbia-1893.stony-alder-2823.chatgpt.site/#'+s.link
 el('live').textContent=s.link==='B-forestry'?'Visit the Forestry Building online':'Visit this stop in the browser fair · '+s.link
 el('choices').replaceChildren()
 for(const code of s.keys){
  const b=document.createElement('button')
  b.textContent=code
  b.title=pages[code].title
  b.setAttribute('aria-label',code+' · '+b.title)
  b.onclick=()=>compare(code)
  el('choices').append(b)
 }
 compare(s.keys[0])
 for(const a of document.querySelectorAll('#tiles a, #sheet a')){
  if(a.hash==='#'+s.id)a.setAttribute('aria-current','true')
  else a.removeAttribute('aria-current')
 }
}
function go(i){
 visit(i)
 const hash='#'+stops[index].id
 try{history.replaceState(null,'',hash)}catch{location.hash=hash}
}
const map=detail(pages['D1-1108'])
map.id='map'
map.setAttribute('aria-label','Official Directory, Forestry floor plan')
el('sheet').append(map)
stops.forEach((s,i)=>{
 el('choose').add(new Option((i+1)+' · '+s.name))
 const a=document.createElement('a'), pin=document.createElement('a')
 const n=document.createElement('b'), pic=new Image()
 a.href=pin.href='#'+s.id
 pic.src=s.src
 pic.alt=''
 pic.loading='lazy'
 n.textContent=(i+1)+'  '
 a.append(pic,n,s.name)
 pin.textContent=i+1
 pin.title=s.name
 pin.setAttribute('aria-label',(i+1)+' · '+s.name)
 // Porch corners in the cropped plate run from (1%, 2.4%) to (98.6%, 97.5%).
 pin.style.left=(49.8+s.y*97.6/528)+'%'
 pin.style.top=(50+s.x*95/208)+'%'
 a.onclick=pin.onclick=e=>{
  e.preventDefault()
  go(i)
  el('choose').focus({preventScroll:true})
  window.scrollTo(0,0)
 }
 el('sheet').append(pin)
 el('tiles').append(a)
})
el('prev').onclick=()=>go(index-1)
el('next').onclick=()=>go(index+1)
el('choose').onchange=()=>go(el('choose').selectedIndex)
el('archive').onclick=()=>el('register').open=true
function route(){
 const id=location.hash.slice(1)
 const i=stops.findIndex(s=>s.id===id)
 if(i>=0){visit(i);window.scrollTo(0,0)}
 if(id==='register')el('register').open=true
}
document.addEventListener('keydown',e=>{
 if(e.altKey||e.ctrlKey||e.metaKey||e.target.tagName==='SELECT')return
 if(glass.open){
  if(e.key==='+'||e.key==='=')size(zoom*1.55)
  if(e.key==='-')size(zoom/1.55)
 }else if(e.key==='ArrowLeft'||e.key==='ArrowRight'){
  if(e.target.id==='scrollmap')return
  e.preventDefault()
  go(index+(e.key==='ArrowLeft'?-1:1))
  window.scrollTo(0,0)
 }
})
window.addEventListener('hashchange',route)
visit(0)
route()
</script></html>'''


if __name__ == '__main__':
    main()
