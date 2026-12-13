"""Verify the exported GLB and Game data together without an engine."""
import argparse
import json
import math
from pathlib import Path
import struct

parser = argparse.ArgumentParser(description=__doc__)
parser.add_argument('game', type=Path)
parser.add_argument('model', type=Path)
args = parser.parse_args()
world = json.loads(args.game.read_text(encoding='utf8'))
with args.model.open('rb') as stream:
    magic, version, length, size, kind = struct.unpack('<4sIII4s',stream.read(20))
    assert (magic, version, kind) == (b'glTF', 2, b'JSON')
    assert length == args.model.stat().st_size, 'GLB length mismatch'
    gltf = json.loads(stream.read(size))
    nodes = gltf['nodes']
    binary_length, binary_kind = struct.unpack('<I4s',stream.read(8))
    binary_offset = stream.tell()
    assert binary_kind == b'BIN\0' and binary_offset + binary_length == length
assert world['schema'] == 1 and world['units'] == 'ft'
selection = world.get('selection', {})
active = set(selection.get('visibleLayers', []))
period = selection.get('period', 'fair')
days = {p['id']: p for p in world.get('history', {}).get('phases', []) if p.get('special')}
fair_open = period == 'fair' or period in days
entities = {item['id']:item for item in world['entities']}
assert len(entities) == len(world['entities']) > 0
for key, item in entities.items():
    candidates = [n for n in nodes if n.get('extras',{}).get('id') == key]
    if world['revision'] >= 13 and item['node'] not in active:
        assert not candidates, key
        continue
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
    assert len(hall['stops']) == (16 if world['revision'] >= 14 else 12 if world['revision'] >= 10 else 9)
    if world['revision'] >= 14:
        roof = hall['roof']
        assert set(roof['records']) <= catalog
        assert roof['stops'] == ['S64','S65','S66','S67']
        assert roof['records'] == entities['coh.Roof_Promenade']['refs']
        assert all(views[s]['eye'][2] == roof['level'] + 5.5 for s in roof['stops'])
        assert len(sockets['weights']) > 9000
        assert sum(abs(y/.3048-140) < .01 and w == 2
                   for y, w in zip(sockets['positionsMetersThree'][1::3], sockets['weights'])) == 414
    for sid in hall['stops']:
        action = next(a for a in world['interactions'] if a['stop'] == sid)
        assert views[sid]['records'] == action['records'] and views[sid]['note']
    print(len(hall['stops']), 'Manufactures views, exhibit records and navigation verified')

if world['revision'] >= 16:
    tour = world['navigation']['photoTour']
    assert json.loads(root['photoTour']) == tour
    plates = {p['id']: p for p in world['photos']}
    assert [p['stop'] for p in tour] == ['S'+str(i) for i in range(83, 117)]
    for point in tour:
        photo = plates[point['photo']]
        assert views[point['stop']]['records'][0] == photo['id']
        assert (point['original'], point['sourceImage']) == (photo['record'], photo['url'])
    for key, day in days.items():
        assert views[day['camera']]['day'] == key
        assert day['records'] == views[day['camera']]['records']
    for item in entities.values():
        if 'fairDays' in item:
            assert set(item['fairDays']) <= days.keys()
            assert (item['node'] in active) == (period in item['fairDays'])
    if period == 'opening-day':
        assert not {'Wheel_Visitors', 'Ferris_Wheel'} & active
    print(len(tour), 'photo stops and', len(days), 'special days verified')

if world['revision'] >= 13:
    assert json.loads(root['filmArchive']) == world['filmArchive']
    assert json.loads(root['history']) == world['history']
    assert json.loads(root['selection']) == selection
    assert selection['period'] == shot['period'] == world['look']['period']
    assert 'C10' in views
    names = {node.get('name') for node in nodes}
    assert active <= names
    people = selection['visitors']
    shown = {v['id'] for v in people if v['visible']}
    assert len({v['id'] for v in people}) == len(people)
    assert set(selection['hiddenVisitors']) == {v['id'] for v in people} - shown
    geometry = set()
    for node in nodes:
        meta = node.get('extras',{})
        if 'visitors' not in meta:
            continue
        ids, ends = meta['visitors'], meta['visitorFaceEnds']
        assert len(ids) == len(ends) and geometry.isdisjoint(ids)
        geometry.update(ids)
        if ids:
            assert all(a < b for a,b in zip([0]+ends,ends))
            mesh = next(nodes[n]['mesh'] for n in node['children'] if 'mesh' in nodes[n])
            primitive = gltf['meshes'][mesh]['primitives'][0]
            assert gltf['accessors'][primitive['indices']]['count'] == ends[-1]*3
    assert geometry == (shown if fair_open else set())
    assert ('Wild_West_Grandstand_showAudience' in names) == (fair_open and selection['people'])
    print(selection['period'],len(geometry),'visible visitors, archival films and timeline verified')
    if not fair_open:
        assert not gltf.get('animations') and not gltf.get('skins') and not shot['spray']
        assert 'Wild_West_Review' not in active
        assert next(phase for phase in world['history']['phases'] if phase['id']==selection['period'])
        assert 'Jackson_Park' in active
        print('Verified historical exterior snapshot')
        raise SystemExit(0)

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

if world['revision'] >= 12:
    assert all(len(p['sha256']) == 64 for p in world['photos'])
    halls = world['navigation']['publicHalls']
    assert json.loads(root['publicHalls']) == halls
    rooms = halls['rooms']
    assert [r['stop'] for r in rooms] == halls['stops'] == [f'S{n}' for n in range(51,64)]
    assert {r['node'] for r in rooms} == {
        'Agriculture', 'Machinery', 'Mines', 'Casino', 'Music_Hall', 'Transportation',
        'Terminal', 'Womans_Building', 'Horticulture', 'Fisheries', 'Fine_Arts', 'Illinois', 'Government'}
    assert len(halls['lights']) == 5*len(rooms)
    assert {r['interior'] for r in plan['routes'] if 'interior' in r} == {r['interior'] for r in rooms}
    groups = {n['name']:n for n in nodes if n.get('extras',{}).get('id') in entities}
    for i, room in enumerate(rooms):
        sid, name = room['stop'], room['name']
        lot = next(lot for lot in plan['lots'] if lot[0] == name)
        assert lot[1:6] == [room[k] for k in ('x','y','w','d','angle')], name
        assert room['interior'] == room['node'] + '_Interior'
        links = [a for a in world['interactions'] if a['stop'] == sid]
        assert len(links) == 1 and links[0]['target'] == 'coh.' + room['interior'], sid
        assert links[0]['records'] == room['records'] == views[sid]['records'], sid
        assert views[sid]['note'] and room['records'] and set(room['records']) <= catalog, sid
        aisles = [r for r in plan['routes'] if r.get('interior') == room['interior']]
        assert len(aisles) == 2 and any(views[sid]['eye'][:2] in r['points'] for r in aisles), sid
        for key in ('node','interior'):
            group = groups[room[key]]
            meta = group['extras']
            assert meta['id'] == 'coh.' + room[key] and meta['entranceStop'] == sid, name
            assert meta['building'] == name and meta['materialAngle'] == room['angle'], name
            assert set(room['records']) <= set(meta['refs']), name
            assert any('mesh' in nodes[n] for n in group['children']), room[key]
        # Recover the light positions in each hall's rotated footprint.
        c, s = math.cos(room['angle']), math.sin(room['angle'])
        lights = halls['lights'][5*i:5*i+5]
        assert lights[0][:2] == [room['x'],room['y']], name
        for x,y,z,color,intensity in lights:
            dx,dy = x-room['x'], y-room['y']
            assert abs(c*dx+s*dy)<room['w']/2 and abs(c*dy-s*dx)<room['d']/2, name
            assert z>0 and intensity>0 and color.startswith('#'), name
    print(len(rooms),'paired public halls, cameras, exhibit records and',len(halls['lights']),'lights verified')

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
    fps = shot['fps']
    on_programme = 'programmeCue' in shot
    assert fps == world['look']['fps']
    if world['revision'] >= 12:
        programme = show['programme']
        cues = programme['cues']
        assert [c['number'] for c in cues] == [0,1,3,4,5,6,7,10,12,13,19]
        assert {'WW-MAY','WW-BLAKELEY','WW-LOC','WW-COACH','WW-TEAM'} <= catalog
        assert 'C9' in views and 'WW-PROGRAM' in views['C9']['records']
        elapsed = 0
        for cue in cues:
            assert cue['start'] == elapsed and cue['duration'] > 0, cue
            assert cue['title'].strip() and cue['note'].strip() and cue['records'], cue
            assert set(cue['records']) <= set(show['records']), cue
            elapsed += cue['duration']
        assert elapsed == programme['duration']
        coach = next(c for c in cues if c['number'] == 13)
        assert {'WW-COACH','WW-TEAM'} <= set(coach['records'])
        print(len(cues),'programme cues and C9 verified')
    else:
        assert not on_programme, 'A C9 export requires the programme checks'
    if on_programme:
        cue = next(c for c in cues if c['number'] == shot['programmeCue'])
        clip_name = 'Programme ' + str(cue['number'])
        frames = shot['takeFrames']
        assert type(frames) is int and 1 <= frames <= take['takeSeconds']*fps
        offset = shot['frame'] % (programme['duration']*fps) - cue['start']*fps
        assert 0 <= offset < cue['duration']*fps, (cue,shot)
        assert frames == min(take['takeSeconds']*fps, cue['duration']*fps-offset), shot
    else:
        assert 'leadName' not in shot and 'takeFrames' not in shot
        clip_name, frames = 'Grand Review', take['takeSeconds']*fps
    if not selection.get('people',True):
        assert not gltf.get('animations') and not gltf.get('skins') and not shot['tracking']
        assert 'Wild_West_Review' not in active
        print('Verified unpopulated fair')
        raise SystemExit(0)
    clip = next(a for a in gltf['animations'] if a['name'] == clip_name)
    tracks, timelines = set(), set()
    for channel in clip['channels']:
        target = channel['target']
        tracks.add((nodes[target['node']]['name'],target['path']))
        sampler = clip['samplers'][channel['sampler']]
        timeline = gltf['accessors'][sampler['input']]
        timelines.add(sampler['input'])
        assert timeline['count'] == frames+1
        assert gltf['accessors'][sampler['output']]['count'] == timeline['count']
        assert abs(timeline['min'][0] - shot['frame']/fps) < .002
        assert abs(timeline['max'][0] - (shot['frame']+frames)/fps) < .002
    # Validate each time sample in the binary payload, not just the bounds.
    with args.model.open('rb') as stream:
        for index in timelines:
            accessor = gltf['accessors'][index]
            view = gltf['bufferViews'][accessor['bufferView']]
            assert accessor['componentType']==5126 and accessor['type']=='SCALAR'
            stride = view.get('byteStride',4)
            stream.seek(binary_offset+view.get('byteOffset',0)+accessor.get('byteOffset',0))
            data = stream.read(frames*stride+4)
            for i in range(frames+1):
                seconds, = struct.unpack_from('<f',data,i*stride)
                assert abs(seconds-(shot['frame']+i)/fps)<.002, (clip_name,index,i)
    mounts = [n for n in nodes if 'skin' in n]
    count = len(mounts)
    assert 1 <= count <= 24 and len({m['skin'] for m in mounts}) == count
    joints = set()
    for mount in mounts:
        bones = gltf['skins'][mount['skin']]['joints']
        assert len(bones) == len(set(bones)) == 16 and joints.isdisjoint(bones), mount['name']
        joints.update(bones)
        for primitive in gltf['meshes'][mount['mesh']]['primitives']:
            assert {'JOINTS_0','WEIGHTS_0'} <= set(primitive['attributes']), mount['name']
    if on_programme:
        lead = shot['leadName']
        cast = {n['name'][:-6] for n in mounts if n['name'].endswith('_mount')}
        assert len(cast)==count and lead in cast, shot
        # Every exported performer belongs to the active act. The salute
        # ends with stationary horses and moving riders.
        for actor in cast:
            assert (actor,'translation') in tracks or (
                (cue['number']==19 or (cue['number']==1 and actor=='Review_03'))
                and (actor+'_rider','rotation') in tracks), actor
        if cue['number'] in (5,13):
            assert sum(n['name'].startswith('Cast_draft_') for n in mounts) == 6
            vehicles = ['Deadwood_Mail_1'] if cue['number']==13 else [f'Prairie_Wagon_{i}' for i in range(1,4)]
            for name in vehicles:
                assert {(name,'translation'),(name+'_Front','rotation'),(name+'_Rear','rotation')} <= tracks, name
        print(clip_name,frames,'frames, lead',lead)
    else:
        assert count == take['teams'] * take['files'] * take['ranks']
        for i in range(1,count+1):
            name = f'Review_{i:02}'
            assert any(n['name']==name+'_mount' for n in mounts),name
            assert {(name,'translation'),(name+'_rider','rotation'),
                    (name+'_foreLHoof','rotation'),(name+'_hindRHoof','rotation')} <= tracks
    assert (('Scout','translation') in tracks) == shot['tracking']
    print(count,'independent mounts,',len(tracks),'animation channels, tracking',shot['tracking'])
