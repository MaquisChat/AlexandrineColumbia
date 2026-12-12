const FAIR = {
  "schema": 1,
  "revision": 4,
  "district": "coh",
  "axes": "east north up",
  "units": "ft",
  "metersPerFoot": 0.3048,
  "stops": [
    [
      "S0",
      "Overview",
      -1230,
      -1010,
      730,
      -225,
      0,
      0,
      "M1 · Approximate layout from Rand McNally. Select a stop to walk."
    ],
    [
      "S1",
      "Approach",
      -883,
      0,
      5.5,
      0,
      0,
      50,
      "D1 · Eight rowers flank Columbia on the barge. Figures are approximate."
    ],
    [
      "S2",
      "South bridge",
      -523,
      -262,
      5.5,
      100,
      -60,
      55,
      "M1 · South Canal crossing. Bridge width and grade are provisional."
    ],
    [
      "S3",
      "Republic",
      338,
      -179,
      5.5,
      548,
      0,
      52,
      "D1 · The Directory describes a 65 ft figure. Pedestal height is estimated."
    ],
    [
      "S4",
      "Return view",
      -260,
      -174,
      5.5,
      -1050,
      0,
      92,
      "D1 · Administration rises to 220 ft. Dome profile is inferred."
    ],
    [
      "S5",
      "Peristyle",
      660,
      -135,
      5.5,
      800,
      0,
      41,
      "P2-013 · West face and quadriga. Sculpture is simplified."
    ],
    [
      "S6",
      "Fountain",
      -790,
      -55,
      5.5,
      -680,
      0,
      19,
      "P2-024 · MacMonnies Fountain. Look for the oars and winged Victory at the prow."
    ]
  ],
  "route": [
    [
      -883,
      0
    ],
    [
      -790,
      -55
    ],
    [
      -883,
      -262
    ],
    [
      -523,
      -262
    ],
    [
      -380,
      -262
    ],
    [
      -380,
      -174
    ],
    [
      -260,
      -174
    ],
    [
      338,
      -179
    ],
    [
      660,
      -179
    ],
    [
      660,
      -135
    ]
  ],
  "navigation": {
    "bounds": [
      -907,
      -278,
      754,
      278
    ],
    "circles": [
      [
        -680,
        0,
        87
      ],
      [
        -625,
        210,
        33
      ],
      [
        -625,
        -210,
        33
      ],
      [
        -550,
        0,
        161
      ],
      [
        530,
        0,
        161
      ]
    ],
    "boxes": [
      [
        -550,
        -161,
        530,
        161
      ],
      [
        -579,
        -193,
        -401,
        193
      ],
      [
        -342,
        185,
        492,
        251
      ],
      [
        -342,
        -251,
        492,
        -185
      ],
      [
        565,
        290,
        842,
        450
      ],
      [
        552,
        -450,
        842,
        -290
      ]
    ],
    "bridgeDecks": [
      [
        -580,
        187,
        -400,
        291
      ],
      [
        -580,
        -291,
        -400,
        -187
      ]
    ],
    "deckRise": 0.36
  },
  "interactions": [
    {
      "id": "coh.inspect.S1",
      "stop": "S1",
      "target": "coh.Columbian_Fountain",
      "radius": 12
    },
    {
      "id": "coh.inspect.S2",
      "stop": "S2",
      "target": "coh.Ground",
      "radius": 12
    },
    {
      "id": "coh.inspect.S3",
      "stop": "S3",
      "target": "coh.Republic",
      "radius": 12
    },
    {
      "id": "coh.inspect.S4",
      "stop": "S4",
      "target": "coh.Administration",
      "radius": 12
    },
    {
      "id": "coh.inspect.S5",
      "stop": "S5",
      "target": "coh.Peristyle",
      "radius": 12
    },
    {
      "id": "coh.inspect.S6",
      "stop": "S6",
      "target": "coh.Columbian_Fountain",
      "radius": 12
    }
  ],
  "photos": [
    {
      "id": "P1",
      "title": "Across the Grand Basin",
      "url": "https://upload.wikimedia.org/wikipedia/commons/a/ac/Across_the_Grand_Basin_%283573567196%29.jpg",
      "sha256": "d0bbea9ebc8aa45bec9b0139164ea7b87c5a97d4067993fe96dc31180717e6b8",
      "credit": "Werner Company · Field Museum Library",
      "record": "https://commons.wikimedia.org/wiki/File:Across_the_Grand_Basin_(3573567196).jpg"
    },
    {
      "id": "P2-001",
      "title": "Manufactures and Liberal Arts Building",
      "url": "https://www.gutenberg.org/files/22847/22847-h/images/001_12.jpg",
      "sha256": "01ad40f35701a2d18a267cf64178d3b85b2167135428d8724f0fcd020c72c6b7",
      "credit": "Arnold & Higinbotham · Project Gutenberg",
      "record": "https://www.gutenberg.org/files/22847/22847-h/22847-h.htm#PLATE_1"
    },
    {
      "id": "P2-015",
      "title": "The Court of Honor",
      "url": "https://www.gutenberg.org/files/22847/22847-h/images/015_12.jpg",
      "sha256": "1e3452a3a3230c5958fafe67b86ee107d523186f34ef0a22f83a1ff80026a9d4",
      "credit": "Arnold & Higinbotham · Project Gutenberg",
      "record": "https://www.gutenberg.org/files/22847/22847-h/22847-h.htm#PLATE_15"
    },
    {
      "id": "P2-017",
      "title": "Looking west from Peristyle",
      "url": "https://www.gutenberg.org/files/22847/22847-h/images/017_12.jpg",
      "sha256": "bb2fdd3045c0258b0064b125e581dec67310ce826db1c8de9028cbc459abacc2",
      "credit": "Arnold & Higinbotham · Project Gutenberg",
      "record": "https://www.gutenberg.org/files/22847/22847-h/22847-h.htm#PLATE_17"
    },
    {
      "id": "P2-023",
      "title": "Administration Building",
      "url": "https://www.gutenberg.org/files/22847/22847-h/images/023_12.jpg",
      "sha256": "a52bb32aec66788b273d55d67c2cd184852581c4818705b9dd71dd8cc4bccde6",
      "credit": "Arnold & Higinbotham · Project Gutenberg",
      "record": "https://www.gutenberg.org/files/22847/22847-h/22847-h.htm#PLATE_23"
    },
    {
      "id": "P2-024",
      "title": "The Columbian Fountain",
      "url": "https://www.gutenberg.org/files/22847/22847-h/images/024_12.jpg",
      "sha256": "a2b91dba29743043473db1f420e50e67123b8c138e61c08a378349634d836276",
      "credit": "Arnold & Higinbotham · Project Gutenberg",
      "record": "https://www.gutenberg.org/files/22847/22847-h/22847-h.htm#PLATE_24"
    },
    {
      "id": "P2-115",
      "title": "Court of Honor from Administration Building",
      "url": "https://www.gutenberg.org/files/22847/22847-h/images/115_12.jpg",
      "sha256": "9c98ae9415b6a25e7a61cb009d29c899caa6e4bc417d6de5f836cf68293273b5",
      "credit": "Arnold & Higinbotham · Project Gutenberg",
      "record": "https://www.gutenberg.org/files/22847/22847-h/22847-h.htm#PLATE_115"
    },
    {
      "id": "P2-012",
      "title": "The Peristyle",
      "url": "https://www.gutenberg.org/files/22847/22847-h/images/012_25.jpg",
      "sha256": "70ddfd0c5fb6702ac92f6c5b3f7085a4c642e46467b09f5904ef61ac85f43285",
      "credit": "Arnold & Higinbotham · Project Gutenberg",
      "record": "https://www.gutenberg.org/files/22847/22847-h/22847-h.htm#PLATE_12"
    },
    {
      "id": "P2-013",
      "title": "Peristyle and Quadriga",
      "url": "https://www.gutenberg.org/files/22847/22847-h/images/013_25.jpg",
      "sha256": "7c693e07fbd0293bfb64d84bbb339345450f2464b75d40c3abe24f36f8e90352",
      "credit": "Arnold & Higinbotham · Project Gutenberg",
      "record": "https://www.gutenberg.org/files/22847/22847-h/22847-h.htm#PLATE_13"
    },
    {
      "id": "P2-016",
      "title": "A view near the Peristyle",
      "url": "https://www.gutenberg.org/files/22847/22847-h/images/016_25.jpg",
      "sha256": "0cf071d3699a3cb3d4358d66ecfb44912f697ef3c17b12ae063a423f209f36a9",
      "credit": "Arnold & Higinbotham · Project Gutenberg",
      "record": "https://www.gutenberg.org/files/22847/22847-h/22847-h.htm#PLATE_16"
    },
    {
      "id": "P2-024-L",
      "title": "The Columbian Fountain",
      "url": "https://www.gutenberg.org/files/22847/22847-h/images/024_25.jpg",
      "sha256": "4f9986b1cdeb42a6d3775ad8fa650eb16871c7bbd06f3ec26dcd1d73bee38371",
      "credit": "Arnold & Higinbotham · Project Gutenberg",
      "record": "https://www.gutenberg.org/files/22847/22847-h/22847-h.htm#PLATE_24"
    },
    {
      "id": "P2-115-L",
      "title": "Court of Honor from Administration",
      "url": "https://www.gutenberg.org/files/22847/22847-h/images/115_25.jpg",
      "sha256": "664f8059a89dd7f89f2dca3e78ad115b3f2b2eb84a3c434410feaecd18c5644c",
      "credit": "Arnold & Higinbotham · Project Gutenberg",
      "record": "https://www.gutenberg.org/files/22847/22847-h/22847-h.htm#PLATE_115"
    }
  ],
  "match": {
    "id": "COH-P1",
    "photo": "P1",
    "size": [
      700,
      560
    ],
    "eye": [
      -654.344739,
      -260.482518,
      34.6117892
    ],
    "yaw": 0.622181331,
    "pitch": -0.00652988801,
    "focalPx": 521.558195,
    "controls": [
      [
        "SW base",
        -328.5,
        295,
        0,
        302,
        304
      ],
      [
        "SW cornice",
        -328.5,
        295,
        97,
        302,
        225
      ],
      [
        "SE base",
        458.5,
        295,
        0,
        625,
        299
      ],
      [
        "SE cornice",
        458.5,
        295,
        97,
        625,
        249
      ],
      [
        "West portal top",
        -328.5,
        1138.5,
        122,
        134,
        234
      ],
      [
        "West portal base",
        -328.5,
        1138.5,
        0,
        134,
        292
      ]
    ],
    "checks": [
      [
        "South portal base",
        65,
        295,
        0,
        504,
        303
      ],
      [
        "South portal top",
        65,
        295,
        122,
        504,
        225
      ],
      [
        "North bridge",
        -490,
        239,
        0,
        204,
        302
      ]
    ]
  },
  "westMatch": {
    "id": "COH-P2-017",
    "photo": "P2-017",
    "size": [
      552,
      387
    ],
    "controls": [
      [
        "South toe",
        -920,
        -130,
        0,
        147,
        214
      ],
      [
        "North toe",
        -920,
        130,
        0,
        299,
        214
      ],
      [
        "Crown",
        -1050,
        0,
        220,
        223,
        78
      ],
      [
        "Statue foot",
        530,
        0,
        34,
        386,
        324
      ],
      [
        "Globe",
        530,
        11,
        99,
        439,
        63
      ],
      [
        "Staff top",
        530,
        -10,
        99,
        353,
        56
      ]
    ],
    "checks": [
      [
        "Arch apex",
        -954,
        0,
        50,
        223,
        185
      ],
      [
        "Dome spring",
        -990,
        0,
        146,
        223,
        120
      ],
      [
        "Statue head",
        530,
        0,
        86,
        386,
        116
      ]
    ],
    "eye": [
      768.9999999999999,
      -47.08513730777141,
      72.81055704970424
    ],
    "yaw": -1.4909667314948978,
    "pitch": -0.026595933406340557,
    "focalPx": 1001.2321543349398
  },
  "eastMatch": {
    "id": "COH-P2-115",
    "photo": "P2-115-L",
    "size": [
      1100,
      761
    ],
    "controls": [
      [
        "Fountain north rim",
        -680,
        84,
        3,
        146,
        635
      ],
      [
        "Fountain south rim",
        -680,
        -84,
        3,
        774,
        634
      ],
      [
        "West rim",
        -764,
        0,
        3,
        402,
        721
      ],
      [
        "East rim",
        -596,
        0,
        3,
        480,
        564
      ],
      [
        "Republic foot",
        530,
        0,
        34,
        561,
        329
      ],
      [
        "Republic top",
        530,
        0,
        99,
        561,
        277
      ]
    ],
    "checks": [
      [
        "Arch crown",
        800,
        0,
        100,
        565,
        257
      ],
      [
        "North wing end",
        800,
        300,
        60,
        375,
        289
      ],
      [
        "South wing end",
        800,
        -300,
        60,
        757,
        289
      ]
    ],
    "eye": [
      -949.9999999999999,
      -33.839964636634505,
      87.29404998104167
    ],
    "yaw": 1.5381288141175475,
    "pitch": -0.07849894667741535,
    "focalPx": 1041.3257095425504,
    "status": "Review required"
  }
}
