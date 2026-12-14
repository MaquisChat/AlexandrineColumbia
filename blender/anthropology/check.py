"""Read back the archive, validate placement and walk clearances in Blender."""
from mathutils import Vector
from pathlib import Path
import bpy, json, math, sys, struct

scene=bpy.context.scene
root=scene.objects['Anthropology | Site anchor']
FT=.3048
assert (root.location-Vector((846,-2039,4))*FT).length<.001
assert abs(root.rotation_euler.z-.62602756456)<1e-6
assert scene.unit_settings.scale_length==1
assert tuple(root['plan_feet'])==(255,415,48)
archive=json.loads(bpy.data.texts['Anthropology sources.json'].as_string())
records={r['id']:r for r in archive}
assert len(records)==len(archive) and len(records)>=37
assert all(r['url'].startswith('https://') and r['record'].startswith('https://') and len(r['sha256'])==64 for r in archive)
assert 'Anthropology Research.md' in bpy.data.texts
assert not any(f.filepath and f.filepath!='<builtin>' and not f.packed_file for f in bpy.data.fonts if f.users and f.name.startswith('Liberation'))
objects=list(root.children)
cams=[o for o in objects if o.type=='CAMERA']
meshes=[o for o in objects if o.type=='MESH']
assert len(cams)>=16
assert scene.camera in cams
for o in objects:
    if o.type in {'MESH','FONT','CAMERA'}:
        assert o['archive_url']==records[o['evidence'].split()[0]]['record']
        assert all(r in records for r in o['evidence'].split())
    if o.type=='MESH':
        assert len(o.data.polygons) and all(math.isfinite(v) for p in o.bound_box for v in p)
mammoth=[o for o in meshes if o.name.startswith('Ward’s mammoth •')]
assert len(mammoth)>4 and any(o.name.startswith('Suspended octopus') for o in meshes)
verts=[o.matrix_local@v.co/FT for o in mammoth for v in o.data.vertices]
span=[max(v[i] for v in verts)-min(v[i] for v in verts) for i in range(3)]
assert abs(span[2]-16)<.3 and abs(span[1]-22)<.5,span
# Check for furniture, trim and projecting structure as well as missing treads.
bpy.context.view_layer.update()
deps=bpy.context.evaluated_depsgraph_get()
count=0
errors=[]
def walk(x,y,z):
    global count
    eye=root.matrix_world@(Vector((x,y,z+6.6))*FT)
    hit,p,normal,index,ob,matrix=scene.ray_cast(deps,eye,Vector((0,0,-1)),distance=7*FT)
    count+=1
    if not hit or abs(p.z/FT-4-z)>.075:
        errors.append((x,y,z,ob.name if ob else 'void',round(p.z/FT-4,3)))
for i in range(-200,207):
    for x in (-1,0,1):walk(x,i,0)
for y in (-80,80):
    # Each cross aisle has standards on the axis (H6/H10 and R6/R10).
    # Curve three feet north around each standard rather than removing it.
    for x in range(-126,127):
        detour=max(0,1-abs(abs(x)-32)/7)*3
        for dy in (-.75,.75):walk(x,y+detour+dy,0)
for i in range(8):walk(0,208.1+i*1.19,-i*.5)
for t in (-1,1):
    for i in range(-137,138):walk(t*85,i,18)
    for i in range(-62,63):walk(i,t*165,18)
    for u in (-1,1):
        walk(84*t,164*u,9)
        for i in range(16):
            walk((64.5+i)*t,164*u,(i+1)*9/16 if u>0 else 18-i*9/16)
            walk(84*t,(144.5+i)*u,18-i*9/16 if u>0 else (i+1)*9/16)
for c in cams:
    hit,p,_,_,ob,_=scene.ray_cast(deps,c.matrix_world.translation,c.matrix_world.to_quaternion()@Vector((0,0,-1)),distance=.6)
    assert not hit,(c.name,ob)
walkcam=next(c for c in cams if c.name.endswith('Aisle walk'))
assert walkcam.animation_data.action and scene.frame_end>=865
for frame in range(1,866,12):
    scene.frame_set(frame)
    x,y,z=walkcam.location/FT
    assert abs(z-5.6)<.001 and abs(x)<.1 and abs(y-(202-(frame-1)/6))<.02
    walk(x,y,0)
scene.frame_set(1)
if errors:
    print('BLOCKED',len(errors),errors[:16],errors[-8:])
    raise AssertionError('Route blocked')
if 'Anthropology | Earlier lot' in bpy.data.collections:
    old=bpy.data.collections['Anthropology | Earlier lot']
    assert old.hide_render and old.hide_viewport and old['envelope_triangles']==1472
    assert scene.objects.get('B-cliff-dwellers')
if '--' in sys.argv:
    glb=Path(sys.argv[sys.argv.index('--')+1]).read_bytes()
    magic,ver,total,size,kind=struct.unpack_from('<4sIII4s',glb)
    assert (magic,ver,total,kind)==(b'glTF',2,len(glb),b'JSON')
    data=json.loads(glb[20:20+size])
    assert len(data['nodes'])>400 and 'cameras' not in data
    assert any(n.get('extras',{}).get('id')=='coh.Anthropology' for n in data['nodes'])
    assert not any('Freestanding plaza' in n.get('name','') for n in data['nodes'])
    print('GLB',len(data['nodes']),'nodes',len(data['meshes']),'meshes')
print('PASS',count,'walk samples,',len(cams),'cameras,',len(records),'records,',len(meshes),'mesh placements')
print('Mounted mammoth in feet',span,'Faces',sum(len(o.data.polygons) for o in meshes))
