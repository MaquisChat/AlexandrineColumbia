# Forestry Building · Blender study 04

The hall stood along the lake in the south grounds of the 1893 fair. Its porch was a timber exhibit. Look for tapered trunks in threes, small specimen tablets, crossed branch panels, the high glazed nave and the southern lumber association’s polished vestibule at the east door.

[Research notes](Research.md) explain the dimensions and evidence for the model. The [41 source records](sources.json) include the official floor plan, contemporary descriptions, two north views and photographs of individual displays. The building follows the 13 × 33 bay grid. Selected exhibits occupy their recorded plots where the plans permit. Furniture, wood colors, joint details, flags, exact positions and lighting include interpretation.

## Explore the model

Open **Forestry.blend** in Blender 4.3.2 or later. Press **F12** for the north view in Cycles. The initial viewport uses material colors. Select a camera in **12 • Views**, then choose **View → Cameras → Set Active Object as Camera** or press **Ctrl + Numpad 0**. There are 19 still cameras and one moving camera.

* **North entrance** and **North elevation** show the facades in the Rand McNally photograph and the color plate. **Portico** looks along the west veranda. **Trunks** and **Vestibule** take you through the east entrance.
* **Nave** and **Trusses** show the high roof. **Center pyramid** faces the redwood section from the north. **Quebec** and **Siam** are based on the two Shepp photographs. Camera positions and lenses are interpretive.
* **North aisle walk** travels 240 feet in one minute at 24 fps. Play frames 1–1441 from the veranda through the doorway to the central display. For a one-minute film, render frames 1–1440.
* **Forestry-night.blend** uses warm lighting and a dusk sky. **Forestry-light.blend** reduces geometry and shading for interchange. **Forestry-light.glb** contains the reduced building, exhibits, lettering and object evidence metadata. It excludes the standalone forecourt, lights and cameras. The companion views JSON gives the camera positions in local feet.

For an exhibit’s documentation, select it and open **Object Properties → Custom Properties**. The `evidence` field lists source IDs and `archive_url` points to the first record. Read the embedded notes and register in Blender’s Text Editor. The repeated parts use linked mesh data. Make a single-user copy before altering an individual bay.

## Coordinates and placement

The model uses metres with Z up. Inputs are in historical feet. The porch post centerlines enclose **208 × 528 feet**, the enclosed hall **176 × 496 feet**. The veranda occupies the outer 16-foot bay on each side. The floor is at grade and the ridge at 60 feet. Positive local X faces the lake. Positive Y faces the north entrance.

The site anchor is at (1126.86, −2002.16, 0) fair feet, rotated 0.6060275645612475 radians about Z. Compared with the Study 18 center at (1117, −2009, 0), the new position moves 12 feet east along local X. This keeps the wider veranda clear of the neighboring Anthropology stairs. Both building positions are approximate registrations on M1.

**Fair-South.blend** includes the detailed Anthropology and Forestry buildings. To compare the earlier Forestry lot, hide **Forestry | Study** and enable **Forestry | Earlier lot** for both viewport and rendering. Use the old **B-forestry** camera for that arrangement. The two Anthropology collections work independently.

## Rebuild and verify

Run from the repository root in a fresh output directory. The scripts use the [Administration](../administration/) mesh and material helpers. Blender’s built-in typeface substitutes for Liberation Serif Bold if the Linux font path is unavailable. The model builds offline from the checked-in scripts and source register. For the original scans, run `python fetch_sources.py --forestry`. The downloader verifies each file against the source register.

```sh
blender -b --factory-startup --disable-autoexec --python-exit-code 1 -P blender/forestry/build.py -- --out output
blender -b --factory-startup --disable-autoexec --python-exit-code 1 -P blender/forestry/build.py -- --out output --fast --glb
blender -b --factory-startup --disable-autoexec --python-exit-code 1 -P blender/forestry/build.py -- --out output --night
blender -b output/Forestry.blend --disable-autoexec --python-exit-code 1 -P blender/forestry/check.py
blender -b output/Forestry-light.blend --disable-autoexec --python-exit-code 1 -P blender/forestry/check.py -- output/Forestry-light.glb
```

For the combined model, first place [Anthropology](../anthropology/README.md) in the [Study 18 fair](../grounds/README.md). The Forestry placement script verifies the original anchor and 6,443 earlier faces, isolates the old lot in a hidden collection and saves a new file. It refuses to overwrite an existing output. It can also place Forestry alone in the original Study 18 model.

```sh
blender -b output/Anthropology-in-context.blend --disable-autoexec --python-exit-code 1 -P blender/forestry/place.py -- --study output/Forestry.blend --out output/Fair-South.blend
blender -b output/Fair-South.blend --disable-autoexec --python-exit-code 1 -P blender/forestry/check.py
```

Checks cover plan spacing, the 92 column groups, camera positions, editable type, evidence records and 4,405 route samples on the floor, veranda, aisles and camera path. These samples cover the principal routes only. For finished stills use the grounds renderer with explicit camera names.

```sh
blender -b output/Forestry.blend --disable-autoexec --python-exit-code 1 -P blender/grounds/render.py -- output/stills --width 1200 --samples 16 --only "Forestry · North entrance" "Forestry · Nave"
```

If the Blender build lacks denoising, see the optional `--oidn` workflow in the [grounds instructions](../grounds/README.md).

## Illustrated guide

The offline comparison guide pairs ten camera views with their evidence. Use the scans downloaded by `fetch_sources.py --forestry`, Python with Pillow and the matching WebP stills. The guide accepts repeated `--renders` arguments for pictures from different folders.

```sh
blender -b output/Forestry.blend --disable-autoexec --python-exit-code 1 -P blender/grounds/render.py -- output/guide-stills --width 1024 --samples 12 --only \
  "Forestry · North entrance" "Forestry · North elevation" "Forestry · Portico" "Forestry · Vestibule" \
  "Forestry · Nave" "Forestry · Stockade" "Forestry · Center pyramid" "Forestry · Quebec" \
  "Forestry · Siam" "Forestry · Woodenware"
python blender/forestry/guide.py --sources references --renders output/guide-stills --out output/Forestry-guide.html
```
