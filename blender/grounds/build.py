"""Assemble the surveyed details and export the evaluated Blender meshes."""
from pathlib import Path
import sys, importlib, json, struct, gzip, argparse
from math import pi, radians, sin, cos
import bpy
import numpy as np

HERE=Path(__file__).resolve().parent
sys.path.insert(0,str(HERE))
from setting import FT, material, mesh_object, camera
from kit import Kit, COLORS
from mesh_text import as_json

DISTRICTS=dict(court='Court of Honor',west='Western halls and lagoons',
               parks='Public buildings and south grounds',states='State houses',
               nations='International pavilions',midway='Midway Plaisance',
               ancillary='Annexes and service buildings',concessions='Midway street fronts')


def linear(h):
    return [((v/255+.055)/1.055)**2.4 if v>10 else v/3294.6 for v in bytes.fromhex(h)]


def finishes():
    slots,table=[],[]
    for name,hexcode in COLORS.items():
        rgb=linear(hexcode)
        metal=.62 if name in ('copper','gold','brass','bronze','iron') else 0
        rough=.31 if metal or name in ('glass','sky') else .74
        glow=.34 if name in ('lamp','opal') else 0
        slots.append(material('1893 · '+name,rgb,metal,rough,glow))
        label={'lamp':'Amber','opal':'Opal','glass':'Glass','sky':'Skyglass'}.get(name,name)
        table.append(dict(name='Grounds · '+label,emissiveFactor=[x*glow for x in rgb],
                          pbrMetallicRoughness=dict(baseColorFactor=rgb+[1],roughnessFactor=rough,metallicFactor=metal)))
    return slots,table


def type_mesh(letters,verts,faces,ids,font):
    for word,center,size,finish,a in letters:
        curve=bpy.data.curves.new('Inscription','FONT')
        if font: curve.font=font
        curve.body=word
        curve.align_x='CENTER'
        curve.align_y='CENTER'
        curve.size=size
        curve.extrude=min(.1,size*.02)
        curve.resolution_u=3
        label=bpy.data.objects.new('Type',curve)
        bpy.context.scene.collection.objects.link(label)
        graph=bpy.context.evaluated_depsgraph_get()
        obj=label.evaluated_get(graph)
        mesh=obj.to_mesh()
        ix=len(verts)
        x,y,z=center
        for p in mesh.vertices:
            u,v,h=p.co
            verts.append((x+cos(a)*u+sin(a)*h,y+sin(a)*u-cos(a)*h,z+v))
        for tri in mesh.loop_triangles:
            faces.append(tuple(i+ix for i in tri.vertices))
            ids.append(list(COLORS).index(finish))
        obj.to_mesh_clear()
        bpy.data.objects.remove(label,do_unlink=True)
        bpy.data.curves.remove(curve)


def encode(obj,vertices,triangles):
    # Serialize Blender-local metres, Z up. Use one index + one palette ID per face.
    me=obj.data
    xyz=np.empty(len(me.vertices)*3,'<f4')
    me.vertices.foreach_get('co',xyz)
    xyz=xyz.reshape(-1,3)
    tri=np.empty(len(me.loops),'<i4')
    me.loops.foreach_get('vertex_index',tri)
    ids=np.empty(len(me.polygons),'<i4')
    me.polygons.foreach_get('material_index',ids)
    assert len(xyz)==vertices and len(tri)==3*triangles and np.isfinite(xyz).all()
    assert tri.min()>=0 and tri.max()<len(xyz) and 0<=ids.min() and ids.max()<len(COLORS)
    low=xyz.min(axis=0)
    scale=(xyz.max(axis=0)-low)/65535
    q=np.rint((xyz-low)/np.where(scale==0,1,scale)).clip(0,65535).astype('<u2')
    assert np.max(abs((low+scale*q)-xyz))<.005
    part=struct.pack('<2I6f',vertices,triangles,*low,*scale)
    return part+q.tobytes()+tri.astype('<u2' if vertices<=65535 else '<u4').tobytes()+ids.astype('u1').tobytes()


def link_masters(directory):
    from importlib.util import spec_from_file_location, module_from_spec
    for name,groups in [('Administration',['Administration','Administration_Rotunda']),
                        ('Electricity',['Electricity','Electricity_Interior','Electric_Tower','Bell_Telephone','Electrical_Exhibits'])]:
        spec=spec_from_file_location('register_'+name,HERE.parent/name.lower()/'place.py')
        module=module_from_spec(spec)
        spec.loader.exec_module(module)
        layers,anchor=module.append_study(directory/(name+'.blend'))
        parent=bpy.data.collections.new(module.STUDY)
        bpy.context.scene.collection.children.link(parent)
        for c in layers:
            parent.children.link(c)
        for old in groups:
            base=bpy.data.collections['00 • Fair setting'].children[old]
            base.hide_render=base.hide_viewport=True

def build(path,out,districts,masters=None):
    data=json.loads((path/'context.json').read_text())
    scene=bpy.context.scene
    scene.cycles.use_denoising=False
    scene.cycles.samples=16
    scene.render.use_persistent_data=False
    # Coplanar walk slabs do not cast shadows on one another. Let skylights
    # admit the sky when rendering the open doors in the static setting.
    for obj in scene.objects:
        if obj.name.startswith(('Avenues · walk','Avenues · Waxed','Ground · courtWalk')) or obj.name.endswith((' · skylight',' · dayGlass',' · glaze')):
            obj.visible_shadow=False
        if obj.name.endswith(' · floorShade'):
            obj.hide_render=obj.hide_viewport=True
    if masters:
        link_masters(masters)
    added={}
    sources={p['id']:p for p in data['sources']}
    for f in sorted(HERE.glob('*.json')):
        for record in json.loads(f.read_text()):
            key=record['id']
            if key in sources:
                assert sources[key]['sha256']==record['sha256'], key
            else:
                added[key]=record
                sources[key]=record
    sources['D1']=dict(title='The Official Directory · 1893',record='https://archive.org/details/officialdirector00worl')
    slots,table=finishes()
    font=Path('/usr/share/fonts/truetype/liberation/LiberationSerif-Bold.ttf')
    face=bpy.data.fonts.load(str(font)) if font.exists() else None
    views={}
    assets=out/'browser-models'/'grounds'
    assets.mkdir(parents=True,exist_ok=True)
    def emit(view,layers):
        key=view['id']
        assert key not in views and view['records'],key
        for ref in view['records']:
            if ref not in sources: raise ValueError((key,ref))
        view['records']=list(dict.fromkeys(view['records']+['M1']))
        group=bpy.data.collections.new(view['name'])
        region.children.link(group)
        group['ID']=key
        group['interpretation']=view['description']
        group['records']=json.dumps({r:sources[r]['record'] for r in view['records']})
        cam=camera(group,key,view['eye'],view['target'],view['vfov'])
        cam['subject']=view['label']
        cam['sources']=group['records']
        if scene.camera is None or key=='B-transportation':
            scene.camera=cam
        contents=bytearray(b'AC18')
        counts=[]
        bounds=[]
        for index,(verts,faces,ids,letters) in enumerate(layers):
            type_mesh(letters,verts,faces,ids,face)
            if not faces:
                assert index==1,key
                counts.append(0)
                continue
            pos=np.array(verts,dtype=np.float32)*FT
            tri=np.array(faces,dtype=np.int32)
            a,b,c=pos[tri].transpose(1,0,2)
            keep=np.linalg.norm(np.cross(b-a,c-a),axis=1)>1e-9
            tri=tri[keep]
            name=view['name']+(' • Fine relief' if index else ' • Architecture')
            obj=mesh_object(group,name,pos,tri,slots,np.array(ids)[keep])
            obj.location=np.array(view['origin'])*FT
            obj.rotation_euler.z=view['angle']
            obj['site']=key
            obj['detail']='High' if index else 'Balanced'
            obj['records']=group['records']
            counts.append(len(tri))
            contents.extend(encode(obj,len(pos),len(tri)))
            bounds.extend([pos.min(axis=0),pos.max(axis=0)])
        view['triangles']=counts
        view['bounds']=[np.min(bounds,axis=0).round(3).tolist(),np.max(bounds,axis=0).round(3).tolist()]
        view['bounds']=[[round(x,3) for x in p] for p in view['bounds']]
        # Keep an openly readable indexed example alongside the compact packs.
        if key=='B-anthropology':
            payload=as_json(contents)
            view['format']='json'
        else:
            payload=gzip.compress(bytes(contents),compresslevel=6,mtime=0)
        (assets/(key+'.'+view.get('format','bin'))).write_bytes(payload)
        view['bytes']=len(payload)
        views[key]=view
        print('Built',key,*counts,len(payload),flush=True)

    for district in districts:
        region=bpy.data.collections.new('1893 • '+DISTRICTS[district])
        scene.collection.children.link(region)
        k=Kit(data,district,emit)
        importlib.import_module(district).build(k)
        k.finish()
    scene['registration']='Meters • X east • Y north • Z up • origin at court grade'
    scene['description']='Chicago 1893. Architectural studies over the fair setting. See collection properties for evidence and interpretation.'
    scene['cameras']=len(views)
    # Open directly at the composing camera. All cameras use the same site origin.
    for screen in bpy.data.screens:
        for area in screen.areas:
            if area.type=='VIEW_3D':
                area.spaces.active.clip_end=7500
                area.spaces.active.region_3d.view_perspective='CAMERA'
                area.spaces.active.overlay.show_overlays=False
                area.spaces.active.shading.color_type='MATERIAL'
    bpy.context.preferences.filepaths.save_version=0
    bpy.ops.wm.save_as_mainfile(filepath=str(path/'Fairgrounds-1893.blend'),compress=True)
    citations={r:{k:sources[r][k] for k in ['title','record']} for r in sorted({r for view in views.values() for r in view['records']})}
    for key in data['priorRecords']:
        citations[key]={k:sources[key][k] for k in ['title','record']}
    browser=dict(districts=DISTRICTS,palette=table,photos=list(added.values()),citations=citations,views=list(views.values()))
    (out/'architectureList.js').write_text('// Generated by blender/grounds/build.py\nconst architectureList = '+json.dumps(browser,ensure_ascii=False,indent=2)+'\n')
    print('Saved',len(views),'buildings')

if __name__=='__main__':
    parser=argparse.ArgumentParser()
    parser.add_argument('work',type=Path)
    parser.add_argument('--out',type=Path,default=Path.cwd())
    parser.add_argument('--masters',type=Path)
    parser.add_argument('--regions',nargs='+',default=list(DISTRICTS))
    args=parser.parse_args(sys.argv[sys.argv.index('--')+1:])
    build(args.work.resolve(),args.out.resolve(),args.regions,args.masters)
