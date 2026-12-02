# Phase 1 completion report

## A. Project summary

Phase 1 implementation passed the local acceptance checks. The starting checkout was clean on `main` and contained a React/Vite shell with empty galleries, placeholder content and an existing GitHub Pages workflow. The portfolio now uses a fixed desktop navigation rail, a collapsible mobile header, a full-width lead composition, and ordered two-column gallery layouts that stack on narrow screens.

## B. Reference website

[Ed Z](https://edz.us/) was accessible. Rendered desktop inspection covered the homepage, photography index, France On Tri-X, People, the People lightbox, and About. At 390 pixels, Edge confirmed the homepage, overview, Disco, Coffee Culture, and About fit the viewport. The overview uses a mobile header and stacked covers, although some external cover imagery was still loading at screenshot capture.

The reference puts the artwork in a wide pane alongside a narrow white navigation rail. Its gallery uses compact headings, nested navigation, loose masonry, native image proportions, and a hover affordance. Its lightbox isolates the photograph, offers adjacent navigation, and shows a sequence counter. Desktop gallery navigation briefly showed a loading state. Exact reference animation timings were unmeasured. The portfolio uses its own serif wordmark and headings, discrete editorial rows to preserve left-to-right reading order, and an opaque dark viewer with labelled controls. The implementation uses 180 ms opacity transitions and honours reduced motion.

## C. Photography curation

77 originals were reviewed on five numbered contact sheets. 51 entered the public galleries and 26 were excluded. Nine of the 51 also appear in Selected Works. No byte-identical originals were found. Visual alternatives were assessed together, including the child by the window, backlit cyclist, atrium, pots, stage frames, and crocodile portraits. The selected frames favour legible subjects, varied orientations and useful shifts in light and scale. Excluded originals remain in the archive.

| Collection | Photographs | Cover |
| --- | ---: | --- |
| Wildlife | 12 | `SAVE_20241109_212317.jpg` |
| Street & People | 13 | `photo36.jpg` |
| Built Forms | 7 | `photo25.jpg` |
| Land & Sky | 6 | `photo7.jpg` |
| Stage & Ritual | 8 | `photo2.jpg` |
| Still Life | 5 | `photo5.jpg` |

Selected Works, in sequence:

1. `SAVE_20241109_212317.jpg`
2. `IMG_20221006_082332 (1).jpg`
3. `photo29.jpg`
4. `photo36.jpg`
5. `photo25.jpg`
6. `photo2.jpg`
7. `photo7.jpg`
8. `SJW_5933 (1).jpg`
9. `photo51.jpg`

The complete inventory is `src/photo-inventory.json`. Review notes, related variants, and exclusions are in `docs/curation.json`. `docs/originals.json` preserves the baseline.

## D. Implementation

Selected Works, Collections, six galleries, About, Contact, and unknown-route recovery are implemented. The shared sidebar, gallery, photograph, collection index and native-dialog viewer use the same ordered inventory. Navigation supports hash deep links, history, active states, visible focus and skip-to-content. The viewer handles previous, next, arrow keys, Escape, focus trapping and restoration, background scroll lock, and failed image loads. Pages update titles, descriptions, and Open Graph metadata. Static HTML supplies homepage preview metadata for non-JavaScript crawlers.

## E. Performance

| Measure | Result |
| --- | ---: |
| Original archive | 69,953,320 bytes |
| Optimised WebP set | 12,500,240 bytes across 145 files |
| Built JS, gzip | 83.54 kB |
| Built CSS, gzip | 1.91 kB |

The lead loads eagerly. Additional grid photographs use responsive sources and native lazy loading. The viewer can request a larger source. The desktop browser run observed five responsive derivative responses through lead decode after final layout adjustments. Browser lazy-load thresholds vary. No Lighthouse or field performance measurement was run.

## F. Validation

| Check | Status | Evidence |
| --- | --- | --- |
| npm dependencies and production build | Passed | React/React DOM 19.3.1 and Vite 6.4.6 resolved. Production build produced HTML, CSS, JS and WebP assets. |
| Repository subdirectory | Passed locally | Headless Edge opened the built site under `/Photography-portfolio/`, including direct hash links and gallery reloads. |
| Navigation and pages | Passed | Selected Works, collection overview, six galleries, About, Contact, gallery navigation, active indicators, back/forward and unknown route recovery. |
| Photographs | Passed | All public placements decoded in browser with matching rendered aspect ratio. Pillow decoded 145 WebP files and verified manifest linkage, source dimensions, rounding and output copies. |
| Viewer | Passed | Click to open, close button, previous/next, wraparound, arrows, Escape, tab containment, opener focus, scroll lock, mobile viewport fit and deliberate image-failure recovery. |
| Initial responsive presentation | Passed | Visual inspection at 1440 × 960 and 390 × 844. Mobile menu opened, closed on navigation, and the page fit without horizontal overflow. |
| Browser errors | Passed | No unexpected request failures, HTTP errors or console errors in the final functional run. |
| Archive preservation | Passed | Original SHA-256 manifest matches all 77 originals. No originals appear in the deployment artifact. |
| Remote deployment and live share preview | Unexecuted | Build tested locally. Repository-level Pages configuration and a published URL remain unverified. |
| Comprehensive cross-browser, assistive technology and device audit | Unexecuted | Follow-up QA scope. |

## G. Original photograph integrity

77 baseline files and 77 final files had identical names and SHA-256 checksums. Modified, deleted and renamed counts are all zero. All displayed photographs were derived from repository originals.

## H. Repository status

The implementation is on `main`. No push or repository settings change was performed. The existing workflow uses Node 22, `npm ci`, Pages configuration, and an upload of `dist/`. The current commit identifier and exact local Git outcome are supplied in the delivery summary.

- Created `src/Photography.jsx`, `src/site.js`, `src/photo-inventory.json`, `scripts/photos.py`, `docs/originals.json`, `docs/curation.json`, this report, the npm lockfile, and the WebP derivatives in `public/photos/web/`.
- Updated `src/main.jsx`, `src/collections.js`, `src/style.css`, `index.html`, `vite.config.js`, `.github/workflows/pages.yml`, `.gitignore`, and `README.md`.
- Package declarations are unchanged. The local browser harness and screenshots are ignored under `.qa/`.

## I. Preview

Use `npm ci` and `npm run dev` for development. Run `npm run build` and `npm run preview` for production preview. The test server used `http://127.0.0.1:4174/Photography-portfolio/` during browser QA. Screenshots are in `.qa/portfolio-desktop.jpg`, `.qa/portfolio-mobile.jpg`, `.qa/portfolio-collections.jpg` and `.qa/portfolio-viewer.jpg`.

## J. Remaining limitations

Confirmed biography, email, Instagram, and other profile links are pending. Social crawlers see the homepage metadata because galleries use hash routes. A live deployment URL has not been verified. Phase 2 covers broader device, browser, and visual review.
