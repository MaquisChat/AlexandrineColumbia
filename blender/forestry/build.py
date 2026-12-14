"""Build the Chicago 1893 Forestry study. Run with Blender in background mode."""

import argparse
import json
import sys
from math import cos, pi, sin, isfinite
from pathlib import Path

import bpy
from mathutils import Vector

BASE = Path(__file__).resolve().parent
sys.path[:0] = [str(BASE), str(BASE.parent / 'administration')]
from masonry import Part
import finish
import timber
import exhibits
from wood import finishes

FT = 0.3048
ANGLE = 0.6060275645612475
ORIGIN = (1126.86, -2002.16, 0)
SOURCES = {v['id']: v for v in json.loads((BASE / 'sources.json').read_text())}
STAGE = '10 • Plaza and daylight'
CAM = '12 • Views'
LIGHT = '11 • Interior fill'


def evidence(obj, refs):
    for k in refs.split():
        assert k in SOURCES, k
    obj['evidence'] = refs
    obj['archive_url'] = SOURCES[refs.split()[0]]['record']


class Study:
    def __init__(self, args):
        self.fast, self.night = args.fast, args.night
        scene = self.scene = bpy.context.scene
        scene.name = 'Jackson Park · Forestry Building'
        scene.unit_settings.system = 'METRIC'
        scene.render.engine = 'CYCLES'
        scene.cycles.samples = 48
        scene.cycles.max_bounces = 5
        scene.cycles.diffuse_bounces = 3
        scene.cycles.transparent_max_bounces = 12
        scene.cycles.use_denoising = False
        scene.cycles.sample_clamp_indirect = 4
        scene.render.resolution_x = 1800
        scene.render.resolution_y = 1200
        scene.render.resolution_percentage = 100
        scene.render.image_settings.file_format = 'PNG'
        scene.render.fps = 24
        scene.view_settings.view_transform = 'AgX'
        scene.view_settings.look = 'AgX - Medium High Contrast'
        scene.view_settings.exposure = 0.16 if self.night else -0.1
        finish.daylight(scene, self.night)
        self.mat = finishes(self.fast, self.night)
        self.layers, self.prototypes = {}, {}
        self.root = self.add('00 • Registration', 'Forestry | Site anchor', None)
        self.root.location = Vector(ORIGIN) * FT
        self.root.rotation_euler.z = ANGLE
        self.root['id'] = 'coh.Forestry'
        self.root['light_tier'] = self.fast
        self.root['context_shift'] = '12 feet east along local X from the approximate Study 18 center.'
        self.root['placement_feet'] = ORIGIN
        self.root['plan_feet'] = [208, 528, 16]
        self.root['axes'] = 'Local +Y to the north entry, +X east, +Z up. Units are metres.'
        self.root['interpretation'] = (
            'Exhibition architecture, summer 1893. See Forestry Research.md in Text Editor.'
        )
        self.root['source_records'] = json.dumps({k: v['record'] for k, v in SOURCES.items()})
        for f in ['Research.md', 'sources.json']:
            txt = bpy.data.texts.new('Forestry ' + f)
            txt.write((BASE / f).read_text())
            txt.use_fake_user = True
        face = Path('/usr/share/fonts/truetype/liberation/LiberationSerif-Bold.ttf')
        self.face = None
        if face.exists():
            self.face = bpy.data.fonts.load(str(face))
            self.face.pack()

    def add(self, layer, name, data):
        if layer not in self.layers:
            c = bpy.data.collections.new(layer)
            self.scene.collection.children.link(c)
            self.layers[layer] = c
        obj = bpy.data.objects.new(name, data)
        self.layers[layer].objects.link(obj)
        if hasattr(self, 'root'):
            obj.parent = self.root
        return obj

    def part(self, layer, name, func, refs, x=0, y=0, z=0, a=0, tilt=0, flip=False, scale=(1, 1, 1), note=''):
        key = (layer, name, flip)
        if key not in self.prototypes:
            g = Part(self.fast)
            func(g.at(mirror=flip))
            pts, faces, materials, smooth = g.data
            assert faces and all(isfinite(q) for p in pts for q in p), name
            mesh = bpy.data.meshes.new(name)
            mesh.from_pydata([tuple(v * FT for v in p) for p in pts], [], faces)
            slots = {m: i for i, m in enumerate(dict.fromkeys(materials))}
            for m in slots:
                mesh.materials.append(self.mat[m])
            mesh.polygons.foreach_set('material_index', [slots[m] for m in materials])
            mesh.polygons.foreach_set('use_smooth', smooth)
            if mesh.validate(verbose=True):
                raise ValueError(name)
            mesh.update()
            self.prototypes[key] = mesh
        obj = self.add(layer, name, self.prototypes[key])
        obj.location = Vector((cos(a) * x - sin(a) * y, sin(a) * x + cos(a) * y, z)) * FT
        obj.rotation_euler.z = a + tilt
        obj.scale = scale
        evidence(obj, refs)
        if note:
            obj['interpretation'] = note
        return obj

    def sign(self, layer, text, x, y, z, size, angle, material, refs):
        curve = bpy.data.curves.new(text, 'FONT')
        if self.face:
            curve.font = self.face
        curve.body = text
        curve.size = size * FT
        curve.align_x = 'CENTER'
        curve.align_y = 'CENTER'
        curve.resolution_u = 2 if self.fast else 5
        curve.extrude = 0.0019
        curve.materials.append(self.mat[material])
        obj = self.add(layer, 'Type · ' + text, curve)
        obj.location = Vector((x, y, z)) * FT
        obj.rotation_euler = (pi / 2, 0, angle)
        evidence(obj, refs)
        return obj

    def stage(self):
        """Standalone forecourt. Objects in this layer are omitted in GLB."""

        def green(g):
            g.box('grass', 0, 0, -0.63, 4800, 4800, 0.46)
            g.box('square', 0, 0, -0.48, 308, 588, 0.44)
            g.box('square', 0, 339, -0.62, 4200, 34, 0.56)
            g.box('square', 129, 0, -0.62, 50, 4200, 0.54)
            g.box('square', 0, 359, -0.61, 34, 212, 0.56)
            for t in (-1, 1):
                g.box('grass', 82 * t, 303, -0.11, 123, 33, 0.28)
                g.box('limestone', 82 * t, 286, -0.09, 123.7, 0.64, 0.61)
                for i in range(12):
                    x = t * (21 + 11.1 * i)
                    g.cyl('steel', x, 286, 0.51, 0.057, 1.84, 8)
                    if i < 11:
                        g.chain(
                            'oak',
                            [(x + t * j * 1.11, 286, 2.1 - 0.23 * sin(pi * j / 10)) for j in range(11)],
                            0.037,
                            4,
                        )

        def standard(g):
            g.lathe(
                'steel',
                0,
                0,
                [
                    (1.27, 0),
                    (1.27, 0.64),
                    (0.72, 0.97),
                    (0.75, 1.31),
                    (0.42, 3),
                    (0.48, 3.36),
                    (0.33, 3.63),
                    (0.18, 13.4),
                    (0.46, 13.71),
                    (0.42, 14.43),
                ],
                16,
            )
            for z in (1.59, 3.36, 5.75, 12.45):
                g.cyl('brass', 0, 0, z, 0.54, 0.16, 12)
            g.oval('light', 0, 0, 15.21, 0.76, 0.76, 1.14, 12)
            g.lathe('steel', 0, 0, [(0.98, 15.81), (1.03, 16.1), (0.31, 16.67), (0.16, 17)], 12)
            g.oval('warmgold', 0, 0, 17.17, 0.22, 0.22, 0.39, 10)

        self.part(
            STAGE,
            'Lawn and forecourt',
            green,
            'COL-FOR CHI-FOR',
            note='Standalone setting only. Street furniture positions inferred.',
        )
        for x in (-73, -38, 38, 73):
            self.part(STAGE, 'North lamp', standard, 'COL-FOR RM-N45', x, 278)
        for y in (-224, -110, 7, 110, 224):
            self.part(STAGE, 'East lamp', standard, 'PW-N98', 121, y)
        sun = bpy.data.lights.new('Summer sunlight', 'SUN')
        sun.energy = 0.12 if self.night else 3.22
        sun.color = (0.53, 0.71, 1) if self.night else (1, 0.91, 0.76)
        sun.angle = 0.09
        self.add(STAGE, 'Sunlight', sun).rotation_euler = (
            Vector((-0.88, -0.58, -1)).to_track_quat('-Z', 'Y').to_euler()
        )

        def fill(x, y, z, w, h, energy):
            lt = bpy.data.lights.new('Bounce', 'AREA')
            lt.shape = 'RECTANGLE'
            lt.size = w * FT
            lt.size_y = h * FT
            lt.energy = energy * (0.71 if self.night else 1)
            lt.color = (1, 0.63, 0.35) if self.night else (1, 0.91, 0.82)
            ob = self.add(LIGHT, 'Photographic fill', lt)
            ob.location = Vector((x, y, z)) * FT
            ob['interpretation'] = 'Studio light, outside the historical inventory.'

        for y in range(-160, 161, 80):
            fill(0, y, 39, 74, 78, 3600)
            for t in (-1, 1):
                fill(64 * t, y, 26.7, 41, 75, 2060)
        for t in (-1, 1):
            for x in (-56, 0, 56):
                fill(x, 221 * t, 26, 52, 37, 1720)

    def shot(self, name, eye, look, mm, refs):
        cam = bpy.data.cameras.new(name)
        cam.lens = mm
        cam.clip_start = 0.04
        cam.clip_end = 1500
        obj = self.add(CAM, 'Forestry · ' + name, cam)
        obj.location = Vector(eye) * FT
        obj.rotation_euler = (Vector(look) - Vector(eye)).to_track_quat('-Z', 'Y').to_euler()
        obj['local_eye_ft'] = eye
        obj['local_target_ft'] = look
        evidence(obj, refs)
        if name == 'North entrance':
            self.scene.camera = obj
        return obj

    def shots(self):
        self.shot('North entrance', (-129, 448, 10), (-6, 219, 23.1), 32, 'RM-N45 CHI-FOR')
        self.shot('North elevation', (-6, 517, 11), (0, 258, 24), 38, 'COL-FOR RM-N45')
        self.shot('Portico', (-94, 283, 6), (-99, 205, 10), 21, 'RM-N45 D1-1107')
        self.shot('Trunks', (124, 31, 6), (104, 23, 9.4), 25, 'PI-240 RM-N45')
        self.shot('Vestibule', (82, 2, 6), (39, 0, 8.7), 27, 'T-283 D1-1108')
        self.shot('Lakeshore', (303, -384, 17), (91, 28, 16), 26, 'PW-N98')
        self.shot('Ridge', (459, 615, 402), (0, 0, 16), 44, 'M1 RM-N45 COL-FOR W-184')
        self.shot('Timber hall', (-1, 221, 6), (0, 69, 11), 26, 'W-184 D1-1108')
        self.shot('Trusses', (0, -92, 18), (22, 50, 37), 23, 'W-184 SH-317')
        dolly = self.shot('North aisle walk', (0, 257, 5.63), (0, 81, 13), 27, 'D1-1108 NUT-42 W-184')
        self.scene.frame_end = 1441
        for frame, y in ((1, 257), (1441, 17)):
            dolly.location.y = y * FT
            dolly.keyframe_insert(data_path='location', index=1, frame=frame)
        for curve in dolly.animation_data.action.fcurves:
            for point in curve.keyframe_points:
                point.interpolation = 'LINEAR'
        self.scene.frame_set(1)
        for screen in bpy.data.screens:
            for area in screen.areas:
                if area.type != 'VIEW_3D':
                    continue
                v = area.spaces.active
                v.overlay.show_overlays = False
                v.shading.color_type = 'MATERIAL'
                v.clip_end = 3500
                v.region_3d.view_perspective = 'CAMERA'


def main():
    parser = argparse.ArgumentParser(description=__doc__)
    parser.add_argument('--out', required=True, type=Path)
    parser.add_argument('--fast', action='store_true')
    parser.add_argument('--glb', action='store_true')
    parser.add_argument('--night', action='store_true')
    opts = parser.parse_args(sys.argv[sys.argv.index('--') + 1 :])
    if not bpy.app.background:
        parser.error('Use a fresh Blender background process.')
    folder = opts.out.resolve()
    folder.mkdir(exist_ok=True, parents=True)
    stem = 'Forestry' + ('-light' if opts.fast else '') + ('-night' if opts.night else '')
    for ext in ['.blend', '.glb'] if opts.glb else ['.blend']:
        if (folder / (stem + ext)).exists():
            raise FileExistsError(folder / (stem + ext))
    bpy.ops.wm.read_factory_settings(use_empty=True)
    s = Study(opts)
    timber.build(s)
    exhibits.build(s)
    s.stage()
    s.shots()
    bpy.context.view_layer.update()
    print('Built', len(s.scene.objects), 'objects', len(s.prototypes), 'linked prototypes')
    bpy.context.preferences.filepaths.save_version = 0
    bpy.ops.wm.save_as_mainfile(filepath=str(folder / (stem + '.blend')), compress=True)
    if opts.glb:
        shots = [
            dict(
                name=cam.data.name,
                eye=list(cam['local_eye_ft']),
                target=list(cam['local_target_ft']),
                mm=cam.data.lens,
                records=cam['evidence'].split(),
            )
            for cam in s.layers[CAM].objects
        ]
        (folder / (stem + '-views.json')).write_text(json.dumps(shots, ensure_ascii=False, indent=2))
        for ob in s.scene.objects:
            ob.select_set(
                ob == s.root or (ob.type in {'MESH', 'FONT'} and ob.name not in s.layers[STAGE].objects)
            )
        bpy.ops.export_scene.gltf(
            filepath=str(folder / (stem + '.glb')),
            export_format='GLB',
            use_selection=True,
            export_extras=True,
            export_apply=True,
            export_yup=True,
            export_cameras=False,
            export_lights=False,
        )


if __name__ == '__main__':
    main()
