"""Create the wide-shot Blender setting from context.mjs, in metric site axes."""
import sys
import json
import math
from pathlib import Path

import bpy
import numpy as np
from mathutils import Vector

FT=.3048

def configure(scene):
    scene.unit_settings.system='METRIC'
    scene.render.engine='CYCLES'
    scene.cycles.samples=5
    scene.cycles.use_denoising=False
    scene.cycles.max_bounces=2
    scene.cycles.diffuse_bounces=1
    scene.cycles.glossy_bounces=1
    scene.render.resolution_x=1008
    scene.render.resolution_y=672
    scene.render.resolution_percentage=100
    scene.render.image_settings.file_format='WEBP'
    scene.render.image_settings.quality=90
    scene.render.use_persistent_data=True
    scene.view_settings.view_transform='AgX'
    scene.view_settings.look='AgX - Medium High Contrast'
    world=bpy.data.worlds.new('Lake Michigan • afternoon')
    scene.world=world
    world.use_nodes=True
    sky=world.node_tree.nodes['Background']
    sky.inputs[0].default_value=(.60,.775,1,1)
    sky.inputs[1].default_value=.96
    light=bpy.data.lights.new('Afternoon','SUN')
    light.energy=3.4
    light.color=(1,.889,.75)
    light.angle=.14
    sun=bpy.data.objects.new('Afternoon',light)
    scene.collection.objects.link(sun)
    sun.rotation_euler=Vector((-.42,.7,-.85)).to_track_quat('-Z','Y').to_euler()

def material(name,rgb,metal=0,rough=.74,glow=0):
    m=bpy.data.materials.new(name)
    m.diffuse_color=(*rgb,1)
    m.use_nodes=True
    bs=m.node_tree.nodes['Principled BSDF']
    bs.inputs['Base Color'].default_value=m.diffuse_color
    bs.inputs['Roughness'].default_value=rough
    bs.inputs['Metallic'].default_value=metal
    if glow:
        bs.inputs['Emission Color'].default_value=m.diffuse_color
        bs.inputs['Emission Strength'].default_value=glow
    return m

def mesh_object(collection,name,verts,tri,slots,indices=None):
    me=bpy.data.meshes.new(name)
    me.vertices.add(len(verts))
    me.vertices.foreach_set('co',np.ascontiguousarray(verts,dtype=np.float32).ravel())
    me.loops.add(tri.size)
    me.loops.foreach_set('vertex_index',np.ascontiguousarray(tri,dtype=np.int32).ravel())
    me.polygons.add(len(tri))
    me.polygons.foreach_set('loop_start',np.arange(0,tri.size,3,dtype=np.int32))
    for m in slots:
        me.materials.append(m)
    if indices is not None:
        me.polygons.foreach_set('material_index',np.array(indices,dtype=np.int32))
    me.update(calc_edges=True)
    obj=bpy.data.objects.new(name,me)
    collection.objects.link(obj)
    return obj

def camera(collection,name,eye,target,fov):
    lens=bpy.data.cameras.new(name)
    lens.sensor_fit='VERTICAL'
    lens.angle_y=math.radians(fov)
    lens.clip_start=.05
    lens.clip_end=7000
    cam=bpy.data.objects.new(name,lens)
    collection.objects.link(cam)
    cam.location=Vector(eye)*FT
    cam.rotation_euler=(Vector(target)-Vector(eye)).to_track_quat('-Z','Y').to_euler()
    return cam

def setting(path):
    bpy.ops.wm.read_factory_settings(use_empty=True)
    scene=bpy.context.scene
    configure(scene)
    base=bpy.data.collections.new('00 • Fair setting')
    scene.collection.children.link(base)
    groups={}
    mats={}
    data=json.loads((path/'context.json').read_text())
    with (path/'context.bin').open('rb') as src:
        for info in data['objects']:
            key=info['group']
            name=info['mat']
            xyz=np.fromfile(src,dtype='<f4',count=info['vertices']*3).reshape(-1,3)
            idx=np.fromfile(src,dtype='<i4',count=info['triangles']*3).reshape(-1,3)
            if key not in groups:
                groups[key]=bpy.data.collections.new(key)
                groups[key]['sources']=json.dumps(info['refs'])
                base.children.link(groups[key])
            if name not in mats:
                mats[name]=material('Site · '+name,info['color'],
                                    .5 if name in ('gold','gilt','bronze') else 0,
                                    .23 if name in ('glaze','water','skylight') else .73)
            mesh_object(groups[key],key+' · '+name,xyz,idx,[mats[name]])
        assert not src.read(1)
    bpy.context.preferences.filepaths.save_version=0
    bpy.ops.wm.save_as_mainfile(filepath=str(path/'Setting.blend'),compress=True)

if __name__=='__main__':
    setting(Path(sys.argv[sys.argv.index('--')+1]).resolve())
