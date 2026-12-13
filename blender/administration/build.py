"""Build in a fresh background Blender process. See README for the CLI."""

import argparse
import json
import sys
from math import cos, isfinite, pi, radians, sin
from pathlib import Path

import bpy
from mathutils import Vector

BASE = Path(__file__).resolve().parent
sys.path.insert(0, str(BASE))
import crown
import finish
import front
import monument
import rotunda
import sculpture
import square
import treasury
from masonry import Part

FT = 0.3048
CENTER = (-1050, 0, 0)
HALF = pi / 2
SOURCES = {entry['id']: entry for entry in json.loads((BASE / 'sources.json').read_text(encoding="utf8"))}


def pos(x, y, z):
    return Vector((FT * (x + CENTER[0]), FT * y, FT * z))


def rotate(a, x, y):
    return cos(a) * x - sin(a) * y, sin(a) * x + cos(a) * y


class Study:
    def __init__(self, options):
        self.fast = options.fast
        self.night = options.night
        self.scene = bpy.context.scene
        self.scene.name = '1893   /   Administration Building'
        self.scene.unit_settings.system = 'METRIC'
        self.scene.unit_settings.length_unit = 'METERS'
        self.scene.unit_settings.scale_length = 1
        self.scene.render.engine = 'CYCLES'
        self.scene.cycles.samples = options.samples
        self.scene.cycles.use_denoising = False  # Works on distributions built without OIDN.
        self.scene.cycles.max_bounces = 5
        self.scene.cycles.diffuse_bounces = 3
        self.scene.cycles.sample_clamp_indirect = 4
        self.scene.cycles.use_adaptive_sampling = True
        self.scene.cycles.adaptive_threshold = 0.045
        self.scene.render.resolution_percentage = 100
        self.scene.render.resolution_x = options.width
        self.scene.render.resolution_y = int(options.width * 2 / 3)
        self.scene.render.fps = 24
        self.scene.render.image_settings.file_format = 'PNG'
        self.scene.render.image_settings.color_depth = '8'
        self.scene.render.image_settings.color_mode = 'RGB'
        self.scene.view_settings.view_transform = 'AgX'
        self.scene.view_settings.look = 'AgX - Medium High Contrast'
        self.scene.view_settings.exposure = 0.34 if self.night else -0.32
        self.mat = finish.materials(self.fast, self.night)
        finish.daylight(self.scene, self.night)
        self.collections = {}
        self.prototypes = {}
        self.cameras = {}
        self.root = bpy.data.objects.new('Administration | Court anchor', None)
        self.layer('00   •   Registration').objects.link(self.root)
        self.root.location = pos(0, 0, 0)
        self.root.empty_display_size = 1
        self.root['id'] = 'coh.Administration'
        self.root['source_revision'] = 16
        self.root['center_feet'] = list(CENTER)
        self.root['axes'] = 'E +X, N +Y, up +Z. Blender meters.'
        self.root['height_feet'] = 220
        self.root['notes'] = 'Architectural study 01. See Research.md and sources.json in the Text Editor.'
        self.root['source_records'] = json.dumps({k: v['record'] for k, v in SOURCES.items()})
        for name in ['Research.md', 'sources.json']:
            bpy.data.texts.new(name).write((BASE / name).read_text(encoding="utf8"))
        for text in bpy.data.texts:
            text.use_fake_user = True

    def layer(self, name):
        if name not in self.collections:
            c = bpy.data.collections.new(name)
            self.scene.collection.children.link(c)
            self.collections[name] = c
        return self.collections[name]

    def part(self, layer, name, func, refs, x=0, y=0, z=0, a=0, tilt=0, flip=False, scale=(1, 1, 1), note=''):
        """Repeat modules as linked data with independent editable transforms."""
        key = (name, flip)
        if key not in self.prototypes:
            g = Part(self.fast)
            func(g.at(mirror=flip))
            pts, faces, materials, smooth = g.data
            assert all(isfinite(v) for p in pts for v in p), name
            mesh = bpy.data.meshes.new(name + (' | reflected' if flip else ''))
            mesh.from_pydata([(x * FT, y * FT, z * FT) for x, y, z in pts], [], faces)
            slots = {m: i for i, m in enumerate(dict.fromkeys(materials))}
            for m in slots:
                mesh.materials.append(self.mat[m])
            mesh.polygons.foreach_set('material_index', [slots[m] for m in materials])
            mesh.polygons.foreach_set('use_smooth', smooth)
            if mesh.validate(verbose=True):
                raise ValueError('Invalid mesh in ' + name)
            mesh.update()
            self.prototypes[key] = mesh
        obj = bpy.data.objects.new(name, self.prototypes[key])
        self.layer(layer).objects.link(obj)
        obj.parent = self.root
        obj.location = Vector((*rotate(a, x, y), z)) * FT
        obj.rotation_euler[2] = a + tilt
        obj.scale = scale
        obj['evidence'] = refs
        obj['archive_url'] = SOURCES[refs.split()[0]]['record']
        assert all(r in SOURCES for r in refs.split()), refs
        if note:
            obj['interpretation'] = note
        return obj

    def architecture(self):
        a1 = '01   •   Office pavilions'
        a2 = '02   •   Entrances and glass'
        a3 = '03   •   Ionic colonnade'
        a4 = '04   •   Dome and lantern'
        a5 = '05   •   Rotunda'
        a6 = '06   •   Sculptural studies'
        a7 = '07   •   East monument'
        a8 = '08   •   Coin exhibit'
        a9 = '09   •   Forecourt and furniture'
        p = self.part
        for i in range(4):
            a = -HALF + i * HALF
            p(a1, 'Pavilion', front.pavilion, 'D1-193 BC-026', 88, 88, a=a)
            for s in (-1, 1):
                p(a1, 'Office window pair', front.windows, 'SH-033 BC-026 AF-ADMIN', s * 88, 130, a=a)
            p(a2, 'Recess and coffered vault', front.surround, 'A1 D1-193 BF-095', a=a)
            p(a2, 'Doors and transoms', rotunda.screen, 'PW-N116 A1 BF-095', a=a)
            p(a3, 'Long face and belvedere', crown.colonnade, 'SH-033 BF-131 BC-026 DC-N87 AF-ADMIN', a=a)
            p(a5, 'Office loggia', rotunda.loggia, 'PW-N116 D1-193', a=a + pi / 4)
            p(a5, 'Paved passages', rotunda.floor, 'WI-084', a=a)
            for u in (-30, 30):
                p(a9, 'Cast iron settee', square.settee, 'WI-084 A1', u, 121, a=a)
                p(a9, 'Bronze standard', square.lamp, 'A1', u, 131, a=a)
            for t in (-1, 1):
                p(a5, 'Interior lamp', rotunda.chandelier, 'PW-N116', t * 19.42, 55, a=a + pi / 4)
            for s in (-1, 1):
                p(a6, 'Winged relief', sculpture.victory, 'A1 BF-095', 16.8 * s, 98.13, 33, a=a, flip=s > 0)
                p(
                    a6,
                    'Trumpeting angel',
                    sculpture.trumpet,
                    'DC-N87 WI-087',
                    s * 55.3,
                    83,
                    118,
                    a=a,
                    flip=s < 0,
                    note='Repeated study of a single group',
                )
                p(a9, 'Bronze standard', square.lamp, 'A1', s * 64, 149, a=a)
                p(
                    a9,
                    '44 star flag',
                    square.standard,
                    'P2-023',
                    s * 118,
                    137,
                    a=a,
                    tilt=1.31 + 0.05 * s - a,
                    note='Illustrative flag pattern and direction',
                )
            for j, k in [(47, 129), (129, 129), (129, 47)]:
                p(
                    a6,
                    'Pavilion crown',
                    sculpture.roof,
                    'BC-026 D1-203',
                    j,
                    k,
                    66.5,
                    a=a,
                    tilt=(0 if j < 100 else -pi / 4 if k > 100 else -pi / 2),
                    note='One provisional sculptural design repeated at the twelve corners',
                )
        for s in (-1, 1):
            label = 'Water controlled' if s > 0 else 'Water uncontrolled'
            p(
                a6,
                label,
                lambda g, controlled=s > 0: sculpture.water(g, controlled=controlled),
                'A1 WI-080 D1-203',
                39.2 * s,
                107,
                12.2,
                a=-HALF,
                flip=s > 0,
                scale=(1, 1, 34 / 29.97),
            )
        p(
            a7,
            'Columbus · east portal',
            monument.monument,
            'A1 PW-N80 WI-088',
            0,
            133,
            0,
            a=-HALF,
            flip=True,
            note='Sculptural approximation after Mary T. Lawrence',
        )
        p(a3, 'Upper terraces', crown.podium, 'SH-033 WI-081')
        p(a4, 'Octagonal drum', crown.drum, 'SH-033 BF-131')
        p(a4, 'Glazed crown', crown.lantern, 'SH-033 N1 D1-193')
        for i in range(8):
            p(a4, 'Three oculi', crown.drum_face, 'SH-033', a=i * pi / 4)
            p(a4, 'Chased roof and ribs', crown.panel, 'SH-033 N1 WI-081', a=i * pi / 4)
            p(a5, 'Arch and tablet', rotunda.arcade, 'PW-N116 SH-032 WI-087', a=i * pi / 4)
        for i in range(24):
            p(
                a5,
                'Inner dome panel',
                rotunda.coffer,
                'D1-193 BF-131',
                a=i * pi / 12,
                note='Geometric panels reserve the unverified fresco fields',
            )
        for i in range(32):
            p(a5, 'Clerestory', rotunda.upper_light, 'D1-193', a=i * pi / 16)
        p(a5, 'Gallery', rotunda.balcony, 'WI-083 D1-193')
        p(a5, 'Eye and lightwell', rotunda.eye, 'D1-193')
        p(a5, 'Mosaic', rotunda.paving, 'WI-084', note='Geometric pavement pattern is provisional')
        p(
            a8,
            'Souvenir half dollars',
            treasury.treasury,
            'PW-N116',
            note='Removable exhibition installation. Dimensions estimated from the guards.',
        )
        if not self.fast:
            p(a9, 'Court paving', lambda g: g.box('square', 0, 0, -0.74, 3200, 3200, 0.67), 'P2-023')
            self.inscription(a2)

    def inscription(self, layer):
        data = bpy.data.curves.new('East portal | A1', 'FONT')
        data.body = (
            'COLUMBUS SAILED FROM PALOS\nWITH THREE SMALL VESSELS AUGUST 3,\n'
            'AND LANDED ON ONE OF THE BAHAMA ISLANDS,\nOCTOBER 12, 1492.'
        )
        data.align_x = 'CENTER'
        data.align_y = 'CENTER'
        data.space_line = 0.99
        data.space_character = 1.37
        data.size = FT * 1.19
        data.extrude = 0.006
        data.materials.append(self.mat['brass'])
        ob = bpy.data.objects.new('Inscription · east', data)
        self.layer(layer).objects.link(ob)
        ob.parent = self.root
        ob.location = Vector((99.08, 0, 62.54)) * FT
        ob.rotation_euler = (HALF, 0, HALF)
        ob['evidence'] = 'A1'
        ob['interpretation'] = 'Text reading and letterforms are provisional.'
        ob['archive_url'] = SOURCES['A1']['record']

    def lighting(self):
        def light(name, typ, site, aim, power, color, width=6):
            data = bpy.data.lights.new(name, typ)
            data.color = finish.rgb(color)[:3]
            data.energy = power
            if typ == 'AREA':
                data.size = width
            if typ == 'SUN':
                data.angle = radians(3.2)
            ob = bpy.data.objects.new(name, data)
            self.layer('10   •   Lighting').objects.link(ob)
            ob.location = pos(*site)
            ob.rotation_euler = (pos(*aim) - ob.location).to_track_quat('-Z', 'Y').to_euler()

        light(
            'Sun',
            'SUN',
            (400, -350, 433),
            (0, 0, 0),
            0.23 if self.night else 4.35,
            'bcdfff' if self.night else 'fff0d8',
        )
        light('Oculus fill', 'AREA', (0, 0, 196), (0, 0, 0), 8900, 'fff0d6', 13)
        for i in range(4):
            x, y = rotate(i * HALF, 60, 0)
            light('Glazed portal', 'AREA', (x, y, 33), (0, 0, 4), 1200, 'ffeace', 10)
            light(
                'Gallery bounce',
                'AREA',
                (x * 0.79, y * 0.79, 84),
                (-x * 0.85, -y * 0.85, 126),
                1500,
                'fff3dc',
                11,
            )
            if self.night:
                light('Facade illumination', 'AREA', (x * 3.2, y * 3.2, 6), (x, y, 59), 18600, 'ffe4af', 19)
                light('Roof illumination', 'AREA', (x * 1.64, y * 1.64, 132), (0, 0, 190), 8100, 'ffe3aa', 12)

    def shots(self):
        def camera(name, eye, target, mm, shift=0, source='P2-023'):
            data = bpy.data.cameras.new(name)
            data.lens = mm
            data.clip_start = 0.06
            data.clip_end = 2500
            data.shift_y = shift
            if name == 'Court':
                data.shift_x = -0.042
            if name == 'Terrace':
                data.shift_x = -0.025
            ob = bpy.data.objects.new(name, data)
            self.layer('11   •   Cameras').objects.link(ob)
            ob.location = pos(*eye)
            ob.rotation_euler = (pos(*target) - ob.location).to_track_quat('-Z', 'Y').to_euler()
            ob['comparison'] = SOURCES[source]['record']
            ob['status'] = 'Composed view, no photographic calibration'
            self.cameras[name] = ob

        camera('Court', (563, 233, 19), (0, 0, 19), 49, 0.19)
        camera('Terrace', (480, 335, 141), (0, 0, 95), 42, -0.029, 'BC-026')
        camera('Portal', (265, 10, 9), (100, 0, 9), 46, 0.16, 'A1')
        camera('Rotunda', (43, -40, 23), (-15, 12, 21), 22, -0.046, 'PW-N116')
        camera('Oculus', (2, 0, 7), (0, 0, 190), 16, 0, 'BF-131')
        camera('Coin', (24, -28, 9), (0, 0, 4), 39, 0, 'PW-N116')
        camera('Promenade', (47, 76, 123), (-52, 83, 124), 29, 0, 'DC-N87')
        self.scene.camera = self.cameras['Court']
        for screen in bpy.data.screens:
            for area in screen.areas:
                if area.type != 'VIEW_3D':
                    continue
                space = area.spaces.active
                space.clip_end = 2500
                space.overlay.show_overlays = False
                space.shading.color_type = 'MATERIAL'
                space.shading.show_cavity = True
                space.shading.cavity_type = 'WORLD'
                space.region_3d.view_location = pos(0, 0, 101)
                space.region_3d.view_distance = 151
                space.region_3d.view_perspective = 'CAMERA'


def main():
    ap = argparse.ArgumentParser()
    ap.add_argument('--out', type=Path, required=True)
    ap.add_argument('--fast', action='store_true', help='Reduced tessellation for interchange')
    ap.add_argument('--glb', action='store_true')
    ap.add_argument('--night', action='store_true')
    ap.add_argument('--width', type=int, default=1800)
    ap.add_argument('--samples', type=int, default=64)
    ap.add_argument('--render', nargs='*', default=[])
    opts = ap.parse_args(sys.argv[sys.argv.index('--') + 1 :])
    if not bpy.app.background:
        raise RuntimeError('Use a new background Blender session')
    dest = opts.out.resolve()
    dest.mkdir(parents=True, exist_ok=True)
    stem = 'Administration' + ('-light' if opts.fast else '') + ('-night' if opts.night else '')
    paths = [dest / (stem + '.blend')]
    if opts.glb:
        paths.append(dest / (stem + '.glb'))
    for name in opts.render:
        if name not in ('Court', 'Terrace', 'Portal', 'Rotunda', 'Oculus', 'Coin', 'Promenade'):
            ap.error('Unknown view ' + name)
        paths.append(dest / (stem + '-' + name + '.png'))
    for path in paths:
        if path.exists():
            ap.error('Choose a fresh output folder. File already exists at ' + str(path))
    bpy.ops.wm.read_factory_settings(use_empty=True)
    study = Study(opts)
    study.architecture()
    study.lighting()
    study.shots()
    bpy.context.view_layer.update()
    objects = [o for o in bpy.context.scene.objects if o.type == 'MESH']
    tri = sum(sum(len(p.vertices) - 2 for p in ob.data.polygons) for ob in objects)
    print('BUILT', len(objects), 'placements', len(study.prototypes), 'modules', tri, 'triangles')
    bpy.context.preferences.filepaths.save_version = 0
    bpy.ops.wm.save_as_mainfile(filepath=str(dest / (stem + '.blend')), compress=True)
    if opts.glb:
        for ob in objects + [study.root]:
            ob.select_set(True)
        bpy.ops.export_scene.gltf(
            filepath=str(dest / (stem + '.glb')),
            export_format='GLB',
            use_selection=True,
            export_extras=True,
            export_yup=True,
            export_cameras=False,
            export_lights=False,
        )
    for name in opts.render:
        study.scene.camera = study.cameras[name]
        study.scene.render.filepath = str(dest / (stem + '-' + name + '.png'))
        bpy.ops.render.render(write_still=True)


if __name__ == '__main__':
    main()
