"""Reopen the Electricity master and optionally test a GLB imported into a clean scene.

blender -b Electricity.blend --python-exit-code 1 -P blender/electricity/check.py -- Electricity-light.glb
blender -b Fair-with-Electricity.blend --python-exit-code 1 -P blender/electricity/check.py -- --placed
"""

import json
import sys
from itertools import pairwise
from math import ceil, hypot
from pathlib import Path

import bpy
from mathutils import Vector

BASE = Path(__file__).resolve().parent
WORLD = json.loads((BASE.parents[1] / "world.js").read_text(encoding="utf8").split("=", 1)[1])
REGISTER = json.loads((BASE / "sources.json").read_text(encoding="utf8"))
URLS = {r["id"]: r["record"] for r in REGISTER}
NAV = WORLD["navigation"]["electricity"]
FT = WORLD["metersPerFoot"]
CENTER = Vector((*NAV["center"], 0)) * FT
CAMERAS = {
    "Court",
    "Portal",
    "Lagoon",
    "Nave",
    "Tower",
    "Bell",
    "Gallery",
    "Westinghouse",
    "Franklin",
    "Western",
    "Roof",
    "Mural",
}


def verify_walk(scene, placed=False):
    """Sample both playable levels, on the local route and outside its center line."""
    graph = bpy.context.evaluated_depsgraph_get()
    staging = scene.objects.get("Court plaza")
    assert NAV["level"] == 26 and len(NAV["stairs"]) == 4 and len(NAV["bridges"]) == 2

    def sample(east, north, grade, target, tolerance=0.004):
        # Start two metres above grade to detect objects intruding on the walk.
        origin = Vector((east, north, grade)) * FT + Vector((0, 0, 2))
        hit, point, normal, _, obj, _ = scene.ray_cast(graph, origin, (0, 0, -1), distance=2.4)
        assert hit, ("Missing surface", east, north, grade)
        assert normal.z > 0.99 and abs(point.z / FT - target) <= tolerance, (
            "Obstruction or incorrect grade",
            east,
            north,
            grade,
            obj.name,
            point.z / FT,
            normal.z,
        )

    inside = approach = stairs = bridges = 0
    for start, end in pairwise(WORLD["electricityRoute"]):
        x, y, z = start
        dx, dy, dz = (b - a for a, b in zip(start, end))
        count = ceil(hypot(dx, dy))
        assert count or not dz, ("Vertical discontinuity", start, end)
        for index in range(count):
            t = (index + 0.5) / count
            e, n, grade = x + t * dx, y + t * dy, z + t * dz
            # The first stretch from Administration belongs to the fair's paving.
            if n < NAV["center"][1] - 350:
                if placed or staging:
                    sample(e, n, grade, 0 if placed else -0.03)
                    approach += 1
                continue
            if 0 < grade < NAV["level"]:
                assert any(abs(e - u) <= w and min(v, V) <= n <= max(v, V) for u, v, V, w in NAV["stairs"])
                # The walking controller interpolates the rise continuously.
                sample(e, n, grade, grade, 0.63)
            else:
                sample(e, n, grade, grade if grade else 0.03)
            inside += 1
    assert inside > 0
    for east, low, high, half in NAV["stairs"]:
        assert abs(high - low) == 42
        for i in range(42):
            n = low + (high - low) * (i + 0.5) / 42
            height = (i + 1) * NAV["level"] / 42
            for offset in (-0.5, 0, 0.5):
                sample(east + half * offset, n, height, height)
                stairs += 1
    for n in NAV["bridges"]:
        for offset in range(-65, 66):
            east = NAV["center"][0] + offset
            sample(east, n, 26, 26)
            bridges += 1
            if abs(offset) <= 52:
                sample(east, n, 0, 0.03)
                bridges += 1
    if approach:
        print(f"PASS  {approach} exterior approach samples from the Court")
    print(f"PASS  {inside} indoor route samples, {stairs} stair checks and {bridges} bridge/underpass checks")


def check_lamps(scene):
    """Sample the three emission curves without altering the saved scene."""
    channels = [
        bpy.data.materials["Tower of Light · " + name]
        .node_tree.nodes["Principled BSDF"]
        .inputs["Emission Strength"]
        for name in ("Ruby", "Pearl", "Sapphire")
    ]
    initial = scene.frame_current

    def at(frame):
        scene.frame_set(frame)
        return tuple(socket.default_value for socket in channels)

    try:
        assert scene.render.fps == 24 and (scene.frame_start, scene.frame_end) == (1, 192)
        assert at(1) == at(193), "Loop seam"
        for i, frame in enumerate((33, 65, 97)):
            values = at(frame)
            assert values[i] > 6 and values[i] == max(values), (frame, values)
    finally:
        scene.frame_set(initial)
    print("PASS  Tower of Light red, white and blue circuits and eight-second loop")


def check_scene(master, placed=False):
    bpy.context.view_layer.update()
    scene = bpy.context.scene
    if placed:
        old = scene.collection.children["Electricity | GLB"]
        new = scene.collection.children["Electricity | Study"]
        assert old.hide_viewport and old.hide_render
        assert not new.hide_viewport and not new.hide_render
        assert old.all_objects.get("Electricity") and old.all_objects.get("Electricity_Interior")
        objects = list(new.all_objects)
    else:
        objects = list(scene.objects)
    (root,) = [o for o in objects if o.get("id") == "coh.Electricity"]
    if placed:
        assert root.parent == scene.objects["Court_of_Honor_1893"]
        assert root["source_revision"] == root.parent["revision"]
    assert NAV["center"] == [-832, 645] and FT == 0.3048
    assert (root.matrix_world.translation - CENTER).length < 0.001
    assert scene.unit_settings.scale_length == 1
    assert len(REGISTER) == len(URLS) and REGISTER
    if master:
        assert not bpy.data.libraries
        assert json.loads(bpy.data.texts["Electricity sources.json"].as_string()) == REGISTER
        assert (
            bpy.data.texts["Electricity Research.md"].as_string().strip()
            == (BASE / "Research.md").read_text(encoding="utf8").strip()
        )
    if master and not placed:
        assert scene.camera.name == "Court"
        cameras = {o.name for o in scene.objects if o.type == "CAMERA"}
        assert not CAMERAS - cameras, ("Missing cameras", CAMERAS - cameras)
    meshes = [o for o in objects if o.type == "MESH"]
    assert meshes
    for name, count in [
        ("Corner spire", 4),
        ("Gallery bridge", 2),
        ("Stair and gallery", 4),
        ("Tower of Light", 1),
        ("Parquet floor", 1),
    ]:
        module = [ob for ob in meshes if ob.name.split(".")[0] == name]
        assert len(module) == count, (name, len(module), count)
        if name == "Tower of Light":
            tower = module[0]
            peak = max((tower.matrix_world @ Vector(p)).z for p in tower.bound_box)
            assert abs(peak - 82 * FT) < 0.001, ("Tower of Light height in feet", peak / FT)
        if name == "Corner spire":
            assert len({ob.data for ob in module}) == 1, "Corner spires lost their shared geometry"
            for ob in module:
                z = max((ob.matrix_world @ Vector(p)).z for p in ob.bound_box)
                assert abs(z - 169 * FT) < 0.001, (ob.name, z / FT)
    top = max((o.matrix_world @ Vector(p)).z for o in meshes for p in o.bound_box)
    assert abs(top - 169 * FT) < 0.001, ("Corner tower height in feet", top / FT)
    for ob in meshes:
        assert ob.parent == root, ob.name
        refs = ob.get("evidence", "").split()
        assert refs and set(refs) <= URLS.keys(), (ob.name, refs)
        assert ob.get("archive_url") == URLS[refs[0]], ob.name
    print(f"PASS  {len(meshes)} mesh placements, {len(URLS)} source records, apex {top:.4f} m")
    verify_walk(scene, placed=placed)


if __name__ == "__main__":
    args = sys.argv[sys.argv.index("--") + 1 :] if "--" in sys.argv else []
    placed = args == ["--placed"]
    if args == ["--night"]:
        check_lamps(bpy.context.scene)
        args = []
    check_scene(True, placed=placed)
    if args and not placed:
        (glb,) = args
        bpy.ops.wm.read_factory_settings(use_empty=True)
        result = bpy.ops.import_scene.gltf(filepath=str(Path(glb).resolve(strict=True)))
        assert "FINISHED" in result, result
        check_scene(False)
