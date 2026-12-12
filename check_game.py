"""Verify the exported GLB and Game data together without an engine."""
import json
from pathlib import Path
import struct
import sys

world = json.loads(Path(sys.argv[1]).read_text(encoding='utf8'))
with open(sys.argv[2], 'rb') as stream:
    magic, version, length, size, kind = struct.unpack('<4sIII4s',stream.read(20))
    assert (magic, version, kind) == (b'glTF', 2, b'JSON')
    gltf = json.loads(stream.read(size))
    nodes = gltf['nodes']
assert world['schema'] == 1 and world['units'] == 'ft'
entities = {item['id']:item for item in world['entities']}
assert len(entities) == len(world['entities']) > 0
for key, item in entities.items():
    candidates = [n for n in nodes if n.get('extras',{}).get('id') == key]
    assert len(candidates)==1 and candidates[0]['name']==item['node'],key
    assert candidates[0]['extras']['refs']==item['refs']
assert any(n.get('extras',{}).get('revision')==world['revision'] for n in nodes)
for action in world['interactions']:
    assert action['target'] in entities and action['stop'] in [s[0] for s in world['stops'][1:]]
print(len(entities),'linked entities,',len(world['interactions']),'interaction anchors')

# Compare the design data rather than the advancing playback times between downloads.
if world['revision'] >= 5:
    assert set(world['lighting']) == {'day','dusk','night'}
    assert world['effects']['electricJetsPerPool'] * len(world['effects']['jetPools']) == 304
    assert world['effects']['fps'] == world['look']['fps'] == 24
    sockets = world['lampRows']
    root = next(n['extras'] for n in nodes if n.get('name') == 'Court_of_Honor_1893')
    assert root['lampWeights'] == sockets['weights']
    assert root['lampPositions'] == sockets['positionsMetersThree']
    assert len(root['lampPositions']) == len(root['lampWeights'])*3 > 0
    shot = next(n['extras'] for n in nodes if n.get('name') == 'Scout')
    assert shot['preset'] in world['lighting'] and shot['frame'] >= 0
    assert {p['id'] for p in world['photos']} >= {'N1','N2','N3'}
    print(len(root['lampWeights']), 'lamp locations and Scout preset', shot['preset'])

if world['revision'] >= 7:
    assert {'coh.Electricity','coh.Electricity_Interior','coh.Electric_Tower',
            'coh.Bell_Telephone','coh.Electrical_Exhibits'} <= set(entities)
    assert {'D1-649','D1-650',*[f'P2-{i:03}' for i in range(28,33)]} <= {
        p['id'] for p in world['photos'] if len(p['sha256']) == 64}
    assert len({p['id'] for p in world['photos']}) == len(world['photos'])
    assert len(world['navigation']['electricity']['stairs']) == 4
    assert len(world['navigation']['electricity']['bridges']) == 2
    assert root['stopsFeet'] == world['stops']
    print(len(world['photos']), 'archive records and Electricity groups verified')
    catalog = {p['id'] for p in world['photos']}
    for action in world['interactions']:
        assert set(action.get('records', [])) <= catalog, action

if world['revision'] >= 8:
    plan = world['grounds']
    assert json.loads(root['routeNetwork']) == plan['routes']
    assert {'coh.Ferris_Wheel', 'coh.Midway', 'coh.Fine_Arts', 'coh.Great_Pier',
            'coh.Transportation', 'coh.Wooded_Island', 'coh.Stock_Grounds'} <= set(entities)
    assert {'M1','P2-059','P2-097','P2-098','P2-105'} <= catalog
    views = {v['id']:v for v in json.loads(root['siteCameras'])}
    for sid, _, x, y, z, u, v, h, _ in world['stops'][11:]:
        assert views[sid]['eye'] == [x,y,z] and views[sid]['target'] == [u,v,h]
    for field in ('fairView', 'midwayView'):
        view = world[field]
        assert all(views[view['id']][k] == v for k, v in view.items())
    assert plan['midway']['length'] == 4620 and plan['midway']['width'] == 600
    print(len(views), 'site cameras and',len(plan['routes']),'route polylines linked')

if world['revision'] >= 9:
    hall = world['navigation']['manufactures']
    assert json.loads(root['manufactures']) == hall
    assert {'P2-002','P2-003','P2-005','D1-228','D1-229','D1-230','ML-GROUND','ML-TOWER','ML-GALLERY',
            'ML-ASSEMBLY','ML-AVENUE','ML-GERMAN', *[f'P2-{i:03}' for i in range(6,12)]} <= catalog
    assert {'coh.Manufactures','coh.Meneely_Chime','coh.Columbia_Avenue',
            'coh.Manufactures_Galleries','coh.Manufactures_Stands'} <= set(entities)
    for front in hall['fronts']:
        assert front['ref'] in entities['coh.Exhibit_'+front['kind']]['refs']
    assert len(hall['fronts']) == (8 if world['revision'] >= 10 else 7) and len(hall['fingers']) == 86 and len(hall['stairs']) == 30
    assert len(hall['stops']) == (12 if world['revision'] >= 10 else 9)
    for sid in hall['stops']:
        action = next(a for a in world['interactions'] if a['stop'] == sid)
        assert views[sid]['records'] == action['records'] and views[sid]['note']
    print(len(hall['stops']), 'Manufactures views, exhibit records and navigation verified')

if world['revision'] >= 10:
    assert {'D1-224','D1-238','D1-245','D1-267','D1-341'} <= catalog
    assert len(hall['lifts']) == 4 and 'coh.Roof_Elevators' in entities
    assert world['interiorMatch']['photo'] == 'P2-011'
    assert 'coh.Exhibit_horology' in entities
    assert all(views['C1'][k] == v for k, v in world['filmView'].items())
    for view in world['detailViews']:
        assert views[view['id']] == view and set(view['records']) <= catalog
    mechanisms = [n for n in nodes if n.get('name','').startswith('Century_Train_') and 'figures' in n.get('extras',{})]
    assert len(mechanisms) == 4 and sum(n['extras']['figures'] for n in mechanisms) == 100
    print('Verified roof elevators, Waterbury trains and Norway reference')

if world['revision'] >= 11:
    show = plan['wildWest']
    assert json.loads(root['wildWest']) == show
    assert set(show['records']) <= catalog and len(show['stops']) == 4
    for name in ('Grounds','Arena','Gate','Grandstand','Camp','Review'):
        item = entities['coh.Wild_West_' + name]
        assert set(item['refs']) <= set(show['records'])
    for sid in show['stops']:
        link = next(a for a in world['interactions'] if a['stop']==sid)
        assert link['target'].startswith('coh.Wild_West_')
        assert link['records'] == views[sid]['records']
    take = show['review']
    clip = next(a for a in gltf['animations'] if a['name'] == 'Grand Review')
    tracks = set()
    fps = shot['fps']
    for channel in clip['channels']:
        target = channel['target']
        tracks.add((nodes[target['node']]['name'],target['path']))
        sampler = clip['samplers'][channel['sampler']]
        timeline = gltf['accessors'][sampler['input']]
        assert timeline['count'] == take['takeSeconds']*fps+1
        assert gltf['accessors'][sampler['output']]['count'] == timeline['count']
        assert abs(timeline['min'][0] - shot['frame']/fps) < .002
        assert abs(timeline['max'][0] - shot['frame']/fps - take['takeSeconds']) < .002
    count = take['teams'] * take['files'] * take['ranks']
    rigs = set()
    for i in range(1,count+1):
        name = f'Review_{i:02}'
        mount = next(n for n in nodes if n.get('name')==name+'_mount')
        rigs.add(mount['skin'])
        assert len(gltf['skins'][mount['skin']]['joints']) == 16
        assert {(name,'translation'),(name+'_rider','rotation'),
                (name+'_foreLHoof','rotation'),(name+'_hindRHoof','rotation')} <= tracks
    assert len(rigs) == count
    assert (('Scout','translation') in tracks) == shot['tracking']
    print(count,'independent mounts,',len(tracks),'animation channels, tracking',shot['tracking'])
