# Vylnar Aurora

Standalone static Astro landing with a separate searchable Docs catalog.
Light and dark use the supplied D artwork in src/assets/ (lossless PNG sources, never shipped; see Performance). The workspace, app tiles
and feature thumbnails are illustrative HTML and SVG. They do not control a Mac.
The pre-release page contains no active downloads, price or release date.

## Local checks

From landings/vylnar, install the pinned Node and pnpm with mise install.
Run mise run dev for development or mise run ci to install from the lockfile,
type-check, build and test. Chrome is required for browser tests. The tests
start a temporary loopback preview, intercept signup with synthetic data,
exercise keyboard and retry behavior and check navigation. They save desktop
and mobile screenshots in build/screenshots and run axe on 1511 and 390 px
in both themes. Use mise run preview for manual review on port 4321.

## Performance

Everything is decided at build time; the page is identical to the unoptimized one (mean pixel difference 0.2 of 255).

- The sky artwork is encoded to AVIF and WebP by Astro's image service (src/sky.ts, quality 80) and referenced
  through CSS `image-set()`. The hero sky and the Design-section sample tiles use separate files (full size and a
  640 px crop). The sources in src/assets/ are not copied to build/site, so no raster PNG ships.
- Every file in `_assets/` has a content hash in its name. The CSS is inlined into each page
  (`build.inlineStylesheets: 'always'`), so there is no render-blocking stylesheet. All 7 Inter subsets declare
  `font-display: swap`, the Latin one is preloaded, and nothing is loaded from a third-party origin.
- `scripts/precompress.mjs` (part of `pnpm run build`) writes a `.gz` sibling for each HTML, CSS, JS and SVG file.
- docker/static/default.conf serves those with `gzip_static`, keeps `open_file_cache`, and sets
  `Cache-Control: public, max-age=31536000, immutable` for `/_assets/`, one day for other static files and
  `no-cache` (ETag revalidation) for HTML. Brotli is applied by Cloudflare: the base image has no brotli module.
- tests/performance.test.mjs fails the build when a raster image appears, an image or font exceeds its budget, a
  stylesheet blocks rendering, a third-party origin is referenced or a `.gz` sibling is missing or wrong.

To change the artwork, replace the PNG in src/assets/ and rebuild.

## Early access

The early access signup form (POST to /v1/early-access) is removed from the page.
The `#early-access` section stays, with the note "Early access is not open yet."
The hero and footer "Get Early Access" links still scroll to that section.
The production deploy in pyrlyn/infra (#171) refuses an image whose `index.html`
contains `<form`, `/v1/early-access` or `type="email"`, and requires a non-empty
`docs/index.html` and the text "Coming Soon". Do not restore the form without
changing that guard. The `PUBLIC_EARLY_ACCESS_URL` build argument in the
Dockerfile is unused while the form is absent.

## Packaging and future deployment

Run mise run build to produce build/site. The output is served at the
domain root. Both image builds are local and do not publish artifacts.
Both images use nginxinc/nginx-unprivileged:1.30.6-alpine pinned by digest
(the build stage is node:26.12.1-alpine, also pinned). They run as uid 101 on
port 8080, have a HEALTHCHECK on GET /healthz and send the headers in
docker/static/security-headers.conf on every response.

```sh
docker build -t vylnar-preview .
docker build -f docker/static/Dockerfile --build-context conf=docker/static -t vylnar-static build/site
docker run --rm --read-only --tmpfs /tmp --cap-drop ALL -p 127.0.0.1:8080:8080 vylnar-preview
```

Only after rollout approval, serve over HTTPS and route the exact signup
path to the separately approved backend before the static origin. For
a separate API origin, set PUBLIC_EARLY_ACCESS_URL to its full HTTPS endpoint
at build time (Docker build argument of the same name). Never put secrets in
this value. Verify CORS, proxy IP handling, body logging restrictions,
rate limits, retention and consent text before collection. Roll back by
disabling the route and reverting the static artifact. No deployment workflow
or email service is included.
