"""Cache the map, directory and photo catalog locally. Never overwrite a changed record."""
import hashlib, json
from pathlib import Path
from urllib.request import urlopen, Request

sources = [
    ("directory.txt", "https://archive.org/download/officialdirector00worl/officialdirector00worl_djvu.txt",
     "03f49b6eb7378fdabba4800898a99b45718d15d45c62231fd4b0fb3c739d6141"),
    ("map.jpg", "https://upload.wikimedia.org/wikipedia/commons/b/bf/Rand_McNally_%26_Co.%27s_New_indexed_miniature_guide_map_of_the_World%27s_Columbian_Exposition_at..._%28NBY_1799%29.jpg",
     "14c67bc9d11467557108782ef4f07fbae152ba29e4b2d559a3d551094a871791")
]
folder = Path(__file__).resolve().parent / "references"
world = json.loads((folder.parent / "world.js").read_text(encoding="utf8").split("=",1)[1])
sources.extend((p["id"]+".jpg", p["url"], p["sha256"]) for p in world["photos"] if p["id"] != "M1")
folder.mkdir(exist_ok=True)
for name, url, checksum in sources:
    path = folder / name
    if path.exists():
        data = path.read_bytes()
    elif url.startswith("previews/"):
        data = (folder.parent / url).read_bytes()
    else:
        with urlopen(Request(url, headers={"User-Agent": "AlexandrineColumbia/1.0 (https://github.com/MaquisChat/AlexandrineColumbia)"}), timeout=90) as response:
            data = response.read()
    if hashlib.sha256(data).hexdigest() != checksum:
        raise ValueError(f"{name} has changed. Review the source and citations before updating.")
    if not path.exists():
        with path.open("xb") as handle:
            handle.write(data)
    print("Verified", path)
