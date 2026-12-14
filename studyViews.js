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
  }
]
