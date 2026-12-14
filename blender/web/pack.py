"""Build the web assets from the two Blender exports (Python 3 + NumPy).

    python blender/web/pack.py /path/to/glbs
    python blender/web/pack.py /path/to/glbs --check
    python blender/web/pack.py /path/to/full-glbs --full

Each .bin is gzip of a little-endian uint32 header size, that many bytes of
space-padded UTF-8 JSON, then 4-byte-aligned arrays. All offsets are absolute
in the inflated file. A mesh has local uint16 XYZ (min + size * q / 65535),
or float32 XYZ for spans over 260 m, signed normalized int8 normals, byte palette indices and uint16/uint32
triangle indices. Node matrices are column-major and already include the Court
anchor, in glTF metres (+Y up, +Z south). The original anchor extras describe
the authoring coordinates in Blender. No scene data is fetched at build time.
"""

import argparse
import gzip
import io
import json
import struct
from pathlib import Path

import numpy as np

# The shell includes the roof and its supports. The coin exhibit and east
# monument are optional so the browser can leave the S7 walk unobstructed.
INTERIORS = {
    'Administration': {
        'Arch and tablet',
        'Clerestory',
        'Eye and lightwell',
        'Gallery',
        'Inner dome panel',
        'Interior lamp',
        'Mosaic',
        'Office loggia',
        'Paved passages',
        'Souvenir half dollars',
        'Columbus · east portal',
    },
    'Electricity': {
        'American Bell · G-1',
        'Apparatus island',
        'Circular pavilion',
        'Gallery bridge',
        'Gallery cases',
        'Lamp island',
        'Mural framing',
        'Parquet floor',
        'Phoenix Glass · I-1',
        'Stair and gallery',
        'Tower of Light',
        'Western Electric',
        'Westinghouse lamp mural',
        'Westinghouse pavilion',
        'THE AMERICAN BELL TELEPHONE COMPANY',
        'WESTINGHOUSE ELECTRIC',
        "& MANUF'G. CO.",
    },
}
FIELDS = ('position', 'normal', 'material', 'index')


def require(condition, message):
    if not condition:
        raise ValueError(message)


def matrix(node):
    """Blender exports TRS, with reflected variants baked into distinct meshes."""
    require('matrix' not in node, 'Expected Blender TRS')
    x, y, z, w = node.get('rotation', [0, 0, 0, 1])
    m = np.eye(4)
    m[:3, :3] = [
        [1 - 2 * (y * y + z * z), 2 * (x * y - z * w), 2 * (x * z + y * w)],
        [2 * (x * y + z * w), 1 - 2 * (x * x + z * z), 2 * (y * z - x * w)],
        [2 * (x * z - y * w), 2 * (y * z + x * w), 1 - 2 * (x * x + y * y)],
    ]
    m[:3, :3] *= node.get('scale', [1, 1, 1])
    m[:3, 3] = node.get('translation', [0, 0, 0])
    require(np.linalg.det(m) > 0, 'Unexpected reflected instance')
    return m


def read_glb(path, name):
    """Accept only the layout used by the static architectural studies."""
    raw = path.read_bytes()
    magic, version, length, size, tag = struct.unpack_from('<4sIII4s', raw)
    require((magic, version, length, tag) == (b'glTF', 2, len(raw), b'JSON'), 'Invalid GLB')
    doc = json.loads(raw[20 : 20 + size])
    length, tag = struct.unpack_from('<I4s', raw, 20 + size)
    data = memoryview(raw)[28 + size :]
    require(tag == b'BIN\0' and len(data) == length and len(doc['buffers']) == 1, 'Expected one binary chunk')
    require(len(doc['materials']) <= 256 and 'textures' not in doc, 'Expected a color palette')
    (root_id,) = doc['scenes'][doc['scene']]['nodes']
    root = doc['nodes'][root_id]
    anchor = root['extras']
    require(anchor['id'] == 'coh.' + name and anchor['source_revision'] == 16, 'Wrong building or revision')
    east, north, up = anchor['center_feet']
    origin = matrix(root)
    np.testing.assert_allclose(origin[:3, 3], np.array([east, up, -north]) * 0.3048, atol=0.0001)
    sources = json.loads(anchor['source_records'])
    instances = [[] for _ in doc['meshes']]
    require(len(root['children']) == len(doc['nodes']) - 1, 'Unexpected nested mesh')
    for i in root['children']:
        node = doc['nodes'][i]
        extras = node['extras']
        refs = extras['evidence'].split()
        require(set(refs) <= sources.keys() and sources[refs[0]] == extras['archive_url'], node['name'])
        world = (origin @ matrix(node)).flatten(order='F').tolist()
        instances[node['mesh']].append(dict(name=node['name'], matrix=world, extras=extras))

    def array(i, index=False):
        acc = doc['accessors'][i]
        view = doc['bufferViews'][acc['bufferView']]
        require('byteStride' not in view and 'sparse' not in acc and view['buffer'] == 0, 'Unexpected layout')
        ty = acc['componentType']
        offset = view.get('byteOffset', 0) + acc.get('byteOffset', 0)
        if index:
            require(acc['type'] == 'SCALAR' and ty in (5123, 5125), 'Invalid triangle index')
            return np.frombuffer(data, '<u2' if ty == 5123 else '<u4', acc['count'], offset).astype('<u4')
        require(acc['type'] == 'VEC3' and ty == 5126, 'Expected float32 triples')
        return np.frombuffer(data, '<f4', acc['count'] * 3, offset).reshape(-1, 3)

    meshes = {'exterior': [], 'interior': []}
    for mesh, nodes in zip(doc['meshes'], instances):
        require(nodes, 'Unplaced mesh')
        position, normal, material, index = [], [], [], []
        count = 0
        for p in mesh['primitives']:
            attr = p['attributes']
            require(p.get('mode', 4) == 4 and set(attr) == {'POSITION', 'NORMAL'}, 'Unexpected primitive')
            xyz, n, tri = array(attr['POSITION']), array(attr['NORMAL']), array(p['indices'], True)
            require(len(xyz) == len(n) and len(tri) % 3 == 0 and tri.max() < len(xyz), 'Invalid geometry')
            require(0 <= p['material'] < len(doc['materials']), 'Unknown material')
            position.append(xyz)
            normal.append(n)
            material.append(np.full(len(xyz), p['material'], dtype='u1'))
            index.append(tri + count)
            count += len(xyz)
        label = mesh['name']
        inside = label.split(' | ')[0] in INTERIORS[name] or nodes[0]['name'] in INTERIORS[name]
        part = 'interior' if inside else 'exterior'
        arrays = [np.concatenate(items) for items in (position, normal, material, index)]
        meshes[part].append((label, nodes, *arrays))
    return anchor, doc['materials'], meshes


def encode(header, meshes):
    payload = bytearray()
    offsets = []
    for name, nodes, xyz, normals, palette, indices in meshes:
        low = xyz.min(axis=0).astype(float)
        size = xyz.max(axis=0) - low
        pos = np.rint((xyz - low) * 65535 / np.where(size > 0, size, 1)).astype('<u2')
        norm = np.rint(np.clip(normals, -1, 1) * 127).astype('i1')
        idx = indices.astype('<u2' if len(xyz) <= 65535 else '<u4')
        record = dict(
            name=name,
            nodes=nodes,
            min=low.tolist(),
            size=size.tolist(),
            vertices=len(pos),
            indices=len(idx),
            indexBytes=idx.itemsize,
        )
        # Half a 16-bit step must stay below 2 mm even on the long roof
        # lights at Manufactures. Short components retain the original format.
        if size.max() > 260:
            pos = xyz.astype('<f4')
            record['floatPosition'] = True
        for key, array in zip(FIELDS, (pos, norm, palette, idx)):
            offsets.append((record, key, len(payload)))
            payload.extend(array.tobytes())
            payload.extend(bytes(-len(payload) % 4))
        header['meshes'].append(record)

    # Absolute offsets change the number of digits in the JSON header.
    start = 0
    while True:
        for record, key, offset in offsets:
            record[key] = start + offset
        text = json.dumps(header, ensure_ascii=False, separators=(',', ':'), allow_nan=False).encode('utf8')
        text += b' ' * (-len(text) % 4)
        if start == len(text) + 4:
            break
        start = len(text) + 4
    out = io.BytesIO()
    with gzip.GzipFile(fileobj=out, mode='wb', mtime=0, compresslevel=9) as gz:
        gz.write(struct.pack('<I', len(text)))
        gz.write(text)
        gz.write(payload)
    return out.getvalue()


def verify(packed, expected, meshes):
    """Decode with the same offsets as the browser and compare to the GLB."""
    raw = gzip.decompress(packed)
    start = 4 + struct.unpack_from('<I', raw)[0]
    header = json.loads(raw[4:start])
    records = header.pop('meshes')
    require(header == expected and len(records) == len(meshes), 'Pack or palette mismatch')
    cursor = start
    apex = 0
    for rec, (name, nodes, xyz, normals, palette, triangles) in zip(records, meshes):
        require(rec['name'] == name and rec['nodes'] == nodes, 'Placement or evidence mismatch')
        require(rec['vertices'] == len(xyz) and rec['indices'] == len(triangles), 'Count mismatch')
        size = np.array(rec['size'])
        arrays = []
        for key, dtype, count in zip(
            FIELDS,
            ('<f4' if rec.get('floatPosition') else '<u2', 'i1', 'u1', '<u' + str(rec['indexBytes'])),
            (len(xyz) * 3, len(xyz) * 3, len(xyz), len(triangles)),
        ):
            require(cursor == rec[key] and cursor % 4 == 0, 'Invalid field offset')
            view = np.frombuffer(raw, dtype, count, cursor)
            arrays.append(view)
            cursor += view.nbytes + (-view.nbytes % 4)
        pos, norm, mat, idx = arrays
        decoded = pos.reshape(-1, 3).astype(float)
        if not rec.get('floatPosition'):
            decoded = rec['min'] + decoded * size / 65535
        delta = np.abs(decoded - xyz)
        require(np.all(delta <= size / 131070 + 1e-8) and delta.max() < 0.002, name + ' position error')
        np.testing.assert_allclose(norm.reshape(-1, 3) / 127, normals, atol=0.004)
        np.testing.assert_array_equal(mat, palette)
        np.testing.assert_array_equal(idx, triangles)
        # Read each instance as the Three.js renderer will, including translation.
        for node in nodes:
            a, b, c, d = node['matrix'][1::4]
            high = (decoded @ np.array([a, b, c])).max() + d
            apex = max(apex, high)
            if name == 'Tower of Light':
                require(abs(high - 82 * 0.3048) < 0.001, 'Tower of Light height changed')
    if header['part'] == 'exterior':
        require(abs(apex - header['anchor']['height_feet'] * 0.3048) < 0.001, 'Building height changed')
    require(cursor == len(raw), 'Unexpected trailing data')


def main():
    parser = argparse.ArgumentParser(description=__doc__)
    parser.add_argument('glbs', type=Path, help='Directory containing both *-light.glb or *-full.glb exports')
    parser.add_argument(
        '--full', action='store_true', help='Pack the full geometry exports, including lettering'
    )
    parser.add_argument('--out', type=Path, default=Path('browser-models'))
    parser.add_argument('--check', action='store_true', help='Verify existing packs without writing')
    args = parser.parse_args()
    if not args.check:
        args.out.mkdir(parents=True, exist_ok=True)
    level = 'full' if args.full else 'light'
    suffix = '-full' if args.full else ''
    for name in INTERIORS:
        anchor, materials, parts = read_glb(args.glbs / f'{name}-{level}.glb', name)
        lettering = 'Inscription · east' if name == 'Administration' else 'FULMEN'
        labels = {m[0] for m in parts['exterior']}
        require((lettering in labels) == args.full, 'Mismatched level of detail for ' + name)
        for part, meshes in parts.items():
            path = args.out / f'{name.lower()}{suffix}-{part}.bin'
            header = dict(version=1, building=name.lower(), part=part, anchor=anchor, materials=materials)
            data = path.read_bytes() if args.check else encode(dict(header, meshes=[]), meshes)
            verify(data, header, meshes)
            if not args.check:
                path.write_bytes(data)
            count = sum(len(nodes) * len(idx) // 3 for _, nodes, _, _, _, idx in meshes)
            print(f'{path}: {len(data):,} bytes, {len(meshes)} meshes, {count:,} triangles with instances')


if __name__ == '__main__':
    main()
