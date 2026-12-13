"""Pair finished Cycles stills and cached period sources in a portable HTML guide."""

import argparse
import hashlib
import json
import shutil
from html import escape
from pathlib import Path

BASE = Path(__file__).resolve().parent
SCANS = BASE.parents[1] / 'references'
VIEWS = [
    (
        'Court',
        'Across the Grand Plaza',
        'P2-028',
        'Find the four arched bays on each side of the entrance. Compare the stepped roofline and the open stages of the corner towers. The Directory gives 169 ft for these towers. The standalone model leaves the foreground clear.',
    ),
    (
        'Portal',
        'The south hemicycle',
        'PHW-087',
        'Follow the curve of the screen into the recess. Colored scagliola, a polished plaster imitating stone, lined the entrance. The account supplies the material, while the photograph helps locate the columns and the half dome. The colors are estimates.',
    ),
    (
        'Franklin',
        'A kite and a key',
        'RM-N145',
        'Carl Rohl-Smith’s statue of Benjamin Franklin stands under the arch. The Handy Guide gives the figure a height of 16 ft. Look above his head for FULMEN. This fragment is the only part of the inscription reproduced. The pose and facial features are sculptural studies.',
    ),
    (
        'Bell',
        'The telephone pavilion',
        'P2-032',
        'The Official Directory places American Bell in G-1. Visitors heard music and speech transmitted from a distance. Compare the lettered portico and the dome behind it. The pavilion is compressed along the aisle. The listening room is still an interior shell.',
    ),
    (
        'Western',
        'Western Electric’s Egyptian temple',
        'WI-314',
        'The rectangular portal, winged ornament and machines in front follow this photograph. Barrett describes painted scenes of ancient Egyptians operating contemporary equipment. The panels are blank here. This was one of three company pavilions.',
    ),
    (
        'Westinghouse',
        'The machinery display',
        'WI-317',
        'Compare the low domed canopy, the suspended sign and the roped machinery. The model groups representative equipment around the stand. The precise floor position and the arrangement of individual machines are estimates.',
    ),
    (
        'Nave',
        'At the crossing',
        'WI-322',
        'Barrett gives 82 ft for General Electric’s Tower of Light. The model measures to the tip of the great lamp. The account gives 32 ft for the pavilion diameter. The model measures this at the cornice.',
    ),
    (
        'Tower',
        'Phoenix Glass Company',
        'P2-031',
        'Beneath the tower, look between the columns for electroliers, shades and globes arranged around the polygonal case. Entry 305 and a company advertisement confirm the central location. Individual patterns and glass colors are approximate.',
    ),
    (
        'Gallery',
        'Above the exhibition floor',
        'P2-030',
        'Look across the gallery rail to the ironwork and clerestory. Four staircases and two bridges give access to a deck 26 ft above the floor in this model. Exhibit islands leave more space for walking than the period photograph shows.',
    ),
    (
        'Mural',
        'A portrait in lamps',
        'WI-316',
        'The Westinghouse decoration commemorates 1492 and 1892. The model has 1,988 lamps, matching the published count. The drawing guides the scrolls, lettering and profile. Their individual lamp positions and the mounting height on the south end are estimates.',
    ),
    (
        'Lagoon',
        'The curved cafés',
        'P2-029',
        'The gallery plan identifies paired cafés. The photograph helps distinguish the bowed fronts from the flat central window. The model extends both bows past the 700 ft rectangular grid. The actual projection needs further study.',
    ),
    (
        'Roof',
        'The crossing from above',
        'D1-650',
        'Compare the cross of raised roofs with the open nave and transept in the gallery plan. The Official Directory gives a 115 ft width for each span. The roof details combine construction views and an inferred framework.',
    ),
    (
        'Night',
        'The color circuits',
        'WI-323',
        'Barrett records 5,000 points of light and changing designs. In the night model choose Gallery and play frames 1 to 192 in rendered view. Red, white and blue circuits vary over eight seconds. The rhythm and intensity are interpretations.',
    ),
    (
        'Evening',
        'What the electric light revealed',
        'D1-197',
        'The Directory describes light projected from Electricity toward the Republic. This exterior study is a proposed lighting setup for filming. The precise placement and strength of the façade lights remain uncertain.',
    ),
]

STYLE = """
*{box-sizing:border-box}html{background:#f7f4ec;color:#1d3240;font:16px/1.52 system-ui,sans-serif}
body{max-width:1312px;margin:auto;padding:4vw}a{color:#82471e;text-underline-offset:.21em}
header,article{border-bottom:1px solid #b8b2a3;padding:1.8rem 0 2rem}
h1,h2{font:normal clamp(2rem,4vw,3.2rem)/1.12 Georgia,serif;margin:.42em 0 .24em;letter-spacing:-.025em}
h1{font-size:clamp(2.6rem,6vw,5.3rem)}p{max-width:79ch;margin:.65rem 0 1.2rem}
small,b{font-size:.74rem;letter-spacing:.13em;text-transform:uppercase;font-weight:650;color:#8b4c20}
nav{display:flex;flex-wrap:wrap;gap:.25rem 1rem;font-size:.94rem}
section{display:grid;grid-template-columns:1.3fr 1fr;gap:1.35rem}
figure{margin:0;display:flex;flex-direction:column}figure>a{display:flex;align-items:center;flex:1;background:#e9e4d9}
img{width:100%;display:block;object-fit:contain;max-height:36vw}
#Franklin figure:nth-of-type(2) img{transform:rotate(90deg) scale(.76)}
figcaption{margin-top:.52em;font-size:.89rem}
table{width:100%;border-collapse:collapse;font-size:.9rem}td{border-bottom:1px solid #ddd5c6;vertical-align:top;padding:.68rem .45rem}
td:first-child{white-space:nowrap}td span{color:#586671;display:block;font-size:.85em}
@media(max-width:760px){section{grid-template-columns:1fr}img{max-height:80vw}body{padding:6vw}td{font-size:.8rem}}
@media print{article{break-inside:avoid}nav{display:none}body{padding:0}}
"""


def scan_name(key):
    return 'map.jpg' if key == 'M1' else key + '.jpg'


def main():
    parser = argparse.ArgumentParser(description=__doc__)
    parser.add_argument('stills', type=Path, help='Folder containing Electricity-Court.png and the other views')
    parser.add_argument('destination', type=Path, help='New folder for the guide and copies of the images')
    args = parser.parse_args()
    records = json.loads((BASE / 'sources.json').read_text(encoding='utf8'))
    sources = {rec['id']: rec for rec in records}
    pages = [
        '<!doctype html><html lang="en"><meta charset="utf-8">',
        '<meta name="viewport" content="width=device-width,initial-scale=1">',
        '<title>Electricity Building · Chicago, 1893</title>',
        '<style>' + STYLE + '</style><body>',
        '<header><small>Alexandrine Columbia &nbsp; / &nbsp; Chicago, 1893 &nbsp; / &nbsp; 02</small>',
        (
            '<h1>Electricity Building</h1><p>Van Brunt &amp; Howe’s exhibition hall between the Grand Plaza and the lagoon. '
            'Compare fourteen views of the Blender study with the archival evidence. Select any image to examine it '
            'at full size. The camera positions and lenses are approximate.</p><nav>'
        ),
    ]
    files = {}
    for rec in records:
        name = scan_name(rec['id'])
        src = SCANS / name
        if hashlib.sha256(src.read_bytes()).hexdigest() != rec['sha256']:
            raise ValueError('Check the source scan ' + str(src))
        files['references/' + name] = src
    for view, _, _, _ in VIEWS:
        pages.append(f'<a href="#{view}">{view}</a>')
    pages.append('<a href="#sources">All sources</a></nav></header><main>')
    for i, (view, title, key, caption) in enumerate(VIEWS, 1):
        rec = sources[key]
        filename = {'Night': 'Electricity-night-Gallery.png', 'Evening': 'Electricity-night-Court.png'}.get(
            view, f'Electricity-{view}.png'
        )
        still = args.stills / filename
        if not still.is_file():
            raise FileNotFoundError(still)
        files['views/' + filename] = still
        pages.append(
            f'<article id="{view}"><b>{i:02d} &nbsp; / &nbsp; {view}</b><h2>{escape(title)}</h2>'
            f'<p>{escape(caption)}</p><section>'
        )
        for image, label in [
            ('views/' + filename, 'Blender study · ' + title),
            ('references/' + scan_name(key), key + ' · ' + rec['title']),
        ]:
            pages.append(
                f'<figure><a href="{image}"><img src="{image}" alt="{escape(label)}" loading="lazy"></a>'
                f'<figcaption>{escape(label)}</figcaption></figure>'
            )
        pages.append(
            f'</section><p><a href="{escape(rec["record"])}">Original archive record ↗</a></p></article>'
        )
    pages.append(
        '<article id="sources"><small>Source register</small><h2>Photographs, plans and accounts</h2>'
        '<p>Select an ID for its local scan or a title for the holding institution’s record.</p><table>'
    )
    for rec in records:
        key = rec['id']
        pages.append(
            f'<tr><td><a href="references/{scan_name(key)}">{key}</a></td>'
            f'<td><a href="{escape(rec["record"])}">{escape(rec["title"])}</a>'
            f'<span>{escape(rec["credit"])}</span></td></tr>'
        )
    pages.append('</table><p><a href="#">Back to the top</a></p></article></main></body></html>')
    dest = args.destination
    dest.mkdir(parents=True, exist_ok=False)
    for name, src in files.items():
        target = dest / name
        target.parent.mkdir(exist_ok=True)
        shutil.copyfile(src, target)
    for name in ('Research.md', 'sources.json'):
        shutil.copyfile(BASE / name, dest / name)
    (dest / 'index.html').write_text('\n'.join(pages), encoding='utf8')


if __name__ == '__main__':
    main()
