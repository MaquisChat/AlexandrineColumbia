# Manufactures and Liberal Arts · Blender study 05

[Walk in from the main fair](https://alexandrine-columbia-1893.stony-alder-2823.chatgpt.site/#manufactures-entrance) · [Build the streaming geometry](../web/README.md#manufactures-in-the-main-fair)

The standalone hall opens on Columbia Avenue, looking north toward the Meneely bell tower. Start with **Avenue from above** to compare the camera with [the color plate](https://chicagology.com/wp-content/themes/revolution-20/columbian/intmanufacturesbldgcolorkeys.jpg). In the combined fair, **South terrace** looks over the Grand Basin toward Administration. The standalone lighting study has a simple forecourt and water in place of the surrounding fair.

[Research notes](Research.md) · [74 source files](sources.json) · [Official Directory, p. 224](https://archive.org/details/officialdirector00worl/page/224/mode/1up) · [Ground plan](https://archive.org/details/officialdirector00worl/page/228/mode/1up) · [Gallery plan](https://archive.org/details/officialdirector00worl/page/230/mode/1up)

## Explore and film

Open the day or night file in Blender 4.3.2. Use Rendered shading for the lights, glass, printed signs and board floors. The files open in solid shading for responsive editing. Each includes its own textures and source notes. For a close comparison select a camera in the Outliner and use **Ctrl + Numpad 0**. Switch out of camera view with **Numpad 0**.

* Use **Manufactures · Avenue dolly** for a 366-foot move toward the tower. Play or render frames 1–1440 at 24 fps. The camera reaches its endpoint on frame 1441. The four dials advance a minute in real time. The cars, bells, visitors and Waterbury exhibit are stationary.
* To clear the 45 people for filming, disable **09 • Visitors** in both the viewport and render. Linked instances share meshes. Make a single-user copy before changing one example. The static game export omits this collection, the surrounding plaza, lights and cameras.
* Twelve cameras preserve the positions, sightlines and IDs of browser stops S35–S46. The 34 camera records in the sidecar store local feet and lens lengths in millimetres. Glass, lamps and shadows differ between the real-time viewer and Cycles.
* In Object Properties, read `evidence` for source IDs and `archive_url` for the first record. The Text Editor contains **Manufactures Research.md** and **Manufactures sources.json**. Exact positions, sculpture, glazing, many colors and stock displays are provisional. The repeated national fronts and section stands give an impression of the exhibit layout. Many individual exhibitors remain unidentified.

| Layers | Contents |
| --- | --- |
| 00 | Site anchor at the chime, fair coordinates (65, 1138.5, 0) feet |
| 01–02 | Arcades, four triumphal entrances, corner pavilions and crest sculpture |
| 03–04 | 27 trusses, skylights, lantern and stepped aisle roofs |
| 05–06 | Floor, 86 gallery projections, 30 stairs and railings |
| 07 | Four Otis cars, bridge, roof promenade, searchlights and 414 lamps in five double rings |
| 08 | Meneely tower with four dials and four bells |
| 09 | Columbia Avenue, eight principal exhibit groups, 146 stands and removable visitors |
| 10–12 | Standalone setting, photographic fill and cameras |

## Regenerate from the repository root

Use Node 22 or later, Python 3.11 or later, Blender 4.3.2 and a fresh output directory. Liberation Serif Bold is packed when installed at the Linux path in build.py. Other systems fall back to Blender’s built-in typeface. The exhibit adapter runs the version of the fair builders in this checkout. Keep these inputs together when reproducing the study.

```sh
npm install --no-save --package-lock=false three@0.180.0 @napi-rs/canvas@0.1.100 esbuild@0.28.2
python fetch_sources.py --manufactures
node blender/manufactures/exhibits.mjs output/kit
blender -b --factory-startup --disable-autoexec --python-exit-code 1 -P blender/manufactures/build.py -- --kit output/kit --out output
blender -b --factory-startup --disable-autoexec --python-exit-code 1 -P blender/manufactures/build.py -- --kit output/kit --out output --night
blender -b --factory-startup --disable-autoexec --python-exit-code 1 -P blender/manufactures/build.py -- --kit output/kit --out output --fast --glb
```

The fetch step verifies the photographs, plates, plans and guides. It is optional for geometry generation. The register and research notes are always embedded. The exchange file is static and already registered to the fair in metres. Use the [game notes](../../GAME.md) before replacing a lot.

```sh
for name in Manufactures Manufactures-night Manufactures-light
do
  blender -b "output/$name.blend" --disable-autoexec --python-exit-code 1 -P blender/manufactures/check.py -- output/kit
done
python blender/manufactures/check_glb.py output/Manufactures-light.glb
node blender/manufactures/viewfinder.mjs output/Manufactures-light.glb output/Manufactures-viewfinder.html
```

The offline viewfinder packs the light model and Three.js into one HTML file. Open it in a current WebGL 2 browser that supports gzip decompression. Drag to pan, pinch to adjust the lens, or use WASD, Q and E for free movement. Select **Walk the aisle** to play or scrub the Blender path. The camera button downloads a frame. The book lists records for the selected shot. This preview uses the building alone. To include the South terrace view as a still, append the path of a WebP rendered from that camera in the combined fair to the viewfinder command. Otherwise this camera remains available in Blender and the sidecar only. The free camera has no collision system.

To place the day model in a copy of the Study 19 fair, supply the existing **Fair-South.blend**. This step checks the lot and avoids importing the standalone terrain or daylight. It saves the earlier 16 collections under **Manufactures | Earlier lot** with both visibility switches off.

```sh
blender -b --factory-startup --disable-autoexec --python-exit-code 1 -P blender/manufactures/place.py -- Fair-South.blend output/Manufactures.blend output/Fair-Manufactures.blend
```

## Build a photographic comparison

Use Pillow for the HTML guide. Render any selection of cameras with the shared renderer. Pass the exact object names including the prefix. The guide also accepts repeated `--renders` folders for additional shots. Use the same names in the night folder. The [shared renderer](../grounds/render.py) has an optional `--oidn` path for Blender builds without denoising. Its external Python dependencies are listed in [denoise.py](../grounds/denoise.py).

```sh
blender -b output/Manufactures.blend --disable-autoexec --python-exit-code 1 -P blender/grounds/render.py -- output/stills --only 'Manufactures · Avenue from above' 'Manufactures · Norway' 'Manufactures · West gallery'
blender -b output/Manufactures-night.blend --disable-autoexec --python-exit-code 1 -P blender/grounds/render.py -- output/night --only 'Manufactures · Avenue from above'
python blender/manufactures/guide.py --renders output/stills --night output/night --sources references --views output/Manufactures-light-views.json --out output/Manufactures-guide.html
```
