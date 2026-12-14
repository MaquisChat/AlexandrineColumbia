"""Build both resolution tiers of the Anthropological Building for the live fair.

After building the daylight masters (see ../anthropology/README.md), run

    blender -b --factory-startup --disable-autoexec --python-exit-code 1 \
        -P blender/web/anthropology.py -- output --out browser-models

Add --check to compare the four installed assets with the Blender meshes.
No GLB intermediate is needed. The packed triangles have Blender local axes,
with the conversion to Three.js metres included exactly once in each matrix.
"""
import sys
from pathlib import Path

sys.path.insert(0, str(Path(__file__).resolve().parent))
from pack_halls import pack_hall


def is_full(anchor, groups):
    # The full study includes grid references on the upper gallery posts.
    return any(layer.startswith('04') and group[0].type == 'FONT'
               for (layer, _), group in groups.items())


if __name__ == '__main__':
    # In the shell retain the walls, arched entries and roof. The deck,
    # stairs, uprights and displays are loaded on the closer approach.
    pack_hall('Anthropology', center=[846, -2039, 4], plan=[255, 415, 48],
              angle=.6260275645612475, shell=(1, 2, 5), is_full=is_full)
