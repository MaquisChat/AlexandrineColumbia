# Administration Building · Blender study 01

Richard Morris Hunt’s building at the west end of the Court of Honor. Start with **Court** for the exterior, **Portal** for the east entrance, then **Rotunda** for the coin exhibit. Compare the [1893 exterior](https://www.gutenberg.org/files/22847/22847-h/22847-h.htm#PLATE_23), [portal](https://archive.org/details/photographicworl00unse/page/n80/mode/1up) and [interior photograph](https://archive.org/details/photographicworl00unse/page/n116/mode/1up).

## Open the model

Open `Administration.blend` in Blender 4.3.2. It contains the architecture, procedural finishes, Cycles lights, seven cameras, [research notes](Research.md) and [31 source records](sources.json). No external textures or add-ons are required. F12 renders the active view. For dusk and evening shots open the separate `Administration-night.blend`. Its lighting is an interpretation of [William Henry Jackson’s photograph](https://commons.wikimedia.org/wiki/File:Administration_Building_at_Night_(3410235668).jpg).

* **Switch views** by choosing a camera in Scene Properties or selecting one under collection 11 and pressing Ctrl + Numpad 0. **Terrace** shows the upper order. **Promenade** looks along the rows of lamps. **Coin** frames the Treasury. **Oculus** looks up into the coffered inner dome. The views are composed for inspection. They have no calibrated photographic match.
* **Edit an instance** in Edit Mode to change all repeats of that mesh. To vary just one, select it in Object Mode and choose Object → Relations → Make Single User → Object & Data. The pavilions, entrance screens, columns, arches and dome bays share mesh data within each family.
* **Inspect the evidence** in Object Properties → Custom Properties. Mesh objects carry source IDs in `evidence` and the first record in `archive_url`. Find the complete register in Blender’s Text Editor. From the repository root, `python fetch_sources.py --administration` checks and caches the scans in `references/`. The map is `map.jpg`. Other scans use the record ID and `.jpg`.
* **Clear a shot** by disabling the viewport and render switches for collections 07 and 08. The east monument and the fenced miniature U.S. Treasury occupy the original east walking line. Leave them visible for views of the exhibit and plan camera paths around them. Collection 09 is standalone staging, including the ground plane.

The [Official Directory](https://archive.org/details/officialdirector00worl/page/193/mode/1up) gives a 260 ft square plan, four 84 ft pavilions, 50 ft entrance arches and a 120 ft dome. The model uses its 220 ft height. Other period accounts disagree. The upper offices are shells. The reliefs, sculpture, sign lettering, floor design, colors, unseen returns and electric light levels are provisional. The east Water groups are modeled. The other entrances lack their distinct allegorical groups. The inner dome reserves space for murals. See [the evidence notes](Research.md) before writing a tour or filming close-ups.

## Rebuild from source

The repository tracks the scripts and evidence. Generated scenes and renders stay outside version control. Use Blender 4.3.2 on the command line from the repository root. Each command runs in a fresh process. Choose a new directory when a target filename already exists.

```sh
blender -b --factory-startup --python-exit-code 1 -P blender/administration/build.py -- --out output
blender -b --factory-startup --python-exit-code 1 -P blender/administration/build.py -- --out output --night
blender -b --factory-startup --python-exit-code 1 -P blender/administration/build.py -- --out output --fast --glb
```

To save stills as part of a fresh build, add `--width 1800 --samples 128 --render Court Rotunda Portal` to a build command. The aspect ratio is 3∶2. Denoising is off for compatibility with distributions compiled without Open Image Denoise. Enable it where available for low-light work. The supplied review stills used Open Image Denoise on Cycles passes before AgX display conversion.

```sh
blender -b output/Administration.blend --python-exit-code 1 -P blender/administration/check.py -- output/Administration-light.glb
```

The check reopens the master, then imports the GLB into an empty scene. It verifies the shared anchor, apex, principal modules, linked pavilion data, source keys, the central lightwell and 552 floor locations per model, including clearance along three lanes through each door. Omit the final `--` and GLB path for a master-only check.

## Make an offline comparison guide

The guide pairs eight stills with period images, then lists all 31 records. After caching the scans, render the following two fresh builds. Generate the guide with Python 3 and open `album/index.html` locally. The HTML and images can travel together without an internet connection. The archive links require internet access.

```sh
python fetch_sources.py --administration
blender -b --factory-startup --python-exit-code 1 -P blender/administration/build.py -- --out stills --render Court Rotunda Terrace Portal Coin Oculus Promenade
blender -b --factory-startup --python-exit-code 1 -P blender/administration/build.py -- --out stills --night --render Court
python blender/administration/guide.py stills album
```

## Combine with the fair

In Study 16 choose an 1893 date, export the full GLB and name the file `Fair.glb`. Place it in the repo root and run the two commands below. The first creates `Fair.blend`. The second writes a separate scene. For an evening import use the night master in the second command.

```sh
blender -b --factory-startup --python-exit-code 1 -P import_scene.py -- Fair.glb
blender -b --factory-startup --disable-autoexec Fair.blend --python-exit-code 1 -P blender/administration/place.py -- --study output/Administration.blend --out Fair-with-Administration.blend --clear-path
```

The new **Administration | Study** collection has parts 00–08 and the two research texts. The fair keeps its sky, lighting, cameras, animation and paving. **Administration | GLB** preserves the original geometry with its viewport and render switches off. To revert, disable the study and re-enable that collection. Omit `--clear-path` to include the monument and coin display. For night close-ups inspect the fair’s separate **Incandescent lamps** layer for bulbs left at the previous roof profile. The placement tool expects both original Administration groups in a Study 16 import. It makes a static 1893 scene. A date-specific export does not establish that every exhibit was present that day.

## Coordinate and game handoff

Authored dimensions are feet. Blender uses metres with +X east, +Y north and +Z up. The parent `Administration | Court anchor` carries `coh.Administration`. Its translation is (−320.04, 0, 0) m. The highest point is 67.056 m above grade. glTF is Y-up with +Z south. Keep this transform exactly once. Recenter only a copy for a standalone engine asset.

| Output | Geometry | Use |
| --- | --- | --- |
| Day or night master | 32 linked mesh designs, 191 mesh placements, approximately 1.53 million triangles including repeats, plus an editable inscription | Camera studies and architectural editing |
| Reduced GLB | 31 mesh designs, 190 placements, about 606,000 triangles including repeats | Scale, materials and engine import tests |

The GLB omits the broad staging plane, text, lights, cameras, procedural bump detail and some ornament. It retains solid material colors, roughness, metallic values and emissive elements. Before a game release, separate site furniture, bake UV textures, author distance meshes and collision, test the route around the display and measure frame time on target hardware. The [browser viewer](../web/README.md) streams reduced and full versions on approach.
