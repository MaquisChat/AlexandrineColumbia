# Alexandrine Columbia

**A navigable reconstruction of Chicago’s 1893 World’s Columbian Exposition, built to double as a film set.**

**[Play the fair in the browser](https://alexandrine-columbia-1893.stony-alder-2823.chatgpt.site/)** · [Read the sources without WebGL](https://alexandrine-columbia-1893.stony-alder-2823.chatgpt.site/sources.html#oak). [Download the project ZIP](https://github.com/MaquisChat/AlexandrineColumbia/archive/refs/heads/main.zip), extract it and run `python -m http.server 3000 --bind 127.0.0.1` from the extracted folder. Open http://localhost:3000/ in a WebGL 2 browser. HTTP allows local model streaming. The GitHub copy loads Three.js 0.180.0 from jsDelivr.

The model is generated in JavaScript with Three.js and rendered in WebGL 2. Historical dimensions are authored in feet. **Export GLB** produces a scene in metres for Blender 4.3 or another glTF 2.0 importer. **Game data** supplies the matching navigation, source and interaction records.

## The University of Chicago along the Midway

[First classes in 1892](https://alexandrine-columbia-1893.stony-alder-2823.chatgpt.site/?period=uc-classes#university) · [Summer of the fair](https://alexandrine-columbia-1893.stony-alder-2823.chatgpt.site/#university) · [Harper Library in 1912](https://alexandrine-columbia-1893.stony-alder-2823.chatgpt.site/?period=uc-harper#university-midway) · [Campus in 1933](https://alexandrine-columbia-1893.stony-alder-2823.chatgpt.site/?period=museum#university)

Select **Timeline → University of Chicago** or pick the University on the fair map. The camera stays in place across 34 dates, including 19 additional campus milestones. At those dates the panel identifies the wider landscape used as a backdrop. The Fairgrounds tab retains its original 15 stops. Nine views cover the quadrangles, hospitals, athletic field and buildings along the Midway.

Use **Find a building** to frame a structure that stood or was under construction at that date. **Record** opens its library catalogue entry or another historical source. **Photos** includes 15 plates from Goodspeed’s 1916 history. A later view can show the form of an earlier building. See [the evidence ledger](SOURCES.md#university-of-chicago--18921933) for the dates and remaining uncertainties.

These are exterior studies. In the operating fair, walk north beneath the viaduct east of the Ferris wheel, then west on 59th Street and north on Ellis. You can also switch from the main campus view to Walk. Other historical dates use flight.

## Manufactures and Liberal Arts · Blender study 05

[Walk into Manufactures from the Court](https://alexandrine-columbia-1893.stony-alder-2823.chatgpt.site/#manufactures-entrance) · [Walk in after dark](https://alexandrine-columbia-1893.stony-alder-2823.chatgpt.site/?light=night#manufactures-entrance) · [Standalone camera tour](https://alexandrine-columbia-1893.stony-alder-2823.chatgpt.site/manufactures/) · [Compare 24 views with the historical record](https://alexandrine-columbia-1893.stony-alder-2823.chatgpt.site/manufactures/guide/)

[Build the editable hall and offline camera viewer](blender/manufactures/README.md) · [Read the research](blender/manufactures/Research.md) · [Open the 74 source records](blender/manufactures/sources.json)

Look down Columbia Avenue from the south, follow the aisle to the Meneely clock or visit the roof promenade. The Blender study adds 27 great arches, 30 stairs, five double rings of lamps, 155 editable exhibition groups and 45 removable visitors. Its 34 cameras include a one-minute tracking shot. The separate camera tour and photo guide remain available in **Buildings**.

Choose **Manufactures · South entrance** on the fair map or in the viewpoint list. Walk straight ahead with **W** or push the left stick forward. You can also enter through the other three doors. The detailed shell, galleries, clock, lamps and roof load as you approach. **Balanced** uses about 1.17 MB of compressed geometry and **High** uses 4.45 MB at close range. **Low** keeps the original walkable hall. Auto may select Low on devices with limited memory or data saving enabled.

## South Pond interiors · Study 19

[Anthropology main aisle](https://alexandrine-columbia-1893.stony-alder-2823.chatgpt.site/#B14) · [Ward’s mammoth](https://alexandrine-columbia-1893.stony-alder-2823.chatgpt.site/#B22) · [Forestry veranda](https://alexandrine-columbia-1893.stony-alder-2823.chatgpt.site/#B24) · [Timber hall](https://alexandrine-columbia-1893.stony-alder-2823.chatgpt.site/#B26) · [Quebec gateway](https://alexandrine-columbia-1893.stony-alder-2823.chatgpt.site/#B29) · [Cliff Dwellers](https://alexandrine-columbia-1893.stony-alder-2823.chatgpt.site/#B-cliff-dwellers)

On the **Fair map**, choose a destination under **South grounds**. Select **Walk** or press **F** to land, then use the same controls as in the Court. Both halls have their own groups in **Exhibits & film** and the phone menu. In the [building guide](https://alexandrine-columbia-1893.stony-alder-2823.chatgpt.site/buildings.html#B13), select **Next hall view** to follow the tour and open the linked period photographs, plans and accounts. The 19 new views work as stills on devices without WebGL 2. Choose **Balanced** to explore the smaller models or **High** for the lettering, relief and fine timber details.

The [Forestry Building](blender/forestry/README.md) has 92 groups of three tree trunks on the veranda and a one-minute Blender camera move. The [research notes](blender/forestry/Research.md) explain the 208 × 528 ft footprint and the 12 ft adjustment toward the lake to clear the neighboring entrance steps. The [41 records](blender/forestry/sources.json) include the official plan and photographs of the center pyramid, Canada and Siam. See [the web build guide](blender/web/README.md) to repack both Blender studies and [the game notes](GAME.md) for navigation and source metadata.

## Anthropological Building · Blender study 03

[Build and explore the hall](blender/anthropology/README.md) · [Compare the evidence](blender/anthropology/Research.md) · [Source register](blender/anthropology/sources.json)

The full-size Blender study adds both floors, a four-sided gallery, four working staircases and selected exhibits from the classical courts to Ward’s mammoth. A 36-second camera move follows the main aisle. Use the optional context builder for a copy of the fair with the new building, and the offline preview for a reduced 3D tour. The browser now streams the replacement hall when you approach it.

## Buildings across the grounds · Study 18

[Browse 143 camera views](https://alexandrine-columbia-1893.stony-alder-2823.chatgpt.site/buildings.html) · [Building survey and historical records](blender/grounds/Survey.md) · [Rebuild the combined Blender scene](blender/grounds/README.md)

Open **Buildings** in the viewer or choose a Blender group under **Exhibits & film**. On phones tap the current place name, or use **Buildings** in the menu. The Golden Door, the eagles on Manufactures, the state pavilions and the Midway shopfronts are among 112 newly detailed locations. Where only part of a structure is documented the new work focuses on that feature.

## Administration and Electricity in the browser

[Rotunda and coin exhibit](https://alexandrine-columbia-1893.stony-alder-2823.chatgpt.site/#B2) · [Tower of Light at night](https://alexandrine-columbia-1893.stony-alder-2823.chatgpt.site/?light=night#B8) · [Westinghouse mural](https://alexandrine-columbia-1893.stony-alder-2823.chatgpt.site/?light=night#B12)

Open **Exhibits & film** on desktop or tap the place name on a phone. Look for **Blender · Administration** and **Blender · Electricity** with 12 camera views and original photographs. The Graphics menu offers **Auto**, **Low** for the original fair, **Balanced** for the smaller models and **High** for full geometry up close. Try **Play effects** in the phone menu to animate the tower. Browsers without WebGL 2 can open the same links to browse Blender stills with period sources. [Read the streaming and rebuild guide](blender/web/README.md).

## Electricity Building · Blender study 02

[Build the editable model](blender/electricity/README.md) · [Read the architectural evidence](blender/electricity/Research.md) · [Open the 57 source records](blender/electricity/sources.json)

Enter beneath Franklin, pass the American Bell pavilion and climb to the gallery overlooking General Electric’s [Tower of Light](https://archive.org/details/worldscolumbian00whit/page/n328/mode/1up). Twelve cameras cover the exterior, the nave and individual exhibitions. The night version animates three lamp circuits. Both buildings can now share a Blender copy of the Study 16 fair.

## Administration Building · Blender study 01

[Build the editable Blender model](blender/administration/README.md) · [Read the architectural evidence](blender/administration/Research.md) · [Open the 31 source records](blender/administration/sources.json)

Explore the four pavilions, east entrance, upper colonnade and gilded dome. Inside the rotunda, compare the removable Treasury model with the [period photograph of the souvenir half-dollar exhibit](https://archive.org/details/photographicworl00unse/page/n116/mode/1up). The Blender study has seven cameras, day and night builds and a reduced GLB export. It can replace the simpler building in a copy of a Study 16 Blender import.

## Study 16 · Inside the exhibition halls and special days

Browse the [photo guide](https://alexandrine-columbia-1893.stony-alder-2823.chatgpt.site/interiors.html) without WebGL, or open **Exhibits & film** and choose a building marked **photos**. On mobile, tap the place name. The 34 stops S83–S116 span eleven buildings. Walk up to a stop or use the arrows to move between displays. **View photo** opens the scan in the fair. **Original photo** opens the archive at the exact album page.

Try the [Minnesota wheat arches](https://alexandrine-columbia-1893.stony-alder-2823.chatgpt.site/#S83), [French carriage wheels](https://alexandrine-columbia-1893.stony-alder-2823.chatgpt.site/#S96), [Treasury coin cases](https://alexandrine-columbia-1893.stony-alder-2823.chatgpt.site/#S106) or [Denmark’s entrance](https://alexandrine-columbia-1893.stony-alder-2823.chatgpt.site/#S113). The [source ledger](SOURCES.md#study-16--photographed-exhibits-and-special-days) distinguishes visible details from estimated positions and dimensions. The album scans stay outside the 3D meshes. To cache the originals for the downloaded viewer, run `python fetch_sources.py` and open `interiors.html?archive=local`.

Open **Timeline & people** and select **Special days · 1893** or move the slider. Select **Photos** to see the supporting photographs, book pages and newspaper account. The date stays selected while you explore. **Event view** returns to that day’s camera. **1893 fair** restores the ordinary summer visit.

| 1893 | Scene |
| --- | --- |
| [May 1 · Opening Day](https://alexandrine-columbia-1893.stony-alder-2823.chatgpt.site/?period=opening-day#C11) | Platform before Administration, with the completed Ferris wheel hidden |
| [July 4 · Independence Day](https://alexandrine-columbia-1893.stony-alder-2823.chatgpt.site/?period=independence-day#C12) | The two standards east of Administration |
| [August 24 · Illinois Day](https://alexandrine-columbia-1893.stony-alder-2823.chatgpt.site/?period=illinois-day#C13) | Drapery and reviewing stand at the Illinois Building |
| [August 25 · “Colored American Day”](https://alexandrine-columbia-1893.stony-alder-2823.chatgpt.site/?period=douglass-day#C14) | Morning gathering at Festival Hall on the day of Frederick Douglass’s address. The label preserves the period event name. |
| [October 9 · Chicago Day](https://alexandrine-columbia-1893.stony-alder-2823.chatgpt.site/?period=chicago-day#C15) | A striped launch and the crowded Agriculture terrace, after [Official Views, plate 18](https://archive.org/details/officialviewsofw1893worl/page/n74/mode/1up) |
| [October 25 · Marine Day](https://alexandrine-columbia-1893.stony-alder-2823.chatgpt.site/?period=marine-day#C16) | Part of the boat parade in the Grand Basin |

These scenes are still compositions. The crowds are representative, and most of the grounds use the summer model. Visiting a display on a special day cannot establish that it was open on that particular date.

## Study 15 · The Midway and performers’ accounts

Open **Exhibits & film → Midway exhibits** on desktop or tap the current place on mobile. Each new stop joins the pedestrian network. The façades follow album plates. The interiors, side paths and lighting are partial interpretations.

| Stops | Walk |
| --- | --- |
| S68–69 | Chinese Theatre to the temple display |
| S70–71 | Kīlauea panorama to the central viewing rock |
| S72–73 | Algerian Theatre and café court |
| S74–75 | Javanese Village to the theatre |
| S76–77 | Japanese Bazaar to the tea garden approach |
| S78–79 | Libbey Glass Works to the workshop |
| S80–81 | Submarine Diving Exhibit to the viewing tank |
| S82 | [Midway bur oak](https://alexandrine-columbia-1893.stony-alder-2823.chatgpt.site/#S82) near the captive balloon. Open **Oak history & sources** to read Patricia Morse’s account and compare the proposed site with the historical map. |

**Watch Wild West → Programme** includes the Chicago cast evidence and first-person accounts from other seasons. [Act 13](https://alexandrine-columbia-1893.stony-alder-2823.chatgpt.site/?act=13#C9) follows the coach. The on-screen note describes the staged capture and rescue and explains the limits of the performance record.

**Flight speed** ranges from 1 to 100 m/s in the desktop footer and mobile menu. Reset restores 22 m/s. The browser remembers changes when storage is available. Shift or Fast still multiplies speed by five.

Keep the `exhibits` directory next to `index.html`. The [field notes](sources.html) can be opened separately. Run `python fetch_sources.py` to cache the new plates with the rest of the archive and open `sources.html?archive=local#oak` for local plate links. The viewer still loads Three.js from the CDN. See [the evidence ledger](SOURCES.md#study-15--midway-bur-oak) and [game data](GAME.md#study-15--midway-routes).

## Study 14 · Above the fair

![Electric fountains, Administration and the Grand Basin seen from the Manufactures roof at night](previews/roof-night.jpg)

Choose **Rooftop observation deck** on the fair map or under **Manufactures · Roof** in the viewpoint list. On a phone tap the place name to see that list. Walk the full circuit with the move stick or **WASD**. At the south rail, open **Archive** for the photograph of the actual walk, its benches and its visitors.

| Viewer link suffix | Starting point |
|---|---|
| `?light=night#S64` | South terrace overlooking the illuminated Grand Basin |
| `#S46` | Otis elevators on Columbia Avenue. Choose **Elevator to roof** to go up. |
| `#S65` | Northwest corner beside the electric searchlight |
| `#S66` | Interior bridge. Walk out to either side or choose **Elevator down**. |
| `#S67` | North terrace facing Government, Fisheries and Fine Arts |
| `?light=night#C10` | Ferris wheel and the Midway illuminations |

The elevator transfers you directly between landings. The reported trip took about a minute. The building’s roof peaks at 237.6 ft. The reconstruction places the walk at the reported lift height of 220 ft and estimates the width and arrangement of the terraces.

**Night** lights the walks, façades, Ferris wheel and roof searchlights. Look up inside Manufactures to see five rings of electric light. Switch between day, dusk and night with **T** or the phone menu. Choose **Reflections** for the mirror effect on the Grand Basin. Use **Timeline & people** to hide visitors for an unobstructed shot.

Looking steeply up or down reveals **Level view**. It restores the horizon and keeps your position and direction. Press **Home** to level the view at any angle.

See the [roof and lighting evidence](SOURCES.md#study-14--roof-and-electric-lighting) and [game and film notes](GAME.md#study-14--the-roof-and-night-lighting).

## Study 13 · The changing fairgrounds

Open **Timeline & people** or press **Y**. On a phone choose **☰ → Timeline & people**. For a matched comparison choose **Grand Basin** after selecting each date. Special days have their own starting cameras. Choose **Photos** for period evidence.

- **Summer 1893** is the default walkable fair. The six special days also support walking. On the south bridge or at the Republic, open the panel and tap a visitor to hide that figure. Use the list to bring it back. **All people** controls the 171 ordinary summer visitors, any date-specific visitors, together with the Wild West audience and performers. Switching it on restores everyone.
- **Construction and post-fair dates** are exterior flight studies. Choose **Monument site** to see the smaller Republic from 1918 onward. The park views share a later landscape and retain a simplified Fine Arts shell. Selecting a normal tour destination returns to summer 1893.
- **Films** offers nine viewing copies on demand and six additional archive records or leads. The current stop or act determines which films appear first. **See the 1893 model** returns to a matching scene. None of these films has been authenticated as footage of the fair in operation.

| Viewer link suffix | Starting point |
|---|---|
| `?period=works` · `?period=fair` · `?period=closed` | Construction, the operating fair and the first weeks after closure |
| `?period=january` · `?period=july` · `?period=salvage` | After the 1894 fires and during the 1895 clearance |
| `?period=park` · `?period=jubilee` · `?period=museum` | Jackson Park, the 1918 monument and the 1933 museum opening |
| `?people=off#S2` · `#C10` | Empty south bridge and the Ferris wheel from the east approach |
| `#F01` · `#F09` | Touring arena at 01:43 and the relocated wheel in 1896 |

The [illustrated guide](films.html) and [film ledger](films.csv) preserve times, dates, locations, caveats and sources. Open the HTML guide in a browser. Use `python fetch_sources.py` for stills and the directory. Run `python fetch_sources.py --films F01 F09` to cache two films or `python fetch_sources.py --films` for all nine (413 MB). Serve the folder and append `?archive=local` before the stop fragment to use those copies. Playback depends on browser codec and archive availability.

See [photographs, films and time](SOURCES.md#study-13--photographs-films-and-time) and [game and film export notes](GAME.md#study-13--periods-and-people).

## Study 12 · Thirteen new interiors

![The planted mountain under the glass dome at Horticulture](previews/conservatory.jpg)

Open **Fair map → Exhibition interiors**, choose **Interiors & film** on desktop or tap the place name on a phone. Each new room has a continuous walking route from outside. The hall links below are fragments to append to the viewer URL. Open **Archive** at a stop for its historical references.

| Walk | Where to look |
|---|---|
| `#S51` Agriculture · `#S52` Machinery · `#S53` Mines | The north rotunda, the engine floor under three spans and mineral display courts. |
| `#S54` Music Hall · `#S55` Casino | Look across the auditorium toward the organ or enter the lakeside dining room. |
| `#S56` Transportation · `#S57` Terminal · `#S58` Woman’s Building | The Golden Door, ticket hall and arcaded central court. |
| `#S59` Horticulture · `#S60` Fisheries | Walk through the grotto or around the aquarium pool. |
| `#S61` Fine Arts · `#S62` Illinois · `#S63` U.S. Government | Sculpture under skylights, state displays and the federal postal exhibits. |

| Music Hall | Machinery Hall |
|---|---|
| ![The auditorium and organ](previews/music-hall.jpg) | ![Engine displays under the roof trusses](previews/machinery.jpg) |

The exteriors include new window and roof detailing on major buildings, state houses, national pavilions and the southern grounds. Cast staff panels, masonry, glazing, cloth and metal finishes use original textures. The [hall ledger](SOURCES.md#study-12--public-halls-and-smaller-pavilions) distinguishes documented features from inferred displays, adjusted doorways and compressed footprints. Upper galleries in these thirteen halls and most small buildings remain scenic.

## Buffalo Bill’s Wild West

![The Grand Review passing the covered grandstand](previews/review.jpg)

**Press V or choose Watch Wild West** to start the 2 min 27 s selection from the 1893 Chicago programme. On a phone, choose **Wild West · Grand Review** and tap **Watch Wild West**, or open `#C9` and tap **Play**. Turn on **Sound** for the new instrumental arrangement and effects. **Programme** lists the overture and all 19 numbered acts. Choose a timed entry to watch, or select an original programme or newspaper report to read. Use **Archive** to inspect the current scene’s evidence.

| No. 7 · Mounted parade | No. 13 · Deadwood mail |
|---|---|
| ![Riders in red on golden ponies](previews/mounted-parade.jpg) | ![Six horses drawing a mail coach](previews/deadwood.jpg) |

Use the slider to pause and seek. Drag or move to release the camera. Select an act to resume tracking. The Watch button restarts the scene clock. For a fixed ringside view of the Grand Review, use `#S48` with **Play** or **☰ → Play effects**.

| [63rd Street ticket gate](previews/show-gate.jpg) | [Showgrounds beside Jackson Park](previews/showgrounds.jpg) |
|---|---|
| ![The separate ticket offices and public entrance](previews/show-gate.jpg) | ![Aerial view of the arena, stands, railway approach and camp](previews/showgrounds.jpg) |

From the east end of the Midway, walk south on Stony Island and turn west at 63rd Street. The show was a separate attraction. The map places all four stops in **Wild West · outside the fair**.

| Link | View |
|---|---|
| `#S47` | Enter through the ticket arch. The May 21 advertisement supplies the prices and schedule. |
| `#S48` | Stand by the rail. Open **Archive** to read the Chicago programme. |
| `#S49` | Look east from the curved grandstand toward the painted mountains. |
| `#S50` | Walk between tent rows, wagons and tethered horses. |
| `#C7` and `#C8` | Fly over the site or track the lead riders. **Export GLB** captures a 12-second take from the selected frame. |
| `#C9` | Watch eleven timed selections. **Export GLB** captures the current cast and up to twelve seconds, ending at the next cut. |

The [programme ledger](SOURCES.md#study-12--the-chicago-programme) compares three programmes with two contemporary newspaper reports. No. 3 follows the four racers mentioned in the May account. No. 18 has two advertised endings. Both are documented in the programme. The scenes use anonymous equestrians, omit staged attacks and treat named performers as archival subjects. Timings, camera moves and most blocking are interpretive. See the [grounds ledger](SOURCES.md#study-11--buffalo-bills-wild-west) for the disputed site orientation.

## Study 10 · Manufactures and the Court

![Columbia Avenue at the Belgian and French displays](previews/belgium.jpg)

Choose a view from the place menu on mobile or **Interiors & film** on desktop. Add the code to the viewer URL to open there directly.

| View | What to look for |
|---|---|
| `#S36` · Norway | Open **Archive** and fade P2-011 to compare the original entrance with the 3D screen. Turn on **Points** to inspect the differences. |
| `#S44` · French Republic Room | Walk toward the allegory of France between the lace cabinets. D1 pp. 117–118 describe the red plush room and its contents. |
| `#S45` · Century Clock | Use **Play** or **☰ → Play effects** to set the hands, pendulum and four groups of miniature figures moving. Waterbury advertised a 20 ft clock and 100 figures. Their arrangement and motion are interpretations. |
| `#S46` · Otis roof elevators | Look up through the steelwork of four shafts shown on the plan. Select **Elevator to roof** to reach the bridge. |
| `#C4`, `#C5`, `#C6` · Film views | Inspect [Columbia’s barge](previews/barge.jpg) above the basin, the [south portal](previews/entrance.jpg) and [Columbia Avenue from above](previews/avenue.jpg). |

| French Republic Room | Waterbury Century Clock |
|---|---|
| ![Red plush walls, painted panels and lace cases](previews/france.jpg) | ![The animated clock with a pendulum and four processions](previews/clock.jpg) |

The [Study 10 ledger](SOURCES.md#study-10--exhibition-details-and-photographic-checks) identifies the evidence for each change and where estimates remain.

## Explore on a phone or tablet

Open the hosted viewer in a WebGL 2 browser. The compact interface appears automatically on phones and most tablets. For manual selection, use `index.html?touch=1#S35` to start on Columbia Avenue or `index.html?touch=0` to keep desktop controls.

![Flight controls next to the Ferris wheel](previews/mobile-flight.jpg)

- **Move** with the left stick. **Look** with the right stick or drag the scene. Use both thumbs to turn while walking. Tap **Fast** for longer journeys.
- When looking steeply up or down, tap **Level view** to face the horizon at your current position and heading. On a keyboard press **Home** at any angle.
- Tap **Fly** and hold the arrows to rise or descend. Tap **Walk** to land. If you’re outside the walking routes, Walk returns you to the Court approach.
- Tap the **place name** at the top for all viewpoints, including the interiors. Tap **Map** to pan, pinch to zoom and select a marked destination.
- Open **☰** for full screen, lighting, graphics, the historical archive, saved stills and export controls. When fullscreen is unavailable, the viewer hides its controls. Tap the corner icon to restore them.

Phones start on **Auto** with animated effects paused. Auto usually selects Balanced on touch devices. Choose **Low** if movement feels slow. **High** enables sharper shadows and reflections. The graphics preference is saved locally when available. The full scene still needs memory, especially when exporting a GLB. See the [portrait walking view](previews/mobile-walk.jpg) and [touch test guide](GAME.md#mobile-exploration--study-09).

## Walk through Manufactures and Liberal Arts

![Columbia Avenue and the central chime, seen from the exhibition floor](previews/manufactures.jpg)

Press **L** to stand on Columbia Avenue facing the clock tower. Drag to look around and walk with **WASD**. Hold **Shift** to move faster. Choose **Manufactures** on the fair map or use the viewpoint menu at the foot of the screen to jump to an exhibit or the **Upper gallery**. Add `#S35` to the viewer URL to start in the hall.

| [Russian pavilion](previews/russia.jpg) | [Tiffany and Gorham](previews/jewelry.jpg) |
|---|---|
| ![Russian exhibit entrance, woodwork and silver cases](previews/russia.jpg) | ![American jewelry display and welcome inscription](previews/jewelry.jpg) |

**Try the walk from the Court.** Enter the high south arch opposite the Grand Basin. Walk north past Norway, Russia, Belgium and France on the right. Pass under the clock, then look left for Germany’s iron gates and right for Tiffany and Gorham. Continue north to Horology on the right and Austria on the left. Walk on either side of the Otis shafts. All four main portals connect with outdoor walks. The center passages of Norway, Russia, France, Horology and Austria and the two jewelry entrances let you walk among the cases.

**For a view from above**, start beneath the clock, turn west and follow the crossing just past the iron truss line. Turn south and take the first staircase on your right. At the top, turn left and take the next narrow gallery back into the hall. The inner railing overlooks the exhibits.

Choose **Archive** at any of the 12 hall viewpoints to find the related period records at the top. The [installation plans](SOURCES.md#study-09--manufactures-and-liberal-arts) place the exhibit sections. Eight principal fronts receive individual treatment. Secondary stands repeat, and most booth interiors, crowds and service rooms remain unmodeled.

## Explore Jackson Park and the Midway Plaisance

![The original Ferris wheel from a raised view looking toward Jackson Park](previews/midway.jpg)

Compare the station platforms and 36 passenger cars with W1 in the archive at **Ferris Wheel**. The Midway now includes more detailed fronts for [Cairo Street](previews/cairo.jpg), German Village, Irish Village, Old Vienna and Hagenbeck’s arena. Their entrances are scenic.

Press **M** to open the fair map. Click a numbered marker or a name in the directory to walk there. Drag the map to pan, use the wheel or **+ / −** to zoom and choose **Fit** to see the full grounds. **1893 map** opens the Rand McNally source. **Aerial view** frames the whole site. **P** takes you above the Midway for a view of the Ferris wheel and the Court in the distance.

| [Fair map](previews/atlas.jpg) | [Full site from above](previews/aerial.jpg) |
|---|---|
| ![Interactive map and destination directory](previews/atlas.jpg) | ![Model of Jackson Park, the lakefront and Midway](previews/aerial.jpg) |

**Try a continuous walk.** Start at **2**, turn left and head toward the western side of the Electricity Building. Follow the avenue north between Electricity and Mines. Cross to Wooded Island, turn west toward Horticulture, then head north to the Woman’s Building. The Midway runs west from the park. Walk past the German Village, take either path around the Ferris wheel and continue toward Old Vienna and the west gate. **WASD** moves, dragging turns the camera, and **Shift** increases speed. Press **M** to find your position.

The map includes the Manufactures south entrance, Columbia Avenue and the Wild West. The paths also connect to the Palace of Fine Arts, state and foreign pavilions, Government and Fisheries, Great Pier, South Pond district, Forestry and the stock grounds. A network of marked walks covers about 19.0 km in aggregate. Use **F** to fly beyond it.

This is a full-site exterior blockout. Major halls have distinct forms. Repeated buildings indicate the scale and arrangement of smaller sites. The [historical ledger](SOURCES.md#study-08--jackson-park-and-the-midway) separates period dimensions from estimated placements, paths, materials and silhouettes. The wheel, balloon and moving sidewalk are static. Many smaller concessions and service buildings still need individual research. Sixteen buildings now have walking routes inside.

## Explore the Electricity Building

![View of the Electric Tower and galleries from the nave at dusk](previews/electricity.jpg)

Press **0** to stand in the nave facing the Electric Tower. Press **B** for the Bell Telephone pavilion or **G** for a gallery view across the hall. Choose **Archive** at each stop to see the corresponding period photograph or plan. Press **T** to change the lighting.

To walk in from the Court, press **2** and turn left toward the tall arch between Administration and the fountain. Pass Franklin on the left and continue along the west side of Bell's pavilion. At the crossing, turn left into the transept. The staircase on your left leads up to the southwest gallery. Continue south to cross the nave on the upper bridge. The opposite stairs lead back down to the exhibition floor.

The [evidence ledger](SOURCES.md#study-07--electricity-building) ties the hall to the 1893 Directory, its two installation plans and five photographic plates. The architecture, displays and lights are a scale study. Tower height, colors, stair dimensions and much of the exhibit layout remain provisional.

## Walk inside Administration

Press **9** for the rotunda. Drag upward to examine the paneled dome and its central opening. Lower the view and hold **W** to exit through the east doors to the Grand Basin. Press **2** and hold **S** to walk back inside. The public ground floor and east passage are the first interior study. The upper levels and offices in Administration remain closed. See [the interior records](SOURCES.md#interiors-and-entrance-records) for documented dimensions, inferred treatments and reference photographs for later halls.

## Set the lighting and scout a shot

Press **8** for a panorama across the basin toward Administration. **T** cycles between day, dusk and a festive night display. Select **Jets** to toggle the fountains, **R** to toggle reflections and **H** to hide the controls. Pause before stepping through the 24 fps effect clock. Use **Still** for a clean PNG at the current viewport resolution. The **Save camera** record includes the lighting preset and effect frame.

| Day | Dusk | Night |
|---|---|---|
| ![Daylight study](previews/day.jpg) | ![Dusk study](previews/dusk.jpg) | ![Night study](previews/night.jpg) |

## Compare photographs and export a game scene

Keep all the JavaScript and CSS files, films.csv, films.html and the previews folder beside `index.html`. Choose **Archive** to compare *Across the Grand Basin* with the blockout. Fade the photo, toggle **Points** and adjust the lens. Rings mark observations and dots mark projections. Cyan shows fit points and amber shows withheld checks. **Reset fit** restores the study camera. **Save camera** records your adjustments. Select **P2-017 · Looking west from Peristyle** for a second comparison across the Republic toward Administration. Choose **P2-115-L** for the eastward camera over the fountain. Its 2.65% check error exceeds the 2% target, so the viewer marks it for review. P2-011 adds a fourth comparison inside the Norwegian exhibit. The archive contains 134 records, including the 1893 guide map, installation plans for Electricity and Manufactures, two Jackson night images and a Graham watercolor. Archive opens a relevant source at the new stops. Press Escape to return.

To keep the photographs and plans locally, run `python fetch_sources.py` from the extracted repository. The script verifies the image checksums and the directory transcript. Open `index.html?archive=local#S36` to read the cached images first. Missing images fall back to their original URLs. The normal viewer still uses the web for Three.js.

Use **Game data** and **Export GLB** together for an engine-independent handoff. See the [game specification](GAME.md) for navigation, interactions, save design and a first playable scenario. The [research ledger](SOURCES.md) documents the provisional camera and unresolved bridge discrepancy.

## Explore the blockout

Start in flight. Press **2** for the western approach. Drag to look, use **WASD** to move and hold **Shift** to speed up. Turn south before the fountain, go around the outer side of the electric fountain, cross the canal bridge eastward and return to the water's edge beyond the bridge. Use **6** for the Peristyle approach, **7** for the fountain terrace and **1–5** for the original views. Press **R** to toggle basin reflections. **F** toggles flight, **Q/E** descend and ascend, and **H** hides controls. Landing outside the walking zone returns you to the approach.

**Save camera** downloads a JSON record. **Export GLB** writes a meter-scale scene with the current camera, named landmark groups, source IDs and stop coordinates. Import it in Blender or run the following from the repository with Blender 4.3 on your PATH, adjusting the file location as needed.

```sh
blender -b --factory-startup --python-exit-code 1 -P import_scene.py -- Court-of-Honor.glb
```

Keep the import script alongside the matching world.js. It accepts the base revision 14 and the extended Study 16 export, creates a sibling .blend with Scout active and checks the landmark heights for the selected date. Study 16 adds camera references for the 34 photographed exhibits and six special days. The completed Ferris wheel is absent on Opening Day. **Scout Electricity**, **Scout Bell Telephone** and **Scout Gallery** reproduce the Electricity Building views at the same aspect ratio. Select **COH-P1** (700 × 560), **COH-P2-017** (552 × 387), **COH-P2-115** (1100 × 761, provisional) or **ML-P2-011** (1108 × 766, shifted lens) in Blender and use Ctrl + Numpad 0 to set the active camera. Set the output to the indicated aspect ratio at any proportional resolution. The importer checks each camera at its plate dimensions before restoring the Scout output size. Use material preview for inspection. The importer creates a lighting rig for the saved preset and restores the Century Clock animation. A full 1893 GLB with people enabled holds a single clock pose and an animated Wild West take. Set the active camera to Scout to use the moving shot captured from C8 or C9. Spray animation, sky, ripple shaders and fog remain browser effects. See [game and film notes](GAME.md) for the engine handoff. The GLB uses X east, Y up, Z south. Blender import yields X east, Y north, Z up. Run `node check_route.mjs` to check the walking corridor.

[Read the evidence and tour ledger](SOURCES.md) before treating a measurement as historical. The scene combines period dimensions with estimated placements, proxy sculpture, an estimated water level and simplified walking boundaries. The viewer is a browser prototype. Unreal integration, additional photo alignment, final materials, detailed architecture and film rendering remain future work.

## Original production plan

The following proposal records the initial scope. The playable studies above now cover the grounds and Midway, three interiors and three lighting presets.

The working target is a desktop visitor experience set on a clear summer day in 1893. The exact date, hardware and production budget remain open.

## The first walk

Start outside the Administration Building. Walk east toward the MacMonnies Fountain, move around it onto the south promenade and look across the Grand Basin toward the Statue of the Republic and the Peristyle. Turn back to see the dome above the fountain. Save that view and open it as a camera in the film project.

Build this stretch of the **Court of Honor** first. The long view exposes scale and skyline errors. The return view tests whether the same architecture holds up at pedestrian height. A camera moving past the fountain tests depth, reflections and foreground detail. Together these make a practical test before committing to the whole fair.

| Visible element | Pilot treatment | Limit |
| --- | --- | --- |
| Western approach and first stretch of south promenade | Walkable paving, steps, basin edge, lamps and collision, about 150–250 m of travel pending survey | Clearly mark the playable limits |
| Administration Building | Detailed east entrance, one repeatable architectural bay, full dome silhouette and simplified side returns | No interior |
| Columbian Fountain | Basin and tier geometry, sculptural masses, simple water effect | Budget figure sculpture separately if a shot approaches it |
| Grand Basin, Republic and Peristyle | Reflective water, recognizable statue and continuous eastern skyline | Designed for the long view |
| Flanking exhibition halls | Correct footprints, roofs and repeating facade rhythms, including Agriculture and Manufactures and Liberal Arts | Upgrade only the nearest visible sections |

Keep the visitor route continuous. Add mouse look, keyboard movement, adjustable speed, reset, named viewpoints and a free camera for location scouting. The pilot excludes crowds, working rides, interiors, VR, browser delivery and a full day/night cycle.

## Establish the evidence before modeling

Start with these records. They identify research leads and do not establish surveyed dimensions.

| Record | First use | Caution |
| --- | --- | --- |
| [Rand McNally guide map, 1893, Newberry Library, NBY 1799](https://commons.wikimedia.org/wiki/File:Rand_McNally_%26_Co.%27s_New_indexed_miniature_guide_map_of_the_World%27s_Columbian_Exposition_at..._%28NBY_1799%29.jpg) | Index buildings, water, routes and neighboring districts | Check distortion against a dimensioned site plan |
| [Report of Division of Works, November 1, 1893](https://commons.wikimedia.org/wiki/Category:Report_of_Division_of_Works_of_Columbian_Exposition) | Check construction records for dimensions, finishes and changes. Cite the exact page for each claim | A November record can describe a different condition from summer |
| [Across the Grand Basin, Columbian Gallery, 1893, Field Museum Library](https://commons.wikimedia.org/wiki/File:Across_the_Grand_Basin_(3573567196).jpg) | Reconstruct a period camera and check occlusion, elevation and facade rhythm | Confirm crop and viewpoint. Monochrome values cannot establish paint color |

1. Select a reference month. Find an engineering plan and independent published dimensions for the basin and a major building. Record original units and editions. Flag discrepancies between design drawings and photographs of the completed fair.
2. In QGIS, register the plan using distributed control points. Reserve independent points to measure error. Store the transform, residuals and uncertainty with the traced footprints. Use a local origin at the basin center, east and north in meters, and a documented water datum. Treat modern Jackson Park as supporting evidence because shorelines changed.
3. Match at least three period views from different directions. Save overlays with horizon, crop, assumed lens and landmark offsets. Resolve systematic errors in the plan or camera before detailing facades. Keep a fourth view for independent review where available.
4. Track each feature separately. A documented footprint can have an inferred roof and speculative color. Use **documented** for direct evidence, **inferred** for a reasoned reconstruction and **placeholder** for unresolved work. Record competing interpretations and who reviewed them.
5. Keep a rights log for each scan, texture and third-party model. Check redistribution and film use separately. Store citations in Git and keep restricted source files outside the public repository.

Suggested first research files are `research/sources.csv` (ID, institution, title, date, URL, page, rights, credit), `research/features.csv` (asset ID, feature, source IDs, confidence, decision, reviewer) and `survey/` (plan transforms, footprints and camera checks).

## One environment for visitors and filmmakers

Use **Blender** for editable architectural masters and **Unreal Engine 5** for navigation, lighting, Sequencer and Movie Render Queue. This proposal assumes a Windows desktop with a discrete GPU and an Unreal-based film workflow. Confirm engine and plugin versions with a small import test before production.

- **Build in real units.** Store Blender masters in meters. Map east to Unreal +X, north to −Y and up to +Z in centimeters. Test a 1 m cube, an asymmetric doorway and a north marker through export to catch mirrored geometry, scale and normal errors.
- **Keep assets editable.** Give buildings stable IDs and local pivots. Separate structure, ornament, materials, signs and temporary dressing. Instance repeated bays and lamps. Keep sculpted originals, procedural settings and high-resolution textures. Generate lighter meshes and simple collision for exploration.
- **Keep placements authoritative.** Export static meshes through a tested FBX preset and place them from the survey manifest. Use Unreal Data Layers for optional set dressing and shot-specific upgrades. Test World Partition and distant proxy meshes when adding a second district. Trial USD exchange if another studio needs the set.
- **Protect camera continuity.** Save scout transforms, horizontal field of view and aspect ratio. Convert a saved view to a Cine Camera Actor with a specified filmback and matching focal length. Keep focus, exposure, animation and lighting overrides in shot sequences. Never move a surveyed building to fix framing in the shared level.
- **Preserve the work.** Keep scripts, manifests and configuration in Git. Before uploading binaries, check storage costs and set up Git LFS with locking for Blender and Unreal assets or use dedicated production storage. Exclude caches, packaged builds and renders. Test a clean checkout and reimport before scaling up.

### Film test

Make a 12-second, 24 fps shot. Begin behind a foreground lamp, track laterally until the fountain clears it, then settle on the long basin view. Use a 35 mm lens on a 36 mm wide filmback as a starting point. Render 288 frames at 3840 × 2160 to a linear EXR sequence with a documented color transform and a review movie. Check thin railings, water shimmer, shadow stability, missing reflections and visible detail changes. Log render time and storage per frame.

Reimport a revised facade and repeat the shot. The camera, placement, material assignments and animation must survive. This test proves the set can evolve between scouting and production. Close-up sculpture, actors, crowd animation and final compositing need separate shot budgets.

## Pilot schedule and acceptance

These are planning allowances for an experienced team, pending the survey and first asset test. One person-week means five working days. Estimates include one review pass per stage.

| Stage | Person-weeks | Evidence needed to proceed |
| --- | ---: | --- |
| 1 · Survey and references | 2–3 | Dimension checks, registered plan, uncertainty log and dated photo set |
| 2 · Walkable blockout | 3–5 | Packaged route through simple volumes, three camera overlays and a saved scout view |
| 3 · Architecture and landscape | 7–12 | Detailed entrance and promenade, fountain study, water, skyline and daylight materials |
| 4 · Film and performance checks | 3–5 | Shot, reimport test, performance report, build instructions and known gaps |
| **Total** | **15–25** | **One reviewed exterior route and one film test** |

Staff with an environment artist and a technical artist or Unreal developer, plus part-time architectural history and cinematography review. At two full-time equivalents, allow roughly **8–14 calendar weeks** if references are accessible. A solo generalist should plan for at least 15–25 working weeks. For an illustrative loaded rate of $2,000 per person-week, labor is $30,000–$50,000 before contingency, rights, hardware and rendering. Replace that rate with actual costs.

**First funding decision:** spend 5–8 person-weeks through the blockout. Review the walk and overlays before authorizing ornament. If evidence is weak, narrow the detailed area and preserve uncertainty in the rest.

- **Historical review** — Compare at least five landmarks per matched view. Aim for median projected error below 2% of image width. Document outliers and lens uncertainty. This checks visual alignment only. Report ground errors separately in meters.
- **Visitor review** — Run the route in both directions from a packaged build. Check steps, boundaries, reset and camera clipping. Benchmark a repeatable 90-second walk on a named reference PC. Proposed target is 1080p with 95% of frames under 33.3 ms after warm-up.
- **Film review** — Reproduce the saved viewpoint, inspect the full shot at delivery resolution and repeat after the facade change. Record any assets that fail at near range.
- **Handoff** — A second person can rebuild the level from versioned sources and identify the evidence behind each principal landmark.

## Growing to the full fair

| Expansion | Visitor outcome | Main new work |
| --- | --- | --- |
| Whole-site plan and coarse massing | Scout Jackson Park and the Midway from above | Inventory every known structure, route and waterway. Mark gaps and playable zones |
| Complete Court of Honor | Walk both shores and reach the eastern end | Finish reverse angles, bridges, the Republic and Peristyle at pedestrian range |
| Lagoons and Wooded Island | Follow connected paths toward the northern grounds | Planting, bridges, boats, Hō-ō-den and reflected views |
| Northern grounds and lakefront | Reach the Palace of Fine Arts, state and international buildings and lakeside attractions | Distinct pavilion styles, shoreline evidence and distance streaming |
| Midway Plaisance | Traverse the length of the Midway and approach the Ferris wheel | Research concessions individually. Review colonial portrayals with relevant communities before depicting people or performances |

Keep operational rides, populated scenes, electric night lighting and selected interiors as independent additions driven by a film brief or visitor demand. Maintain an inventory separating overhead massing, walkable frontage and close-up detail.

Estimate each expansion after the pilot. Count unique buildings, reusable facade bays, linear meters of public edge, bridges, landscape areas and hero sculptures. Multiply by observed production time per unit, add district integration and review, then price bespoke shots separately. Sample one unfamiliar pavilion before extrapolating the classical kit to the Midway. A credible full-fair budget depends on that inventory and the minimum camera distance required in each district.
