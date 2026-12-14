# Electricity Building · Blender study 02

[Read the evidence](Research.md) · [Browse all 57 records](sources.json) · [Fair source ledger](../../SOURCES.md)

Van Brunt & Howe’s hall stood between the Grand Plaza and the lagoon. In Blender, start at Franklin, enter the central aisle and follow the exhibits to the Tower of Light. The model uses the [Official Directory’s 345 × 700 ft dimensions](https://archive.org/details/officialdirector00worl/page/648/mode/1up) for the rectangular grid. The café bows extend beyond it. The four corner spires rise 169 ft and the crossing is 114 ft high. The separate [exhibit tower](https://archive.org/details/worldscolumbian00whit/page/n328/mode/1up) reaches 82 ft, including its 8 ft lamp in this interpretation.

## Explore the model

Open **Electricity.blend** or **Electricity-night.blend** in Blender 4.3 or newer. Files open in solid view with material colors. Press **F12** for the active Cycles camera or choose **Z → Rendered** to inspect the lighting. To change camera, select it in collection 12 and use **Ctrl + Numpad 0** or **View → Cameras → Set Active Object as Camera**. To explore without moving the camera, press **Numpad 0** to leave camera view. Use **Shift + grave accent** for walk navigation with WASD. Press Esc to cancel or click to keep the view.

| Camera | What to compare |
| --- | --- |
| Court, Portal, Franklin | South front, recessed half dome, scagliola, statue and visible inscription fragment |
| Bell, Western | American Bell in G-1 and Western Electric’s Egyptian pavilion east of the entrance |
| Westinghouse, Mural | Machinery and the 1,988-lamp Columbus decoration above the south bridge |
| Nave, Gallery | The crossing, roof trusses, exhibition aisles and changing illumination |
| Tower | Phoenix Glass shades and cases beneath General Electric’s exhibit in I-1 |
| Lagoon, Roof | Paired café bows and the cross of raised roofs |

In the night master, choose **Gallery**. Scrub frames **1–192** at 24 fps in rendered view. Frames 33, 65 and 97 emphasize red, white and blue. The material node trees named **Tower of Light · Ruby**, **Pearl** and **Sapphire** carry the emission curves. Frame 193 returns to the opening values. The eight-second design illustrates Barrett’s account of 5,000 changing lights. No historical timing sheet has been established. The skylights use luminous surfaces and fill lights. The exposure and colors are staging choices.

### Editing and evidence

* The **Electricity | Court anchor** parent holds the building. Collections 01–04 cover façades, lanterns, entrance and sculpture. Collections 05–06 hold the hall and galleries. Collections 07–09 contain the tower, Bell and the other exhibits. Collection 10 contains the standalone plaza, seats and lamps. Lighting and cameras are in 11–12.
* Repeated bays, stair assemblies and cases use linked mesh data. Edit a mesh once to change its repeats. To isolate one, use **Object → Relations → Make Single User → Object & Data**. The company names and FULMEN are editable text. The lamp mural is modeled geometry.
* Open **Object Properties → Custom Properties** for source IDs and the first archive link. Check the **Text Editor** for **Electricity Research.md** and **Electricity sources.json**. Each camera also carries a comparison link. The camera positions are composed views without photographic calibration.
* The evidence supports the principal volumes, named exhibits and many visible details. The sculpture, painted panels, pavilion backs, machinery, case locations and gallery openings need further work. Bell’s pavilion is compressed. Two other Western Electric pavilions and the Tesla demonstration room have yet to be built. The present model is a summer 1893 study. Check the [evidence notes](Research.md) before narration or close-up filming.

## Rebuild

Use the repository root and a fresh output path. The Blender scripts use the standard Python library, Blender’s bundled modules, the neighboring `blender/administration` geometry helpers and `world.js`. Blender 4.3.2 was used for the test builds. Generated scenes, caches and renders stay out of version control.

```sh
blender -b --factory-startup --python-exit-code 1 -P blender/electricity/build.py -- --out output
blender -b --factory-startup --python-exit-code 1 -P blender/electricity/build.py -- --out output --night
blender -b --factory-startup --python-exit-code 1 -P blender/electricity/build.py -- --out output --fast --glb
blender -b output/Electricity.blend --python-exit-code 1 -P blender/electricity/check.py -- output/Electricity-light.glb
blender -b output/Electricity-night.blend --python-exit-code 1 -P blender/electricity/check.py -- --night
```

The tests check anchor and heights, shared meshes, source links, cameras, stair treads and both levels at the two bridges. They cast downward rays along the route from 2 m above grade. The full master includes 298 approach samples and 2,556 interior checks. The reduced GLB omits the plaza, so its tests start indoors. A separate night test samples the keyed light circuits and checks the loop seam.

### Build a local photographic guide

The guide pairs 14 rendered views with scans and lists all 57 records with credits and archive links. Use Python 3 to verify the scan checksums. The first command downloads missing records to `references/`. The map is `map.jpg`. Other files use the source ID and `.jpg`.

```sh
python fetch_sources.py --electricity
blender -b --factory-startup --python-exit-code 1 -P blender/electricity/build.py -- --out stills --render Court Portal Franklin Bell Western Westinghouse Nave Tower Gallery Mural Lagoon Roof
blender -b --factory-startup --python-exit-code 1 -P blender/electricity/build.py -- --out stills --night --render Gallery Court
python blender/electricity/guide.py stills album
```

Open **album/index.html** locally. The scans and stills work offline. Following an external archive link requires internet access. Use `--width 1800 --samples 128` on either render command to adjust quality. The aspect ratio is 3∶2. Denoising defaults to off for Blender distributions without Open Image Denoise. The review stills used Open Image Denoise on the Cycles passes before AgX display conversion.

## Combine with the fair

Export an 1893 full fair GLB from Study 16 and name it **Fair.glb**. Use these commands from the repository root. If you already have the Administration study in a fair import, substitute that file for **Fair.blend** in the second command.

```sh
blender -b --factory-startup --python-exit-code 1 -P import_scene.py -- Fair.glb
blender -b --factory-startup --disable-autoexec Fair.blend --python-exit-code 1 -P blender/electricity/place.py -- --study output/Electricity.blend --out Fair-with-Electricity.blend
blender -b Fair-with-Electricity.blend --python-exit-code 1 -P blender/electricity/check.py -- --placed
```

The tool appends collections 00–09 and the two research texts, leaving the fair’s paving, cameras, sky and lights in place. It preserves the five original groups inside **Electricity | GLB**. To reverse the swap, disable **Electricity | Study** in the viewport and render and re-enable **Electricity | GLB**. For night work use the night study with a night import and check the fair’s existing lamp positions. The placement preserves the fair’s time range. Set it to frames 1–192 for the color sequence. For close-ups the standalone files include additional fill lights. The placement script produces a separate Blender scene. The [browser viewer](../web/README.md) streams reduced and full versions on approach.

## Scale and engine handoff

The Court anchor is `coh.Electricity`, at (−832, 645, 0) ft or (−253.5936, 196.596, 0) m. Blender uses +X east, +Y north and +Z up. glTF uses +Y up and +Z south. Keep the translation exactly once. For a local engine asset, zero the parent translation on a copy and place the root in the engine.

| File | Mesh designs | Placements | Triangles including repeats |
| --- | ---: | ---: | ---: |
| Day or night master | 42 | 187 | 1,898,818 |
| Reduced version | 39 | 178 | 576,176 |

The reduced GLB stores 273,542 triangles before repeated placements. It uses static material colors, metallic, roughness and emission. It omits editable text, staging, cameras, lights, procedural surface nodes, animation and some fine detail. The light Blender file keeps cameras and lighting for inspection. Bake UV textures, author simpler distance meshes and collision volumes, and profile on target hardware before streaming into a game. See [GAME.md](../../GAME.md) for the walking route and placement groups.
