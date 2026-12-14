# Architecture across the grounds

[Browse the buildings](https://alexandrine-columbia-1893.stony-alder-2823.chatgpt.site/buildings.html) · [Read the evidence by location](Survey.md) · [Administration](../administration/README.md) · [Electricity](../electricity/README.md)

The combined scene uses metres with east on X, north on Y, and up on Z. The Court of Honor origin and grade match the previous two studies. The file opens at Transportation’s Golden Door. Select a camera in the Outliner and use **View → Cameras → Set Active Object as Camera** to change the shot. Camera names match the URL fragments in the survey. Every new collection stores its original source links and a curatorial note. The camera properties repeat the links.

## What is modeled

The static setting brings the existing geometry, including exhibition interiors, into Blender. Each of the 112 additional locations gets a registered camera and a separate collection with architectural detail. The most extensive work includes portals, glazing, architectural sculpture, roof structures and interior fittings. At sites with sparse evidence the addition may be one documented feature. Lot dimensions are sometimes compressed to respect the current paths. The two earlier architectural studies can be appended at their surveyed anchors with the original envelopes hidden.

The setting simplifies browser-only surfaces to material colors. Procedural signs, live lighting, visitors, the neighboring Wild West performance, water effects and date changes belong to the interactive viewer. The scene is a daylight reference and film layout. Check close shots for contact, surface seams and sightlines. Do lighting, set dressing and animation in a working copy.

The Cliff Dwellers concession is a new exterior on M1’s labeled plot southwest of Anthropology. In the map crop defined by `grounds.js`, its working center is (1250, 2164), about (597, −2075) in local feet. OV-090, SH-319 and DC-138 show the cleft, openings, ticket shelter and trees. The reconstructed height, rock strata, lettering, colors and footprint are interpretive. The original directory (D1, lines 20824–25 and 20950–56) describes a 25-cent attraction imitating Battle Rock in Colorado. Do not use this model as a record of the original Pueblo sites or as a reconstruction of the attraction’s interior.

## Rebuild

Use Blender 4.3.2, Node 20 or newer with Three.js 0.180.0, Python 3, and Liberation Serif Bold for matching type. Run the commands below from the project root. The work folder can be outside the checkout. To use both earlier detailed studies, put their daylight masters, `Administration.blend` and `Electricity.blend`, in `masters/` using the instructions linked above. Omit the masters argument for the original versions of those two buildings.

```sh
node blender/grounds/context.mjs /tmp/fair-layout
blender -b --factory-startup --disable-autoexec --python-exit-code 1 -P blender/grounds/setting.py -- /tmp/fair-layout
blender -b /tmp/fair-layout/Setting.blend --disable-autoexec --python-exit-code 1 -P blender/grounds/build.py -- /tmp/fair-layout --masters masters
blender -b /tmp/fair-layout/Fairgrounds-1893.blend --disable-autoexec --python-exit-code 1 -P blender/grounds/render.py -- browser-models/grounds --width 900 --samples 4
node check_grounds.mjs
node check_studies.mjs
node check_route.mjs
```

The build writes `architectureList.js` and browser geometry to the working directory by default. Use `--out` for staging. Do not publish a staging directory containing only a selection made with `--regions`. On Linux Blender builds without built-in denoising, install the Python packages oidn 0.2.1, OpenEXR 3.5.5 and NumPy in the interpreter named `python`, then pass `--oidn` to render.py. The published stills use that path. Most stills were rendered in regional sets, so distant background detail can differ from the combined master. Use a higher sample count for final frames.

## Evidence and coverage

The [survey](Survey.md) names each feature, its limitations and the original source pages. The district Python modules explain how the additions fit the base model. The matching JSON registers hold titles, source links, scan URLs, credit and SHA-256 fingerprints. Run `python fetch_sources.py` to verify and cache the existing records plus all 107 new scans. Website copies may be downsampled. Refer to the originals for historical interpretation.

The model keeps earlier geometry where maps or concession lists establish a location without enough architectural evidence. Examples include Siam, the Banquet Hall, the stock barns, the Hungarian Orpheum and several refreshment stands. Some Midway photographs lack a distinct mapped site. The Ice Railway, Temple of Luxor and Donegal Castle need separate registration before a new layer can be placed. The fire station is a provisional identification. The Peristyle inscription uses the legible upper line in P2-013. Smaller dedications are still blank.
