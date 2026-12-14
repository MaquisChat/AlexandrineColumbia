"""Pack the two daylight Manufactures masters for the continuous fair.

blender -b --factory-startup --disable-autoexec --python-exit-code 1 \\
    -P blender/web/manufactures.py -- output --out browser-models

Use --check to decode and compare both installed resolutions to their masters.
"""
import sys
from pathlib import Path

sys.path.insert(0, str(Path(__file__).resolve().parent))
from pack_halls import pack_hall


def include(layer, obj):
    # Layer 09 is made from the exact JS exhibits, chairs and bunting in the
    # fair. Keep its texture maps, animation and the live visitor switch.
    # Keep the game's ambient-shaded aisle floor and connecting thresholds.
    return layer <= 8 and obj.name != 'Columbia Avenue • Parquet and borders'


if __name__ == '__main__':
    pack_hall('Manufactures', center=[65, 1138.5, 0], plan=[787, 1687], angle=0,
              shell=(1, 2, 3, 4), include=include,
              is_full=lambda anchor, groups: not anchor['light_tier'])
