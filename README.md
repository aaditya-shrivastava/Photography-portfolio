# Aaditya Shrivastava Photography

A photography portfolio built with React and Vite. Selected Works opens the portfolio, Collections leads to six galleries, and photographs open in a keyboard-accessible full-screen viewer.

## Development

Use Node.js 22 or later and the committed npm lockfile.

```sh
npm ci
npm run dev
```

## Production build and preview

```sh
npm run build
npm run preview
```

The output is in `dist/`. Vite emits relative asset URLs and the client uses hash routes, so deep links such as `#/wildlife` can be refreshed on static hosts, including under the repository subdirectory. The existing workflow deploys `dist/` via GitHub Actions when run on the configured repository. An authorized repository administrator can choose **GitHub Actions** under **Settings → Pages** if the repository is not already configured. The workflow supplies the Pages URL for the static Open Graph image. Other hosts can set `PORTFOLIO_PUBLIC_URL` to their complete public site URL before building.

## Content and curation

- `src/site.js` contains the editable biography, email, Instagram, additional profile links and enquiry subject. Supply confirmed values. Other profiles use `{ label, url }` entries. About displays portfolio context while the biography is blank. Contact displays an availability message until an address or profile is configured.
- `docs/originals.json` records the baseline filenames, dimensions after EXIF orientation, byte sizes and SHA-256 checksums.
- `docs/curation.json` holds gallery descriptions, ordered photo IDs, the homepage sequence and review notes. Each gallery's first ID is its cover. The review notes follow the order in the baseline file.
- `src/photo-inventory.json` is the generated complete inventory, including excluded photos, alt text, placement and derivative mapping.
- The six galleries are **Wildlife**, **Street & People**, **Built Forms**, **Land & Sky**, **Stage & Ritual**, and **Still Life**.

## Adding photographs

1. Add the new JPEG to `public/photos/inbox/`. Keep all existing originals byte-for-byte intact.
2. Append a baseline record with a new unique ID, exact filename, EXIF-oriented dimensions, size and SHA-256. Append a corresponding visual note and an inclusion or exclusion decision to `docs/curation.json`. Place an included ID in the collection sequence and optionally in the homepage sequence.
3. Install Pillow and regenerate the derivatives and inventory.

```sh
python -m pip install Pillow==10.4.0
python scripts/photos.py
python scripts/photos.py --verify
npm run build
```

The utility normalizes EXIF orientation, converts embedded colour profiles to sRGB when present, and writes uncropped WebP derivatives at up to 480, 960 and 1600 pixels wide. Output filenames use stable photo IDs, so original names with spaces, parentheses and uppercase extensions require no special URL handling. Originals stay in the inbox and are excluded from the deployment artifact. The original archive is 69,953,320 bytes and the Phase 1 derivatives total 12,500,240 bytes.

Hash routes update titles and metadata after React renders. Social crawlers that read the static HTML receive the homepage preview. A dedicated policy for cross-browser and device-specific QA is outside Phase 1. See [the Phase 1 report](docs/PHASE-1-COMPLETION.md) for executed checks and open items.
