"""Check the static asset, its fair registration and its camera sidecar with Python 3."""

import argparse
import json
import math
import struct
from pathlib import Path


def check(path):
    with path.open('rb') as stream:
        magic, version, size = struct.unpack('<4sII', stream.read(12))
        assert (magic, version, size) == (b'glTF', 2, path.stat().st_size)
        length, kind = struct.unpack('<I4s', stream.read(8))
        assert kind == b'JSON'
        doc = json.loads(stream.read(length))
        payload, kind = struct.unpack('<I4s', stream.read(8))
        assert kind == b'BIN\0' and stream.tell() + payload == size
    assert len(doc['buffers']) == 1 and 'uri' not in doc['buffers'][0]
    for v in doc['bufferViews']:
        assert v['buffer'] == 0 and v.get('byteOffset', 0) + v['byteLength'] <= payload
    assert len(doc['images']) == 7 and all('bufferView' in t for t in doc['images'])
    assert not any(doc.get(k) for k in ('animations', 'cameras', 'lights'))
    records = {r['id']: r['record'] for r in json.loads(Path(__file__).with_name('sources.json').read_text())}
    nodes = doc['nodes']
    (root_id,) = doc['scenes'][doc['scene']]['nodes']
    root = nodes[root_id]
    assert set(root['children']) == set(range(len(nodes))) - {root_id}
    assert math.dist(root['translation'], (65 * 0.3048, 0, -1138.5 * 0.3048)) < 0.0001
    assert root['extras']['id'] == 'coh.Manufactures'
    assert json.loads(root['extras']['source_records']) == records
    assert len([n for n in nodes if n.get('extras', {}).get('fair_group')]) == 155
    assert len([n for n in nodes if n['name'].startswith('382 ft arch · ')]) == 27
    assert not any(n['name'].startswith(('Visitor · ', 'Esplanade', 'Promenade standard')) for n in nodes)
    assert any(n['name'] == 'Type · TO THE LIBERAL ARTS' and 'mesh' in n for n in nodes)
    counts = []
    maps = set()
    colored = False
    for mesh in doc['meshes']:
        total = 0
        for p in mesh['primitives']:
            assert p.get('mode', 4) == 4
            assert 'POSITION' in p['attributes']
            count = doc['accessors'][p['indices']]['count']
            assert count > 0 and count % 3 == 0
            total += count // 3
            mat = doc['materials'][p['material']]
            tex = mat.get('pbrMetallicRoughness', {}).get('baseColorTexture')
            if tex:
                assert 'TEXCOORD_0' in p['attributes']
                maps.add(doc['textures'][tex['index']]['source'])
            if mat['name'] == 'Exposition · Players':
                assert 'COLOR_0' in p['attributes']
                colored = True
        counts.append(total)
    assert len(maps) == 7 and colored
    expanded = 0
    for idx in root['children']:
        item = nodes[idx]
        expanded += counts[item['mesh']]
        data = item['extras']
        ids = data['evidence'].split()
        assert set(ids) <= records.keys() and data['archive_url'] == records[ids[0]]
    views = json.loads(path.with_name(path.stem + '-views.json').read_text())
    assert len({v['name'] for v in views}) == len(views) >= 34
    assert sorted(v['stop'] for v in views if v['stop']) == ['S' + str(i) for i in range(35, 47)]
    assert all(set(v['records']) <= records.keys() and math.dist(v['eye'], v['target']) > 0 for v in views)
    print(
        'PASS',
        len(nodes),
        'nodes,',
        len(counts),
        'meshes,',
        sum(counts),
        'stored triangles,',
        expanded,
        'instanced triangles,',
        len(views),
        'camera records',
    )


if __name__ == '__main__':
    parser = argparse.ArgumentParser(description=__doc__)
    parser.add_argument('glb', type=Path)
    check(parser.parse_args().glb)
