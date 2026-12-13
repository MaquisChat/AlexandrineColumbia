"""Validate a saved study and optionally reimport its reduced GLB in an empty scene."""

import json
import sys
from collections import Counter
from pathlib import Path

import bpy
from bpy_extras.object_utils import world_to_camera_view
from mathutils import Vector

FT = 0.3048
CENTER = Vector((-1050 * FT, 0, 0))
REGISTER = json.loads(Path(__file__).with_name("sources.json").read_text(encoding="utf8"))
URLS = {r["id"]: r["record"] for r in REGISTER}


def check_scene(master):
    bpy.context.view_layer.update()
    scene = bpy.context.scene
    (root,) = [ob for ob in scene.objects if ob.get("id") == "coh.Administration"]
    assert (root.matrix_world.translation - CENTER).length < 0.001
    assert scene.unit_settings.scale_length == 1
    assert len(URLS) == len(REGISTER)
    if master:
        assert json.loads(bpy.data.texts["sources.json"].as_string()) == REGISTER
        assert "220 ft" in bpy.data.texts["Research.md"].as_string()
        assert not bpy.data.libraries
        assert scene.camera.name == "Court"
        assert {"Court", "Terrace", "Portal", "Rotunda", "Coin", "Oculus", "Promenade"} == {
            o.name for o in scene.objects if o.type == "CAMERA"
        }
        for feet in (0, 220):
            v = world_to_camera_view(scene, scene.camera, CENTER + Vector((0, 0, feet * FT)))
            assert v.z > 0 and 0 < v.x < 1 and 0 < v.y < 1, v

    meshes = [ob for ob in scene.objects if ob.type == "MESH"]
    counts = Counter(ob.name.split(".")[0] for ob in meshes)
    for name, n in [
        ("Pavilion", 4),
        ("Doors and transoms", 4),
        ("Three oculi", 8),
        ("Chased roof and ribs", 8),
        ("Arch and tablet", 8),
        ("Inner dome panel", 24),
        ("Souvenir half dollars", 1),
    ]:
        assert counts[name] == n, (name, counts[name])
    top = max((ob.matrix_world @ Vector(p)).z for ob in meshes for p in ob.bound_box)
    assert abs(top - 220 * FT) < 0.001, top
    for ob in meshes:
        assert ob.parent == root, ob.name
        refs = ob['evidence'].split()
        assert ob['archive_url'] == URLS[refs[0]] and set(refs) <= URLS.keys(), ob.name
    assert len({ob.data for ob in meshes if ob.name.startswith("Pavilion.") or ob.name == "Pavilion"}) == 1
    graph = bpy.context.evaluated_depsgraph_get()

    def ray(origin, direction, feet):
        return scene.ray_cast(graph, CENTER + Vector(origin) * FT, Vector(direction), distance=feet * FT)

    n = 0
    # Outward lanes from beyond the exhibit fence to just past the doors.
    for dx, dy in ((1, 0), (0, 1), (-1, 0), (0, -1)):
        for lane in (-6, 0, 6):

            def xyz(r, z, dx=dx, dy=dy, lane=lane):
                return dx * r - dy * lane, dy * r + dx * lane, z

            for z in (1, 5.5, 7):
                hit, pos, _, _, obj, _ = ray(xyz(16, z), (dx, dy, 0), 100)
                assert not hit, (obj.name, (pos - CENTER) / FT, z)
            for r in range(16, 107, 2):
                hit, pos, _, _, obj, _ = ray(xyz(r, 6), (0, 0, -1), 7)
                assert hit and abs(pos.z) < 0.025, (xyz(r, 6), pos, obj)
                n += 1
    hit, pos, _, _, obj, _ = ray((1, 0, 16), (0, 0, 1), 210)
    assert hit and 201 < pos.z / FT < 203, (obj, pos.z / FT)
    # Probe the inner shell for any interference from the octagonal drum.
    for r in (31, 35, 43, 50, 53):
        hit, pos, _, _, obj, _ = ray((0.6, r, 116), (0, 0, 1), 100)
        assert hit and obj.name.startswith("Inner dome panel"), (r, obj)
        hit, roof, _, _, obj, _ = ray((0.6, r, 230), (0, 0, -1), 105)
        assert hit and roof.z > pos.z, (r, roof.z, pos.z)
    print(
        "PASS",
        len(meshes),
        "mesh placements,",
        len(URLS),
        "records,",
        n,
        f"floor checks, height {top:.3f} m",
    )


check_scene(True)
if "--" in sys.argv:
    (glb,) = sys.argv[sys.argv.index("--") + 1 :]
    bpy.ops.wm.read_factory_settings(use_empty=True)
    bpy.ops.import_scene.gltf(filepath=str(Path(glb).resolve()))
    check_scene(False)
