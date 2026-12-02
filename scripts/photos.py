"""Build display derivatives or verify the original archive."""
import argparse
import hashlib
import json
from pathlib import Path

from PIL import Image, ImageCms, ImageOps
from io import BytesIO

ROOT = Path(__file__).resolve().parents[1]
INBOX = ROOT / "public/photos/inbox"
WEB = ROOT / "public/photos/web"
BASELINE = json.loads((ROOT / "docs/originals.json").read_text(encoding="utf-8"))
CURATION = ROOT / "docs/curation.json"
INVENTORY = ROOT / "src/photo-inventory.json"


def verify_originals():
    actual = {
        path.name: hashlib.sha256(path.read_bytes()).hexdigest()
        for path in INBOX.iterdir()
        if path.is_file() and path.suffix.lower() in {".jpg", ".jpeg"}
    }
    expected = {photo["filename"]: photo["sha256"] for photo in BASELINE}
    if actual != expected:
        raise SystemExit("Original photo inventory or checksums differ from the baseline.")
    print(f"Verified {len(actual)} original checksums ({sum(p['bytes'] for p in BASELINE):,} bytes).")


def render(photo):
    with Image.open(INBOX / photo["filename"]) as source:
        image = ImageOps.exif_transpose(source)
        profile = image.info.get("icc_profile")
        if profile:
            image = ImageCms.profileToProfile(
                image, BytesIO(profile), ImageCms.createProfile("sRGB"), outputMode="RGB"
            )
        else:
            image = image.convert("RGB")
        variants = []
        for width in sorted({min(image.width, size) for size in (480, 960, 1600)}):
            height = max(1, round(image.height * width / image.width))
            output = WEB / f"{photo['id']:03d}-{width}.webp"
            image.resize((width, height), Image.Resampling.LANCZOS).save(
                output, "WEBP", quality=86, method=5
            )
            variants.append(dict(path=f"photos/web/{output.name}", width=width,
                                 height=height, bytes=output.stat().st_size))
        return variants


def build():
    edit = json.loads(CURATION.read_text(encoding="utf-8-sig"))
    placement = {}
    for collection in edit["collections"]:
        for order, number in enumerate(collection["photos"], 1):
            if number in placement:
                raise SystemExit(f"Multiple placements for #{number}.")
            placement[number] = (collection["id"], order, number == collection["photos"][0])
    WEB.mkdir(parents=True, exist_ok=True)
    rows = []
    for photo in BASELINE:
        number = photo["id"]
        description, category, exclusion = edit["notes"][number - 1]
        collection, order, cover = placement.get(number, (None, None, False))
        if bool(collection) == bool(exclusion):
            raise SystemExit(f"Missing or conflicting decision for #{number}.")
        w, h = photo["width"], photo["height"]
        rows.append(dict(
            **photo, aspectRatio=w / h, orientation="landscape" if w > h else "portrait" if w < h else "square",
            description=description, alt=description, category=category, collection=collection, order=order,
            homepageEligible=number in edit["home"], coverEligible=cover,
            included=bool(collection), exclusionReason=exclusion, sources=render(photo) if collection else []
        ))
    if not set(edit["home"]).issubset(placement):
        raise SystemExit("A homepage selection is missing from the public galleries.")
    inventory = dict(photos=rows, home=edit["home"], collections=[
        {key: value for key, value in collection.items() if key != "photos"}
        for collection in edit["collections"]
    ])
    INVENTORY.write_text(json.dumps(inventory, indent=2, ensure_ascii=False) + "\n", encoding="utf-8")
    selected = [photo for photo in rows if photo["included"]]
    print(f"{len(selected)} public photos, {len(rows)-len(selected)} exclusions, "
          f"{sum(v['bytes'] for p in selected for v in p['sources']):,} derivative bytes.")


if __name__ == "__main__":
    parser = argparse.ArgumentParser(description=__doc__)
    parser.add_argument("--verify", action="store_true")
    args = parser.parse_args()
    verify_originals()
    if not args.verify:
        build()
        verify_originals()
