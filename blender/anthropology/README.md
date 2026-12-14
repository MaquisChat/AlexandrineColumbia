# Anthropological Building · Blender study 03

This editable reconstruction represents the fair’s southern exhibition hall in 1893. It includes both levels, braced framing and roof glazing, the four corner staircases, service partitions and selected exhibits. Compare the [research notes](Research.md) and [37 source records](sources.json) before planning shots. Finishes, secondary elevations, heights and individual exhibit forms include interpretation.

## Using the files

Open **Anthropology.blend** in Blender 4.3.2 or later. It starts at the north portal in material-colored solid view. Press **F12** to render the active camera with Cycles. For another composition, choose one of the objects in **12 • Views** and use **View → Cameras → Set Active Object as Camera** or Ctrl + Numpad 0. The **Aisle walk** camera moves south from inside the north doorway for 36 seconds at 24 frames per second. Select it and play frames 1–865. Render 1–864 for exactly 36 seconds. The other sixteen views are stationary.

* **Main aisle**, **Greek court** and **Overlook** show the central floor, exposed timber and roof lights. **Casts** compares with the photograph AP-152.
* **North gallery** faces the laboratory partitions. **East gallery** faces the Lattin and Pennsylvania exhibits. **Ward’s mammoth** and **Devil fish** compare the same installation from two positions.
* **Anthropology-night.blend** has a separate warm lighting setup. **Anthropology-light.blend** has fewer faces. **Anthropology-light.glb** contains the reduced study with labels and evidence metadata for interchange. The GLB omits studio lights, cameras and standalone plaza.
* **Anthropology-in-context.blend** places the hall in the Study 18 fair. Hide **Anthropology | Study** and unhide **Anthropology | Earlier lot** in both viewport and render to compare the previous envelope. The earlier lot is preserved separately from neighboring buildings.
* **Anthropology-preview.html** is a downloadable single-file viewer. Open it in a browser and choose **Explore in 3D**. The embedded light model needs WebGL 2. Drag to turn, move with the buttons or WASD, and use Q/E for elevation. The free camera can pass through walls. **Play aisle walk** follows the reconstructed camera path. Still views remain available without WebGL.
* **Anthropology-guide.html** pairs the renderings with photographs, book pages and folded plans. The image comparisons work offline. Archive links open the original records online.

The **Anthropology | Site anchor** is the parent of the study. Its rotation and translation register the original lot in the existing world. The floor is 4 feet above the court plane. The footprint is 255 by 415 feet and the gallery wraps all four sides to a depth of 48 feet. Local +Y points toward the north entrance. Dimensions in code are feet and geometry in Blender is metric. Keep the parent transform when fitting this into a fair. For a local engine asset, reset the parent at import.

Choose a mesh or camera to read **evidence** and **archive_url** in Custom Properties. Open **Anthropology Research.md** and **Anthropology sources.json** in Blender’s Text Editor. Repeating objects share mesh data. Use **Object → Relations → Make Single User** before reshaping just one copy. The building groups, structure, roof, exhibits, staging, lighting and cameras can be hidden separately. Hide collection 05 to inspect the main floor from above.

## Rebuild and verify

Run these commands at the repository root, using a new output directory. The generators share `masonry.py` and `finish.py` with the Administration study. The scripts use Blender’s bundled Python. The published files have a packed Liberation Serif Bold font. A different machine will use Blender’s default font if that font is absent at the Linux path in build.py.

```sh
python fetch_sources.py --anthropology
blender -b --factory-startup --disable-autoexec --python-exit-code 1 -P blender/anthropology/build.py -- --out output
blender -b --factory-startup --disable-autoexec --python-exit-code 1 -P blender/anthropology/build.py -- --out output --fast --glb
blender -b --factory-startup --disable-autoexec --python-exit-code 1 -P blender/anthropology/build.py -- --out output --night
blender -b output/Anthropology.blend --disable-autoexec --python-exit-code 1 -P blender/anthropology/check.py
blender -b output/Anthropology-light.blend --disable-autoexec --python-exit-code 1 -P blender/anthropology/check.py -- output/Anthropology-light.glb
```

For the composite, start with the original [Study 18 fair](../grounds/README.md). The placement script checks the earlier 222 × 390 ft proxy and separates its triangles from the shared south district geometry in a copy. It refuses to replace an existing output or operate on an unexpected proxy.

```sh
blender -b Fairgrounds-1893.blend --disable-autoexec --python-exit-code 1 -P blender/anthropology/place.py -- --study output/Anthropology.blend --out output/Anthropology-in-context.blend
blender -b output/Anthropology-in-context.blend --disable-autoexec --python-exit-code 1 -P blender/anthropology/check.py
```

The checks validate 17 cameras, editable parts and source IDs, the mammoth’s dimensions and 3,246 clearance samples across the approach, central and cross aisles, gallery, turning stairs and animated camera path. These sample paths do not constitute a collision mesh or a survey of every furnishing.

### Optional portable previews

Use the [grounds renderer](../grounds/render.py) with explicit camera names. The alternate `--oidn` workflow in [the grounds instructions](../grounds/README.md) works with Blender builds lacking denoising. The comparison tool uses Pillow. The interactive packager uses Node 20+, Three.js 0.180.0 and esbuild 0.28.2. The packaged files are independent of the published fair viewer.

```sh
blender -b output/Anthropology.blend --disable-autoexec --python-exit-code 1 -P blender/grounds/render.py -- output/stills --width 1152 --samples 6 --only \
 'Anthropology · North entrance' 'Anthropology · North elevation' 'Anthropology · West front' 'Anthropology · Roof' \
 'Anthropology · Guardians' 'Anthropology · Main aisle' 'Anthropology · Greek court' 'Anthropology · Skidegate' \
 'Anthropology · Casts' 'Anthropology · Games' 'Anthropology · South court' 'Anthropology · Overlook' \
 'Anthropology · North gallery' 'Anthropology · East gallery' 'Anthropology · Ward’s mammoth' 'Anthropology · Devil fish'
python blender/anthropology/guide.py --renders output/stills --sources references --out output/Anthropology-guide.html
node blender/anthropology/preview.mjs output output/stills output/Anthropology-preview.html
```
