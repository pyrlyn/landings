# Vylnar Aurora

Standalone static Astro landing with a separate searchable Docs catalog.
Light and dark use the supplied D artwork in public/. The workspace, app tiles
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

## Early access

The `#early-access` section has the early access signup form restored from before
pyrlyn/landings#36. The hero and footer "Get Early Access" links scroll to the
section and focus the email field.

The form never submits natively: it has no `method` (so a native submit would be
a GET, and the inputs have no `name`), the submit button is disabled until the
client script enables it, and a `<noscript>` note asks to enable JavaScript. The
script calls `preventDefault()` and sends one `fetch` POST with
`Content-Type: application/json`, `mode: 'cors'` and `credentials: 'omit'`:

```json
{"email":"you@example.com","consent":true,"consent_version":"early-access-v1","website":""}
```

These are the field names of the `vylnar-api early-access` handler
(`internal/earlyaccess/signup.go`). `website` is the honeypot and must be empty.
The endpoint is `action` and `data-url` on the form. It defaults to
`https://api.vylnar.app/v1/early-access` and is configurable at build time with
`PUBLIC_EARLY_ACCESS_URL` (Docker build argument of the same name): an absolute
HTTPS URL with the exact path `/v1/early-access`, or `http://127.0.0.1` for local
integration. Never put secrets in this value.

Only 202 confirms receipt, including duplicates. The status line (`role="status"`)
shows friendly messages for 400 (check email and consent), 403 (request not
accepted from this page), 415 (unexpected format), 429 (too many requests) and
503 ("Early access is not open yet", collection disabled on the API). While
sending, the inputs and the button are disabled.

Deploying the form needs the Vylnar API deployed at api.vylnar.app first and the
privacy, retention and deletion policies approved (vylnar-api
`docs/early-access.md`). The release guard in pyrlyn/infra#173 requires every
enabled form to target `https://api.vylnar.app/v1/early-access` through `action`
and `data-url`, and blocks the landing until the API responds. In a full release
the API is deployed before the landing.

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
