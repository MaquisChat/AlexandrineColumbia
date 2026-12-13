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
        'Approach from the Court',
        'P2-023',
        (
            'Look for the paired arched windows, the roofline of the corner pavilions and the long colonnade above. '
            'The scene uses the 260 ft square footprint in the Official Directory. The approach paving and flags are provisional.'
        ),
    ),
    (
        'Portal',
        'The east entrance',
        'A1',
        (
            'The statue before the entrance helps identify this side. Compare the winged reliefs, the glazed screen '
            'and the two balcony rails. The reverse of the statue and the smaller carvings are interpretations.'
        ),
    ),
    (
        'Rotunda',
        'Beneath the dome',
        'PW-N116',
        (
            'Two glazed arches flank a pair of columns. Notice the circles and diamonds in the glass and the lamps '
            'beside the opening. The photograph gives little evidence for the colors or precise mosaic pattern.'
        ),
    ),
    (
        'Coin',
        'A Treasury made of half dollars',
        'PW-N116',
        (
            'The caption places this model directly under the dome. A fence, end porticoes and rows of small columns '
            'are visible. The dimensions and orientation are estimates. In Blender, collection 08 holds the entire exhibit.'
        ),
    ),
    (
        'Oculus',
        'The inner dome',
        'BF-131',
        (
            'Bancroft reproduces a detail of the mural. The overall painting remains unresolved, so the panels are '
            'geometric placeholders. The opening at the top measures 50 ft across.'
        ),
    ),
    (
        'Terrace',
        'The upper order',
        'BC-026',
        (
            'This view from the Manufactures roof helps locate the corner cupolas and the transition to the octagonal drum. '
            'The modeled crown reaches 220 ft. Other period descriptions give different heights.'
        ),
    ),
    (
        'Promenade',
        'Along the parapet',
        'DC-N87',
        (
            'The winged groups and the lamps appear together in this view. One sculptural study is repeated here. '
            'White and Igleheart describe gas torches. The Directory also describes electric lamps.'
        ),
    ),
    (
        'Night',
        'After dark',
        'N1',
        (
            'William Henry Jackson photographed Administration from the Electricity Building. The picture records '
            'the illuminated outlines. Fixture brightness, exposure and the warm light in this rendering are estimates.'
        ),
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
    parser.add_argument(
        'stills', type=Path, help='Folder containing Administration-Court.png and the other views'
    )
    parser.add_argument('destination', type=Path, help='New folder for the guide and copies of the images')
    args = parser.parse_args()
    records = json.loads((BASE / 'sources.json').read_text(encoding='utf8'))
    sources = {rec['id']: rec for rec in records}
    pages = [
        '<!doctype html><html lang="en"><meta charset="utf-8">',
        '<meta name="viewport" content="width=device-width,initial-scale=1">',
        '<title>Administration Building · Chicago, 1893</title>',
        '<style>' + STYLE + '</style><body>',
        '<header><small>Alexandrine Columbia &nbsp; / &nbsp; Chicago, 1893 &nbsp; / &nbsp; 01</small>',
        (
            '<h1>Administration Building</h1><p>Richard Morris Hunt’s building at the west end of the Court of Honor. '
            'Compare eight views of the Blender study with the archival evidence. Select any image to examine it '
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
        filename = 'Administration-night-Court.png' if view == 'Night' else f'Administration-{view}.png'
        still = args.stills / filename
        if not still.is_file():
            raise FileNotFoundError(still)
        files['views/' + filename] = still
        pages.append(
            f'<article id="{view}"><b>0{i} &nbsp; / &nbsp; {view}</b><h2>{escape(title)}</h2>'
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
