# Building a game at the fair

## First playable scenario proposed for production

A visitor arrives outside Administration with a pocket guide. Find the fountain, cross the south bridge, look back toward the dome and locate the Republic. At each observation point, offer an optional notebook entry with a period source and a modern explanation. Let visitors return in any order. Finish when all four entries are collected. This is a proposed exploration loop, with no genre or engine dependency.

The browser already provides movement, proximity labels, the route and archive. Journal progression, persistence, characters, dialogue and native engine collision remain production tasks.

## Import contract · schema 1

Use **Game data** and **Export GLB** from the same checkout. Run
`python check_game.py coh.json Court-of-Honor.glb` on the downloads before importing. Use `node check_route.mjs` in the repository for route checks.

- The GLB holds visual meshes and a scout camera. Read node extras before an importer strips them. Join each JSON entity to exactly one GLB group by stable ID, for example `coh.Republic`. The node name is a fallback. Keep IDs through renaming and mesh replacement. Metadata references resolve in SOURCES.md. The meshes currently use a common district origin. Do not place geometry a second time at an interaction point.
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
