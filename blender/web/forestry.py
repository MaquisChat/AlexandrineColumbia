"""Build both resolution tiers of the Forestry Building for the live fair.

After building the daylight masters (see ../forestry/README.md), run

    blender -b --factory-startup --disable-autoexec --python-exit-code 1 \
        -P blender/web/forestry.py -- output --out browser-models

Add --check to compare the four installed assets with the Blender meshes.
No GLB intermediate is needed. The packed triangles have Blender local axes,
with the conversion to Three.js metres included exactly once in each matrix.
"""
import sys
from pathlib import Path

sys.path.insert(0, str(Path(__file__).resolve().parent))
from pack_halls import pack_hall


def is_full(anchor, groups):
    return not anchor['light_tier']


if __name__ == '__main__':
    # Retain the portico, vestibule, trusses, deck and roof. Exhibits and
    # their display lettering load together on the closer approach.
    pack_hall('Forestry', center=[1126.86, -2002.16, 0], plan=[208, 528, 16],
              angle=.6060275645612475, shell=(1, 2, 3, 4, 5), is_full=is_full)
