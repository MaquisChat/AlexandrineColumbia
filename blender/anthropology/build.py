"""Build the Chicago 1893 Anthropology study. Run with Blender in background mode."""
import argparse
import json
import sys
from math import cos, pi, sin, isfinite
from pathlib import Path

import bpy
from mathutils import Vector

BASE = Path(__file__).resolve().parent
sys.path[:0] = [str(BASE), str(BASE.parent/'administration')]
from masonry import Part
import finish
import envelope
import hall
import courts
import upper
import mammoth

FT = .3048
ANGLE = .6260275645612475
ORIGIN = (846, -2039, 4)
SOURCES = {v['id']: v for v in json.loads((BASE/'sources.json').read_text())}
STAGE = '10 • Plaza and daylight'
CAM = '12 • Views'
LIGHT = '11 • Interior fill'


def finishes(fast,night):
    finish.COLORS.update(pine=('e8d9b8',0,.7),deck=('b78857',0,.59),window=('436679',.36,.19),
        skylight=('c7dce3',.04,.28),caseglass=('a6c4ca',.12,.19),grass=('7e8d53',0,.95),leaves=('344d28',0,.85),
        fur=('64402b',0,.92),umber=('412823',0,.84),tawny=('946846',0,.82),ivory=('ead7ae',0,.42))
    mats=finish.materials(fast,night)
    for key,alpha in [('window',.79),('skylight',.31),('caseglass',.095)]:
        mat=mats[key]
        mat.diffuse_color[3]=alpha
        mat.surface_render_method='DITHERED'
        shader=mat.node_tree.nodes.get('Principled BSDF')
        shader.inputs['Alpha'].default_value=alpha
        if key!='caseglass':
            shader.inputs['Emission Color'].default_value=finish.rgb('ffcc86' if night else 'd9eeff')
            shader.inputs['Emission Strength'].default_value=(1.84 if night else (.042 if key=='window' else 1.22))
    # Local-space timber boards stay fixed when the model is moved.
    if not fast:
        mat=mats['deck']
        nodes=mat.node_tree.nodes
        link=mat.node_tree.links.new
        tc=nodes.new('ShaderNodeTexCoord')
        brick=nodes.new('ShaderNodeTexBrick')
        tc.location=(-950,0)
        brick.location=(-660,0)
        link(tc.outputs['Object'],brick.inputs['Vector'])
        for key,v in [('Color1','c9a675'),('Color2','a17550'),('Mortar','745638')]:
            brick.inputs[key].default_value=finish.rgb(v)
        for key,v in [('Scale',1),('Brick Width',3.4),('Row Height',.185),('Mortar Size',.0028),('Mortar Smooth',.2)]:
            brick.inputs[key].default_value=v
        node=nodes.get('Principled BSDF')
        link(brick.outputs['Color'],node.inputs['Base Color'])
        bump=nodes.new('ShaderNodeBump')
        bump.inputs['Distance'].default_value=.004
        bump.inputs['Strength'].default_value=.27
        link(brick.outputs['Fac'],bump.inputs['Height'])
        link(bump.outputs[0],node.inputs['Normal'])
    return mats


def evidence(obj,refs):
    for k in refs.split():
        assert k in SOURCES,k
    obj['evidence']=refs
    obj['archive_url']=SOURCES[refs.split()[0]]['record']


class Study:
    def __init__(self,args):
        self.fast,self.night=args.fast,args.night
        scene=self.scene=bpy.context.scene
        scene.name='Jackson Park · Anthropological Building'
        scene.unit_settings.system='METRIC'
        scene.render.engine='CYCLES'
        scene.cycles.samples=48
        scene.cycles.max_bounces=5
        scene.cycles.diffuse_bounces=3
        scene.cycles.transparent_max_bounces=12
        scene.cycles.use_denoising=False
        scene.cycles.sample_clamp_indirect=4
        scene.render.resolution_x=1800
        scene.render.resolution_y=1200
        scene.render.resolution_percentage=100
        scene.render.image_settings.file_format='PNG'
        scene.render.fps=24
        scene.view_settings.view_transform='AgX'
        scene.view_settings.look='AgX - Medium High Contrast'
        scene.view_settings.exposure=.16 if self.night else -.1
        finish.daylight(scene,self.night)
        self.mat=finishes(self.fast,self.night)
        self.layers,self.prototypes={},{}
        self.root=self.add('00 • Registration','Anthropology | Site anchor',None)
        self.root.location=Vector(ORIGIN)*FT
        self.root.rotation_euler.z=ANGLE
        self.root['id']='coh.Anthropology'
        self.root['placement_feet']=ORIGIN
        self.root['plan_feet']=[255,415,48]
        self.root['axes']='Local +Y to the north entry, +X east, +Z up. Units are metres.'
        self.root['interpretation']='Exhibition architecture, summer 1893. See Anthropology Research.md in Text Editor.'
        self.root['source_records']=json.dumps({k:v['record'] for k,v in SOURCES.items()})
        for f in ['Research.md','sources.json']:
            txt=bpy.data.texts.new('Anthropology '+f)
            txt.write((BASE/f).read_text())
            txt.use_fake_user=True
        face=Path('/usr/share/fonts/truetype/liberation/LiberationSerif-Bold.ttf')
        self.face=None
        if face.exists():
            self.face=bpy.data.fonts.load(str(face))
            self.face.pack()

    def add(self,layer,name,data):
        if layer not in self.layers:
            c=bpy.data.collections.new(layer)
            self.scene.collection.children.link(c)
            self.layers[layer]=c
        obj=bpy.data.objects.new(name,data)
        self.layers[layer].objects.link(obj)
        if hasattr(self,'root'):obj.parent=self.root
        return obj

    def part(self,layer,name,func,refs,x=0,y=0,z=0,a=0,tilt=0,flip=False,scale=(1,1,1),note=''):
        key=(layer,name,flip)
        if key not in self.prototypes:
            g=Part(self.fast)
            func(g.at(mirror=flip))
            pts,faces,materials,smooth=g.data
            assert faces and all(isfinite(q) for p in pts for q in p),name
            mesh=bpy.data.meshes.new(name)
            mesh.from_pydata([tuple(v*FT for v in p) for p in pts],[],faces)
            slots={m:i for i,m in enumerate(dict.fromkeys(materials))}
            for m in slots:mesh.materials.append(self.mat[m])
            mesh.polygons.foreach_set('material_index',[slots[m] for m in materials])
            mesh.polygons.foreach_set('use_smooth',smooth)
            if mesh.validate(verbose=True):raise ValueError(name)
            mesh.update()
            self.prototypes[key]=mesh
        obj=self.add(layer,name,self.prototypes[key])
        obj.location=Vector((cos(a)*x-sin(a)*y,sin(a)*x+cos(a)*y,z))*FT
        obj.rotation_euler.z=a+tilt
        obj.scale=scale
        evidence(obj,refs)
        if note:obj['interpretation']=note
        return obj

    def sign(self,layer,text,x,y,z,size,angle,material,refs):
        curve=bpy.data.curves.new(text,'FONT')
        if self.face:curve.font=self.face
        curve.body=text
        curve.size=size*FT
        curve.align_x='CENTER'
        curve.align_y='CENTER'
        curve.resolution_u=2 if self.fast else 5
        curve.extrude=.0019
        curve.materials.append(self.mat[material])
        obj=self.add(layer,'Type · '+text,curve)
        obj.location=Vector((x,y,z))*FT
        obj.rotation_euler=(pi/2,0,angle)
        evidence(obj,refs)
        return obj

    def stage(self):
        def plaza(g):
            g.box('grass',0,0,-4.52,2100,2100,.44)
            g.box('square',0,0,-4.36,352,545,.36)
            g.box('square',0,360,-4.44,61,380,.39)
            for t in (-1,1):
                g.box('grass',98*t,264,-4.02,118,23,.14)
                g.box('limestone',98*t,252,-4,119,.64,.39)
                for i in range(9):
                    x=t*(39+i*15)
                    g.cyl('steel',x,251,-4,.061,1.83,8)
                    if i<8:
                        g.chain('walnut',[(x+t*j*1.5,251,-2.29-.43*sin(pi*j/10)) for j in range(11)],.031,4)
        def sapling(g):
            from random import Random
            r=Random(1893)
            g.rod('oak',(0,0,0),(.34,.25,13),.37)
            for j in range(14):
                a=j*2.4
                d=r.uniform(4,8.8) if j<9 else r.uniform(1.1,4.1)
                x,y,z=d*cos(a),d*sin(a),r.uniform(14,21) if j<9 else r.uniform(22,26)
                g.rod('oak',(.28,.2,8+j*.32),(x,y,z),.15)
                if not g.fast:
                    for i in range(50):
                        q=(x+r.uniform(-3,3),y+r.uniform(-3,3),z+r.uniform(-3,3))
                        g.oval('grass' if i%3 else 'leaves',*q,r.uniform(.65,1.8),1.2,.8,6)
                else:g.oval('grass',x,y,z,4,4,3.8,8)
        def lamp(g):
            g.lathe('steel',0,0,[(1.18,0),(1.18,.46),(.87,.61),(.67,2.1),(.81,2.54),
                              (.36,2.78),(.21,14.8),(.54,15.23),(.41,16.4),(.98,16.83)],16)
            g.oval('light',0,0,17.54,1.32,1.32,1.07,16)
            g.lathe('steel',0,0,[(1.39,17.8),(1.34,18.1),(.32,18.68),(.18,19.24)],16)
            for z in (3,11,15.5):g.cyl('brass',0,0,z,.48,.19,12)
        self.part(STAGE,'Freestanding plaza',plaza,'W-416 PW-N97',note='Staging surface for standalone views only.')
        for x in (-74,99):
            self.part(STAGE,'Tree on the approach',sapling,'PW-N97',x,263,-4,tilt=x)
        for x in (-114,-39,39,114):self.part(STAGE,'Approach standard',lamp,'W-416',x,246,-4)
        sun=bpy.data.lights.new('Sunlight','SUN')
        sun.energy=.13 if self.night else 3.15
        sun.color=(.55,.7,1) if self.night else (1,.88,.71)
        sun.angle=.11
        self.add(STAGE,'Sunlight',sun).rotation_euler=Vector((-.48,-.79,-1)).to_track_quat('-Z','Y').to_euler()
        def area(x,y,z,w,h,energy):
            lt=bpy.data.lights.new('Bounce','AREA')
            lt.shape='RECTANGLE'
            lt.size=w*FT
            lt.size_y=h*FT
            lt.energy=energy*(.54 if self.night else 1)
            lt.color=(1,.66,.32) if self.night else (1,.935,.84)
            ob=self.add(LIGHT,'Fill · photographic lighting',lt)
            ob.location=Vector((x,y,z))*FT
            ob['interpretation']='Render light, outside the historical inventory.'
        for y in (-112,-39,39,112):area(0,y,43,131,70,4400)
        for t in (-1,1):
            for z,e in [(15,1060),(35.5,1000)]:
                for y in (-124,-42,42,124):area(102*t,y,z,38,75,e)
                for x in (-75,0,75):area(x,183*t,z,72,36,e)
        area(9,-164,34,32,10,630)

    def shot(self,name,eye,look,mm,refs):
        cam=bpy.data.cameras.new(name)
        cam.lens=mm
        cam.clip_start=.04
        cam.clip_end=1500
        obj=self.add(CAM,'Anthropology · '+name,cam)
        obj.location=Vector(eye)*FT
        obj.rotation_euler=(Vector(look)-Vector(eye)).to_track_quat('-Z','Y').to_euler()
        obj['local_eye_ft']=eye
        obj['local_target_ft']=look
        evidence(obj,refs)
        if name=='North entrance':self.scene.camera=obj
        return obj

    def shots(self):
        self.shot('North entrance',(-18,275,6.5),(0,205,14.4),30,'PW-N97 W-416 W-415 F-52')
        self.shot('North elevation',(-126,450,17),(-8,197,15),32,'PW-N97 W-416')
        self.shot('West front',(-232,271,11),(-120,121,15),25,'T-261 W-416')
        self.shot('Roof',(-395,546,413),(0,0,17),43,'M1 AP-152')
        self.shot('Guardians',(0,200,6.3),(11.4,187,5),25,'W-432')
        self.shot('Main aisle',(1,144,6.7),(0,34,9),26,'D1-1091 D1-Floor AP-152')
        self.shot('Greek court',(-4,42,5.9),(10,13,5.4),27,'F-137 D1-1091 NUT')
        self.shot('Skidegate',(-38,167,6.8),(-40,184,4.9),20,'T-256 W-427')
        self.shot('Casts',(37,-16,6.1),(63,-26,6.3),22,'AP-152 W-429')
        self.shot('Games',(-19,-56,6.1),(-27,-65,3.45),28,'W-425 D1-1092')
        self.shot('East gallery',(108,78,23),(121,64,22.4),23,'T-259 D1-1093')
        self.shot('North gallery',(9,164,23.4),(-2,184,23),22,'D1-Gallery F-53')
        self.shot('Overlook',(77,64,23.4),(-11,-11,9),25,'AP-152 D1-Gallery')
        self.shot('Ward’s mammoth',(2,-157,25.4),(8,-178,26.8),22,'DC-238 T-258')
        self.shot('Devil fish',(-29,-184.4,23.15),(-2,-183.5,29.15),29,'AP-154 DC-238')
        self.shot('South court',(0,-84,6.2),(-19,-112,4),24,'D1-Floor-S F-59')
        # One uncut 36-second forward move. Keep the still cameras independent.
        dolly=self.shot('Aisle walk',(0,202,5.6),(0,48,10),26,'D1-1091 D1-Floor F-137')
        self.scene.frame_end=865
        for frame,y in ((1,202),(865,58)):
            dolly.location.y=y*FT
            dolly.keyframe_insert(data_path='location',index=1,frame=frame)
        for curve in dolly.animation_data.action.fcurves:
            for point in curve.keyframe_points:point.interpolation='LINEAR'
        self.scene.frame_set(1)
        for screen in bpy.data.screens:
            for area in screen.areas:
                if area.type!='VIEW_3D':continue
                v=area.spaces.active
                v.overlay.show_overlays=False
                v.shading.color_type='MATERIAL'
                v.clip_end=3500
                v.region_3d.view_perspective='CAMERA'


def main():
    parser=argparse.ArgumentParser(description=__doc__)
    parser.add_argument('--out',required=True,type=Path)
    parser.add_argument('--fast',action='store_true')
    parser.add_argument('--glb',action='store_true')
    parser.add_argument('--night',action='store_true')
    opts=parser.parse_args(sys.argv[sys.argv.index('--')+1:])
    if not bpy.app.background:parser.error('Use a fresh Blender background process.')
    folder=opts.out.resolve()
    folder.mkdir(exist_ok=True,parents=True)
    stem='Anthropology'+('-light' if opts.fast else '')+('-night' if opts.night else '')
    for ext in (['.blend','.glb'] if opts.glb else ['.blend']):
        if (folder/(stem+ext)).exists():raise FileExistsError(folder/(stem+ext))
    bpy.ops.wm.read_factory_settings(use_empty=True)
    s=Study(opts)
    for module in [envelope,hall,courts,upper,mammoth]:
        module.build(s)
    hall.extras(s)
    s.stage()
    s.shots()
    bpy.context.view_layer.update()
    print('Built',len(s.scene.objects),'objects',len(s.prototypes),'linked prototypes')
    bpy.context.preferences.filepaths.save_version=0
    bpy.ops.wm.save_as_mainfile(filepath=str(folder/(stem+'.blend')),compress=True)
    if opts.glb:
        shots = [dict(name=cam.data.name, eye=list(cam['local_eye_ft']),
                      target=list(cam['local_target_ft']), mm=cam.data.lens,
                      records=cam['evidence'].split()) for cam in s.layers[CAM].objects]
        (folder/(stem+'-views.json')).write_text(json.dumps(shots,ensure_ascii=False,indent=2))
        for ob in s.scene.objects:
            ob.select_set(ob==s.root or (ob.type in {'MESH','FONT'} and ob.name not in s.layers[STAGE].objects))
        bpy.ops.export_scene.gltf(filepath=str(folder/(stem+'.glb')),export_format='GLB',use_selection=True,
             export_extras=True,export_apply=True,export_yup=True,export_cameras=False,export_lights=False)


if __name__=='__main__':main()
