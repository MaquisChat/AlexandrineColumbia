# Court of Honor · evidence and tour ledger

Revision 7. The scene is a spatial hypothesis. No stop has been cleared for historical narration. Stable IDs below also appear in the viewer and GLB extras. Preserve earlier readings when new evidence changes the geometry. Record the new source, page or image region, change, date and reviewer.

## Primary records used

**D1** · [The Official Directory of the World's Columbian Exposition, 1893](https://archive.org/details/officialdirector00worl) · Internet Archive identifier officialdirector00worl. [OCR text](https://archive.org/download/officialdirector00worl/officialdirector00worl_djvu.txt). Line numbers below use this exact download, counting from 1. The OCR has errors. Check the page images before quoting it. Search by the printed headings as editions and scans vary.

**M1** · [Rand McNally & Co., New indexed miniature guide map, 1893](https://commons.wikimedia.org/wiki/File:Rand_McNally_%26_Co.%27s_New_indexed_miniature_guide_map_of_the_World%27s_Columbian_Exposition_at..._%28NBY_1799%29.jpg) · Newberry Library, NBY 1799, call number map1F G4104.C6:2W6 1893 .R3a. 3600 × 2667 px. Commons lists this map as public domain. Credit the Newberry and check its terms when reproducing images.

Run `python fetch_sources.py` for checksum-verified local copies of D1, M1 and 25 archive images including two floor plans. The repository retains URLs, checksums, readings and the following crop recipe. Keep high-resolution source files outside version control.

```sh
convert references/map.jpg -crop 1150x1000+1950+1330 +repage -rotate 22 references/court.png
```

In the rotated crop (1442 × 1358 approx), Administration is near (559,687), the fountain (681,686), Republic (1067,677) and Peristyle (1159,676). Agriculture spans about 253 pixels for 800 ft, or 3.16 ft/px. Approximate local feet by subtracting 898 from pixel x and multiplying by 3.16. North is roughly (681 − pixel y) × 3.16. Straighten the centerline, round placements and prioritize named dimensions over drawn widths. These are court-local axes, **not geographic bearings**. The guide map is distorted and the model does not reproduce its shoreline. Recover true azimuth before simulating sunlight.

## Landmark readings

All dimensions in feet. E and N denote local center positions relative to nominal basin center. Dimensions refer to design masses. Projecting trim and columns may extend beyond them. Each unlisted dimension, finish, ornament, tree or lamp position is interpretive.

| GLB group | Evidence and adopted dimensions | Reconstruction limits |
|---|---|---|
| Ground | D1 lines 21177–21182, 49024–49031 and M1 basin, canal and promenade labels | Straight 300-wide water strip with rounded ends, canal mouths and flat bridge proxies. Grade, paving, lawns and lamps are estimates. Lake and ground sheets are scenery. |
| Administration | D1 20603–20612, 260 square, four 84 ft pavilions, 120 diameter dome, 220 overall, 50 ft entry. M1 E −1050 | Drum, dome curvature, recess and side elevations simplified |
| Columbian_Fountain | D1 21134–21166, M1 E −680. D1 spells it McMonnies. Search also MacMonnies and Columbian Fountain | Ship and figures are markers. Electric fountains described as 50 across at 21136 and apparatus basins as 60 at 21164. Use 60 outer diameter provisionally. |
| Republic | D1 21755–21760 gives 65 for figure alone. M1 E +530 | Add provisional 34 pedestal, total 99. Verify against sculptor records before using as scale control. |
| Peristyle | D1 21576–21586, pp. 201–202, 600 × 60 × 60 with 48 columns. M1 E +800 | Portal and rooftop group reach an assumed 86. Column arrangement needs photographs. |
| Casino and Music_Hall | D1 21008–21010 says both 140 × 260. Specific Music Hall entry 21342–21344 gives 140 × 246 and about 65 high | Adopt 246 north, 260 south. Use 65 for both pending plans. |
| Manufactures | M1 width 787 clarifies corrupted D1 OCR. D1 23045–23050, p. 224, length 1687, wall 66, pavilions 97 and 122, central roof 237.6, span 382 | Vault profile, setbacks and bays approximate |
| Machinery | D1 60510–60556, split OCR columns, 850 × 500 and three spans about 125 each | M1 label differs. Verify scan and annex boundary. Roof heights provisional. |
| Electricity | D1 99934–99945, 345 × 700, flat roof 62, nave 115 wide and 114 high | Adopt D1 over M1. Study 07 replaces the earlier rectangular roof proxy with pitched, glazed arms, a south arch and corner towers. See the plans and exhibit evidence below. |
| Mines and Agriculture | M1 footprint labels 350 × 700 and 800 × 500 respectively | Heights, domes and portals are placeholders |

## Tour research queue

| ID | View and evidence | Check before scripting |
|---|---|---|
| S0 | Overview · M1, D1 Grand Central Court | Distinguish the modern aerial camera from a historical visitor's view |
| S1 | Administration to fountain · D1 Fountains, M1 | Verify fountain profile and locations of flanking bandstands |
| S2 | South Canal crossing · M1, D1 Liberal Arts opening | Check the approach direction, railings, boat traffic and steps |
| S3 | Republic and Peristyle · D1 pp. 201–202 and statue entry | Identify pedestal dimensions and which attributes were visible from the south |
| S4 | Return toward Administration · D1 Administration, P1 | Find a matching reverse angle and document lens uncertainty |
| S5 | Peristyle and quadriga · D1, P2-013 | Verify placement and scale of the sculpture |
| S6 | Columbian Fountain · D1, P2-024 | Check the barge, oars and spray against the intended month |
| S7 | Administration rotunda · D1, A1 | Verify the east doors and painted dome against an interior view |
| S8 | Electric Tower · D1-649, P2-030, P2-031 | Verify tower height, individual exhibit credits and lamps |
| S9 | Bell Telephone · D1-649, D1 entry 386, P2-032 | Check G-1 subdivisions, the portico orientation and individual devices |
| S10 | Electricity gallery · D1-650, P2-030 | Locate both bridges and establish the gallery height |

## Additional records retained for review

- **P1** · [Across the Grand Basin](https://commons.wikimedia.org/wiki/File:Across_the_Grand_Basin_(3573567196).jpg), *Columbian Gallery*, Werner Company, 1893. [Field Museum Library record](https://www.flickr.com/photos/35310696@N04/3573567196). Provisional camera COH-P1 below.
- **R1** · [Report of Division of Works, November 1, 1893](https://commons.wikimedia.org/wiki/Category:Report_of_Division_of_Works_of_Columbian_Exposition). Compare final conditions to a dated summer photograph.
- **P2** · [Official Views of the World's Columbian Exposition](https://www.gutenberg.org/ebooks/22847), C. D. Arnold and H. D. Higinbotham, Gutenberg 22847. Review plates and captions together.
- **C1** · [Commons exposition collection](https://commons.wikimedia.org/wiki/Category:World%27s_Columbian_Exposition) and [overview bibliography](https://en.wikipedia.org/wiki/World%27s_Columbian_Exposition). Discovery aids only.

No archival images are embedded in the model. Confirm item-specific rights and credits before using scans, quotations or photographs in tours or films. The Directory records the organizers' account. Corroborate visitor experiences with contemporary independent accounts, including perspectives excluded by the organizers.

## Study 02 · photographic registration

The Archive picker indexes P1 and six P2 plates (001, 015, 017, 023, 024, 115). The original record link, image URL, credit and SHA-256 are retained in [world.js](world.js). P2 IDs correspond to the plate numbers, using the small scans. Plate 017 is a reverse view and 115 is an elevated view from Administration. Plate 017 is now fitted below. Study 04 adds a tentative fit for the larger Plate 115 scan. Do not treat these photographs as simultaneous or infer a precise capture date from publication.

**COH-P1** looks northeast across the basin toward Manufactures from near the south side. This replaces the earlier S4 research suggestion for P1. The photograph does not show the return toward Administration. The 700 × 560 scan includes its border. Use the identical crop for comparisons. The camera is an estimate in blockout coordinates only.

Run `python fit_camera.py` with NumPy and SciPy to reproduce the bounded least-squares fit. The match object records [label, E,N,U feet, pixel x,y] with top-left image origin, yaw clockwise from local north and upward pitch in radians. Assume centered principal point, square pixels, no lens distortion or roll. Fit position, yaw, pitch and focal length against six hand-picked points at the southwest and southeast corners and west entrance. Compare three withheld points from the same scan. Points are nominal architectural references, including a west portal that was absent in Study 02 and has since been added. They are not a survey or an independent test on a second photograph.

| Measurement | Error at original resolution |
|---|---:|
| Median of six fitted controls | 1.94 px |
| South portal base | 6.09 px |
| South portal top | 2.47 px |
| Approximate north bridge center | 20.64 px |
| Median of three checks | 6.09 px |

The bridge exceeds 2% of the image width (14 px). The roof profile, foreground fountain and missing west facade also differ visibly. Do not move the bridge based on one ambiguous point. Check the crossing against another view and a dimensioned plan. Record the image hash, point definitions, revision and residuals with each subsequent fit.

## Study 03 · architectural and waterline revisions

These notes supersede the original proxy descriptions above. The M1 plan remains the basis for the building envelopes, shore outline and canal alignment. No new engineering survey was available. The buildings, bridges and control coordinates have not been shifted to absorb photographic residuals.

| Feature | Evidence | Interpretation and remaining limits |
|---|---|---|
| Administration | D1 lines 20603–20624, P2-023 front view and P2-017 distant view | Four corner pavilions, arched windows, parapets, a recessed 50 ft wide and high portal on each side, 50 ft upper colonnade, ribbed dome and crown. Drum fenestration, arch depth, rib count and the elevations within the 220 ft envelope are estimates. Sculptural groups omitted. |
| Manufactures | D1 lines 23045–23048 and 23060–23077, P1, P2-001 and P2-115 | 40 × 80 ft principal openings, four central and four corner pavilions, repeated arches, stepped clerestory. The 1280 ft central hall length now governs the vault proxy. The structural span of 382 ft is distinct from the 380 ft hall width. Reverse elevations, bay counts and roof profile are inferred. Small poles are placeholders. Openings are facade studies with no interiors. |
| Republic | P2-017 reverse view and P2-015 oblique view, D1 statue entry | Square stepped base, fluted robe, raised arms, staff and globe. The west-facing figure remains a geometric silhouette. The 65 ft envelope includes the accessories in this study. Face, hair, eagle and fine drapery require separate sculpture research. |
| Basin and bridges | M1, P1 bridge at left, P2-115 promenade banks, P2-017 looking west | Recessed water, continuous bank meshes, stepped edges, paired shallow spans and balustrades. The water plane at −8 ft, pier dimensions and application of the same profile to both canals are modeling assumptions. Clearance for navigation by boat is unverified. |

### COH-P2-017 · Looking west from Peristyle

[Plate 17 record](https://www.gutenberg.org/files/22847/22847-h/22847-h.htm#PLATE_17) · P2-017 · 552 × 387 pixels. Geometry and camera were developed with the same plate. The checks measure consistency within this study. They cannot establish the historical accuracy of the statue or its position.

Use the same projection conventions as P1. Six fit points cover Administration's outer feet and crown plus the Republic's foot, globe and staff. The estimated camera is E 769 ft, N −47.09 ft, U 72.81 ft. The east coordinate reaches the solver's upper bound, one foot west of the assumed Peristyle face. The actual photographer's station and elevation remain uncertain. See the explicit bounds in fit_camera.py and observations in world.js under westMatch.

| Error | Native pixels |
|---|---:|
| Median of six fitted points | 4.80 |
| Administration arch apex | 4.88 |
| Dome spring | 5.09 |
| Republic head | 6.73 |
| Median of three checks | 5.09 |

P1 remains at 6.09 px median across three checks. The 20.64 px bridge discrepancy remains open. P2-115 is a useful next test because it looks back in the opposite direction. Check the pedestal and bridge against independent measured drawings before adjusting the plan.

## Study 04 · Grand Basin, MacMonnies Fountain and Peristyle

The plan remains M1. The two lawn strips on each side, their central break, the fountain circle, the east–west barge axis and the line of the Peristyle are interpreted against the map and photographs. The canal alignment and the D1 main building dimensions are unchanged. Earlier descriptions above preserve the history of the studies.

### Photographic additions

The P2 volume is C. D. Arnold and H. D. Higinbotham, *Official Views of the World's Columbian Exposition*. Use the plate links for context. The Archive and fetch_sources.py use the 25% scans with hashes in world.js. The 12 files represent 10 distinct views. The two larger scans have their own IDs to preserve old pixel references.

| Record | Use and limitations |
|---|---|
| [P2-012 · The Peristyle](https://www.gutenberg.org/files/22847/22847-h/22847-h.htm#PLATE_12) | Overall roofline, colonnade pattern and lawn. D1 lines 21576–21586 give 600 × 60 × 60 ft and 48 columns. The distribution into two rows and two wings is a modeling choice. |
| [P2-013 · Peristyle and Quadriga](https://www.gutenberg.org/files/22847/22847-h/22847-h.htm#PLATE_13) | Portal, projecting cornices, vault ribs, paired columns, rooftop sculpture and four-horse group. Treat 60 ft as the main order. The balustrade and statues extend above it. The assumed top of the group is now 100 ft, superseding the 86 ft placeholder. The passage spans about 40 ft. No inscriptions have been invented. |
| [P2-016 · A view near the Peristyle](https://www.gutenberg.org/files/22847/22847-h/22847-h.htm#PLATE_16) | Horse and handler, landing and basin edge context. The separate landing sculpture and launch are not reconstructed. |
| [P2-024-L · The Columbian Fountain](https://www.gutenberg.org/files/22847/22847-h/22847-h.htm#PLATE_24) | Stepped perimeter, terrace, sculptural scale and position relative to the water. The current tier count, heights and pool radius are provisional. |
| [P2-115-L · Court of Honor from Administration](https://www.gutenberg.org/files/22847/22847-h/22847-h.htm#PLATE_115) | Ship, oars, paired columns, western balustrade, lawns, lamp and roof flag context. Lamp spacing, benches, fabrics, colors and planting remain illustrative. |

D1 lines 21134–21166 identify Columbia, Time, winged Victory, eight rowers and eight mounted sea horses. The model uses rough figures to establish these masses and sightlines. Do not read the standing rider proxies, accessories, poses, relative sizes or facial details as sculptural evidence. The flanking electrical pools retain the provisional 60 ft outer diameter. Nozzle markers are symbolic and do not reproduce the recorded 304 jets or their operation.

### COH-P2-115 · eastward comparison requires review

Use the 1100 × 761 image P2-115-L. The bounded solution reaches E −950 ft, the western limit used to keep the camera outside the Administration colonnade. Its other coordinates are N −33.84 ft and U 87.29 ft. The four apparent fountain rim points and two Republic points are manual approximations. Perspective, occlusion and the assumed pool geometry make the rim especially ambiguous. All three Peristyle points were withheld from fitting. The top of the quadriga is a silhouette estimate.

| Native image measurement | Distance |
|---|---:|
| Six fit points, median | 17.76 px |
| Portal crown | 33.99 px |
| North wing | 28.10 px |
| South wing | 29.19 px |
| Three checks, median | 29.19 px (2.65%) |

The check exceeds the project target of 22 px. The Blender import tests that the camera reproduces this known residual. It leaves the two earlier camera thresholds intact. Do not use this view to certify placement. The next survey should isolate fountain diameter, camera station and the extent of the eastern wings with independent dimensions before moving the landmarks.


## Study 05 · Finishes, planting and illumination

Night represents a festive illumination. The [Official Directory, D1](https://archive.org/details/officialdirector00worl) describes a special lighting scheme. A visitor on another evening could have seen a different display. The references below document visual choices at different times, and no single image establishes all of them at once.

| Archive record | Reading | Limits |
|---|---|---|
| [N1 · Administration Building at Night, from Electricity Building](https://commons.wikimedia.org/wiki/File:Administration_Building_at_Night_(3410235668).jpg) | William Henry Jackson, *The White City (As It Was)*, 1893. Field Museum Library GN90799d_JWH_007w. Individual lights pick out dome ribs. The illuminated upper drum contrasts with deep shadows behind the colonnade. | The printed image cannot establish brightness or bulb color. |
| [N2 · Agricultural Building at Night, from North West](https://commons.wikimedia.org/wiki/File:Agricultural_Building_At_Night,_From_North_West,_William_Henry_Jackson,_1893.jpg) | William Henry Jackson, 1893. Ball State University, halftone reproduction. Trace the bright shoreline, vertical light streaks in the basin and the fountain rim at right. A banded planting bed occupies the foreground. | Exposure and reproduction affect the apparent width of beams and reflections. |
| [N3 · At Night in the Grand Court](https://commons.wikimedia.org/wiki/File:At_Night_in_the_Grand_Court_(3405437752).jpg) | Charles S. Graham, *The World's Fair in Water Colors*, 1893. Field Museum Library GN90799d_WFWC_09w. The artist juxtaposes coral, pale and blue-green fountain streams with warm architectural highlights. | Watercolor. Use as a palette reference only. Exclude from geometric fitting. |

### Decisions to carry into tours and shots

- **Staff.** D1 lines 21772–21791 describe a grayish-white cast facing of plaster, cement and reinforcing fiber, with joints finished in wet plaster. D1 lines 23065–23069 describe the marble effect of the Manufactures facade. Preserve a light, continuous finish with subtle variation. Exact tints, grain size, gloss and weathering remain estimates.
- **Landscape.** Inspect the fronds at the foreground railing in P1, the specimen at lower right in P2-023, the divided lawns in P2-115-L and the patterned bed in N2. These support localized planting with clear views along the basin. Plant species, container material, spacing and flower colors need independent confirmation.
- **Festive lighting.** D1 lines 21090–21101 and 21185–21189 describe paired shoreline rows, lit loggias, a ring around Administration's colonnade and lamps at the fountain tiers. The account also describes light cast from Administration toward MacMonnies and from Electricity toward the Republic. The layout is evidence for placement. Rendering intensities, sky color, direction of sunlight and haze are artistic choices.
- **Water displays.** Distinguish the water falling over the MacMonnies tiers from the two flanking electrical fountains. D1 lines 21134–21136 and 21161–21171 describe 304 jets across the pair, water reaching 150 ft, 38 concealed arc lights and changes in the display. Timing, jet trajectories, spray density and color sequence remain interpretive.

The linked records identify N1 and N3 as having no known copyright restrictions and N2 as public domain in the United States. Preserve the institutional credits. Check item terms for planned distribution in each territory. The dates of digital scans and uploads are separate from the dates of the historical works.

### Reconstruction limits

The surface grain and planted margins are procedural studies. The loggias, arch moldings, fanlights, balusters and capitals use repeated simplified details from P1, P2-013 and P2-023. Blank panels preserve space for inscriptions. The night treatment uses representative lamp spacing and wall lighting. Lamp points, light intensities and the 24 fps sequence are modern production choices. The 16 low jets on the central pool are illustrative. The concealed lighting machinery and full set of searchlight beams are omitted. C1 is a contemporary view inspired by the composition of N3. It has no fitted camera or historical accuracy score.


### Interiors and entrance records

The [Official Directory, D1](https://archive.org/details/officialdirector00worl) provides dimensions. The P2 views below are 25% scans from Arnold and Higinbotham’s *Official Views of the World's Columbian Exposition*. Keep photographic evidence of individual exhibits separate from claims about the layout of an entire hall.

- **Administration.** [A1 · Columbian Statue in the Administration Portal](https://commons.wikimedia.org/wiki/File:Columbian_Statue_in_the_Administration_Portal_-_Chicago_World%27s_Fair_1893.jpg), J. W. Buel, *The Magic City*, Historical Publishing Company, 1894. The photograph looks inward from outside and shows the recessed arch, mullioned glass screen and doors. D1 lines 20612–20628 describe four 50 × 50 ft vaulted entries, glazed screens, galleries at office level, 30 ft square connecting loggias, a 50 ft second story and an inner dome rising to 200 ft above the floor with a central opening 50 ft in diameter. The text describes relief panels and paintings of the arts and sciences. No photograph of the rotunda itself was verified in this pass. Treat internal proportions between measured features, artwork, floor patterns and colors as provisional.
- **Manufactures and Liberal Arts.** [P2-007 · Russian exhibit](https://www.gutenberg.org/files/22847/22847-h/22847-h.htm#PLATE_7) and [P2-010 · French and Belgian sections](https://www.gutenberg.org/files/22847/22847-h/22847-h.htm#PLATE_10) show independent exhibition fronts, overhead glazing, exposed trusses, open aisles and seating. D1 lines 23045–23063 describe the central hall, steel spans and crossing avenues 50 ft wide. The ornate exhibit fronts belong to particular exhibitors.
- **Electricity.** [P2-030 · Interior of Electricity Building](https://www.gutenberg.org/files/22847/22847-h/22847-h.htm#PLATE_30) shows a long trussed roof, glazed openings, elevated circulation and display structures. D1 lines 99934–99945 give the 115 ft wide, 114 ft high nave and matching transept, pitched roof, skylights, two gallery bridges and four grand staircases. The photograph alone does not locate every structural bay or exhibit.

#### Study 06 · Administration rotunda

Only the central floor and east connector are open for walking. The modeled screen has an 18 ft central doorway between side panels, with a reserved 14 ft clear walking strip. Both widths are practical estimates. D1's 50 ft width describes the vault. The inner shell reaches a 50 ft diameter opening at 200 ft, with a luminous cap representing transmitted light. The dome ribs, drum radius, apparent windows, panel spacing, balustrade, colors and floor inlay are speculative. Empty fields stand in for unverified painting and sculpture. The other three entries are closed. No offices, stairs, elevators, exhibits or upper circulation have been reconstructed. The portal photograph illustrates period treatment and does not prove the chosen door arrangement or identify this as the photographed entrance.

## Study 07 · Electricity Building

The installation plans in the 1893 *Official Directory* are useful for placing exhibits. They describe assigned floor space. Verify precise aisle edges, booth sizes and the final installation against dated photographs. The P2 records below use the 25% scans from C. D. Arnold and H. D. Higinbotham, *Official Views of the World's Columbian Exposition*.

| Record | Evidence and interpretation |
|---|---|
| [D1-649 · Ground floor](https://archive.org/details/officialdirector00worl/page/649/mode/1up) | Orient the plan with the recessed southern entrance at the bottom. The first central island is G-1. The round I-1 stand occupies the crossing between C-1 and N-1. Longitudinal exhibit islands leave parallel circulation aisles. The installation key distinguishes ground-floor and gallery sections. |
| [D1-650 · Gallery](https://archive.org/details/officialdirector00worl/page/650/mode/1up) | Cross-shaped opening over the nave and transept, perimeter galleries, stair symbols, office spaces at the south and rounded cafés at the north. D1 lines 99934–99945 describe a 345 × 700 ft building, a 115 ft wide, 114 ft high nave and matching transept, skylights, clerestory windows, two gallery bridges and four grand staircases. The prose does not locate every stair or bridge. |
| [P2-028 · South front and fountain](https://www.gutenberg.org/files/22847/22847-h/22847-h.htm#PLATE_28) and [P2-029 · Lagoon side](https://www.gutenberg.org/files/22847/22847-h/22847-h.htm#PLATE_29) | The Court side has a deep central arch beneath a triangular pediment, repeated side openings and corner towers. D1 lines 99946–99962 describe 68 ft 6 in walls, 169 ft corner towers, an open Ionic screen along the southern portico, colored scagliola and bronze-effect capitals. D1 lines 21764–21765 place Carl Rohl-Smith's Benjamin Franklin statue in the south hemicycle. The distant dome in the lagoon view should not be attributed to the hall without a sightline check. |
| [P2-030 · Interior](https://www.gutenberg.org/files/22847/22847-h/22847-h.htm#PLATE_30) and [P2-031 · Base of Electric Tower](https://www.gutenberg.org/files/22847/22847-h/22847-h.htm#PLATE_31) | Note the open trusses, circular stepped base, Ionic columns, hanging globes and pointed shades around a stocked central display. [D1 p. 662, entry 305](https://archive.org/details/officialdirector00worl/page/662/mode/1up) assigns Phoenix Glass Co. to I-1. Its [advertisement on p. 677](https://archive.org/details/officialdirector00worl/page/677/mode/1up) explicitly places its exhibit in the center of the Electrical Building. This supports locating the glassware display at the crossing. The attribution of the whole tower, its height, lamp count and color program remain separate questions. |
| [P2-032 · Bell Telephone exhibit](https://www.gutenberg.org/files/22847/22847-h/22847-h.htm#PLATE_32) | The American Bell Telephone Company name spans the Ionic portico of a domed pavilion with flanking wings. [D1 p. 664, entry 386](https://archive.org/details/officialdirector00worl/page/664/mode/1up) assigns the history and development of telephony display to G-1. Other exhibitors also list G-1. Avoid assigning the full island, foreground machinery or Westinghouse backdrop exclusively to Bell. |


### Interpretation and limits

The model keeps the previous court center of E −832, N 645 ft for the building. Its rectangular envelope runs from N 295 to 995. Four corner lanterns reach the Directory's 169 ft. The nave and transept meet at 114 ft, with a flat side roof at 62 ft. The pitch, south arch profile, straight north wall, bay rhythm, lantern forms, Franklin figure and decorative work are approximate. The rounded café extensions, most offices, reliefs and individual wall treatments still need study.

The gallery deck at 26 ft, two 16 ft wide bridges and four flights of 42 steps are working dimensions for navigation. The model leaves more room for walking than the crowded installations in the plates. It does not reproduce the Directory's exact 118,546 square feet of gallery space. G-1 and I-1 guide the exhibit positions. The Bell front is compressed and its lettering abbreviated. The tower's 42 ft base diameter, 104 ft height, twelve columns and diamond pattern are estimates. The Directory's 169 ft figure applies to the exterior towers only.

The glassware cases, demonstration tables, lamps and machines represent types of display. Their repetition, wood grain, banners, coatings, light colors, brightness and placements are interpretive. D1 entry 386 supports a history of telephony exhibit. It does not identify every device. The three new scout cameras are modern compositions. No interior lens or viewpoint has been calibrated against a plate.
