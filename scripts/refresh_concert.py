"""Refresh approved concert edits at build time."""
import hashlib
import json
from pathlib import Path
from PIL import Image, ImageOps, ImageCms
from io import BytesIO

root = Path(__file__).resolve().parents[1]
inventory = root / "src/photo-inventory.json"
data = json.loads(inventory.read_text(encoding="utf-8"))
curation = json.loads((root / "docs/curation.json").read_text(encoding="utf-8"))
stage = next(c for c in curation["collections"] if c["id"] == "stage")["photos"]
files = {18: "photo2.png", 40: "photo38.JPG", 41: "photo39.JPG", 43: "photo40.JPG", 44: "photo41.JPG", 45: "photo42.JPG"}
for p in data["photos"]:
    if p["id"] not in files:
        continue
    filename = files[p["id"]]
    source = root / "public/photos/inbox" / filename
    with Image.open(source) as raw:
        image = ImageOps.exif_transpose(raw)
        profile = image.info.get("icc_profile")
        image = ImageCms.profileToProfile(image, BytesIO(profile), ImageCms.createProfile("sRGB"), outputMode="RGB") if profile else image.convert("RGB")
        w, h = image.size
        digest = hashlib.sha256(source.read_bytes()).hexdigest()
        variants = []
        for width in sorted({min(w, n) for n in (480, 960)}):
            height = max(1, round(h * width / w))
            path = f"photos/web/{p['id']:03d}-{width}-{digest[:12]}.webp"
            target = root / "public" / path
            target.parent.mkdir(parents=True, exist_ok=True)
            image.resize((width, height), Image.Resampling.LANCZOS).save(target, "WEBP", quality=90, method=5)
            variants.append(dict(path=path, width=width, height=height, bytes=target.stat().st_size))
        original = f"photos/inbox/{filename}"
        description = curation["notes"][p["id"]-1][0]
        p.update(filename=filename, width=w, height=h, bytes=source.stat().st_size, sha256=digest,
                 aspectRatio=w/h, orientation="portrait" if h>w else "landscape" if w>h else "square",
                 collection="stage", order=stage.index(p["id"])+1, included=True, exclusionReason=None,
                 description=description, alt=description, sources=variants, originalPath=original)
assert len([p for p in data["photos"] if p["collection"]=="stage"]) == 10
assert len({p["id"] for p in data["photos"]}) == len(data["photos"])
for p in data["photos"]:
    for variant in p["sources"]:
        assert (root / "public" / variant["path"]).is_file(), variant["path"]
inventory.write_text(json.dumps(data, indent=2, ensure_ascii=False)+"\n", encoding="utf-8")
print("Verified 10 stage photographs and all gallery assets.")
