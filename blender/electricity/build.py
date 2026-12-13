"""Build in a fresh background Blender process. See README for the CLI."""

import argparse
import json
import sys
from math import cos, isfinite, pi, radians, sin
from pathlib import Path

import bpy
from mathutils import Vector

BASE = Path(__file__).resolve().parent
sys.path[:0] = [str(BASE), str(BASE.parent / "administration")]
import finish
import square
from masonry import Part

import exhibits
import franklin
import gallery
import lighting
import mural
import orders
import portal
import roofs
import spire

FT = 0.3048
PLAN = json.loads((BASE.parents[1] / 'world.js').read_text(encoding='utf8').split('=', 1)[1])['navigation'][
    'electricity'
]
CENTER = (*PLAN['center'], 0)
HALF = pi / 2
SOURCES = {entry['id']: entry for entry in json.loads((BASE / 'sources.json').read_text(encoding="utf8"))}


def pos(x, y, z):
    return Vector((FT * (x + CENTER[0]), FT * (y + CENTER[1]), FT * z))


def rotate(a, x, y):
    return cos(a) * x - sin(a) * y, sin(a) * x + cos(a) * y


class Study:
    def __init__(self, options):
        self.fast = options.fast
        self.night = options.night
        self.scene = bpy.context.scene
        self.scene.name = '1893   /   Electricity Building'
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
        self.mat = lighting.materials(self.scene, self.fast, self.night)
        finish.daylight(self.scene, self.night)
        self.collections = {}
        self.prototypes = {}
        self.cameras = {}
        self.root = bpy.data.objects.new('Electricity | Court anchor', None)
        self.layer('00   •   Registration').objects.link(self.root)
        self.root.location = pos(0, 0, 0)
        self.root.empty_display_size = 1
        self.root['id'] = 'coh.Electricity'
        self.root['source_revision'] = 16
        self.root['center_feet'] = list(CENTER)
        self.root['axes'] = 'E +X, N +Y, up +Z. Blender meters.'
        self.root['height_feet'] = 169
        self.root['notes'] = 'Architectural study 02. See Research.md and sources.json in the Text Editor.'
        self.root['source_records'] = json.dumps({k: v['record'] for k, v in SOURCES.items()})
        for name in ['Research.md', 'sources.json']:
            bpy.data.texts.new('Electricity ' + name).write((BASE / name).read_text(encoding="utf8"))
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
                mesh.materials.append(
                    self.mat['tower' + m if name == 'Tower of Light' and m in lighting.CIRCUITS else m]
                )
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
        p = self.part
        f = '01   •   Street elevations'
        t = '02   •   Lanterns and caps'
        h = '03   •   Hemicycle and portico'
        sc = '04   •   Franklin and sculpture'
        n = '05   •   Nave and roof structure'
        g = '06   •   Gallery and stairs'
        tw = '07   •   Tower of Light'
        b = '08   •   Bell Telephone'
        e = '09   •   Electrical exhibits'
        backdrop = '10   •   Court staging'
        p(h, 'Court triumphal arch', portal.south, 'PHW-087 PW-N84 P2-028 D1-648', 0, -350)
        p(h, 'Colored hemicycle', portal.shell, 'RM-N145 PHW-087 D1-648', 0, -350)
        p(
            sc,
            'Franklin with kite and key',
            franklin.monument,
            'RM-N145 RM-214 PHW-087 PW-N84 SH-224 WI-310',
            0,
            -335,
            note='Sixteen-foot statue. The pedestal height and unseen surfaces are estimates.',
        )
        p(
            sc,
            'Pediment group',
            portal.allegory,
            'PHW-087 PW-N84',
            0,
            -350,
            note='Simplified figures after the surviving silhouette.',
        )
        for s in (-1, 1):
            # Side elevations and two central transept pavilions.
            p(f, 'Transept portico', portal.end, 'BC-032 P2-029', 0, -172.5, a=s * HALF)
            p(
                f,
                'Café on the lagoon',
                orders.cafe,
                'P2-029 D1-650',
                s * 115,
                350,
                note='Bowed projection and seating estimated. Core uses the 700 ft grid.',
            )
            p(n, 'Nave arm', roofs.arm, 'P2-030 BF-043 RM-N14 RM-N27 P2-032 D1-648', a=(0 if s == 1 else pi))
            p(n, 'Transept arm', lambda v: roofs.arm(v, True), 'P2-030 BF-043 RM-N14 D1-648', a=s * HALF)
            p(g, 'Gallery bridge', gallery.bridge, 'D1-650 D1-648 P2-030', a=0 if s == 1 else pi)
            for j in range(4):
                x = s * (71 + 21 * j)
                p(h, 'Ionic portico bay', lambda v: orders.bay(v, 21, True), 'P2-028 D1-648 PHW-087', x, -350)
            for j in (-1, 1):
                p(
                    f,
                    'Corner block',
                    orders.pavilion,
                    'P2-028 P2-029',
                    s * 158.5,
                    350.25 * j,
                    tilt=pi if j > 0 else 0,
                )
                p(f, 'Corner return', orders.pavilion, 'P2-028 P2-029', s * 172.5, 335.8 * j, tilt=s * HALF)
                p(
                    t,
                    'Corner spire',
                    lambda v: orders.lantern(v, True),
                    'D1-648 P2-028 P2-029',
                    s * 158.5,
                    336 * j,
                    68.5,
                    scale=(1, 1, 1.005),
                )
                p(
                    t,
                    'Secondary lantern',
                    orders.lantern,
                    'BC-032 P2-029',
                    s * 160,
                    j * 43,
                    91,
                    scale=(0.87, 0.87, 0.64),
                )
                p(
                    f,
                    'Intermediate block',
                    lambda v: orders.pavilion(v, 28, True),
                    'BC-032 D1-648',
                    s * 172.5,
                    176.5 * j,
                    tilt=s * HALF,
                )
                p(t, 'Square lantern', orders.low_dome, 'BC-032 P2-029 D1-648', s * 157, 176.5 * j, 68.5)
                for k in range(5):
                    p(
                        f,
                        'Side arcade',
                        orders.bay,
                        'BC-032 P2-029 D1-648',
                        s * 172.5,
                        j * (68 + k * 21),
                        tilt=s * HALF,
                    )
                for k in range(6):
                    p(
                        f,
                        'Long arcade',
                        lambda v: orders.bay(v, 131.5 / 6),
                        'BC-032 P2-029 D1-648',
                        s * 172.5,
                        j * (190.5 + (k + 0.5) * 131.5 / 6),
                        tilt=s * HALF,
                    )
                for layer, name, func, refs in [
                    (n, 'Outer hall', roofs.flat, 'BF-043 D1-648 RM-N129'),
                    (g, 'Stair and gallery', gallery.quarter, 'D1-650 D1-648 P2-030 WI-317 RM-N129'),
                ]:
                    p(layer, name, func, refs, a=pi if j == -1 else 0, flip=s != j)
            p(t, 'Lagoon lantern', orders.lantern, 'P2-029', 43 * s, 340, 91, scale=(0.85, 0.85, 0.63))
            for j in (0, 1, 2):
                u = 60.5 + 42 * j
                p(
                    f,
                    'Roof flag',
                    square.standard,
                    'P2-028 RM-N25',
                    s * u,
                    -349,
                    66.6,
                    tilt=0.64,
                    scale=(0.53, 0.53, 0.35),
                )
            for j in range(-3, 4):
                p(
                    f,
                    'Flank flag',
                    square.standard,
                    'BC-032',
                    s * 171,
                    93 * j,
                    67,
                    tilt=0.64,
                    scale=(0.52, 0.52, 0.38),
                )
        p(f, 'Lagoon window', lambda v: portal.end(v, True), 'P2-029 D1-650', 0, 350, tilt=pi)
        p(n, 'Crossing', roofs.crossing, 'P2-030 RM-N129 BF-043')
        p(g, 'Parquet floor', gallery.floor, 'D1-649 P2-031')
        p(tw, 'Phoenix Glass · I-1', spire.base, 'P2-031 WI-322 D1-662 D1-677')
        p(tw, 'Circular pavilion', spire.canopy, 'P2-031 WI-322')
        p(
            tw,
            'Tower of Light',
            spire.spire,
            'WI-322 WI-323 P2-030',
            note='82 ft to the tip. Pattern and sequence are interpretive.',
        )
        p(
            b,
            'American Bell · G-1',
            exhibits.bell,
            'P2-032 WI-312 WI-313 D1-664',
            0,
            -260,
            note='Compressed section G-1 display. Orientation estimated.',
        )
        p(e, 'Western Electric', exhibits.western, 'WI-314 WI-315 D1-664', 41, -255)
        p(e, 'Westinghouse pavilion', exhibits.westinghouse, 'WI-317 WI-318 P2-030', 41, -102)
        p(
            e,
            'Westinghouse lamp mural',
            mural.panel,
            'WI-316 WI-318 P2-032',
            z=3,
            note='The dimensions and hanging position above the south bridge are inferred.',
        )
        p(e, 'Mural framing', portal.mounting, 'WI-316 D1-650')
        for x, y, side, kind in PLAN['exhibits']:
            x -= CENTER[0]
            y -= CENTER[1]
            if (x, y) in [(41, -255), (41, -102)] or kind == 'bell':
                continue
            lamps = kind == 'lamps'
            p(
                e,
                'Lamp island' if lamps else 'Apparatus island',
                exhibits.lamps if lamps else exhibits.apparatus,
                'D1-649 P2-030 P2-032',
                x,
                y,
                tilt=0 if side == 1 else pi,
                note='Representative electrical exhibit. No attribution to a particular firm.',
            )
        for sign in (-1, 1):
            for y in (-277, -232, -185, -91, 91, 163, 209, 277):
                for x, z in [(85, 26), (144, 0)]:
                    p(
                        e,
                        'Gallery cases',
                        exhibits.showcase,
                        'SH-225 SH-229 SH-233 D1-650',
                        sign * x,
                        y,
                        z,
                        note='Representative casework and globe samples. Position inferred.',
                    )
        if not self.fast:
            self.label(h, 'FULMEN', 0, -322.89, 53.86, 9.1, 'brass', 'RM-N145', 0)
            p(backdrop, 'Court plaza', lambda v: v.box('square', 0, 0, -0.73, 4400, 4400, 0.7), 'P2-028')
            for x in (-144, -67, 67, 144):
                p(backdrop, 'Plaza lamp', square.lamp, 'PW-N84', x, -381)
                p(backdrop, 'Seat', square.settee, 'PW-N84', x + 9, -363, tilt=pi)
            self.label(b, 'THE AMERICAN BELL TELEPHONE COMPANY', -9.18, -260, 16.02, 18.45, 'ink', 'P2-032')
            self.label(e, 'WESTINGHOUSE ELECTRIC', 31.18, -102, 21.8, 26, 'opal', 'P2-030')
            self.label(e, "& MANUF'G. CO.", 31.18, -102, 20.45, 12.6, 'marble', 'P2-030')

    def label(self, layer, body, x, y, z, width, mat, ref, angle=-HALF):
        data = bpy.data.curves.new(body, 'FONT')
        data.body = body
        data.align_x = 'CENTER'
        data.align_y = 'CENTER'
        data.extrude = 0.003
        data.materials.append(self.mat[mat])
        ob = bpy.data.objects.new(body, data)
        self.layer(layer).objects.link(ob)
        ob.parent = self.root
        ob.location = Vector((x, y, z)) * FT
        ob.rotation_euler = (HALF, 0, angle)
        bpy.context.view_layer.update()
        data.size = width * FT / ob.dimensions.x
        ob['archive_url'] = SOURCES[ref]['record']
        ob['evidence'] = ref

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
            self.layer('11   •   Lighting').objects.link(ob)
            ob.location = pos(*site)
            ob.rotation_euler = (pos(*aim) - ob.location).to_track_quat('-Z', 'Y').to_euler()

        light(
            'Sun',
            'SUN',
            (482, -634, 608),
            (0, 0, 0),
            0.24 if self.night else 4.52,
            'bcdfff' if self.night else 'fff1db',
        )
        for u, v in [(-30, 0), (30, 0), (0, -257), (0, 253), (0, -128), (0, 128), (109, 0), (-109, 0)]:
            light(
                'Skylight',
                'AREA',
                (u, v, 84),
                (0 if abs(u) < 60 else u, v, 0),
                570 if self.night else (5200 if abs(u) == 30 else 8290),
                'e1efff' if not self.night else 'ffc076',
                18,
            )
        for s in (-1, 1):
            for u in (-220, -100, 100, 220):
                light(
                    'Gallery wash',
                    'AREA',
                    (s * 117, u, 55),
                    (s * 105, u, 13),
                    620 if self.night else 4200,
                    'ffe4c4',
                    17,
                )
            light(
                'Shaft bounce', 'AREA', (41 * s, -46, 41), (0, 0, 35), 605 if self.night else 1380, 'ffe5c9', 9
            )
        light('Bell display', 'AREA', (-23, -256, 19), (0, -260, 9), 360 if self.night else 570, 'feeac9', 6)
        light('Samples', 'AREA', (0, -10, 17), (0, 0, 6), 150 if self.night else 245, 'fff3da', 3)
        light('Franklin fill', 'AREA', (10, -369, 42), (0, -335, 27), 1200 if self.night else 2060, 'ffe5c7', 9)
        if self.night:
            for i in [-155, -79, 0, 79, 155]:
                light('Festoons', 'AREA', (i, -418, 5), (i, -342, 60), 10026, 'ffe5bb', 16)
            for i in [-155, 155]:
                light('Lantern', 'AREA', (i, -381, 100), (i, -338, 132), 3500, 'ffe4c0', 9)

    def shots(self):
        def camera(name, eye, target, mm, shift, source, xshift=0):
            data = bpy.data.cameras.new(name)
            data.lens = mm
            data.clip_start = 0.04
            data.clip_end = 2500
            data.shift_y = shift
            data.shift_x = xshift
            ob = bpy.data.objects.new(name, data)
            self.layer('12   •   Cameras').objects.link(ob)
            ob.location = pos(*eye)
            ob.rotation_euler = (pos(*target) - ob.location).to_track_quat('-Z', 'Y').to_euler()
            ob['comparison'] = SOURCES[source]['record']
            ob['status'] = 'Composed view, no photographic calibration'
            self.cameras[name] = ob

        camera('Court', (214, -935, 23), (0, -262, 23), 49, 0.092, 'P2-028', -0.011)
        camera('Portal', (-119, -547, 10), (0, -349, 10), 31, 0.23, 'PHW-087')
        camera('Franklin', (6, -392, 30), (0, -335, 34), 56, 0, 'RM-N145')
        camera('Lagoon', (317, 1026, 27), (0, 230, 27), 50, 0.074, 'P2-029')
        camera('Nave', (-18, -110, 6), (0, 0, 19), 25, 0.115, 'WI-322')
        camera('Tower', (0, -65, 5), (0, 0, 9.4), 55, 0, 'P2-031')
        camera('Gallery', (-64, -89, 35), (0, 12, 38), 25, 0.003, 'P2-030')
        camera('Bell', (-30.55, -267, 6), (-4, -259, 8.5), 12.5, 0.055, 'P2-032')
        camera('Westinghouse', (13, -126, 7), (41, -102, 11), 17, 0.064, 'WI-317')
        camera('Western', (16, -273, 6), (41, -255, 9), 16, 0.05, 'WI-314')
        camera('Roof', (705, -801, 514), (0, 2, 15), 36, 0.005, 'BF-043')
        camera('Mural', (0, -194, 51), (0, -309, 60), 38, 0, 'WI-316')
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
                space.region_3d.view_location = pos(0, -170, 65)
                space.region_3d.view_distance = 238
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
    stem = 'Electricity' + ('-light' if opts.fast else '') + ('-night' if opts.night else '')
    paths = [dest / (stem + '.blend')]
    if opts.glb:
        paths.append(dest / (stem + '.glb'))
    for name in opts.render:
        if name not in (
            'Court',
            'Portal',
            'Franklin',
            'Lagoon',
            'Nave',
            'Tower',
            'Gallery',
            'Bell',
            'Westinghouse',
            'Western',
            'Roof',
            'Mural',
        ):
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
