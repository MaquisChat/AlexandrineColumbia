# Building a game at the fair

## University of Chicago campus

Load `university/plates.js` and `university/plan.js` after `exhibits/days.js`, followed by `campusModel.js`. The plan uses eastward Midway station and northward offset in feet. Apply the Midway rotation and origin once. A building’s `anchor` is already in absolute east, north and up feet. Camera eyes and targets are absolute too.

Game data in `grounds.university` and the GLB root’s `university` JSON property carry the building envelopes, sources, planned views and construction states. Match each child of `coh.University_of_Chicago` by `campusId` and use its `stage` field. The game record contains the full chronology, while the GLB contains only the selected forms. For a portable timeline rebuild each stage from the plan. A missing stage means the structure is absent. When a phase has a `landscape` field the surrounding park uses that existing phase. Always select the University geometry by the actual phase ID.

The 1893 walking area meets the boulevard beneath the viaduct at station 2308. It uses conservative bounds around the visible building envelopes for the operating fair. For general character movement use independent collision meshes. Other dates are aerial studies. The summer campus adds about 42,300 triangles and the June 1933 study about 294,000 before culling. Geometry and the shared nighttime light circuit are independent of the Blender detail preset. Removed forms release their geometry on each date change.

Run `node check_university.mjs` with Three.js 0.180.0 to validate both directions of travel through time, mesh placement, links to plates, image checksums and the walking connection.

## Manufactures and Liberal Arts · Blender interchange

The [standalone study](blender/manufactures/README.md) uses the existing navigation and exhibit layouts. Its GLB carries the `coh.Manufactures` site anchor in glTF world metres at (19.812, 0, −347.0148). Leave that translation intact. Convert a local camera eye or target (x, y, z) in feet to (65 + x, z, −1138.5 − y) × 0.3048 in Three.js. The sidecar records lens length on a 36 mm sensor and the original stop ID for S35–S46.

Use [the existing plan](manufacturesPlan.js) and [roof route](roofWalk.js) for movement. The standalone GLB is static. Keep the route graph, lift logic, clock behavior and visitor toggle in the host game. The [placement script](blender/manufactures/place.py) lists all 16 predecessor layers to suppress. Do not overlay both envelopes. Read each node’s `evidence`, `archive_url` and, for the exhibition lots, `fair_group` before batching. The [offline viewer](blender/manufactures/viewfinder.js) demonstrates material batching and GPU instancing for visual inspection. It merges geometry and does not preserve per-object picking. Keep a separate ID mapping for gameplay interactions.

The continuous fair uses [split display meshes](blender/web/README.md) from layers 01–08. The exterior replaces only the shell. The complete set also takes over the gallery, elevators, roof promenade, chime and lamp rings. The common floor, furniture, exhibit lots and people keep their textures, behavior and IDs. The four clock faces follow the fair’s effects time, starting at 10:10. The entrance link is an additional browser viewpoint at (54, 254, 5.5) feet facing north. The exported stop list and S35–S46 are unchanged.

Run `node check_manufactures_walk.mjs` with Three.js 0.180.0 to exercise keyboard and touch movement, then raycast both sets of Blender geometry. The test checks clear paths and supports at specific points. A game using a wider character controller should check its own capsule against the walls and railings.

[Blender checks](blender/manufactures/check.py) sample the walking surfaces, the camera origins and the continuous tracking shot. They do not test a swept player capsule. [GLB checks](blender/manufactures/check_glb.py) verify all seven textures, vertex paint, lot IDs, source references and camera data. Benchmark on target hardware before streaming this standalone model to phones.

## Study 19 · Walking from Anthropology to Forestry

**Game data** adds `buildingStudies` with 31 close camera compositions, supplementary records and the placement of two new walkable halls. Each camera stores an eye and target in fair feet. Resolve record IDs against the base photos, supplementary sources and the architectural citations. The placement origin gives the floor center. Rotate around the vertical axis by `angle` radians. Distances and levels here use feet. Each streamed mesh already includes this transformation and a conversion to metres.

The original lots and camera IDs remain available. Suppress the individual `South_Grounds` meshes by their `lot` field and the corresponding Study 18 relief when using the full building. Keep the original hall in an archived layer when building a new film scene. See [Forestry placement](blender/forestry/place.py) and [Anthropology placement](blender/anthropology/place.py).

Use [anthropologyGrade](anthropologyWalk.js) before [forestryGrade](forestryWalk.js), passing east, north, previous ground height and whether both parts of that hall are ready. A finite result is the new height, NaN rejects the step, and undefined passes it to the next test. A closed building retains safe approach paving. The two buildings can coexist in the lane between them. A visitor can walk straight from the north apron to the main aisle, ascend a return staircase and follow the four-sided gallery. The gallery is 22 ft above the fair plane, 18 ft above the interior floor. The B21 and B22 cameras are across the rail from their walking positions. Forestry uses the fair plane with sixteen openings, a covered walk, and obstructions around the redwood and displays. The browser constraints approximate the floor plan. Build engine collision volumes separately for other movement types and physics.

Run `node check_anthropology_walk.mjs`, `node check_forestry_walk.mjs` and `node check_studies.mjs` from the repository root.

## Study 18 · Architectural detail streaming

The 112 site layers sit outside the stable gameplay graph. Keep the original routes, stairs, interaction targets and walk boundaries. Their visual geometry adds no collision or new accessible rooms. Cinematic cameras and local bounds are in [architectureList.js](architectureList.js). **Game data** includes this manifest. **Export GLB** retains the stable base model. Use [the Blender assembly](blender/grounds/README.md) for the new details in film or engine work.

The browser loads up to two nearby sites on Balanced and five on High, with additional fine relief close to the camera on High. Low uses the original buildings and the main layer of the stand-alone Cliff Dwellers exhibit, which has no older model. Each site has one download containing its available levels. Only the requested meshes are instantiated. These additions are hidden outside the operating fair and during arena tracking. Missing geometry leaves the underlying building available. Verify new interaction paths with the full model, including narrow entrances.

The AC18 packs store a little-endian vertex count and face count per layer, three float32 offsets and three scale factors in metres, uint16 XYZ coordinates, three indices per face and one finish index per face. Indices are uint16 for up to 65,535 vertices and uint32 above that. The Anthropology site serves as a readable [indexed JSON example](browser-models/grounds/B-anthropology.json). Its coordinates already use model metres. All new layers use local east, north and up axes. The browser maps these to X, negative Z and Y, then applies the site angle and origin once.

## First playable scenario proposed for production

A visitor arrives outside Administration with a pocket guide. Find the fountain, cross the south bridge, look back toward the dome and locate the Republic. At each observation point, offer an optional notebook entry with a period source and a modern explanation. Let visitors return in any order. Finish when all four entries are collected. This is a proposed exploration loop, with no genre or engine dependency.

The browser already provides movement, proximity labels, the route and archive. Journal progression, persistence, characters, dialogue and native engine collision remain production tasks.

## Electricity Building · Blender study 02

The [Blender building and reduced GLB](blender/electricity/README.md) carry the Study 16 anchor `coh.Electricity` at (−832, 645, 0) ft. Apply this translation once. In a Blender import the placement tool hides the five original groups `Electricity`, `Electricity_Interior`, `Electric_Tower`, `Bell_Telephone` and `Electrical_Exhibits`. It can coexist with the Administration study.

Use `navigation.electricity` and `electricityRoute` from [world.js](world.js) to locate the 26 ft deck, four stairs and two bridges. The Blender checks sample floors and walking clearance, including both levels at the bridges. Replace stair treads with sloped collision surfaces for a controller that follows the continuous rise. Test full player volumes and side clearance before enabling free exploration. The 82 ft Tower of Light and the café bows need updated bounds for visibility and lighting. Budget separate distance meshes, baked materials and collision before shipping. The three animated color circuits belong to the night Blender master. The GLB is static.

## Administration Building · Blender study 01

The [editable model and reduced GLB](blender/administration/README.md) share the Study 16 anchor `coh.Administration` at (−1,050, 0, 0) ft. The reduced asset already carries its world translation. Use a local copy with the parent translation zeroed if an engine applies the placement separately. Hide both the original exterior and `coh.Administration_Rotunda` when testing the replacement. The supplied Blender placement script handles both.

For the existing S7 path use `--clear-path` to hide the coin exhibit and the monument. With both visible, route around the fence and the plinth before testing collision. Use the four entrances to check scale and eye height. The GLB is a visual prototype with linked geometry. Budget separate collision, baked textures, distance levels and a mobile performance pass before streaming it into the game.

## Import contract · schema 1

Use **Game data** and **Export GLB** from the same checkout. Run
`python check_game.py coh.json Court-of-Honor.glb` on the downloads before importing. Use `node check_route.mjs` in the repository for route checks.

- The GLB holds visual meshes and a scout camera. Read node extras before an importer strips them. Join each active JSON entity to exactly one GLB group by stable ID, for example `coh.Republic`. The node name is a fallback. Keep IDs through renaming and mesh replacement. Metadata references resolve in SOURCES.md. The meshes currently use a common district origin. Do not place geometry a second time at an interaction point.
- JSON uses local east, north, up in feet. Origin is nominal basin center at promenade grade. Convert to Blender meters with 0.3048 × (E,N,U), raw glTF meters with 0.3048 × (E,U,−N), or Unreal centimeters with 30.48 × (E,−N,U). Apply each conversion only once. Verify the Administration apex at 6705.6 cm in Unreal and eastward travel toward the Peristyle. These axes are local to the court.
- Reject unknown schema versions and mismatched revisions. Increment revision for layout changes. Preserve archived snapshots by Git commit. Release a migration table if IDs change.
- Stops are [ID, label, eye E,N,U, look-at E,N,U, evidence note]. S0 is a scout camera. S1 is the default player spawn. Spawn the player on the floor below the eye. Route pairs are horizontal waypoints in traversal order, sampled for connectivity. The bridge adds 0.36 ft to walking eye elevation.
- Navigation bounds and obstacle boxes are [minE,minN,maxE,maxN], inclusive. Exclude boxes and circle interiors [E,N,radius] from the bounds. Bridge rectangles set grade only. These are conservative point-walker rules. Build separate simple colliders for floors, edge rails, lamp posts, walls and steps. Bake navigation for the chosen capsule, with ramps or links across grade changes. Verify that no path crosses open water. The visual water surface has no gameplay authority.
- Interactions resolve their horizontal center from a stop. Each radius is in feet. Enable only for grounded visitors in the district, with an accessible prompt and explicit input. The target is the subject being observed, potentially across the water. Keep observation points separate from object pivots. For overlapping prompts use nearest distance then stable ID.
- Keep game state in a separate save, for example `{"schema":1,"worldRevision":2,"district":"coh","checkpoint":"S2","collected":["coh.inspect.S2"]}`. Collect once per ID. On load, revalidate the checkpoint against current walkability. Fall back to S1 if a location was retired. Keep credits, camera fits and source records read-only at runtime.

## Production boundaries

Use separate layers for documented site geometry, inferred dressing, visitor simulation, story events and film overrides. Keep invented dialogue and quests in a clearly identified fiction layer. Every historical notebook claim needs a source ID, locator, uncertainty and review status. Exclude unlicensed scans from builds. A functioning game must tolerate missing archive images and disabled networking.

For Unreal, generate a Data Table or Primary Data Assets from the JSON. Build interaction actors separately from imported meshes. Use Sequencer on a film-only layer. Split large structures into facade modules with local pivots, simplified collision and distance proxies before adding crowds. Stream districts by stable district ID and test transitions first at the canals. Profile packaged movement and streaming on an agreed reference PC before setting crowd counts.

## Acceptance for the first game prototype

Walk S1 → S2 → S4 → S3 and back without flight, jumps or invisible water crossings. Test a controller and remappable keyboard input. Save at S2, reload, collect in reverse order and confirm no duplicate rewards. Remove the photo cache and verify that movement, journal text and completion still work. Reimport a revised hall and verify interaction targets, saved progress and historical cameras. Track frame times separately from offline film quality.

## Revision 3 compatibility

The 12 entity IDs, four interaction anchors, route and coordinate conventions remain stable. The expanded canal exclusion reaches the ends of the bridge railings. Keep the bridge approach open on both ends. The ground mesh now includes vertical banks, water below grade and shallow spans. Retain separate collision surfaces for character movement. The openings in building facades do not indicate enterable rooms.

After importing the revision 3 GLB with import_scene.py, run `blender -b Court-of-Honor.blend --python-exit-code 1 -P check_floor.py`. The test casts vertical rays from 2 m at intervals of at most one foot along the route centerline. It checks the landing surface, normal and grade at interval midpoints. It does not test capsule width, edge transitions or the whole walkable region. Keep native engine movement tests in the production plan.

The game JSON retains match for P1 and adds westMatch for P2-017. Treat both as optional camera metadata. They are elevated archival viewpoints, unsuitable as player spawn locations.

## Revision 4 · Basin walk and film layers

The existing four observation IDs and all 12 entity IDs remain valid. Two optional notebook entries extend the route. Use S1 → S6 → S2 → S4 → S3 → S5, about 613 m. S6 looks at the barge from outside its railing and S5 looks toward the Peristyle from the eastern approach. The two fountain observations deliberately share the same target. Key rewards by interaction ID. The portal itself is beyond the walking boundary, accessible for flight scouting only.

Use the current GLB and world.js together. The route centerline has 2,012 floor checks. The seating stays inside the reserved lawn strips and the lamp and post rows are on the water side of the walking boundary. The simplified floor and collision rules still need capsule testing in the target engine.

The reflective plane is a browser preview layer. R toggles it. Its second camera pass costs extra rendering time. The GLB exports the underlying static water mesh for a film or game material. Keep moving water, reflections, spray, flag motion and animated lighting as separate production effects. The static flags use the fabric material. The figures are suitable for distance and blocking. Budget separate detailed sculpture for close shots.

The optional eastMatch camera is a research view tagged for review. Blender preserves it alongside both earlier cameras. Use the plate aspect ratio for framing checks. The game should never use these cameras as spawn points.

## Revision 5 · Real-time and film lighting

The court keeps the same game entities, interaction IDs and walking footprint. Use a matching revision of the importer and scene. The following optional fields are additive to schema 1.

| Field | How to use it |
|---|---|
| lighting | Three artistic presets. sunENU is a direction from the scene toward the light in local east, north, up axes. Normalize it before conversion. Intensities are renderer-specific. |
| look | Selected preset, effect frame, fps, spray and reflection flags. Pause before downloading related files if the frame must match across exports. |
| effects | Electric pool origins and rise bounds in feet, counts and source IDs. In fountains.js, each jet follows gravity at 32.174 ft/s². The random seed is fixed at 1893. |
| lampRows | positionsMetersThree is a flat sequence of triples in **meters** ordered east, up, south. The weight array scales the glow sprites. Convert each triple (x,y,z) to Unreal centimeters as (100x,100z,100y). Never apply the feet conversion to these points. |
| filmView | C1 stores a scouting eye and target in local feet with vertical field of view in degrees. Exclude it from checkpoint and navigation logic. |

Use a batched emissive mesh or particle system for the lamps. Real-time light actors per bulb would be costly. The viewer uses one points draw for the lights, three for the spray and a second scene pass for basin reflection. The controller allows disabling reflections and jets independently. Pause to reuse still frames when no view changes. Frame stepping evaluates spray and ripples from time without playing through earlier frames.

The GLB carries textured base colors, ornamental geometry, plants, the selected material emission, Scout extras and lamp coordinates. The Blender importer constructs an editable lighting collection for the selected look. It adds two directed lights, a facade light and one emissive lamp mesh when electric lighting is active. Scene frame zero is the start of the effect clock. Browser shaders, procedural sky, spray, reflections, paving light pools and bump response need their own implementation in the target renderer. Do not assume matching exposures.

For handoff, validate the exported pair using check_game.py and check the Blender route with check_floor.py. Test each appearance on the deployment GPU before setting frame budgets. The 24 fps setting controls the effect timeline and does not certify playback performance.

## Revision 6 · First walkable interior

S7 (key 9) starts on the floor of the Administration rotunda facing east. Keeping forward motion leads through the open screen to S1, while reversing from S1 leads inside. The route now covers roughly 672 m including this segment. The room adds coh.Administration_Rotunda and coh.inspect.S7. Preserve the original exterior ID. The surrounding walls and roof openings belong to the updated exterior, so import both groups from the same revision.

For the player, union the original walkable region with the circle and passage defined by navigation.rotunda in feet. The corridor is intentionally narrower than the visible doorway. Use a flat collider at grade for the inlay. The upper gallery, offices and other exits are outside the visitor path. Keep these closed when baking navigation. The floor test checks three east doorway rays and samples the clearance between dome shells. It does not replace a full collision bake. The Blender importer adds two editable interior fill lights.

## Revision 7 · Electricity Building

The branch starts at S1 on the existing walk. `electricityRoute` lists [east, north, floor elevation] triples in feet. It passes the Franklin statue, S9 at Bell Telephone, S8 at the tower and S10 in the southwest gallery. It then crosses the south bridge, descends the opposite staircase and loops around the exhibit. The route covers about 576 m including its shared approach and return segments. Both directions are tested. The ground route through Administration and the Court is unchanged.

| Stop | Key | Target group | First archive record |
|---|---|---|---|
| S8 | 0 | coh.Electric_Tower | P2-030, hall interior |
| S9 | B | coh.Bell_Telephone | P2-032, Bell's pavilion |
| S10 | G | coh.Electricity_Interior | D1-650, gallery plan |

The exterior retains `coh.Electricity`. The remaining demonstration kiosks are in `coh.Electrical_Exhibits`. Keep these five groups together when streaming the building. The new interactions include ordered `records` keys into the photo catalog. They link to historical evidence for the tour. Check proximity in three dimensions using the stop eye to avoid activating an upper stop from beneath it.

- `navigation.electricity.ground` and `gallery` are separate unions of rectangles. Apply `obstacles` and `circles` to the ground only. Assign the upper rectangles the height in `level`. Preserve both levels where a bridge spans the nave. The `bridges` list gives northings. The `exhibits` entries give [east, north, side, type] for display construction.
- `stairs` contains [east, north at foot, north at head, usable half-width]. Interpolate from 0 to `level` along each flight. Walk on a ramp in the game and keep the individual treads in the film mesh. Preserve the current elevation across horizontal moves. The browser limits a single elevation change to 1.4 ft and checks each axis separately. Descend through a stair link to return to the nave.
- `hallLighting.points` holds [east, north, height, color, intensity] for the six interior fills. Positions are in feet. Rebalance the artistic intensities per renderer. The Blender importer adds these lights and the three named scout cameras. Keep the photographs and floor plans separate from the render layers.

Run `node check_route.mjs` and validate matching JSON and GLB exports using `check_game.py`. Run the Blender import followed by `check_floor.py` to sample the walking surface and 2 m head clearance. The latter checks all 42 treads in three lanes on each of the four stairs. The browser uses conservative walking strips. Additional work includes capsule clearance, detailed exhibit collision, crowd navigation, and a target-device performance pass.

## Revision 8 · Jackson Park and Midway Plaisance

Keep the original `coh` namespace and Court origin for continuity. `world.js` contains the archive, original stops, lighting and existing routes. Load `midway.js` then `grounds.js` after it to append S11–S34, their records, new views and the full site plan. The browser’s **Game data** export includes the assembled plan. The three-dimensional terrain and the interactive map use the same data.

| Field in `grounds` | Use |
|---|---|
| land, water, islands | Closed outlines in local feet, without repeated endpoints. Water areas cut through the main ground. Add islands back. The lake extends beyond the park. |
| lots | [name, east, north, width, depth, angle in radians, kind, height]. Existing Court buildings use kind `court` and a zero height sentinel. Heights for other sites are design inputs. Read actual bounds from the meshes before making colliders. |
| routes | Each record has a name, width and a polyline of [east, north] pairs. Union the segment capsules at grade with the original navigation area. Use half the width less `clearance` for each radius. The browser checks a point walker. |
| bridges, pier | A bridge uses two endpoints and a width. The pier is a center, width, depth and angle. The dedicated walk strips determine accessible areas. |
| midway | The origin is the west end. Station distances increase toward Jackson Park. Rotate local pairs by `angle` before adding the origin. Lots are [name, start, end, inner offset, outer offset, type]. Positive lateral offsets face 59th Street. The wheel center is already in district coordinates. |

The 31 exterior paths total about 13.7 km when their individual lengths are summed. They include alternative paths and both sides of the wheel. They form a network connected to the Court. This figure is neither the length of a historical tour nor a claim about original road mileage. Visitor movement is limited to the designed paths. Use flight to scout the remaining exteriors. The two earlier interiors retain their own walk logic.

The GLB uses 40 named groups. Group the surrounding park separately from the tower, Ferris wheel, Midway, major halls and vegetation. Split secondary districts into smaller cells when implementing streaming. The current exhibit rows and wheel are static, with multiple parts merged per material. A functioning ride will need a new articulated hierarchy. Keep cars upright when the wheel rotates. Live traffic, crowds, interiors of new buildings, game saves and engine collision remain production work.

The GLB root stores `routeNetwork` and `siteCameras` as JSON strings for Blender. The importer adds a **Fairground views** collection with 24 ground compositions plus the C2 fair aerial and C3 Midway panorama. Their framing is artistic. They have no archival registration. **Scout** remains the current camera. Retain source IDs when splitting scene groups. Map pin numbers are display order only. Save stable stop IDs instead.

### Validation

Run `node check_route.mjs` for route continuity and the existing room and stair checks. Download both game data and GLB from the same page, then use `python check_game.py coh.json Court-of-Honor.glb`. To check Blender geometry and camera construction together, use a fresh output location and run

```sh
blender -b --factory-startup --python-exit-code 1 -P import_scene.py -P check_floor.py -- Court-of-Honor.glb
```

The new floor check casts from two meters above the center and both playable margins at intervals of at most two feet. Study 08 passes 67,590 new probes, along with the Court and interior tests. The avenue surface lies 0.04 ft below Court paving to avoid overlapping faces. This tests route samples, not a moving capsule or every point in the polygon. The complete scene is a desktop blockout. Budget for occlusion, streaming, simplified collision and measured device performance before populating it.

## Study 09 · Manufactures and Liberal Arts

Load `manufacturesPlan.js` after `grounds.js`. Read the assembled `navigation.manufactures` object from Game data or parse the identical JSON string in GLB root property `manufactures`. S35–S43 are visitable on foot and carry `coh.inspect.S35` through `coh.inspect.S43` interactions. The fair map uses S35. Open a stop directly by appending its ID, for example `index.html#S37` for Russia. The nine compositions also appear in `siteCameras`. The Blender importer transfers their source IDs and notes to camera properties. Study 10 adds the first interior photo comparison.

### Navigation in local feet

The center of the clock crossing is [65, 1138.5]. Each rectangle is [west, south, east, north]. Build or stream the main exterior and roof together as `coh.Manufactures`. Keep `coh.Columbia_Avenue`, `coh.Meneely_Chime`, `coh.Manufactures_Galleries`, `coh.Manufactures_Stands` and the seven `coh.Exhibit_*` groups as individually replaceable scenery. The floor belongs to Columbia Avenue. Concurrent loading at all four doors keeps long interior sightlines open.

| Field | Use |
|---|---|
| ground, obstacles, admissions | Use the union of ground rectangles at grade 0. Exclude obstacles except for the explicitly open admissions. This permits entry along the center of Norway, Russia and Austria and along both jewelry entrances. Most counters and secondary stands are visible from the aisles only. |
| stairs | Each row is [foot east, foot north, head east, head north, usable half width]. Interpolate from grade 0 to level 26 along the flight centerline. The 12 ft stairs use 44 treads each. Their slope and total rise are working assumptions. |
| gallery, upperBlocks | At the upper level combine the gallery rectangles and exclude upperBlocks. Where levels overlap, choose the surface continuous with the previous elevation. Test stairs first. The browser allows a maximum 1.4 ft grade change per step and places the eye 5.5 ft above grade. |
| routes | Ordered arrays of [east, north, grade] points. The first two paths traverse both axes between exterior walks. The remaining paths connect the exhibits, camera marks and stair approach. |
| fronts, stands | Main exhibit records give the front center, angle, width, depth and plate. Secondary stands store [east, north, angle, label, depth, width, style index, base grade]. Width follows the angle counterclockwise from east. Depth extends 90° farther counterclockwise. |
| decks, fingers, supports, rails, benches | Scenic construction data. Use the narrower movement surfaces for collision. The projecting strips count both long sides and ends. |
| lights | [east, north, height, color, power]. The browser reuses six point lights across both exhibition buildings. Blender creates a separate, editable light at every position. Treat intensity as a starting value for each renderer. |

Run the same three tests described in Study 08. They exercise walking in both directions, compare the matching GLB and Game data, and cast against the exported mesh on every staircase and projecting strip. The scene still needs production collision, mesh simplification, occlusion and performance testing on the target platform. The browser's point walker leaves gaps between mapped areas and does not model crowds or headroom dynamically. The Study 09 decorative archways, chime and exhibits have no gameplay logic or animation.

## Mobile exploration · Study 09

The mobile viewer shares the desktop model, camera IDs, feet-to-meters conversion and navigation data. The schema and spatial revision stay unchanged. `touch.js` chooses the compact layout on primary coarse pointers and touch-capable screens up to 1,100 CSS pixels wide. Use `?touch=1` to force it or `?touch=0` to force desktop controls. Put the query before any camera fragment.

`createTouchExplorer` assigns one pointer to each joystick, altitude button or swipe. The left stick supplies analog movement in camera yaw space. The right stick supplies sustained yaw and pitch. Dragging the canvas changes orientation directly. Holding both sticks works simultaneously. A radial dead zone suppresses small deflections. Combined keyboard and touch motion is limited to the same unit vector used by the keyboard. Ground movement uses the existing walkGrade function, including level transitions on stairs. The Fast toggle uses the Shift speed multiplier. Pointer cancellation, loss of capture, switching viewpoints, opening overlays, a resize and losing focus all release active gestures.

### Display budget

[Blender architecture](blender/web/README.md) streams independently of the exported model. The viewer uses instancing and indexed material palettes to share repeated bays and display cases. The temporary substitutions keep the Study 16 anchors stable. See [the twelve camera compositions](studyViews.js) for the B-series inspection points.

| Preset | Pixel ratio cap | Drawing buffer limit | Sun shadow | Nearest hall lights | Indoor visibility margin |
|---|---|---|---|---|---|
| Low | 0.78 | 1.1 MP | Off | 2 | 180 ft |
| Balanced | 1.1 | 1.8 MP | 1,024 px | 4 | 420 ft |
| High | 1.6 desktop, 1.25 touch | 4.5 MP desktop, 2.1 MP touch | Up to 4,096 px desktop or 2,048 px touch | 6 | Always visible |

Auto chooses Low, Balanced or High from device hints. Touch starts with animation paused and multisampling off. Graphics preferences are stored locally where available. Only High initially activates the basin reflector. Users can override reflections between preset changes. Balanced suppresses reflections while a detailed model is active. `graphics.js` hides distant interiors temporarily during a render, retaining exterior shells. It restores visibility in a finally block. The full scene is still assembled in memory. Exporting on a phone can exceed device memory. The GLB and game files retain all 51 model groups regardless of display settings. Stills use the current drawing buffer resolution.

### Verification

Serve the project over HTTP and run `python check_touch.py http://127.0.0.1:8000/` with Python Playwright and Chromium available. The optional `CHROMIUM` environment variable selects a browser executable. The test starts at S35 and drives real touch events through Chromium emulation. It checks movement and release, heading, map access, flight, vertical movement, landscape layout and the Low preset. Keep the route, export and Blender checks as well. Emulation exercises the interface. Measure loading, frame rate, memory and thermal behavior on target phones before promising device support.

## Study 10 · Exhibition details

Schema 1, spatial revision 10. All previous stop, action and entity IDs remain. Rebuild collision for the exhibit floor before resuming a revision 9 save. Centerline positions can now intersect chairs or elevator shafts. Validate the saved position against the new exclusions and admissions, then use the nearest valid location on the same level if needed.

| Stop | Interaction target | Source cues and traversal |
|---|---|---|
| S44 · French Republic Room | `coh.Exhibit_france` | Open the central lane into the room. The path ends before the sculpture. See D1-117, D1-118 and P2-010. |
| S45 · Century Clock | `coh.Exhibit_horology` | A 20 ft clock with a central approach and two side corridors. The eight local pivots are children of `Century_Mechanism`. D1-341 gives the advertised size and figure count. |
| S46 · Otis roof elevators | `coh.Roof_Elevators` | Four stationary shafts just north of Austria. Keep the perimeter blocked. Revision 14 adds a transfer to S66. See ML-GROUND and D1-238. |

The new `navigation.manufactures.lifts` array gives four [east, north, grade] centers in feet. The ground network branches around both the centerline chairs and the shafts. Routes 0 and 2 run on opposite sides of Columbia Avenue, 11 ft from center, and reconnect at each end. Route 1 traverses the perpendicular avenue. Use intermediate segment joins. The preexisting approaches from the park still connect to all four portals. Check the new side admissions as well as the routes to each camera. The nearby action radius remains independent of the walking collision.

**Clock playback.** GLB captures a single pose and exports four train nodes with 25 figures each. The importer constructs eight editable rotation drivers at the scene frame rate. Set an absolute time using the [clock equations](SOURCES.md#replaying-the-clock) to reproduce the same frame in an engine. The hands, pendulum and trains are an animation study. There is no reward or puzzle tied to their state.

**Shot continuity.** The GLB root now carries 42 `siteCameras` records including C1–C6. C4, C5 and C6 in `detailViews` are flight compositions with source IDs and no walk interaction. Select them under Film views or open `#C4`, `#C5` or `#C6`. The Norwegian archival camera is distinct from the S36 walking viewpoint. Preserve `interiorMatch.shiftY` when reprojecting P2-011. The principal point in pixels from top left is [width/2, height × (0.5 + shiftY)]. Blender uses vertical sensor fit and the same positive shift. The raw glTF perspective camera has no lens-shift field. Use the Scout extras or saved camera JSON to restore the offset. Run `python fit_camera.py` with NumPy and SciPy to reproduce all four fits.

**Rendering.** The complete export contains approximately 1.94 million triangles. Exclude the semitransparent `floorShade` contact layer from physical collision and remove it if using baked lighting. Surface textures and the inscription sheets travel in the GLB. Sculpture, façade reliefs, wheels and casework still need level-of-detail meshes for a shipped game. The browser shifts illumination among nearby fixtures, and its Low and Balanced presets omit distant interior groups during rendering. They preserve the full scene in exports.

Run `node check_route.mjs`, `python check_game.py coh.json Court-of-Honor.glb` and the Blender import and floor checks from Study 08. The floor checks now distinguish the hanging fabric from the high roof above it. The touch test also visits the three additions, opens Norway's archive comparison and switches to the barge camera. It uses emulated input in Chromium.

## Study 11 · Wild West showgrounds

Spatial revision 11 retains schema 1 and every earlier interaction ID. Load `showPlan.js` after `manufacturesPlan.js`. The resulting **Game data** file contains 59 entity groups and 50 walking interactions. Its `grounds.wildWest` object also travels as JSON in the GLB root’s `wildWest` property. The [historical ledger](SOURCES.md#study-11--buffalo-bills-wild-west) explains the disputed orientation and admission. This is a separate attraction. No ticket purchase, quest or inventory state is required to enter the model.

| Stop | Destination | Game target |
|---|---|---|
| S47 | 63rd Street admission and tunnel | `coh.Wild_West_Gate` |
| S48 | Grand Review at the rail | `coh.Wild_West_Review` |
| S49 | West stand looking toward the scenery | `coh.Wild_West_Grandstand` |
| S50 | Camp lane | `coh.Wild_West_Camp` |

**Space.** The remaining groups are `coh.Wild_West_Grounds` and `coh.Wild_West_Arena`. In the show plan, x points toward 63rd Street and y toward the eastern scenery. Rotate each local pair by `angle` radians and add `center` to get Court east and north in feet. The GLB already applies this transform. Static scenery is baked in model coordinates. The `Grand_Review` parent supplies translation, orientation and the 0.3048 conversion for the moving models, whose children are in local feet. Keep this parent when extracting the take.

**Walking.** At the east end of the Midway (S28), follow Stony Island south. Turn west at 63rd and pass through the ticket arch to reach the promenade. The 62nd Street branch leads to the camp. The four paths are included in the connected 35-path network. The visitor can follow the U around the seating at grade. The rail excludes the arena. The benches, railway and tents are scenery. Rebuild collision from the paths and structural surfaces, excluding crowd cards, contact shadows and animation rigs.

**Performance.** For live playback use `showReview.js` and `showRider.js`. Four companies of six ride in two files around straight lengths of 305 ft joined by half circles at radii 207 and 193 ft. The mean speed is 10.24 ft/s. Each file adjusts its speed to complete a lap in the same time. Stride phase uses distance divided by 5.12 ft plus a per-rider phase offset. Time is absolute, so resetting, stepping and re-entering the visible district are deterministic. Low and Balanced omit distant rider updates and draws. The full export is about 126 MB with 2.26 million rendered triangles including repeated meshes. Bake lower detail variants for distant rendering before shipping a game.

**Film.** C7 is the overview. C8 follows the first horse from inside the track. The `siteCameras` collection gives the frame-zero composition. The moving camera widens its lens in portrait mode. Watch Wild West starts playback at frame zero, including other timed effects. Move or turn to detach. **Export GLB** samples 12 seconds of the Grand Review at 24 fps, including the two endpoints. It writes absolute glTF times beginning at the Scout frame. Each of the 24 mounts has an independent 16-joint skin. A tracking take also keys the Scout camera. The importer marks the first frame on the Blender timeline and leaves Scout active. Scrub the 288 frames following that marker. For a longer take, re-evaluate the procedural circuit. A short clip will jump if looped.

**Verification.** `node check_route.mjs` checks the park connection, camp, tunnel, rail and excluded interior. `python check_game.py coh.json Court-of-Honor.glb` checks the skins, source IDs, channel durations and optional camera movement. `check_floor.py` evaluates the lead mesh at four times in Blender, checks ground contact and travel, and tests camera distance during tracking. `check_touch.py` reaches all four stops and starts the moving view. Test on physical devices before choosing mobile memory and frame-rate budgets.

## Study 12 · Public halls and the Chicago programme

Revision 12 retains schema 1, adds S51–S63 and C9, and binds 72 entities to the exported scene. The 63 walk stops have interaction records. The 62 site cameras include S11–S63 and C1–C9. Earlier Court views remain separate. The 74 paths in `grounds.routes` cover 19.04 km in aggregate, including both approaches and aisles.

### Interior access and streaming

Read `navigation.publicHalls.rooms` in **Game data**. Each row contains the shell node, interior node, stop ID, record IDs, footprint and orientation. Pair both nodes with their matching revision. Only the interior is culled at a distance on Low or Balanced. Its main and cross aisles carry an `interior` field in the route data. Each entrance meets an existing fair path. The 18 ft paths allow a 9 ft half-width. Fisheries narrows to 14 ft on its cross aisle and bends around the pool. Ground routes are point-walker references. Use separate collision for the exhibits and walls before baking navigation for a game character. Decorative mezzanines, secondary doors and stairs are scenery unless explicitly routed.

Retain the 65 local fill positions as lighting suggestions. Coordinates are in feet, and color and intensity follow the position. The viewer selects nearby lights and Blender builds the full set. The light setup, surface colors and exhibit placement are artistic choices. See the [stop and source table](SOURCES.md#study-12--public-halls-and-smaller-pavilions) for evidence and access changes.

### Show playback

Use **Watch Wild West** or open `#C9`. The selection repeats after 147 seconds. The cue selector and seek bar use the same absolute effect clock as the fountain and the Century Clock. Selecting an act restores tracking. Scrubbing pauses. Dragging the view releases the camera. The optional Web Audio mix starts with a gesture and stays in the browser. The **Programme** sheet pauses advancement while open. It combines the eleven animated selections with nine text entries. Keep the historical note and record IDs available independently of sound.

For a game, read `grounds.wildWest.programme`. Each timed cue gives its printed number (0 for the overture), title, start and duration in seconds, note and record IDs. Entries in `archiveOnly` are [number, title, summary]. C8 remains the uninterrupted review. S48 is the spectator position at the rail. Only the C9 viewpoint switches to the edited show. Its cameras and horse positions are in the same arena coordinates as C8. See [showPerformance.js](showPerformance.js) for paths and [showRider.js](showRider.js) for stance and gait. The fast stride covers 13.5 ft per cycle. Rolling wheels are keyed in the vehicle frame. The browser suppresses distant fair geometry only for the enclosed tracking views and restores it for exports.

### Cutting a shot

Pause at the desired frame and export the GLB. On C9 the take ends at the next cut or after 288 frames, whichever comes first. Only the current cast is included. Export each desired cue separately to build an edit. The Scout extras `programmeCue`, `leadName` and `takeFrames` identify the selected number, a horse group and the duration. The last sample is evaluated inside that same act even at the boundary. Absolute key times start at `frame / fps`. Blender places the matching cue marker and sets the frame range. Other views retain the Study 11 twelve-second Grand Review export. An untracked Scout remains stationary.

Run `node check_route.mjs` for the network and printed order, `python check_game.py coh.json Court-of-Honor.glb` for matching engine files and `blender -b --factory-startup --python-exit-code 1 -P import_scene.py -P check_floor.py -- Court-of-Honor.glb` for mesh, lighting and movement checks. The Chromium touch test exercises portrait and landscape, audio opt-in, show navigation, archival lookup and hall access. It cannot certify memory or playback speed on a physical phone.

## Study 13 · Periods and people

Schema 1, revision 13. The 82 groups in the 1893 model include three newly separated groups for longer-lived structures and seven visitor batches. Previous interaction IDs and the summer 1893 walking network remain. C10 adds the wheel approach. Load `history.js` after the derived plans. `FAIR.filmArchive.views` and `.acts` link films to camera or stop ID and programme number. The scene clock runs independently of archival time.

- `selection.period` selects one of `history.phases`. Only `fair` has the authored 1893 routes, gallery and collision system. Use `selection.visibleLayers` and the current GLB for a dated set. The full design data retains inactive entities for lookup. The GLB omits invisible groups. Construction_1892, Basin_ice, Clearance_1894 and Restored_Park are period scenery.
- `selection.visitors` contains stable IDs, feet coordinates, area, pose, clothing style and visibility. `selection.people` stores the master setting. People only appear in the operating fair. Each crowd group carries `visitors` and `visitorFaceEnds` in matching order. Each figure occupies triangles from the previous end (zero for the first) to the current end, exclusive. Read ranges before reordering triangles, welding or simplifying. Hidden visitors have no exported geometry. Figures are scenic, with no collision or pathfinding.
- The Wild West audience and cast follow the master switch. C9 stages 22 moving riders and one stationary observer in the Grand Review. C8 retains its 24-rider circuit. With people off or in another period, the exporter omits the mounted take and Blender uses one Scout frame.
- The GLB root stores JSON strings `history`, `filmArchive` and `selection`. Match the selection and revision across **Game data** and **Export GLB**. The camera JSON and Scout extras include the period, master setting and hidden IDs.

Run `python check_game.py coh.json Court-of-Honor.glb` to verify visible layers, archival joins, figure ranges and animation where present. Use `check_floor.py` on the complete, populated summer 1893 scene in Blender. The other dates have no calibrated walking surface.

## Study 14 · The roof and night lighting

Schema 1, revision 14. Preserve S0–S63, C1–C10 and V001–V143. Load `roofWalk.js` after `hallPlan.js` so the four roof stops are appended. V144–V171 belong to the roof. The fair has 84 entity groups.

- **Travel.** Read `navigation.manufactures.roof` in Game data. Coordinates are east, north and up in feet. The rectangle arrays use west, south, east and north. Build the upper navigation surface from the union of `walk` minus `blocks`, at `level` 220. The raw deck slabs extend into the clearance margins. Do not join this surface to the exhibits directly beneath it. The separate `routes` contain three-dimensional test polylines.
- **Lifts.** The two-way interaction in `roof.elevator` joins S46 and S66 within 44 ft of the shaft center at the corresponding grade. Place the player at the destination’s recorded position, heading and eye height. The transport is an instant transfer. The car models are static. The reported journey time is available for a future animated ride.
- **Camera.** S64 faces the Basin, S65 the northwest searchlight, S66 the bridge exit and S67 the northern grounds. Each composition has its own reference list. Walking uses a 0.28 m near plane even on the roof. The level action cancels held input, ends automatic tracking and zeros pitch and roll without moving the camera or changing the lens.
- **Lighting.** The summer 1893 night export has 9,648 sampled positions in `lampRows`. Coordinates are Three.js meters in east, up, south order. Each weight controls apparent size. Values at or above 1.85 use the cool arc tint. Use these as emissive instances with local lights for close shots. The browser and Blender enable the festive display at dusk and night only during the operating fair. Blender builds an editable lamp mesh with separate filament and opal materials and four roof spotlights. The WebGL haze, light pools and planar reflections stay in the viewer.
- **Validation.** Run `node check_route.mjs` and `python check_touch.py http://localhost:8000/` with the viewer running. Download Game data and Export GLB without changing the date or the people selection. Run the paired export and Blender checks described above with the full fair and people visible. The roof checks cover walking in both directions and clearance above the deck.


## Study 15 · Midway routes

Study 15 introduced revision 15. Load the scripts in the order in `index.html`. The added plates, notes and Midway plan follow the older routes and preserve S0–S67. Run `node check_route.mjs` for the graph and bidirectional traversal tests.

* `grounds.midway.pavilionStops` adds S68–S82. Each interaction links an existing group and its archive plates. The last stop points to `coh.Midway_Oak`, a separate mesh group retained through all timeline phases. Survival across phases is conjectural.
* `grounds.routes` adds eight connectors marked `midwayExhibit`. Their points are east and north feet at ground grade. Use these for path following. Render floors and enforce clearances using the walk rectangles. The connectors overlap existing pavement at the junctions.
* `grounds.midway.exhibits` supplies the origin, heading and local bounds. Local x is right and d is forward from the street. For angle a, apply (x cos a − d sin a, x sin a + d cos a) to the origin. The oak’s bounds use the main Midway frame.
* GLB extras retain the route network and midwayExhibits as JSON strings. The tree’s history travels with the Midway_Oak node. The Wild West programme carries the coach, performer and testimony notes. No historical identity is assigned to an animated rider.
* The speed setting is local to each browser and does not change exported animation timings or walk speed.


## Study 16 · Album stops and the calendar

Schema 1, revision 16. Scripts `exhibits/photos.js`, `exhibits/rooms.js` and `exhibits/days.js` run after `exhibits/plan.js`. Stops S0–S82 and cameras C1–C10 retain their IDs. Persist a period ID, never a slider index. The slider now contains fifteen entries.

- Join each `navigation.photoTour` entry to `stops` by `stop` and to `photos` by `photo`. The first interaction record gives the album page. `original` opens the archive reader, while `sourceImage` addresses the scan. Verify bytes against `photos[].sha256`. The GLB root stores the same tour as JSON text in `photoTour`. S83–S111 use public aisles and one Horticulture branch tagged `photoHall`. S112–S116 use Manufactures ground routes. Where prompts overlap, choose the nearest eye point within its interaction radius.
- Each `history.phases[]` entry with `special` set can be walked. Its `camera` joins `siteCameras` and its `records` resolve in the photo catalog. The day-specific groups carry `fairDays` arrays of eligible IDs. Chicago Day and Illinois Day share building decorations. Opening Day omits the finished wheel. Import the exported `selection.visibleLayers` as authoritative for that snapshot.
- `selection.visitors` and `hiddenVisitors` refer to the selected date’s population. The same ID can be shared across several dates. Use the master visitor control to capture an empty plate. Date-specific figures are anonymous and the boat parade is stationary.
- For filming, choose the date, lighting and people, then export matching Game data and GLB files for each setup. Archive links do not establish camera calibration, exact exhibit placement or reproduction rights. See the [Study 16 ledger](SOURCES.md#study-16--photographed-exhibits-and-special-days).
