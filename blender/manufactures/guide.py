"""Build a portable filmstrip from selected Manufactures cameras and the 1893 records.

Run with Python and Pillow outside Blender. Pass --renders once per camera folder.
Optional night renders can use the same camera names in a --night folder, or a
Night prefix or suffix in a --renders folder. Only rendered plates are included.
"""

import argparse
import hashlib
import json
import re
from base64 import b64encode
from html import escape
from io import BytesIO
from pathlib import Path

from PIL import Image

# Camera, approximate point on the plan (east and north, in local feet),
# nearby browser stop, title, comparison records and interpretive caption.
TOUR = [
    (
        'Avenue from above',
        (2, -690),
        'S35',
        'Columbia Avenue from above',
        'ML-AVENUE P2-010 ML-ASSEMBLY WI-304 WI-305 ML-GROUND',
        'Look north toward the clock. Rows of chairs mark the middle of Columbia Avenue and rings of lamps hang among the flags. This color plate guided the camera position and the rhythm of the drapery. The exact viewpoint, colors and brightness are estimates.',
    ),
    (
        'South portal',
        (0, -840),
        '',
        'The inscription above the harbor',
        'P2-003-XL D1-365 P2-002 BC-032 D1-224',
        'Visitors walking east from Administration saw “To the Liberal Arts” on the short façade. The Directory records those words. Their placement above this arch is inferred. Compare the central arch of the west entrance in the photograph.',
    ),
    (
        'Esplanade',
        (10, -840),
        '',
        'From the esplanade',
        'P2-005-XL BC-032 BC-001 P2-003-XL D1-365',
        'Walking east toward the lake, visitors passed Electricity before reaching the south front of Manufactures. The official photograph shows the southwest corner. The crowds in the Chicago Day view belong to a special occasion.',
    ),
    (
        'Above the hall',
        (0, 0),
        '',
        'A glass roof nearly a quarter mile long',
        'BC-001 P2-001 P2-056 D1-224 M1',
        'The 1,280-foot central hall sat within a much longer building, 1,687 feet from end to end. The raised roof reached 237.6 feet. Look for the shallow steps between the outer pavilions and the high glass roof. Their precise profiles are reconstructed.',
    ),
    (
        'Glass and iron',
        (-255, -192),
        '',
        'The steel arch behind the arcade',
        'P2-003-XL BC-001 P2-005-XL BF-047 D1-224',
        'The roof of steel and glass rises behind a long wall of staff finished to resemble marble. The west entrance photograph shows this contrast from across the lagoon. The lower roof sections and glazing divisions are estimates.',
    ),
    (
        'West • view along the lagoon',
        (-390, 128),
        '',
        'A long arcade facing the lagoon',
        'P2-003-XL P2-056 BC-001 D1-224',
        'The west arch broke the rhythm of columns along the lagoon. The Directory gives a height of 66 feet for the walls and 122 for the central pavilions. The spacing of the smaller arches is estimated.',
    ),
    (
        'Southwest • twin loggias',
        (-355, -804),
        '',
        'Two arches over the water',
        'P2-005-XL BC-032 P2-003-XL D1-224',
        'Paired columns frame deep arches in the southwest pavilion. The official view catches a painting in the semicircle above one opening. Its details remain unresolved, so the model leaves that field plain.',
    ),
    (
        'South • under the great arch',
        (0, -815),
        '',
        'Beneath the triumphal arch',
        'P2-003-XL D1-365 P2-002 D1-224',
        'Each principal entrance had a central opening 40 feet wide and 80 feet high. The west entrance in this image helps reconstruct the scale of the south portal. The passage depth and sculptural details remain estimates.',
    ),
    (
        'Columbia Avenue',
        (0, -200),
        'S35',
        'Seats along Columbia Avenue',
        'ML-AVENUE P2-010 P2-007 WI-304 WI-305 D1-224',
        'Follow the islands of chairs along the middle of the 50-foot avenue. The print shows flags, striped swags and hanging lamps. Photographs confirm the seating arrangement. Cloth colors, chair counts and intervals are estimates.',
    ),
    (
        'Avenue dolly',
        (0, -300),
        'S35',
        'An approach to the clock',
        'ML-AVENUE P2-010 ML-TOWER D1-228',
        'The avenue allowed visitors to walk on either side of the rows of chairs. The hanging lamps and stripes of cloth emphasize the long sightline toward the crossing. The camera track follows one of the open walking lanes.',
    ),
    (
        'Norway',
        (32, -602),
        'S36',
        'A carved frame for Norway',
        'P2-011-XL D1-329 D1-330 D1-228',
        'Look through the entrance to the raised figures, wheels and angled poles behind the cases. The Directory lists carvings and national costumes. Individual exhibitors have yet to be matched to the objects in the photograph.',
    ),
    (
        'Russia',
        (32, -494),
        'S37',
        'Towers over the Russian section',
        'P2-007 OV-007 D1-138 D1-228',
        'Russia occupied part of section K, extending behind Norway. The Directory lists furs, silver, carved furniture and silks. The photograph gives a good view of the frontage but leaves the depth and height of the installation uncertain.',
    ),
    (
        'Belgium & France',
        (32, -342),
        'S38',
        'Two pavilions on one aisle',
        'P2-010 D1-107 D1-117 D1-228 ML-GROUND',
        'Belgium had 140 feet of frontage and a 4,500-square-foot pavilion. France continued toward the clock. The French account says west, but the plot letters and adjoining exhibits place these stands on the east side of the avenue.',
    ),
    (
        'French Republic Room',
        (75, -125),
        'S44',
        'Inside the Republic Room',
        'D1-117 D1-118 P2-010 D1-228',
        'The French account describes the doors and the red plush room. The photograph shows the surrounding arcade. The interior proportions, furnishings and exact shade of red are interpretations.',
    ),
    (
        'Chime · Columbia Avenue',
        (0, -15),
        'S39',
        'Looking up the avenue',
        'ML-AVENUE ML-TOWER BF-143 WI-304 WI-305',
        'The tower rises beneath five suspended double rings. The central ring measured 75 feet across and carried 102 lamps. Each of the four smaller rings carried 78. The reported height was 140 feet. The intervals between rings are estimated.',
    ),
    (
        'Clock tower',
        (0, 0),
        'S39',
        'The clock at the crossing',
        'ML-TOWER BF-143 D1-121 D1-386 ML-GROUND',
        'The avenue crossed another 50-foot aisle here. C. Graham’s illustration in the Chicago Tribune of July 2, 1893 shows the arch, clock and twin turrets. The model repeats this elevation on four sides. The tower height is an estimate.',
    ),
    (
        'Chime · Chapter ring',
        (0, 0),
        'S39',
        'Reading the central clock',
        'ML-TOWER BF-143 D1-386 D1-367',
        'The dial appears between two narrow towers in the Tribune illustration. The chapter ring bears the hour marks. The detailing of its face and hands is reconstructed. The Directory places the Meneely chime in this tower.',
    ),
    (
        'Chime · The four bells',
        (0, 0),
        'S39',
        'The Meneely chime',
        'ML-TOWER D1-386 D1-367 BF-143',
        'Directory entry 565 credits the Clinton H. Meneely Bell Company of Troy, New York, with a chime in the central tower. The size, number and arrangement of the bells shown here are interpretive.',
    ),
    (
        'Germany',
        (-38, 125),
        'S40',
        'Golden eagles and fountains',
        'P2-008 ML-GERMAN D1-121 D1-229',
        'The German display faced the clock from the northwest. The Directory describes Ionic towers crowned with eagles and dolphin fountains feeding a basin. The photograph guides the arch profile. The precise fountain positions remain uncertain.',
    ),
    (
        'Tiffany & Gorham',
        (32, 122),
        'S41',
        'Jewelry at the crossing',
        'P2-006 D1-229 ML-GROUND D1-225',
        'Section N gathered American gold, silver and plated wares with jewelry. Look for the arched openings into the Tiffany and Gorham displays. The photograph establishes the frontage more clearly than the contents of the cases.',
    ),
    (
        'Century Clock',
        (80, 258),
        'S45',
        'A second clock, east of the avenue',
        'D1-341 D1-245 D1-229 ML-GROUND',
        'Waterbury advertised its 20-foot Century Clock with a hundred moving figures in O-1, 80 feet east of Columbia Avenue. This was a separate exhibit from the central clock. The advertisement leaves the mechanism and appearance open to interpretation.',
    ),
    (
        'Austria',
        (-32, 349),
        'S42',
        'Austrian arches',
        'P2-009 D1-106 D1-229',
        'Austria stood north of Germany. The Directory describes three entrances crowned with eagles. The photograph records the curve of the central pediment and the bench rows along the aisle. The depth of the pavilion is an estimate.',
    ),
    (
        'Gallery staircase',
        (-310, -108),
        'S43',
        'Thirty ways up to the galleries',
        'ML-GALLERY D1-230 D1-224 ML-ASSEMBLY',
        'Thirty great staircases led upstairs, each with flights 12 feet wide. The model uses 44 risers to reach a gallery level of 26 feet. The rise, run and individual stair positions are estimates.',
    ),
    (
        'Gallery walks',
        (-287, -115),
        'S43',
        'Walks overlooking the exhibits',
        'ML-GALLERY D1-230 D1-365 D1-366 D1-224',
        'Eighty-six smaller galleries projected from the 50-foot perimeter gallery. The education index printed across the open center can be misleading. The plan leaves this space open to the roof. The exact distribution of projections is inferred.',
    ),
    (
        'Upper gallery',
        (-208, -24),
        'S43',
        'Education above the displays',
        'ML-GALLERY D1-230 D1-365 D1-366 ML-ASSEMBLY',
        'The overview prints a list of educational exhibits over the central void. Most American education displays were at the south end. The Directory places the medical displays at the opposite end of the gallery.',
    ),
    (
        'West gallery',
        (-208, -24),
        'S43',
        'A balcony above the floor',
        'ML-ASSEMBLY ML-GALLERY D1-230 D1-366',
        'The gallery edge cuts across this photograph of an assembly. The crowd belongs to that occasion. During the fair, visitors found most Liberal Arts exhibits upstairs, including medicine at the north end and American education at the south.',
    ),
    (
        'Steel · Under the arch ribs',
        (0, -221),
        '',
        'Twenty-seven steel arches',
        'BF-045 BF-046 BF-047 D1-67 D1-224',
        'The dedication account counts 27 trusses. Each spanned 382 feet with 354 feet clear. The model sets them 48 feet apart. Details of the connections and the distribution of the secondary steel remain estimates.',
    ),
    (
        'Steel · Between the hanging lamps',
        (124, -136),
        '',
        'Between the suspended lamps',
        'P2-007 BF-047 WI-304 WI-305 D1-224',
        'Look above the Russian display in the photograph. Light enters between the dark lines of the steelwork. The model uses the reported truss span and lamp heights, with an estimated pattern of braces, purlins and cables.',
    ),
    (
        'Steel · Slopes of the lantern',
        (0, -251),
        '',
        'Light from the ridge',
        'BC-001 P2-003-XL SH-047 D1-224',
        'The Directory reports eleven acres of skylights. Compare the stepped roofline with the bright strips above the central aisle. The joints between glass panels and the form of the ventilator are reconstructed.',
    ),
    (
        'Otis roof elevators',
        (0, 400),
        'S46',
        'The elevator station',
        'ML-GROUND BF-143 D1-238 SH-044',
        'Follow the row of exhibits from Austria to Japan and look across the aisle to the red box on the plan. The four cars rose through a ring of arc lights. The spacing of the shafts and design of the gates are estimates.',
    ),
    (
        'Otis tower',
        (0, 400),
        'S46',
        'Four elevators to the roof',
        'BF-143 ML-GROUND RA-TOWER SH-044 D1-238',
        'The red box on the plan locates the lifts about 400 feet north of the clock. Shepp reports 15 passengers per car and a one-minute ascent. The Otis advertisement identifies four electric elevators in its caption. Its drawing depicts Transportation.',
    ),
    (
        'Ridge walk',
        (-61, 325),
        '',
        'A walk above the glass',
        'BF-140 BC-001 RM-13A RA-TOWER FG-165 D1-196',
        'The photograph shows planks laid across the walk, a long bench and fine mesh guards. The advertised height was 220 feet, below the crown of the roof. Flinn quotes 25 cents for the trip and the Directory quotes 50. The reason remains unclear.',
    ),
    (
        'Northwest lamp',
        (-64, 539),
        '',
        'At the northwest searchlight',
        'SH-057 WI-309 SH-056 RM-13A',
        'The Schuckert searchlight stood by the northwest corner of the roof promenade. White and Igleheart describe a six-foot lamp. Its shape follows the photograph. The brightness and the timing of the evening display are estimates.',
    ),
    (
        'South terrace',
        (0, -535),
        '',
        'Looking toward Administration',
        'BC-026 SH-047 BF-140 RA-TOWER',
        'From the south end of the roof, visitors could look southwest toward Administration and the Grand Basin. The photograph documents that sightline. The reconstructed walk follows the raised central roof. The terrace width and railing height remain approximate.',
    ),
]

# Show a photographic detail on the comparison plate. The viewer always
# opens the complete scan with margins. Values are percent left, top, right, bottom.
CROPS = {
    'BF-045': (8, 24, 94, 67),
    'BF-140': (6, 16, 68, 47),
    'BF-143': (7, 10, 94, 92),
    'BC-001': (9, 8, 96, 91),
    'SH-057': (7, 10, 89, 90),
    'SH-047': (7, 10, 89, 90),
    'P2-003-XL': (2, 6, 96, 92),
    'P2-005-XL': (2, 6, 96, 94),
    'D1-365': (8, 5, 92, 30),
    'D1-341': (9, 8, 90, 54),
}


def slug(text):
    return re.sub(r'[^a-z0-9]+', '-', text.casefold()).strip('-')


def frames(folders, nights):
    paths = {}
    for group, night in ((folders, False), (nights, True)):
        for folder in group:
            for path in sorted(folder.iterdir()):
                if path.suffix.lower() not in {'.webp', '.jpg', '.jpeg', '.png'}:
                    continue
                key = slug(path.stem)
                dark = night or 'night' in key.split('-')
                key = '-'.join(t for t in key.split('-') if t != 'night')
                key = key.removeprefix('manufactures-')
                paths.setdefault((key, dark), path)
    return paths


def embed(path, limit, quality=84):
    with Image.open(path) as image:
        if image.format == 'WEBP' and max(image.size) <= limit:
            raw = path.read_bytes()
        else:
            image.thumbnail((limit, limit), Image.Resampling.LANCZOS)
            buffer = BytesIO()
            image.convert('RGB').save(buffer, 'WEBP', quality=quality, method=3)
            raw = buffer.getvalue()
        return 'data:image/webp;base64,' + b64encode(raw).decode('ascii')


def assemble(renders, nights, sources):
    register = json.loads(Path(__file__).with_name('sources.json').read_text(encoding='utf8'))
    paths = frames(renders, nights)
    shots = []
    used = {'ML-GROUND'}
    for camera, (x, y), stop, title, ids, description in TOUR:
        key = slug(camera)
        images = {}
        for dark, label in ((False, 'day'), (True, 'night')):
            if (key, dark) in paths:
                images[label] = embed(paths[key, dark], 2200)
        if images:
            shots.append(
                dict(
                    id=key,
                    camera=camera,
                    x=x,
                    y=y,
                    stop=stop,
                    title=title,
                    ids=ids.split(),
                    description=description,
                    **images,
                )
            )
            used.update(ids.split())
    if not shots:
        raise ValueError('No recognized Manufactures camera files found in the supplied folders')
    records = {}
    for item in register:
        code = item['id']
        path = sources / item['file']
        if hashlib.sha256(path.read_bytes()).hexdigest() != item['sha256']:
            raise ValueError(f'Checksum mismatch for {path}')
        if code in used:
            # Page text and plans need enough resolution for reading in the loupe.
            limit = 1780 if code.startswith(('D1-', 'WI-')) else 1250
            if code in {'ML-GALLERY', 'ML-GROUND', 'P2-003-XL', 'P2-005-XL', 'P2-011-XL'}:
                limit = 1700
            item['src'] = embed(path, limit, 73)
            item['crop'] = CROPS.get(code)
        records[code] = item
    if missing := used - records.keys():
        raise ValueError(f'Unknown source IDs {sorted(missing)}')
    return records, shots


def record(item):
    code, title, credit, record, url = (escape(item[k]) for k in ('id', 'title', 'credit', 'record', 'url'))
    label = f'<button data-record="{code}">{code}</button>' if 'src' in item else f'<strong>{code}</strong>'
    return (
        f'<li>{label}<div><a href="{record}" target="_blank" rel="noopener">{title}</a>'
        f'<small>{credit}</small></div><a href="{url}" target="_blank" rel="noopener">Original</a></li>'
    )


def main():
    parser = argparse.ArgumentParser(description=__doc__)
    parser.add_argument(
        '--renders',
        type=Path,
        action='append',
        required=True,
        help='A folder of Manufactures · CAMERA.webp files. Repeat for more folders.',
    )
    parser.add_argument(
        '--night', type=Path, action='append', default=[], help='Optional night renders with matching names.'
    )
    parser.add_argument('--sources', type=Path, default=Path('references'))
    parser.add_argument(
        '--views', type=Path, help='Optional matching *-views.json from build.py for camera notes.'
    )
    parser.add_argument('--out', type=Path, required=True)
    args = parser.parse_args()
    records, shots = assemble(args.renders, args.night, args.sources)
    if args.views:
        cameras = {slug(c['name']): c for c in json.loads(args.views.read_text(encoding='utf8'))}
        for shot in shots:
            shot['setup'] = cameras[shot['id']]
    data = json.dumps([records, shots], ensure_ascii=False, separators=(',', ':')).replace('<', r'\u003c')
    html = (
        TEMPLATE.replace('_COUNT_', str(len(records)))
        .replace('_RECORDS_', '\n'.join(map(record, records.values())))
        .replace('_DATA_', data)
    )
    args.out.parent.mkdir(parents=True, exist_ok=True)
    args.out.write_text(html, encoding='utf8')
    print(
        f'{len(shots)} views, {sum("src" in r for r in records.values())} embedded sources, '
        f'{len(records)} records in {args.out}'
    )


TEMPLATE = r"""<!doctype html>
<html lang="en">
<head>
<meta charset="utf-8">
<meta name="viewport" content="width=device-width,initial-scale=1">
<title>Manufactures and Liberal Arts · Chicago 1893</title>
<style>
:root{--ink:#132d3c;--dark:#102533;--paper:#faf7ef;--gold:#e8bc80;--rust:#934326;--line:#cac1af;--sub:#465c68}
*{box-sizing:border-box}
body{margin:0;background:var(--paper);color:var(--ink);font:1rem/1.45 system-ui,sans-serif}
main,.wrap{width:min(92%,1340px);margin:auto}
h1,h2,h3,summary,p,figure,ul{margin:0}
h1,h2,h3,summary{font:normal 2rem/1.12 Georgia,serif;letter-spacing:-.025em;text-wrap:balance}
h1{font-size:clamp(2.05rem,4.3vw,4.3rem)}
h2,summary{font-size:clamp(1.67rem,2.8vw,2.7rem)}
p{max-width:70ch}
a{color:inherit;text-underline-offset:4px}
a:hover{text-decoration-thickness:2px}
button,select,input{font:inherit;color:inherit;padding:.45rem .7rem;border:1px solid var(--line);min-height:42px;border-radius:2px;background:transparent}
button,select,summary{cursor:pointer}
button:hover,select:hover{border-color:currentColor}
button[aria-pressed=true]{background:var(--ink);color:var(--paper)}
button:disabled{opacity:.5;cursor:default}
:focus-visible{outline:3px solid #d8713e;outline-offset:3px}
header,footer,dialog{background:var(--ink);color:var(--paper)}
header{border-bottom:3px double var(--gold)}
.row,.actions,header nav{display:flex;align-items:center;justify-content:space-between;gap:1rem}
.actions{gap:.45rem}
header .row:first-child{padding:.9rem 0;border-bottom:1px solid #ffffff40;font-size:.93rem}
header .row:last-child{padding:1rem 0 1.3rem}
header .label{color:var(--gold)}
header p{font:italic 1.17rem Georgia,serif;margin-top:.46rem;color:#e8decf}
header svg{color:var(--gold);width:clamp(138px,16vw,225px)}
.label{font-size:.75rem;font-weight:700;text-transform:uppercase;letter-spacing:.13em;color:var(--rust)}
#plate{padding:1.16rem 0 .9rem}
#counter{display:block;margin-bottom:.3rem}
#pick{width:min(17vw,220px);background:var(--paper)}
#navigation button{font-size:1.26rem;min-width:46px}
.pair,.note{display:grid;grid-template-columns:1.13fr 1fr;gap:clamp(.8rem,1.7vw,1.55rem)}
figure,.pair>*{min-width:0}
.view{position:relative;width:100%;height:min(31vw,460px);display:block;padding:0;background:#e9e2d2;border:none;overflow:hidden;border-radius:0}
.view img,.view canvas{display:block;width:100%;height:100%;object-fit:contain}
#model{background:var(--dark)}
.view:hover{outline:2px solid var(--rust);outline-offset:2px}
.view:after{content:"⤢  Enlarge";position:absolute;bottom:9px;right:9px;background:#0e2233e6;color:#fff;padding:.26rem .53rem;font-size:.85rem}
figcaption{margin-top:.6rem;font-size:.9375rem}
figcaption b{color:var(--rust)}
#versions{display:flex;gap:.3rem}
#versions button{padding:.35rem .62rem;min-height:36px}
#credit,small{display:block;font-size:.855rem;color:var(--sub);margin-top:.24rem}
#original{margin-left:.6rem;white-space:nowrap;font-weight:600;color:var(--rust)}
#rail{display:flex;gap:.65rem;overflow:auto;margin:.9rem 0 .3rem;padding:.25rem 2px .8rem;scrollbar-color:var(--ink) #ded6c8;scroll-padding:3px}
#rail button{flex:0 0 130px;padding:0;border:none;text-align:left;display:grid;align-content:start;font-size:.82rem;line-height:1.2}
#rail img{display:block;width:100%;height:74px;object-fit:cover}
#rail span{padding:.4rem 0 .25rem}
#rail b{display:inline-block;color:var(--rust);margin-right:.35rem;font-variant-numeric:tabular-nums}
#rail button[aria-current=true] img,#rail button:hover img{outline:3px solid var(--rust);outline-offset:-3px}
#rail button[aria-current=true] span{font-weight:bold;color:var(--rust)}
.note{padding:1.25rem 0 1.55rem;border-top:1px solid var(--line)}
.note p{font:1.22rem/1.5 Georgia,serif}
#walk{margin-top:.75rem;display:inline-block;color:var(--rust);font-size:.95rem;font-weight:600}
#options{display:flex;gap:.45rem;flex-wrap:wrap;margin-top:.55rem}
#options button{padding:.24rem;font-size:.8rem}
#options img{width:82px;height:53px;display:block;object-fit:cover;margin-bottom:.23rem}
#plan{padding:1.55rem 0;display:grid;grid-template-columns:1fr 1.7fr;align-items:center;gap:2rem;border-top:1px solid var(--line)}
#plan p,details p{margin:.8rem 0}
#location{color:var(--rust);font:1.25rem Georgia,serif}
#setup{border-top:1px solid var(--line);padding-top:1rem;margin-top:1.2rem}
#setup p{margin:.38rem 0;font-size:.95rem;font-variant-numeric:tabular-nums}
#plan .view{height:auto;aspect-ratio:1.5}
#spot{width:3%;aspect-ratio:1;position:absolute;translate:-50% -50%;border:2px solid white;box-shadow:0 0 0 3px var(--rust),0 1px 6px #0006;border-radius:50%;background:var(--rust);pointer-events:none}
details{padding:1.5rem 0 1.8rem;border-top:1px solid var(--line)}
#search{width:min(100%,450px);margin:.45rem 0 1rem;background:white}
ul{list-style:none;padding:0}
li{display:grid;grid-template-columns:7rem 1fr auto;gap:1rem;align-items:center;border-top:1px solid var(--line);padding:.8rem 0}
li button,li strong{font-size:.85rem;text-align:center}
li>a{font-size:.9rem;color:var(--rust);font-weight:600}
footer .wrap{padding:1.25rem 0}
dialog{width:98vw;height:96dvh;max-width:none;max-height:none;border:0;padding:1rem}
dialog[open]{display:flex;gap:.72rem;flex-direction:column}
dialog::backdrop{background:#081924e8}
dialog button{min-width:43px}
#loupe{display:flex;overflow:auto;flex:1;min-height:0;background:#071720}
#full{display:block;flex:none;margin:auto}
#heading{font:1.25rem Georgia,serif}
[hidden]{display:none!important}
@media(max-width:850px){
 header svg{display:none}
 #plate,.note,#plan,.pair{display:grid;grid-template-columns:minmax(0,1fr);gap:.9rem}
 #navigation{width:100%}
 #pick{flex:1;width:0}
 .view{height:auto;aspect-ratio:1.5}
 #rail button{flex-basis:112px}
 #rail img{height:62px}
 #plan{gap:.6rem}
 header .row:first-child,dialog .row,footer .row{flex-wrap:wrap;gap:.6rem}
 header nav{gap:.85rem}
 header p{font-size:1.05rem}
 .note p{font-size:1.12rem}
 li{grid-template-columns:6.1rem 1fr;gap:.6rem}
 li>a{grid-column:2}
 .row{gap:.5rem}
 dialog{padding:.6rem}
 #rail{padding-bottom:.45rem}
}
</style>
</head>
<body>
<header><div class="wrap">
<div class="row"><span class="label">Alexandrine Columbia</span>
<nav aria-label="Guide"><a href="#rail">Views</a><a href="#plan">Floor plan</a><a href="#records" id="archive">Sources</a></nav></div>
<div class="row"><div><h1>Manufactures and Liberal Arts</h1><p>World’s Columbian Exposition · Chicago, 1893</p></div>
<svg viewBox="0 0 232 79" fill="none" stroke="currentColor" stroke-width="1.2" aria-hidden="true">
<path d="M0 72H232M6 76H226M12 72V43H32V33H53V20H85V12H147V20H179V33H200V43H220V72
M52 72V41Q116 -11 180 41V72M60 72V47Q116 -5 172 47V72M113 12V5H119V12
M18 72V53H46V72M186 72V53H214V72M26 53V72M38 53V72M194 53V72M206 53V72"/>
<path stroke-width=".85" d="M52 71L60 59L52 50L60 47L61 34L71 38L74 26L85 30L91 19L104 22L116 15L128 22L141 19L147 30L158 26L161 38L171 34L172 47L180 50L172 59L180 71
M81 72V56Q116 14 151 56V72M88 72V56H144V72M91 46H141M101 56V72M131 56V72M110 72V63A6 6 0 0 1 122 63V72"/>
</svg></div></div></header>
<main>
<div id="plate" class="row"><div aria-live="polite"><span class="label" id="counter"></span><h2 id="title"></h2></div>
<nav id="navigation" class="actions" aria-label="Camera">
<button id="previous" aria-label="Previous view">←</button><select id="pick" aria-label="Select a camera"></select><button id="next" aria-label="Next view">→</button></nav></div>
<div class="pair">
<figure><button class="view" id="model" aria-label="Enlarge the reconstruction"><img id="render" alt=""></button>
<figcaption class="row"><span><b>Blender reconstruction</b> · <span id="camera"></span></span>
<span id="versions"><button id="day">Day</button><button id="night">Night</button></span></figcaption></figure>
<figure><button class="view" id="facsimile" aria-label="Read the full source page"><img id="scan" alt=""><canvas id="detail" hidden></canvas></button>
<figcaption><b id="id"></b> · <a id="record" target="_blank" rel="noopener"></a>
<a id="original" target="_blank" rel="noopener">Original</a><small id="credit"></small></figcaption></figure>
</div>
<nav id="rail" aria-label="Filmstrip"></nav>
<div class="note">
<div><p id="caption"></p><a id="walk" target="_blank" rel="noopener"></a></div>
<div><span class="label">Compare sources</span><div id="options"></div></div>
</div>
<section id="plan">
<div><h2>On the 1893 plan</h2><p id="location"></p>
<p>The marker shows the approximate subject of this view. Upper floors and the roof are projected onto the ground plan. North is on the left. The lake runs along the top.</p>
<p>Follow Columbia Avenue from the south entrance on the right to the circular crossing. The red box farther north marks the four elevators to the roof.</p>
<a id="maplink" target="_blank" rel="noopener">Original plan</a>
<div id="setup" hidden><span class="label">Blender camera</span>
<p id="lens"></p><p id="eye"></p><p id="target"></p>
<small>Coordinates in feet from the crossing, ordered east, north and up.</small>
</div></div>
<button class="view" id="map" aria-label="Enlarge the ground plan"><img id="floor" alt="Ground floor plan of Manufactures and Liberal Arts"><span id="spot"></span></button>
</section>
<details id="records"><summary>Source register · _COUNT_ records</summary>
<p>Choose a boxed code for an offline copy. The titles open collection records and the original links open the scans. Several photographs appear in multiple editions and sizes.</p>
<p>The views combine different times during the fair. A construction photograph, dedication account or illustration can suggest a detail without establishing the appearance of the building on a particular day.</p>
<input id="search" type="search" placeholder="Search by title, code or collection" aria-label="Search sources">
<small role="status" id="matches"></small><ul>_RECORDS_</ul></details>
<noscript>The comparison viewer needs JavaScript. The links in the source register work without it.</noscript>
</main>
<footer><div class="wrap row"><a href="https://alexandrine-columbia-1893.stony-alder-2823.chatgpt.site/manufactures/">Tour Manufactures in 3D</a><a href="#plate">Back to views ↑</a></div></footer>
<dialog id="glass" aria-labelledby="heading">
<div class="row"><span id="heading"></span><div class="actions">
<button id="minus" aria-label="Zoom out">−</button><button id="fit">Fit</button><button id="plus" aria-label="Zoom in">+</button><button id="close">Close</button>
</div></div>
<div id="loupe" tabindex="0" aria-label="Scrollable image"><img id="full" alt=""></div>
</dialog>
<script>
const [sources,shots]=_DATA_
const el=id=>document.getElementById(id), map=sources['ML-GROUND']
const glass=el('glass'), loupe=el('loupe'), full=el('full')
let index=0, dark=false, zoom=1

function resize(n){
 const ratio=(scroll,size,total)=>(scroll+size*.5)/(total||1)
 const x=ratio(loupe.scrollLeft,loupe.clientWidth,loupe.scrollWidth)
 const y=ratio(loupe.scrollTop,loupe.clientHeight,loupe.scrollHeight)
 zoom=Math.min(10,Math.max(1,n))
 const scale=zoom*Math.min(loupe.clientWidth/full.naturalWidth,loupe.clientHeight/full.naturalHeight)
 full.width=Math.round(full.naturalWidth*scale)
 full.height=Math.round(full.naturalHeight*scale)
 loupe.scrollTo(loupe.scrollWidth*x-loupe.clientWidth*.5,loupe.scrollHeight*y-loupe.clientHeight*.5)
 el('minus').disabled=zoom===1
 el('plus').disabled=zoom===10
}
function expand(src,label){
 el('heading').textContent=full.alt=label
 full.onload=()=>resize(1)
 full.src=src
 glass.showModal()
 if(full.complete)resize(1)
 loupe.focus()
}
el('minus').onclick=()=>resize(zoom/1.6)
el('plus').onclick=()=>resize(zoom*1.6)
el('fit').onclick=()=>resize(1)
el('close').onclick=()=>glass.close()
window.addEventListener('resize',()=>{if(glass.open)resize(zoom)})
function readPage(item){expand(item.src,item.id+' · '+item.title)}
document.querySelectorAll('[data-record]').forEach(b=>b.onclick=()=>readPage(sources[b.dataset.record]))

function compare(key){
 const item=sources[key], img=el('scan')
 el('id').textContent=key
 el('record').textContent=img.alt=item.title
 el('record').href=item.record
 el('original').href=item.url
 el('credit').textContent=item.credit
 el('facsimile').onclick=()=>readPage(item)
 el('facsimile').setAttribute('aria-label','Read the full page · '+item.title)
 // Isolate the detail on screen while retaining the uncut page in the loupe.
 const detail=el('detail')
 img.hidden=false
 detail.hidden=true
 img.onload=()=>{
  if(!item.crop)return
  const [x,y,r,b]=(shots[index].id==='south-portal' && key==='P2-003-XL')?[26,6,93,64]:item.crop
  const w=img.naturalWidth/100, h=img.naturalHeight/100
  detail.width=Math.round((r-x)*w)
  detail.height=Math.round((b-y)*h)
  detail.getContext('2d').drawImage(img,-x*w,-y*h)
  img.hidden=true
  detail.hidden=false
 }
 img.src=item.src
 for(const button of el('options').children)button.setAttribute('aria-pressed',button.dataset.code===key)
}
function light(){
 const s=shots[index], night=!!s.night && (dark || !s.day)
 el('render').src=night?s.night:s.day
 el('render').alt=s.title+(night?' at night':'')
 el('camera').textContent=s.camera+(night?' · Night':'')
 el('versions').hidden=!(s.day&&s.night)
 el('day').setAttribute('aria-pressed',!night)
 el('night').setAttribute('aria-pressed',night)
 el('model').onclick=()=>expand(el('render').src,el('render').alt)
}
el('day').onclick=()=>{dark=false;light()}
el('night').onclick=()=>{dark=true;light()}
const number=n=>String(n).padStart(2,'0')
function visit(i){
 index=(i+shots.length)%shots.length
 const s=shots[index]
 el('counter').textContent='Plate '+number(index+1)+' / '+number(shots.length)
 el('pick').selectedIndex=index
 el('title').textContent=s.title
 el('caption').textContent=s.description
 el('walk').hidden=!s.stop
 el('walk').textContent='Visit the browser fair · '+s.stop
 el('walk').href='https://alexandrine-columbia-1893.stony-alder-2823.chatgpt.site/#'+s.stop
 el('options').replaceChildren()
 s.ids.forEach(key=>{
  const b=document.createElement('button'), img=new Image()
  b.dataset.code=key
  img.src=sources[key].src
  img.alt=''
  b.append(img,key)
  b.title=sources[key].title
  b.setAttribute('aria-label',key+' · '+b.title)
  b.onclick=()=>compare(key)
  el('options').append(b)
 })
 compare(s.ids[0])
 light()
 el('location').textContent=s.camera
 el('setup').hidden=!s.setup
 if(s.setup){
  const coords=xyz=>xyz.map(v=>Math.round(v*100)/100).join(', ')
  el('lens').textContent=s.setup.mm+' mm lens · 36 mm sensor width'
  el('eye').textContent='Position ('+coords(s.setup.eye)+')'
  el('target').textContent='Aim ('+coords(s.setup.target)+')'
 }
 // Outer envelope on the printed plan spans x=23..1080 and y=136..623 at 1100 px.
 el('spot').style.left=(50.35-s.y*96.1/1687)+'%'
 el('spot').style.top=(51.7-s.x*66.4/787)+'%'
 const rail=el('rail')
 Array.from(rail.children).forEach((b,j)=>b.setAttribute('aria-current',index===j?'true':'false'))
 const tab=rail.children[index]
 rail.scrollLeft+=tab.getBoundingClientRect().left-rail.getBoundingClientRect().left-(rail.clientWidth-tab.clientWidth)/2
}
function go(i,top=false){
 visit(i)
 const hash='#'+shots[index].id
 try{history.replaceState(null,'',hash)}catch{location.hash=hash}
 if(top)el('plate').scrollIntoView()
}
shots.forEach((s,i)=>{
 const b=document.createElement('button'), img=new Image(), line=document.createElement('span'), n=document.createElement('b')
 img.src=s.day||s.night
 img.alt=''
 n.textContent=number(i+1)
 line.append(n,s.camera)
 b.append(img,line)
 b.onclick=()=>go(i,true)
 el('rail').append(b)
 el('pick').add(new Option(number(i+1)+' · '+s.camera))
})
el('previous').onclick=()=>go(index-1)
el('next').onclick=()=>go(index+1)
el('pick').onchange=()=>go(el('pick').selectedIndex)
el('maplink').href=map.url
el('floor').src=map.src
el('map').onclick=()=>readPage(map)
el('archive').onclick=()=>el('records').open=true
el('search').oninput=e=>{
 let count=0
 const q=e.target.value.trim().toLowerCase()
 for(const row of document.querySelectorAll('#records li')){
  row.hidden=!row.textContent.toLowerCase().includes(q)
  if(!row.hidden)count++
 }
 el('matches').textContent=q?count+' matching records':''
}
document.addEventListener('keydown',e=>{
 if(e.altKey||e.ctrlKey||e.metaKey||['INPUT','SELECT'].includes(e.target.tagName))return
 if(glass.open){
  if(e.key==='+'||e.key==='=')resize(zoom*1.6)
  if(e.key==='-')resize(zoom/1.6)
 }else if(e.key==='ArrowLeft'||e.key==='ArrowRight'){
  e.preventDefault()
  go(index+(e.key==='ArrowLeft'?-1:1),true)
 }
})
function route(){
 const id=location.hash.slice(1), target=shots.findIndex(s=>s.id===id)
 if(target>=0)visit(target)
 if(id==='records')el('records').open=true
}
window.addEventListener('hashchange',route)
visit(0)
route()
</script></body></html>"""


if __name__ == '__main__':
    main()
