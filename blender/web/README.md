# Detailed architecture in the browser

The live fair overlays five Blender buildings on its original Study 16 scene. Try the [Administration rotunda](https://alexandrine-columbia-1893.stony-alder-2823.chatgpt.site/#B2) and [Electricity gallery after dark](https://alexandrine-columbia-1893.stony-alder-2823.chatgpt.site/?light=night#B8). B1–B4 cover Administration and B5–B12 cover Electricity. These camera positions in [studyViews.js](../../studyViews.js) adapt the Blender views to perspective lenses and the surrounding fair. Every view has a comparison record. New scans come from the [Administration](../administration/Research.md) and [Electricity](../electricity/Research.md) registers.

## Manufactures in the main fair

[Start at the south entrance](https://alexandrine-columbia-1893.stony-alder-2823.chatgpt.site/#manufactures-entrance) or approach any of the four doors. The base fair handles walking at every quality setting. Balanced loads 486,203 bytes for the exterior and 687,469 for the interior. High uses the reduced exterior on approach and 2,602,369 + 1,851,603 bytes for the full set nearby. Each complete set adds 96 draws before shadows. The fair supplies the floor, thresholds, exhibits, chairs, flags along Columbia Avenue and visitors. This keeps the exhibit textures and moving displays live. The clock hands turn with the effects timeline.

Build the [daylight and reduced masters](../manufactures/README.md) first. Run the following from the repository root and append `--check` to compare the installed files with the masters.

```sh
blender -b --factory-startup --disable-autoexec --python-exit-code 1 -P blender/web/manufactures.py -- output --out browser-models
node check_manufactures_walk.mjs
```

## Two interiors at South Pond

Choose **Blender · Anthropology** (B13–B23) or **Blender · Forestry** (B24–B31). Use the camera controls to move from the threshold to the main floor or gallery. Selecting Walk at B21 or B22 lands just inside the guardrail. The previous and next buttons in the photo strip step through each hall. Nearby objects have historical comparison material. The older exterior views remain in the guide for comparison.

| Hall | Balanced exterior + interior | High exterior + interior |
| --- | --- | --- |
| Anthropology | 108 + 528 kB | 306 + 2,370 kB |
| Forestry | 119 + 554 kB | 554 + 1,903 kB |

These are compressed transfer sizes. Linked parts use instancing. The active hall on Balanced takes 50 draw calls in Anthropology and 47 in Forestry before shadow passes. Both interiors can remain loaded when the camera is within 26 ft of both footprints, so visitors can use the narrow passage between them. On Low an interior link opens a still with a choice of switching to Balanced or returning outside. If a high resolution pack fails to load the viewer tries the reduced geometry. The browser omits nearly transparent case panes and simplifies the lighting, lettering and materials.

Build the daylight and light masters using the [Anthropology](../anthropology/README.md) and [Forestry](../forestry/README.md) instructions. These commands pack the Blender meshes directly. Repeat with `--check` at the end to compare them with the installed geometry.

```sh
blender -b --factory-startup --disable-autoexec --python-exit-code 1 -P blender/web/anthropology.py -- output --out browser-models
blender -b --factory-startup --disable-autoexec --python-exit-code 1 -P blender/web/forestry.py -- output --out browser-models
```

## Detail and performance

Choose **Graphics** at the bottom of the desktop view or in the phone menu. The viewer remembers this preference where storage is available. Use `?quality=low`, `?quality=balanced`, `?quality=high` or `?quality=auto` to open a particular mode.

| Graphics | Building geometry | Download on approach |
| --- | --- | --- |
| Auto | Low when data saving is on, reported memory is 2 GB or less, or at most two logical cores are reported. Otherwise Balanced on touch devices, devices with up to 4 GB reported memory or up to four cores. Other desktops start on High. | Depends on the selected level |
| Low | Original fair geometry throughout | None |
| Balanced | Reduced Blender version of the nearest building within 395 ft. Interior within 145 ft. | Administration 0.71 + 0.35 MB, Electricity 0.99 + 1.01 MB |
| High | Reduced façades within 770 ft. Full geometry near the closest building within 265 ft, interiors within 250 ft. | Full Administration 1.72 + 1.06 MB, full Electricity 3.23 + 3.14 MB |

Distances are measured from approximate building bounds. Extra room on departure prevents repeated downloads near a boundary. The viewer skips offscreen requests, cancels obsolete work and releases distant geometry. These are compressed file sizes, not GPU budgets. A modern WebGL 2 browser with gzip DecompressionStream support is recommended. Unavailable assets leave the base fair usable. If needed, select **Retry** or switch to Low.

Walk from S7 through the east door. The monument and souvenir Treasury cross that route, so they are shown in flight, including B1 and B3. S8–S10 retain the existing aisles, bridges and stairs. The new gallery cases and entrance columns have extra walking exclusions. Timeline phases outside the operating fair use their historical models. High and Balanced switch the lamp rows with the architecture. Choose **Night** and **Play effects** on touch devices to see the changing tower. The eight-second sequence reproduces the Blender animation. Its timing is interpretive.

### When WebGL 2 is unavailable

Building links open a gallery of 31 Blender stills and 112 architectural views with period sources. B7 and B8 have additional night renders. These are the original Blender camera compositions, so the framing differs slightly from the live views. B5 looks at the portal from the other side of the plaza. On the hosted rooftop page choose **Building views** to start at B1. No 3D geometry downloads occur in the gallery.

The Administration and Electricity images in `browser-models/views` come from the original photo guides, converted from PNG to WebP at quality 90. The remaining views use Blender Cycles renders. [studyStills.js](../../studyStills.js) maps each view to the corresponding image name. Only the displayed still is requested.

## Rebuild the checked-in geometry

Use Blender 4.3.2, Python 3 with NumPy and the repository root. First create the daylight master and reduced GLB for each building following the [Administration](../administration/README.md) and [Electricity](../electricity/README.md) instructions, using the same output directory. Then run these commands.

```sh
blender -b --factory-startup --disable-autoexec output/Administration.blend --python-exit-code 1 -P blender/web/export.py -- --out full
blender -b --factory-startup --disable-autoexec output/Electricity.blend --python-exit-code 1 -P blender/web/export.py -- --out full
python blender/web/pack.py output
python blender/web/pack.py full --full
python blender/web/pack.py output --check
python blender/web/pack.py full --full --check
```

The export step converts lettering to meshes in memory. It leaves the master files unchanged. The packer verifies each triangle index, position, normal, material, instance transform, source key and height. Each module uses its own 16-bit coordinate range. A module spanning more than 260 m uses float32 positions to keep coordinate error below 2 mm. The decoder restores metre coordinates and applies the original glTF world transform once. Source metadata stays with the meshes. [studyFinishes.js](../../studyFinishes.js) adapts materials and the three keyed lighting circuits to the browser. The Blender Cycles lighting, reflections and procedural textures will differ from WebGL.

Run `node check_route.mjs` for the original routes and `node check_studies.mjs` for loading, camera selection, cancellation, failed-download recovery and historical swaps. The second test needs Node 20+ with `three@0.180.0` installed. To test the complete viewer locally, serve the checkout over HTTP. A file URL can block binary fetches. Use `?touch=1&quality=balanced#B8` to test the compact controls.

Stills use the active architecture. **Export GLB** and **Game data** retain the stable base scene. Use the Blender placement tools to assemble high-detail scenes for film work. The twenty web files contain visual geometry. Use the navigation plans for collision.
