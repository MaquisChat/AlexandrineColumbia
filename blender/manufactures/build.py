"""Build the Chicago 1893 Manufactures study. Run with Blender in background mode."""

import argparse
import json
import sys
from math import cos, isfinite, pi, sin
from pathlib import Path

import bpy
from mathutils import Vector

BASE = Path(__file__).resolve().parent
sys.path[:0] = [str(BASE), str(BASE.parent / 'administration')]
import chime
import deck
import facade
import finish
import gallery
import roof
import visitors
from finishes import finishes
from masonry import Part

import exhibits

FT = 0.3048
ANGLE = 0.0
ORIGIN = (65, 1138.5, 0)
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
        scene.name = 'Jackson Park · Manufactures Building'
        scene.unit_settings.system = 'METRIC'
        scene.render.engine = 'CYCLES'
        scene.cycles.samples = 48
        scene.cycles.max_bounces = 5
        scene.cycles.diffuse_bounces = 3
        scene.cycles.transparent_max_bounces = 12
        scene.cycles.use_denoising = False
        scene.cycles.sample_clamp_indirect = 4
        scene.render.resolution_x = 1800
        scene.render.resolution_y = 1012
        scene.render.resolution_percentage = 100
        scene.render.image_settings.file_format = 'PNG'
        scene.render.fps = 24
        scene.view_settings.view_transform = 'AgX'
        scene.view_settings.look = 'AgX - Medium High Contrast'
        scene.view_settings.exposure = 0.18 if self.night else -0.28
        finish.daylight(scene, self.night)
        self.mat = finishes(self.fast, self.night)
        self.layers, self.prototypes = {}, {}
        self.root = self.add('00 • Registration', 'Manufactures | Site anchor', None)
        self.root.location = Vector(ORIGIN) * FT
        self.root.rotation_euler.z = ANGLE
        self.root['id'] = 'coh.Manufactures'
        self.root['light_tier'] = self.fast
        self.root['night_study'] = self.night
        self.root['central_hall_feet'] = [380, 1280]
        self.root['placement_feet'] = ORIGIN
        self.root['plan_feet'] = [787, 1687]
        self.root['axes'] = 'Local +Y to the north entry, +X east, +Z up. Units are metres.'
        self.root['interpretation'] = (
            'Exhibition architecture, summer 1893. See Manufactures Research.md in Text Editor.'
        )
        self.root['source_records'] = json.dumps({k: v['record'] for k, v in SOURCES.items()})
        for f in ['Research.md', 'sources.json']:
            txt = bpy.data.texts.new('Manufactures ' + f)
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

    def part(
        self,
        layer,
        name,
        func,
        refs,
        x=0,
        y=0,
        z=0,
        a=0,
        tilt=0,
        flip=False,
        scale=(1, 1, 1),
        note='',
    ):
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
            g.box('grass', 0, 0, -2, 11800, 11800, 0.55)
            g.box('square', 0, 0, -1.4, 912, 1848, 1.34)
            g.box('square', 0, 0, -1.43, 1038, 94, 1.34)
            g.box('square', 0, 0, -1.43, 100, 1932, 1.34)
            g.box('lake', 3050, 0, -1.41, 5062, 10900, 0.28)
            g.box('lake', -814, 0, -1.4, 590, 1800, 0.31)
            g.box('lake', 0, -1240, -1.4, 1150, 548, 0.31)
            # Broad esplanades around the local silhouette. Omitted in the fair.
            g.box('square', 0, 0, -1.36, 1038, 1932, 1.14)
            for side in (-1, 1):
                for y in (-913, 913):
                    g.box('grass', side * 235, y, -0.07, 324, 14, 0.09)
                    g.box('limestone', side * 235, y, -0.03, 325, 14.9, 0.04)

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
            g.lathe(
                'steel',
                0,
                0,
                [(0.98, 15.81), (1.03, 16.1), (0.31, 16.67), (0.16, 17)],
                12,
            )
            g.oval('warmgold', 0, 0, 17.17, 0.22, 0.22, 0.39, 10)

        self.part(
            STAGE,
            'Esplanade',
            green,
            'M1 OV-021 P2-003',
            note='Simplified setting for the standalone study only.',
        )
        for side in (-1, 1):
            for x in (-396, -290, -184, -77, 77, 184, 290, 396):
                self.part(
                    STAGE,
                    'Promenade standard',
                    standard,
                    'P2-003 OV-021',
                    x,
                    895 * side,
                )
            for y in range(-816, 817, 96):
                self.part(STAGE, 'Lakeside standard', standard, 'P2-003 OV-021', 436 * side, y)
        sun = bpy.data.lights.new('Summer sunlight', 'SUN')
        sun.energy = 0.12 if self.night else 3.22
        sun.color = (0.53, 0.71, 1) if self.night else (1, 0.91, 0.76)
        sun.angle = 0.054
        self.add(STAGE, 'Sunlight', sun).rotation_euler = (
            Vector((0.72, 0.76, -1.06)).to_track_quat('-Z', 'Y').to_euler()
        )

        def fill(x, y, z, w, h, energy):
            lt = bpy.data.lights.new('Bounce', 'AREA')
            lt.shape = 'RECTANGLE'
            lt.size = w * FT
            lt.size_y = h * FT
            lt.energy = energy * (0.095 if self.night else 0.44)
            lt.color = (1, 0.63, 0.35) if self.night else (1, 0.938, 0.897)
            ob = self.add(LIGHT, 'Photographic fill', lt)
            ob.location = Vector((x, y, z)) * FT
            ob['interpretation'] = 'Studio light, outside the historical inventory.'

        for y in range(-560, 561, 140):
            fill(0, y, 159, 206, 135, 64800)
            for t in (-1, 1):
                fill(t * 137, y, 99, 84, 138, 21500)
        for y in range(-770, 771, 110):
            for t in (-1, 1):
                fill(t * 286, y, 58, 174, 109, 22400)
                fill(t * 281, y, 24, 162, 109, 8600)
        for t in (-1, 1):
            fill(0, t * 729, 55, 374, 164, 81000)
        if self.night:
            for y in (-400, -200, 0, 200, 400):
                fill(0, y, 136, 51, 51, 48000)
        for x in (-21, 21):
            fill(x, 400, 230.4, 15, 29, 3500 if self.night else 2900)
        # The red plush room has its own ceiling below the hall lights.
        fill(57, -125, 18, 23, 12, 5200 if self.night else 2300)

    def view(self, name, eye, look, mm, refs, shift=0):
        cam = bpy.data.cameras.new(name)
        cam.lens = mm
        cam.clip_start = 0.04
        cam.clip_end = 5600
        cam.sensor_width = 36
        cam.shift_y = shift
        obj = self.add(CAM, 'Manufactures · ' + name, cam)
        obj.location = Vector(eye) * FT
        obj.rotation_euler = (Vector(look) - Vector(eye)).to_track_quat('-Z', 'Y').to_euler()
        obj['local_eye_ft'] = eye
        obj['local_target_ft'] = look
        evidence(obj, refs)

        return obj

    def shots(self, stops):
        self.view('South portal', (-125, -1129, 13), (0, -833, 67), 30, 'P2-003 P2-005 D1-224')
        self.view('Above the hall', (-1270, -1620, 884), (0, -120, 70), 37, 'BC-001 M1 D1-224')
        self.view(
            'Avenue from above',
            (1.8, -690, 47),
            (0, 32, 86),
            28,
            'ML-AVENUE D1-228 P2-007',
        )
        self.view('Esplanade', (-365, -1200, 20), (10, -843, 55), 33, 'P2-003 P2-005 BC-001')
        self.view(
            'Glass and iron',
            (-636, -839, 193),
            (-255, -192, 93),
            34,
            'P2-003 BC-001 P2-005 BF-047',
        )
        self.view(
            'South terrace',
            (-36, -542.5, 226),
            (-980, -1161.5, 75),
            55,
            'BC-026 BC-032 SH-057',
        )
        for sid, label, x, y, z, u, v, w, records in stops:
            name = 'Columbia Avenue' if label == 'Manufactures' else label
            cam = self.view(
                name,
                (x - 65, y - 1138.5, z),
                (u - 65, v - 1138.5, w),
                {'Clock tower': 19, 'Columbia Avenue': 21, 'Upper gallery': 21}.get(name, 25),
                ' '.join(records),
            )
            cam['fair_stop'] = sid
            if sid == 'S35':
                self.scene.camera = cam
        dolly = self.view(
            'Avenue dolly',
            (-11, -450, 5.8),
            (-5, -300, 34),
            23,
            'ML-AVENUE P2-010 ML-TOWER D1-228',
        )
        self.scene.frame_end = 1441
        for frame, y in ((1, -450), (1441, -84)):
            dolly.location.y = y * FT
            dolly.keyframe_insert(data_path='location', index=1, frame=frame)
        for curve in dolly.animation_data.action.fcurves:
            for point in curve.keyframe_points:
                point.interpolation = 'LINEAR'
        self.scene.frame_set(1)
        self.scene['film_notes'] = (
            'Choose Manufactures · Avenue dolly as active camera. Render frames 1 to 1440 at 24 fps. '
            'Frame 1441 is the endpoint. Clock hands track a minute from 10:10.'
        )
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
    parser.add_argument('--kit', required=True, type=Path)
    parser.add_argument('--fast', action='store_true')
    parser.add_argument('--glb', action='store_true')
    parser.add_argument('--night', action='store_true')
    opts = parser.parse_args(sys.argv[sys.argv.index('--') + 1 :])
    if not bpy.app.background:
        parser.error('Use a fresh Blender background process.')
    folder = opts.out.resolve()
    folder.mkdir(exist_ok=True, parents=True)
    stem = 'Manufactures' + ('-light' if opts.fast else '') + ('-night' if opts.night else '')
    for ext in ['.blend', '.glb', '-views.json'] if opts.glb else ['.blend']:
        if (folder / (stem + ext)).exists():
            raise FileExistsError(folder / (stem + ext))
    bpy.ops.wm.read_factory_settings(use_empty=True)
    s = Study(opts)
    for component in (facade, roof, gallery, deck, chime):
        component.build(s)
    stops = exhibits.build(s, opts.kit, evidence)
    visitors.build(s)
    s.stage()
    s.shots(stops)
    bpy.context.view_layer.update()
    print('Built', len(s.scene.objects), 'objects', len(s.prototypes), 'linked prototypes')
    bpy.context.preferences.filepaths.save_version = 0
    result = bpy.ops.wm.save_as_mainfile(filepath=str(folder / (stem + '.blend')), compress=True)
    if 'FINISHED' not in result:
        raise RuntimeError('Could not save ' + stem)
    if opts.glb:
        # Capture the initial camera poses even for the tracking shot.
        shots = [
            {
                'name': cam.data.name,
                'eye': list(cam['local_eye_ft']),
                'target': list(cam['local_target_ft']),
                'mm': cam.data.lens,
                'records': cam['evidence'].split(),
                'stop': cam.get('fair_stop'),
            }
            for cam in s.layers[CAM].objects
        ]
        (folder / (stem + '-views.json')).write_text(json.dumps(shots, ensure_ascii=False, indent=2))
        for ob in s.scene.objects:
            ob.select_set(
                ob == s.root
                or (
                    ob.type in {'MESH', 'FONT'}
                    and ob.name not in s.layers[STAGE].objects
                    and not any(c.name == '09 • Visitors' for c in ob.users_collection)
                )
            )
        result = bpy.ops.export_scene.gltf(
            filepath=str(folder / (stem + '.glb')),
            export_format='GLB',
            use_selection=True,
            export_extras=True,
            export_apply=True,
            export_yup=True,
            export_animations=False,
            export_cameras=False,
            export_lights=False,
        )
        if 'FINISHED' not in result:
            raise RuntimeError('The GLB export failed')


if __name__ == '__main__':
    main()
