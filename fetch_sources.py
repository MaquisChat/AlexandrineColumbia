"""Verify and cache the map, directory and photographs, or selected films."""
import argparse
import csv
import hashlib
import json
import os
import re
from pathlib import Path
from tempfile import TemporaryDirectory
from urllib.request import urlopen, Request

base = Path(__file__).resolve().parent
folder = base / "references"
documents = [
    ("directory.txt", "https://archive.org/download/officialdirector00worl/officialdirector00worl_djvu.txt",
     "03f49b6eb7378fdabba4800898a99b45718d15d45c62231fd4b0fb3c739d6141"),
    ("map.jpg", "https://upload.wikimedia.org/wikipedia/commons/b/bf/Rand_McNally_%26_Co.%27s_New_indexed_miniature_guide_map_of_the_World%27s_Columbian_Exposition_at..._%28NBY_1799%29.jpg",
     "14c67bc9d11467557108782ef4f07fbae152ba29e4b2d559a3d551094a871791")
]


def film_sources(ids, parser):
    films = {}
    with (base / "films.csv").open(encoding="utf-8-sig", newline="") as handle:
        for row in csv.DictReader(handle):
            ref = row["reference"]
            url, checksum = row["viewing_copy"], row["sha256_viewing_copy"]
            if not url or not checksum:
                continue  # Catalog-only entries have no verified local copy.
            if (not re.fullmatch(r"F[0-9]{2}", ref) or ref in films
                    or not url.startswith("https://") or not re.fullmatch(r"[0-9a-f]{64}", checksum)):
                parser.error(f"Invalid viewing copy in films.csv for {ref!r}")
            films[ref] = (ref + ".mp4", url, checksum)
    # Reject the whole selection before opening a network connection.
    for ref in ids:
        if ref not in films:
            parser.error(f"No verified viewing copy for {ref}. Choose from {', '.join(films)}.")
    return [films[ref] for ref in dict.fromkeys(ids or films)]


def verify(handle, name, checksum, output=None):
    digest = hashlib.sha256()
    for chunk in iter(lambda: handle.read(1024 * 1024), b""):
        digest.update(chunk)
        if output is not None:
            output.write(chunk)
    if digest.hexdigest() != checksum:
        raise ValueError(f"{name} has changed. Review the source and citations before updating.")


def open_source(url):
    if url.startswith("previews/"):
        return (base / url).open("rb")
    agent = "AlexandrineColumbia/1.0 (https://github.com/MaquisChat/AlexandrineColumbia)"
    return urlopen(Request(url, headers={"User-Agent": agent}), timeout=90)


def cache(name, url, checksum):
    path = folder / name
    if path.exists():
        with path.open("rb") as handle:
            verify(handle, name, checksum)
    else:
        # Stage on the same filesystem. Only link a complete verified file,
        # and never replace a destination created by another process.
        with TemporaryDirectory(dir=folder) as staging:
            temp = Path(staging) / name
            with open_source(url) as source, temp.open("xb") as output:
                verify(source, name, checksum, output)
            os.link(temp, path)
    print("Verified", path)


def main():
    parser = argparse.ArgumentParser(description=__doc__, allow_abbrev=False)
    selection = parser.add_mutually_exclusive_group()
    selection.add_argument("--administration", action="store_true",
                           help="Cache the 31 records used by the Blender Administration study.")
    selection.add_argument("--electricity", action="store_true",
                           help="Cache the 57 records used by the Blender Electricity study.")
    selection.add_argument("--anthropology", action="store_true",
                           help="Cache the plan, image and text records for the Blender Anthropology study.")
    selection.add_argument("--forestry", action="store_true",
                           help="Cache the 41 Forestry plans, guides and photographic sources.")
    selection.add_argument("--manufactures", action="store_true",
                           help="Cache the 74 records for the Manufactures and Liberal Arts study.")
    selection.add_argument("--films", nargs="*", type=str.upper, metavar="ID",
                        help="Cache only verified films. List IDs such as F01 F09 or omit IDs for all nine (413 MB).")
    args = parser.parse_args()
    studies = ("manufactures", "forestry", "anthropology", "electricity", "administration")
    study = next((k for k in studies if getattr(args, k)), None)
    if study:
        register = base / "blender" / study / "sources.json"
        sources = []
        for entry in json.loads(register.read_text(encoding="utf8")):
            ref, url, digest = entry["id"], entry["url"], entry["sha256"]
            pattern = r"[A-Za-z0-9-]+" if args.anthropology else r"[A-Z0-9-]+"
            if (not re.fullmatch(pattern, ref) or not url.startswith("https://")
                    or not re.fullmatch(r"[0-9a-f]{64}", digest)):
                parser.error(f"Invalid {study} source {ref!r}")
            name = {"M1": "map.jpg", "D1": "directory.txt"}.get(ref, ref + ".jpg")
            if args.anthropology:
                name = ref + (".txt" if ref in {"NUT", "D1"} else ".jpg")
                if name != entry["file"]:
                    parser.error(f"Invalid Anthropology filename for {ref!r}")
            if args.forestry or args.manufactures:
                name = ref + ".jpg"
                if name != entry["file"]:
                    parser.error(f"Invalid {study} filename for {ref!r}")
            sources.append((name, url, digest))
    elif args.films is None:
        world = json.loads((base / "world.js").read_text(encoding="utf8").split("=", 1)[1])
        extra = json.loads((base / 'exhibits' / 'plates.js').read_text(encoding='utf8').split('=', 1)[1])
        world['photos'].extend(extra)
        world['photos'].extend(json.loads((base / 'exhibits' / 'photos.js').read_text(encoding='utf8').split('=', 1)[1]))
        campus = (base / 'university' / 'plates.js').read_text(encoding='utf8')
        world['photos'].extend(json.loads(campus.split('const UNIVERSITY_PLATES=', 1)[1]))
        studies = (base / "studyViews.js").read_text(encoding="utf8")
        world["photos"].extend(json.loads(studies.split("const studyPhotos = ", 1)[1]))
        for register in sorted((base / 'blender' / 'grounds').glob('*.json')):
            world['photos'].extend(json.loads(register.read_text(encoding='utf8')))
        sources = documents + [(p["id"] + ".jpg", p["url"], p["sha256"])
                               for p in world["photos"] if p["id"] != "M1"]
    else:
        sources = film_sources(args.films, parser)
    folder.mkdir(exist_ok=True)
    for item in sources:
        cache(*item)


if __name__ == "__main__":
    main()
