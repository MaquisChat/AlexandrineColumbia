"""Render the architecture cameras. Run with Blender 4.3 in background mode."""
import bpy
import sys
import argparse
from pathlib import Path
import subprocess

parser=argparse.ArgumentParser()
parser.add_argument('output',type=Path)
parser.add_argument('--width',type=int,default=960)
parser.add_argument('--samples',type=int,default=5)
parser.add_argument('--only',nargs='+')
parser.add_argument('--oidn',action='store_true',help='Use an external Open Image Denoise pass on Blender builds without denoising.')
args=parser.parse_args(sys.argv[sys.argv.index('--')+1:])
dest=args.output.resolve()
dest.mkdir(parents=True,exist_ok=True)
scene=bpy.context.scene
scene.cycles.samples=args.samples
scene.cycles.use_denoising=not args.oidn
scene.render.resolution_x=args.width
scene.render.resolution_y=args.width*2//3
scene.render.resolution_percentage=100
scene.render.use_persistent_data=True
scene.view_layers[0].cycles.denoising_store_passes=args.oidn
scene.render.image_settings.quality=89
shots=[obj for obj in scene.objects if obj.type=='CAMERA' and obj.name.startswith('B-')]
if args.only:
    shots=[bpy.data.objects[n] for n in args.only]
for camera in shots:
    scene.camera=camera
    path=dest/(camera.name+'.webp')
    scene.render.image_settings.file_format='WEBP'
    scene.render.filepath=str(path)
    if args.oidn:
        scene.render.image_settings.file_format='OPEN_EXR_MULTILAYER'
        scene.render.image_settings.color_depth='32'
        scene.render.image_settings.exr_codec='NONE'
        raw=dest/(camera.name+'.exr')
        rgb=dest/(camera.name+'-result.exr')
        scene.render.filepath=str(raw)
    bpy.ops.render.render(write_still=True)
    if args.oidn:
        subprocess.run(['python',str(Path(__file__).with_name('denoise.py')),str(raw),str(rgb)],check=True)
        im=bpy.data.images.load(str(rgb))
        scene.render.image_settings.file_format='WEBP'
        im.save_render(str(path),scene=scene)
        bpy.data.images.remove(im)
        raw.unlink()
        rgb.unlink()
    print('Rendered',camera.name,flush=True)
