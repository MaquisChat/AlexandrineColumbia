// Adapted from the Blender cameras. Positions are east, north, up in fair feet.
// Adjusted targets approximate lens shifts with an ordinary perspective camera.
const studyViews = [
  {
    id: 'B1', building: 'administration', label: 'East portal',
    eye: [-785, 10, 9], target: [-950, 0, 30], vfov: 34,
    records: ['A1', 'P2-023'],
    description: 'Administration · Mary T. Lawrence’s statue of Columbus stood before the glazed doors. Compare the depth of the arch and the galleries above the figure with the portal photograph.'
  },
  {
    id: 'B2', building: 'administration', label: 'Octagonal rotunda',
    eye: [-1007, -40, 23], target: [-1065, 12, 15], vfov: 63,
    records: ['PW-N116', 'BF-131'],
    description: 'Administration · Eight arches surrounded the rotunda. The interior photograph shows how the glazed entrances alternated with columned openings. The mosaic pattern is an interpretation.'
  },
  {
    id: 'B3', building: 'administration', label: 'Treasury of half dollars',
    eye: [-1026, -28, 9], target: [-1050, 0, 4], vfov: 40,
    records: ['PW-N116'],
    description: 'Administration · A miniature U.S. Treasury made of souvenir half dollars stood inside a fence beneath the dome. The photograph shows its dark plinth. The exhibit’s scale and orientation are estimates.'
  },
  {
    id: 'B4', building: 'administration', label: 'Inside the dome',
    eye: [-1044, 0, 7], target: [-1050, 0, 190], vfov: 80,
    records: ['BF-131', 'PW-N116'],
    description: 'Administration · Look up through the 50-foot opening in the inner dome. Bancroft reproduced a detail of the fresco. Its full composition and the precise height of the dome remain uncertain.'
  },
  {
    id: 'B5', building: 'electricity', label: 'South entrance',
    eye: [-715, 160, 11], target: [-832, 296, 64], vfov: 53,
    records: ['PHW-087', 'P2-028'],
    description: 'Electricity · The south arch opened into a semicircular recess with a ribbed half dome. Period accounts describe colored imitation marble and bronze effects. The photographs leave the colors open.'
  },
  {
    id: 'B6', building: 'electricity', label: 'Benjamin Franklin',
    eye: [-826, 253, 30], target: [-832, 310, 34], vfov: 30,
    records: ['RM-N145', 'PHW-087'],
    description: 'Electricity · Carl Rohl-Smith’s 16-foot Franklin greeted visitors under the south arch. Look for the kite and key in the close photograph. The pedestal proportions are approximate.'
  },
  {
    id: 'B7', building: 'electricity', label: 'Tower of Light',
    eye: [-850, 535, 6], target: [-832, 645, 38], vfov: 55,
    records: ['P2-030', 'P2-031', 'WI-322'],
    description: 'Electricity · General Electric’s tower rose above the Phoenix Glass pavilion. This reconstruction takes John P. Barrett’s 82 feet as the height to the top of the giant cut-glass bulb.'
  },
  {
    id: 'B8', building: 'electricity', label: 'West gallery',
    eye: [-896, 556, 35], target: [-832, 645, 38.5], vfov: 57,
    records: ['P2-030', 'WI-323', 'D1-650'],
    description: 'Electricity · From the gallery, look across the nave at the tower. Barrett described 5,000 red, white and blue lights in changing patterns. The sequence here is an interpretation.'
  },
  {
    id: 'B9', building: 'electricity', label: 'American Bell Telephone',
    eye: [-862.55, 378, 6], target: [-836, 386, 13], vfov: 89,
    records: ['P2-032', 'D1-649'],
    description: 'Electricity · Visitors in Bell’s domed listening room heard music and speech over long-distance lines. The pavilion occupies G-1 on the ground plan. Its footprint here leaves extra room to pass.'
  },
  {
    id: 'B10', building: 'electricity', label: 'Western Electric',
    eye: [-816, 372, 6], target: [-791, 390, 12.6], vfov: 78,
    records: ['WI-314', 'D1-649'],
    description: 'Electricity · Western Electric displayed equipment in a pavilion shaped like an Egyptian temple. The photograph guides the façade. Its position along this aisle is illustrative.'
  },
  {
    id: 'B11', building: 'electricity', label: 'Westinghouse',
    eye: [-819, 519, 7], target: [-791, 543, 16.25], vfov: 76,
    records: ['WI-317', 'P2-030'],
    description: 'Electricity · Compare the domed canopy and machinery with the Westinghouse photograph. The placement of the stand and the arrangement of the surrounding equipment are estimates.'
  },
  {
    id: 'B12', building: 'electricity', label: 'Illuminated mural',
    eye: [-832, 451, 51], target: [-832, 336, 60], vfov: 40,
    records: ['WI-316', 'P2-032'],
    description: 'Electricity · Westinghouse used 1,988 lamps to draw a portrait of Columbus between the dates 1492 and 1892. The mural hung on the south wall. Its height and lamp spacing are estimates.'
  },
  {
    id: 'B13', building: 'anthropology', label: 'North entrance',
    eye: [670.283, -1826.697, 10.5], target: [725.884, -1872.876, 18.4], vfov: 43.6,
    records: ['W-416', 'W-415', 'F-52'],
    description: 'Anthropology · Look above the steps for the words “Man and His Works.” Frederic Putnam recorded the inscription. The photograph shows the arch and two rows of windows, but leaves the lettering unclear.'
  },
  {
    id: 'B14', building: 'anthropology', label: 'Main aisle',
    eye: [762.436, -1921.722, 10.7], target: [826.078, -2011.448, 13.0], vfov: 49.6,
    records: ['D1-Floor', 'AP-152', 'F-52'],
    description: 'Anthropology · Enter from the left edge of the floor plan and follow the aisle between rows 7 and 9. The guide gives the hall’s length as 415 feet. The photograph of Maya casts shows how timber braces supported the gallery.'
  },
  {
    id: 'B15', building: 'anthropology', label: 'Model of Skidegate',
    eye: [717.356, -1925.935, 10.8], target: [705.774, -1913.331, 8.9], vfov: 61.9,
    records: ['T-256', 'W-427', 'D1-1092'],
    description: 'Anthropology · The fair displayed a model of the Haida community of Skidegate on Haida Gwaii. Truman describes houses about two feet across on a 50-foot platform. Their arrangement here is approximate.'
  },
  {
    id: 'B16', building: 'anthropology', label: 'Greek court',
    eye: [818.15, -2007.309, 9.9], target: [846.487, -2022.606, 9.4], vfov: 47.9,
    records: ['F-137', 'D1-Floor'],
    description: 'Anthropology · Flinn’s guide assigns 5,000 square feet to the Greek archaeological exhibit. The busts and column fragments suggest the scale of the display. The individual works remain unidentified.'
  },
  {
    id: 'B17', building: 'anthropology', label: 'Maya casts',
    eye: [885.358, -2030.286, 10.1], target: [912.287, -2023.156, 10.3], vfov: 57.2,
    records: ['AP-152', 'W-429'],
    description: 'Anthropology · Compare the standing slabs with the low casts in the photograph. Putnam described reproductions from Copán and Quiriguá inside the hall. The modeled relief suggests the carving without attempting to reproduce glyphs.'
  },
  {
    id: 'B18', building: 'anthropology', label: 'Games and playing cards',
    eye: [863.415, -2095.513, 10.1], target: [862.206, -2107.494, 7.45], vfov: 46.4,
    records: ['W-425', 'T-256', 'D1-1092'],
    description: 'Anthropology · Stewart Culin’s games collection filled horizontal cases across the hall. Look for the playing card illustrated in Putnam’s account. The cards and dice here are examples.'
  },
  {
    id: 'B19', building: 'anthropology', label: 'Hygiene and Charities',
    eye: [895.218, -2107.07, 10.2], target: [896.227, -2140.893, 8.0], vfov: 53.1,
    records: ['D1-Floor-S', 'F-59', 'F-52'],
    description: 'Anthropology · Two Liberal Arts exhibits shared the south end. The Bureau of Charities and Corrections occupied the southwest corner. The floor plan guides the aisles, while the positions of cases and models are estimates.'
  },
  {
    id: 'B20', building: 'anthropology', label: 'North gallery laboratories',
    eye: [757.201, -1900.827, 27.4], target: [736.568, -1891.065, 27.0], vfov: 57.2,
    records: ['D1-Gallery', 'D1-1092', 'F-53', 'W-432'],
    description: 'Anthropology · Visitors could pay for tests and take home a card with their measurements. The fair used such measurements to make scientifically unfounded racial comparisons. The laboratory furnishings are approximate.'
  },
  {
    id: 'B21', building: 'anthropology', label: 'Gallery overlook',
    eye: [870.898, -1942.02, 27.4], target: [843.531, -2054.359, 13.0], vfov: 51.3,
    records: ['AP-152', 'D1-Gallery', 'D1-Gallery-S'],
    description: 'Anthropology · Look above the casts in the photograph for the railing, roof trusses and high windows. The gallery wrapped around all four walls. Its floor height of 18 feet is an estimate.'
  },
  {
    id: 'B22', building: 'anthropology', label: 'Ward’s mammoth',
    eye: [939.612, -2165.055, 29.4], target: [956.779, -2178.557, 30.8], vfov: 57.2,
    records: ['DC-238', 'T-258', 'D1-Gallery-S'],
    description: 'Anthropology · Ward’s Natural Science Establishment filled the south gallery. The Dream City describes its reconstructed Siberian mammoth as 22 feet long and 16 feet tall. Truman gives a height six inches greater.'
  },
  {
    id: 'B23', building: 'anthropology', label: 'Suspended octopus',
    eye: [930.545, -2205.423, 27.15], target: [951.898, -2188.873, 33.15], vfov: 45.0,
    records: ['AP-154', 'DC-238', 'D1-Gallery-S'],
    description: 'Anthropology · Find X8 and Y8 on the posts behind the octopus. The album calls it a “devil fish” and the mount behind it a mastodon. The Dream City identifies the mount as a mammoth. The colors are estimates.'
  },
  {
    "id": "B24",
    "building": "forestry",
    "label": "Tree trunk veranda",
    "eye": [
      888.401,
      -1823.1,
      6
    ],
    "target": [
      928.721,
      -1890.058,
      10
    ],
    "vfov": 59.5,
    "records": [
      "T-282",
      "PI-240",
      "BANK-291"
    ],
    "description": "Forestry · Each column brings together three 25-foot trunks with the bark intact. Small tablets gave the trees’ common names, botanical names and origins. Their order along the veranda is uncertain."
  },
  {
    "id": "B25",
    "building": "forestry",
    "label": "Lake entrance",
    "eye": [
      1193.118,
      -1953.808,
      6
    ],
    "target": [
      1158.915,
      -1979.945,
      8.7
    ],
    "vfov": 47.9,
    "records": [
      "T-283",
      "D1-1108",
      "W-184"
    ],
    "description": "Forestry · The Southern Lumber Manufacturers’ Association finished the east vestibule in polished yellow pine and cypress to show how the woods looked indoors. The arches and panel patterns are estimates."
  },
  {
    "id": "B26",
    "building": "forestry",
    "label": "Main aisle",
    "eye": [
      1057.498,
      -1909.096,
      5.43
    ],
    "target": [
      1129.326,
      -2000.451,
      10.23
    ],
    "vfov": 53.1,
    "records": [
      "W-184",
      "BANK-291",
      "NUT-43"
    ],
    "description": "Forestry · Follow the high roof toward the central timber display. Compare the diagonal braces above the stalls with those in the photograph. The exact width of the skylight is uncertain."
  },
  {
    "id": "B27",
    "building": "forestry",
    "label": "Australia’s stockade",
    "eye": [
      1113.946,
      -1978.259,
      6.4
    ],
    "target": [
      1096.499,
      -1995.218,
      5.01
    ],
    "vfov": 57.2,
    "records": [
      "NUT-42",
      "W-185",
      "NUT-43"
    ],
    "description": "Forestry · Nine-foot planks surrounded Australia’s exhibit. The lower six feet were polished so visitors could compare the grain of woods such as bloodwood and rosewood. The order of the boards is unknown."
  },
  {
    "id": "B28",
    "building": "forestry",
    "label": "Redwood and timber pyramid",
    "eye": [
      1111.217,
      -1983.801,
      5.8
    ],
    "target": [
      1126.86,
      -2002.16,
      4.91
    ],
    "vfov": 33.4,
    "records": [
      "DC-N32",
      "PW-N126",
      "NUT-45"
    ],
    "description": "Forestry · The upright section of California redwood came from a trunk about 14 feet across. Compare the two photographs to find the small case among the logs and the bamboo crossing overhead."
  },
  {
    "id": "B29",
    "building": "forestry",
    "label": "Quebec’s gateway",
    "eye": [
      1175.659,
      -2077.841,
      5.54
    ],
    "target": [
      1150.546,
      -2069.695,
      7.78
    ],
    "vfov": 53.1,
    "records": [
      "SH-317",
      "NUT-43",
      "D1-1108"
    ],
    "description": "Forestry · Logs frame Quebec’s entrance inside the Canadian exhibit. The photograph shows drapery above the gateway and a line of smaller specimens along its edge. The exact position within the Canadian section is uncertain."
  },
  {
    "id": "B30",
    "building": "forestry",
    "label": "Siam’s display court",
    "eye": [
      1206.1,
      -2120.011,
      5.4
    ],
    "target": [
      1183.014,
      -2116.544,
      5.23
    ],
    "vfov": 46.4,
    "records": [
      "SH-315",
      "NUT-44",
      "NUT-43"
    ],
    "description": "Forestry · Siam, now Thailand, displayed carved woods in this curved court. Look for the long table and the sign for Connecticut beyond the display in the photograph. The cases and drapery are simplified."
  },
  {
    "id": "B31",
    "building": "forestry",
    "label": "Woodenware",
    "eye": [
      1257.87,
      -2191.201,
      5.68
    ],
    "target": [
      1269.938,
      -2168.237,
      4.45
    ],
    "vfov": 40.0,
    "records": [
      "D1-1109",
      "W-187",
      "D1-1108"
    ],
    "description": "Forestry · At the south end, visitors saw how timber became household goods. Class 110 in the Official Directory includes pails, tubs and platters. The shelves and their contents here are examples."
  }
]

// Additional records from the Blender source registers. Shared plates live in FAIR.photos.
const studyPhotos = [
  {
    "id": "PW-N116",
    "title": "Souvenir coin exhibit in the rotunda, p. 113",
    "url": "https://archive.org/download/photographicworl00unse/page/n116.jpg",
    "sha256": "d6ac0ecf97765a2511a0e5277742a579b0f5be6702d16118f8b9112b05318365",
    "credit": "The Photographic World’s Fair and Midway Plaisance, 1894 · W. B. Conkey Co. · Library of Congress via Internet Archive",
    "record": "https://archive.org/details/photographicworl00unse/page/n116/mode/1up"
  },
  {
    "id": "BF-131",
    "title": "Octagon, colonnade and fresco",
    "url": "https://columbus.iit.edu/bookfair/1500/00064033.jpg",
    "sha256": "7b375794ccaee1c6c4de9682bd8dd06145074042322a87e0045f7563e2c0f1c6",
    "credit": "Hubert Howe Bancroft · The Book of the Fair, 1893 · IIT, Paul V. Galvin Library",
    "record": "https://columbus.iit.edu/bookfair/00064033.html"
  },
  {
    "id": "PHW-087",
    "title": "Where Franklin Greets the Visitor · p. 87",
    "url": "https://archive.org/download/photographsworl00worl/page/87.jpg",
    "sha256": "d888f208e85890533dbac4ed8f41a17e0e4f3947a107fac373d9f8cfc957aab9",
    "credit": "Photographs of the World’s Fair, 1894 · The Werner Company · Smithsonian Libraries via Internet Archive",
    "record": "https://archive.org/details/photographsworl00worl/page/87/mode/1up"
  },
  {
    "id": "RM-N145",
    "title": "The Statue of Benjamin Franklin · detail",
    "url": "https://archive.org/download/gri_33125001080387/page/n145.jpg",
    "sha256": "bc6f22c4e138b2e6147c55bcf0b2d5fbf075bf5c192b2fc11bae999815868c1b",
    "credit": "Rand, McNally & Co. · The Columbian Exposition Album, 1893 · Getty Research Institute via Internet Archive",
    "record": "https://archive.org/details/gri_33125001080387/page/n145/mode/1up",
    "rotate": 90
  },
  {
    "id": "WI-322",
    "title": "The Tower of Light · design, dimensions and Phoenix Glass pavilion · p. 322",
    "url": "https://archive.org/download/worldscolumbian00whit/page/n328.jpg",
    "sha256": "22365ba65713b97b12a03f300c5466981726a8da29d73d3bb14a839b678fe41b",
    "credit": "John P. Barrett · Electricity, in Trumbull White & William Igleheart, The World’s Columbian Exposition, Chicago, 1893 · Smithsonian Libraries via Internet Archive",
    "record": "https://archive.org/details/worldscolumbian00whit/page/n328/mode/1up"
  },
  {
    "id": "WI-323",
    "title": "Tower of Light · lamps and changing patterns, German section · p. 323",
    "url": "https://archive.org/download/worldscolumbian00whit/page/n329.jpg",
    "sha256": "b37d3beb00754bb7ba0056a5431f199083c43faa706edb57c8ec165deaf1f0f7",
    "credit": "John P. Barrett · Electricity, in Trumbull White & William Igleheart, The World’s Columbian Exposition, Chicago, 1893 · Smithsonian Libraries via Internet Archive",
    "record": "https://archive.org/details/worldscolumbian00whit/page/n329/mode/1up"
  },
  {
    "id": "WI-314",
    "title": "Telephony, photophone and Western Electric displays · p. 314",
    "url": "https://archive.org/download/worldscolumbian00whit/page/n320.jpg",
    "sha256": "d52ceb5026e937a4fbbf1a54aac74ee7d03265f50b9d3e72caf2251e4dcc8bdf",
    "credit": "John P. Barrett · Electricity, in Trumbull White & William Igleheart, The World’s Columbian Exposition, Chicago, 1893 · Smithsonian Libraries via Internet Archive",
    "record": "https://archive.org/details/worldscolumbian00whit/page/n320/mode/1up"
  },
  {
    "id": "WI-317",
    "title": "Westinghouse exhibit and surrounding galleries · p. 317",
    "url": "https://archive.org/download/worldscolumbian00whit/page/n323.jpg",
    "sha256": "6f07d9812e774702421223950b9f8305e84257db616b371254f65b19a5894112",
    "credit": "John P. Barrett · Electricity, in Trumbull White & William Igleheart, The World’s Columbian Exposition, Chicago, 1893 · Smithsonian Libraries via Internet Archive",
    "record": "https://archive.org/details/worldscolumbian00whit/page/n323/mode/1up"
  },
  {
    "id": "WI-316",
    "title": "Westinghouse mural decoration · p. 316",
    "url": "https://archive.org/download/worldscolumbian00whit/page/n322.jpg",
    "sha256": "6710a723c94351b167769a9ec3d888df5613253d6bc5f124a035f023edb41615",
    "credit": "John P. Barrett · Electricity, in Trumbull White & William Igleheart, The World’s Columbian Exposition, Chicago, 1893 · Smithsonian Libraries via Internet Archive",
    "record": "https://archive.org/details/worldscolumbian00whit/page/n322/mode/1up"
  },
  {
    "id": "W-416",
    "title": "Anthropological Building exterior · p. 416",
    "credit": "Frederic W. Putnam, chapter XVI, Trumbull White and William Igleheart, The World’s Columbian Exposition, Chicago, 1893 · P. W. Ziegler & Co. · Smithsonian Libraries via Internet Archive",
    "url": "https://archive.org/download/worldscolumbian00whit/page/416.jpg",
    "record": "https://archive.org/details/worldscolumbian00whit/page/416/mode/1up",
    "sha256": "c1f2143e3ce3901263f0160cbfa6e30bc720e3cafb3e17673b9afa00a0b6d869"
  },
  {
    "id": "W-415",
    "title": "Entrance inscription · p. 415",
    "credit": "Frederic W. Putnam, chapter XVI, Trumbull White and William Igleheart, The World’s Columbian Exposition, Chicago, 1893 · P. W. Ziegler & Co. · Smithsonian Libraries via Internet Archive",
    "url": "https://archive.org/download/worldscolumbian00whit/page/415.jpg",
    "record": "https://archive.org/details/worldscolumbian00whit/page/415/mode/1up",
    "sha256": "0af092946720a4d4d215ba7018db06365998fa894398def60898efce31241599"
  },
  {
    "id": "F-52",
    "title": "Building dimensions, floor areas and sign · p. 52",
    "credit": "John J. Flinn, Official Guide to the World’s Columbian Exposition, 1893 · Columbian Guide Co. · University of Pittsburgh via Internet Archive",
    "url": "https://archive.org/download/officialguidetow00flin/page/52.jpg",
    "record": "https://archive.org/details/officialguidetow00flin/page/52/mode/1up",
    "sha256": "3e713c2482de1a9a93a1284534fb938767d062bb041c7f9f3f48059fd1cf6acc"
  },
  {
    "id": "D1-Floor",
    "title": "First floor plan, northern half and key · scan n1201",
    "credit": "Official Directory of the World’s Columbian Exposition, 1893 · W. B. Conkey Company via Internet Archive",
    "url": "https://archive.org/download/officialdirector00worl/page/n1201.jpg",
    "record": "https://archive.org/details/officialdirector00worl/page/n1201/mode/1up",
    "sha256": "8ec7be23c3ab765dd06c8b5d644b00c5981e8b394ba41bc059d792a6f6d4ae88"
  },
  {
    "id": "AP-152",
    "title": "Maya casts on the main floor · “Relics of a Nameless Race,” p. 153",
    "url": "https://archive.org/download/photographsworl00worl/page/n152.jpg",
    "record": "https://archive.org/details/photographsworl00worl/page/n152/mode/1up",
    "credit": "Werner Co. · Photographs of the World’s Fair, 1894 · Smithsonian Libraries via Internet Archive",
    "sha256": "1dbe3e5005ebc099614419c1e36708fe9704a8e529a0f74628d5a289878ddf9d"
  },
  {
    "id": "T-256",
    "title": "Skidegate platform, horizontal cases and four Ohio relief maps · p. 256",
    "url": "https://archive.org/download/historyofworldsf00trum/page/256.jpg",
    "record": "https://archive.org/details/historyofworldsf00trum/page/256/mode/1up",
    "credit": "Benjamin C. Truman · History of the World’s Fair, 1893 · University of Illinois Urbana-Champaign via Internet Archive",
    "sha256": "9ffbff05c49156d6837aae54e93898e05a8b3d79c9d4464b187ebafa9785cdfb"
  },
  {
    "id": "W-427",
    "title": "Skidegate model description · p. 427",
    "credit": "Frederic W. Putnam, chapter XVI, Trumbull White and William Igleheart, The World’s Columbian Exposition, Chicago, 1893 · P. W. Ziegler & Co. · Smithsonian Libraries via Internet Archive",
    "url": "https://archive.org/download/worldscolumbian00whit/page/427.jpg",
    "record": "https://archive.org/details/worldscolumbian00whit/page/427/mode/1up",
    "sha256": "ca26f008f1ae661de730bd53a7646760a8e5f54f5389e3eecfdc237588498aa9"
  },
  {
    "id": "D1-1092",
    "title": "Main floor circulation and gallery collections · p. 1092",
    "credit": "Official Directory of the World’s Columbian Exposition, 1893 · W. B. Conkey Company via Internet Archive",
    "url": "https://archive.org/download/officialdirector00worl/page/1092.jpg",
    "record": "https://archive.org/details/officialdirector00worl/page/1092/mode/1up",
    "sha256": "58925d9d443019c82a6be8db3f331e5e599d9255c4b3fb06d5f006982e690c55"
  },
  {
    "id": "F-137",
    "title": "Greek exhibit area · p. 137",
    "credit": "John J. Flinn, Official Guide to the World’s Columbian Exposition, 1893 · Columbian Guide Co. · University of Pittsburgh via Internet Archive",
    "url": "https://archive.org/download/officialguidetow00flin/page/137.jpg",
    "record": "https://archive.org/details/officialguidetow00flin/page/137/mode/1up",
    "sha256": "52f9748009b073433f4454d196bd286b743d3ab36d0a325698ab1a24a87d4877"
  },
  {
    "id": "W-429",
    "title": "Mexico, Costa Rica and Yucatán casts · p. 429",
    "credit": "Frederic W. Putnam, chapter XVI, Trumbull White and William Igleheart, The World’s Columbian Exposition, Chicago, 1893 · P. W. Ziegler & Co. · Smithsonian Libraries via Internet Archive",
    "url": "https://archive.org/download/worldscolumbian00whit/page/429.jpg",
    "record": "https://archive.org/details/worldscolumbian00whit/page/429/mode/1up",
    "sha256": "0e793ed83e76a2515e6e9fe90bd7d6f50b7e02ec17e61d7728b2f6a25a983563"
  },
  {
    "id": "W-425",
    "title": "Games, instruments and playing card · p. 425",
    "credit": "Frederic W. Putnam, chapter XVI, Trumbull White and William Igleheart, The World’s Columbian Exposition, Chicago, 1893 · P. W. Ziegler & Co. · Smithsonian Libraries via Internet Archive",
    "url": "https://archive.org/download/worldscolumbian00whit/page/425.jpg",
    "record": "https://archive.org/details/worldscolumbian00whit/page/425/mode/1up",
    "sha256": "1abd4e8881d13fed4bd14339c8cf0337a40b34e3e39132fea6eb36ea03952a2f"
  },
  {
    "id": "D1-Floor-S",
    "title": "First floor plan, southern half and key · scan n1202",
    "credit": "Official Directory of the World’s Columbian Exposition, 1893 · W. B. Conkey Company via Internet Archive",
    "url": "https://archive.org/download/officialdirector00worl/page/n1202.jpg",
    "record": "https://archive.org/details/officialdirector00worl/page/n1202/mode/1up",
    "sha256": "2488c3eec05557047392ecc3a5e228f269c959fd1dd2982975f75f075a9814b2"
  },
  {
    "id": "F-59",
    "title": "Hygiene and Charities in the southwest · p. 59",
    "credit": "John J. Flinn, Official Guide to the World’s Columbian Exposition, 1893 · Columbian Guide Co. · University of Pittsburgh via Internet Archive",
    "url": "https://archive.org/download/officialguidetow00flin/page/59.jpg",
    "record": "https://archive.org/details/officialguidetow00flin/page/59/mode/1up",
    "sha256": "a0bb6540af9501917b4ed64cf5b1d552f3ca9861c55c6abb3488adbaada72ca3"
  },
  {
    "id": "D1-Gallery",
    "title": "Gallery plan, northern half and laboratory rooms · scan n1205",
    "credit": "Official Directory of the World’s Columbian Exposition, 1893 · W. B. Conkey Company via Internet Archive",
    "url": "https://archive.org/download/officialdirector00worl/page/n1205.jpg",
    "record": "https://archive.org/details/officialdirector00worl/page/n1205/mode/1up",
    "sha256": "55feb38736d9d2d981dfdd7b8abbeb5fb4b0b5af596489f0034f061b911e873e"
  },
  {
    "id": "F-53",
    "title": "Laboratory arrangement, library and foreign exhibits · p. 53",
    "credit": "John J. Flinn, Official Guide to the World’s Columbian Exposition, 1893 · Columbian Guide Co. · University of Pittsburgh via Internet Archive",
    "url": "https://archive.org/download/officialguidetow00flin/page/53.jpg",
    "record": "https://archive.org/details/officialguidetow00flin/page/53/mode/1up",
    "sha256": "5dfe44e0b2b7a4f88a6ab8ec732bc0777ba0908e2be1aaf7881887bec41f25cc"
  },
  {
    "id": "W-432",
    "title": "Entrance guardians and laboratory · p. 432",
    "credit": "Frederic W. Putnam, chapter XVI, Trumbull White and William Igleheart, The World’s Columbian Exposition, Chicago, 1893 · P. W. Ziegler & Co. · Smithsonian Libraries via Internet Archive",
    "url": "https://archive.org/download/worldscolumbian00whit/page/432.jpg",
    "record": "https://archive.org/details/worldscolumbian00whit/page/432/mode/1up",
    "sha256": "27eedbce4b8d224c228c5cc02f549cc5fd2312d982620c1d33a40fb595e7b09f"
  },
  {
    "id": "D1-Gallery-S",
    "title": "Gallery plan, southern half · scan n1206",
    "credit": "Official Directory of the World’s Columbian Exposition, 1893 · W. B. Conkey Company via Internet Archive",
    "url": "https://archive.org/download/officialdirector00worl/page/n1206.jpg",
    "record": "https://archive.org/details/officialdirector00worl/page/n1206/mode/1up",
    "sha256": "79a6dce5ec744628d6008be4f69234380d4869c7ef9882323e3ed325e82aed0e"
  },
  {
    "id": "DC-238",
    "title": "The Great Siberian Mammoth · south gallery",
    "url": "https://archive.org/download/dreamcityportfol00worl/page/n238.jpg",
    "record": "https://archive.org/details/dreamcityportfol00worl/page/n238/mode/1up",
    "credit": "N. D. Thompson · The Dream City, 1893–94 · Illinois Institute of Technology via Internet Archive",
    "sha256": "28c1f2c3d481a96306e64da890ea21399e76dbc7badc898091f4351a786d236a"
  },
  {
    "id": "T-258",
    "title": "Mexican and Costa Rican exhibits, Ward’s southern gallery · p. 258",
    "url": "https://archive.org/download/historyofworldsf00trum/page/258.jpg",
    "record": "https://archive.org/details/historyofworldsf00trum/page/258/mode/1up",
    "credit": "Benjamin C. Truman · History of the World’s Fair, 1893 · University of Illinois Urbana-Champaign via Internet Archive",
    "sha256": "d584aae0e8087cf03c5d54c3f83445f73aa405ab3f169896dc7801ebdc7609ae"
  },
  {
    "id": "AP-154",
    "title": "Ward’s display · “Mastodon and Devil Fish,” p. 155",
    "url": "https://archive.org/download/photographsworl00worl/page/n154.jpg",
    "record": "https://archive.org/details/photographsworl00worl/page/n154/mode/1up",
    "credit": "Werner Co. · Photographs of the World’s Fair, 1894 · Smithsonian Libraries via Internet Archive",
    "sha256": "c0751ffacb850cc104a5b1eda7f739977b39d1cc751fc59453caadf29b893999"
  },
  {
    "id": "T-282",
    "title": "Gable-end view and bundled column sizes · p. 282",
    "credit": "Benjamin C. Truman · History of the World’s Fair, 1893 · University of Illinois Urbana-Champaign via Internet Archive",
    "url": "https://archive.org/download/historyofworldsf00trum/page/282.jpg",
    "record": "https://archive.org/details/historyofworldsf00trum/page/282/mode/1up",
    "sha256": "498ec606c5a10aa1b5329170e105885685cfb368273bc94b421b51c72a340b9f"
  },
  {
    "id": "PI-240",
    "title": "Tree heights, diameters, bark, flags and labels · p. 240",
    "credit": "James Wilson Pierce · Photographic History of the World’s Fair, 1893 via Internet Archive",
    "url": "https://archive.org/download/photographichist00pier/page/240.jpg",
    "record": "https://archive.org/details/photographichist00pier/page/240/mode/1up",
    "sha256": "c9e7e86fead90b40ac18a1e2c568bd8601ea7fe559b41b306e1b135fad7c93c9"
  },
  {
    "id": "BANK-291",
    "title": "Portico columns, flagstaffs and clerestory lighting · p. 291",
    "credit": "Charles Eugene Banks · The Artistic Guide to Chicago and the World’s Columbian Exposition, 1893 via Internet Archive",
    "url": "https://archive.org/download/artisticguidetoc00bank/page/291.jpg",
    "record": "https://archive.org/details/artisticguidetoc00bank/page/291/mode/1up",
    "sha256": "31edd3136990f2b46d05e0c5d2d49234071b56797c2ab2313c74bf7576a210b9"
  },
  {
    "id": "T-283",
    "title": "Southern yellow pine and cypress vestibule · p. 283",
    "credit": "Benjamin C. Truman · History of the World’s Fair, 1893 · University of Illinois Urbana-Champaign via Internet Archive",
    "url": "https://archive.org/download/historyofworldsf00trum/page/283.jpg",
    "record": "https://archive.org/details/historyofworldsf00trum/page/283/mode/1up",
    "sha256": "fbea71ff6bcdb8b5b491d319ade60388a00ed25ba7ecc9489cad111b4a93a057"
  },
  {
    "id": "D1-1108",
    "title": "Reference plan for locating exhibits and key to installation · p. 1108",
    "credit": "W. B. Conkey Co. · Official Directory of the World’s Columbian Exposition, 1893 via Internet Archive",
    "url": "https://archive.org/download/officialdirector00worl/page/1108.jpg",
    "record": "https://archive.org/details/officialdirector00worl/page/1108/mode/1up",
    "sha256": "2c50fdccb5bb39b6021125472135082913e498314c2029c00ec45a5ecfedf5ee"
  },
  {
    "id": "W-184",
    "title": "Interior of Forestry Building, roof, cornice, columns and vestibule · p. 184",
    "credit": "Trumbull White and William Igleheart · The World’s Columbian Exposition, Chicago, 1893 · P. W. Ziegler & Co. · Smithsonian Libraries via Internet Archive",
    "url": "https://archive.org/download/worldscolumbian00whit/page/184.jpg",
    "record": "https://archive.org/details/worldscolumbian00whit/page/184/mode/1up",
    "sha256": "e89863892442fd302e8e9ad3f3504bfb2456bdf44e914d85cff23bf7efd79a5b"
  },
  {
    "id": "NUT-43",
    "title": "Numbered floor plan with north at top · p. 43",
    "credit": "Stuart C. Wade and Walter S. Wrenn · The Nutshell, 1893 via Internet Archive",
    "url": "https://archive.org/download/thenutshellideal00wade/page/43.jpg",
    "record": "https://archive.org/details/thenutshellideal00wade/page/43/mode/1up",
    "sha256": "dff369bfbb8a18164afdcc69deb9dd114c93b454eb987f9e430c6e52cad659ba"
  },
  {
    "id": "NUT-42",
    "title": "Entrance sequence, dimensions and first five displays · p. 42",
    "credit": "Stuart C. Wade and Walter S. Wrenn · The Nutshell, 1893 via Internet Archive",
    "url": "https://archive.org/download/thenutshellideal00wade/page/42.jpg",
    "record": "https://archive.org/details/thenutshellideal00wade/page/42/mode/1up",
    "sha256": "bc85d6182bcde16030c52c2d4717425757da7bbbc7ed62f30e69e7bcee9bc7d5"
  },
  {
    "id": "W-185",
    "title": "East entrance, centre pyramid and Australian stockade · p. 185",
    "credit": "Trumbull White and William Igleheart · The World’s Columbian Exposition, Chicago, 1893 · P. W. Ziegler & Co. · Smithsonian Libraries via Internet Archive",
    "url": "https://archive.org/download/worldscolumbian00whit/page/185.jpg",
    "record": "https://archive.org/details/worldscolumbian00whit/page/185/mode/1up",
    "sha256": "7ffd62fc5fb41ab8b512229a42355cbedc406a912c81eb21c46bc9094f47cc12"
  },
  {
    "id": "DC-N32",
    "title": "Central pyramid, display case, log sections and bamboo · scan n32",
    "credit": "N. D. Thompson · The Dream City, 1893–94 · Illinois Institute of Technology via Internet Archive",
    "url": "https://archive.org/download/dreamcityportfol00worl/page/n32.jpg",
    "record": "https://archive.org/details/dreamcityportfol00worl/page/n32/mode/1up",
    "sha256": "27895068c10a6d216f962e2f336d677df0c6d1e0fdf5bddd12bffb1fd4016263"
  },
  {
    "id": "PW-N126",
    "title": "Central display of timber samples, p. 123 · scan n126",
    "credit": "W. B. Conkey Co. · The Photographic World’s Fair and Midway Plaisance, 1894 · Library of Congress via Internet Archive",
    "url": "https://archive.org/download/photographicworl00unse/page/n126.jpg",
    "record": "https://archive.org/details/photographicworl00unse/page/n126/mode/1up",
    "sha256": "f7d90bebc85f2f0d17e185abb7eca406dc5ac64166aa3e8d1b5b5a963a0c02f3"
  },
  {
    "id": "NUT-45",
    "title": "States, vestibule and central pyramid · p. 45",
    "credit": "Stuart C. Wade and Walter S. Wrenn · The Nutshell, 1893 via Internet Archive",
    "url": "https://archive.org/download/thenutshellideal00wade/page/45.jpg",
    "record": "https://archive.org/details/thenutshellideal00wade/page/45/mode/1up",
    "sha256": "c555cf7935395270a2cce4319c40c8876835439d5dc4d5cdc0c14f92e667442c"
  },
  {
    "id": "SH-317",
    "title": "Quebec exhibit, gateway and clerestory bracing · p. 317",
    "credit": "James W. and Daniel B. Shepp · Shepp’s World’s Fair Photographed, 1893 · Getty Research Institute via Internet Archive",
    "url": "https://archive.org/download/sheppsworldsfair00shep_0/page/317.jpg",
    "record": "https://archive.org/details/sheppsworldsfair00shep_0/page/317/mode/1up",
    "sha256": "00217e987248385073cf15cb9ffc2d8bfa469d661bfc88d0c8367307d82b18be",
    "rotate": 90
  },
  {
    "id": "SH-315",
    "title": "Siam exhibit and exposed side aisle trusswork · p. 315",
    "credit": "James W. and Daniel B. Shepp · Shepp’s World’s Fair Photographed, 1893 · Getty Research Institute via Internet Archive",
    "url": "https://archive.org/download/sheppsworldsfair00shep_0/page/315.jpg",
    "record": "https://archive.org/details/sheppsworldsfair00shep_0/page/315/mode/1up",
    "sha256": "55f8a61d42000bc89ee10419c9ad135f5dc4c89ab523b59e46c2636c6b91a06c"
  },
  {
    "id": "NUT-44",
    "title": "Canada, Siam and other displays · p. 44",
    "credit": "Stuart C. Wade and Walter S. Wrenn · The Nutshell, 1893 via Internet Archive",
    "url": "https://archive.org/download/thenutshellideal00wade/page/44.jpg",
    "record": "https://archive.org/details/thenutshellideal00wade/page/44/mode/1up",
    "sha256": "538305a864eee98427fb69d07667ae6bff4689abf10eb375151272269fee5ae5"
  },
  {
    "id": "D1-1109",
    "title": "Group 19 classification, part one · p. 1109",
    "credit": "W. B. Conkey Co. · Official Directory of the World’s Columbian Exposition, 1893 via Internet Archive",
    "url": "https://archive.org/download/officialdirector00worl/page/1109.jpg",
    "record": "https://archive.org/details/officialdirector00worl/page/1109/mode/1up",
    "sha256": "c9157d510122aa901f8f3608693941fbff249a87ee71db5c4e32b256e3399bb6"
  },
  {
    "id": "W-187",
    "title": "Southern displays, Canada and woodenware · p. 187",
    "credit": "Trumbull White and William Igleheart · The World’s Columbian Exposition, Chicago, 1893 · P. W. Ziegler & Co. · Smithsonian Libraries via Internet Archive",
    "url": "https://archive.org/download/worldscolumbian00whit/page/187.jpg",
    "record": "https://archive.org/details/worldscolumbian00whit/page/187/mode/1up",
    "sha256": "2e67c552d4f3be0d1bd525be9b282b13e919985a62bd96c696cd81b102078c92"
  }
]
