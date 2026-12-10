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

The early access signup form (POST to /v1/early-access) is removed from the page.
The `#early-access` section stays, with the note "Early access is not open yet."
The hero and footer "Get Early Access" links still scroll to that section.
The production deploy in pyrlyn/infra (#171) refuses an image whose `index.html`
contains `<form`, `/v1/early-access` or `type="email"`, and requires a non-empty
`docs/index.html` and the text "Coming Soon". Do not restore the form without
changing that guard. The `PUBLIC_EARLY_ACCESS_URL` build argument in the
Dockerfile is unused while the form is absent.

## Analytics

Google Analytics 4 and PostHog, the same two tools and the same deferred bootstrap as
landings/pyrlyn and landings/mailune (`src/lib/config.ts`, `src/lib/head-scripts.ts`,
injected by `src/Layout.astro`). The libraries load after window load + idle.

Vylnar uses its **own** GA4 property and its **own** PostHog project. There is no built-in
fallback: with no IDs at build time, no analytics script is rendered. The IDs of the other
landings (GA4 `G-61CRNDXXYK`, the shared PostHog key) are never used here, and
`tests/analytics.test.mjs` asserts that the built site does not contain them.

| var | purpose |
|-|-|
| `GA_MEASUREMENT_ID` | Vylnar GA4 measurement ID (`G-...`). Empty or `off`: GA4 off |
| `POSTHOG_KEY` | Vylnar PostHog project key (`phc_...`). Empty or `off`: PostHog off |
| `POSTHOG_HOST` | PostHog API host (default `https://eu.i.posthog.com`) |
| `PERF_DEFER_ANALYTICS` | `0` loads analytics immediately (default: after load + idle) |

The same names are Docker build arguments of the `Dockerfile` build stage.

Privacy: PostHog is initialised with `mask_all_text`, `mask_all_element_attributes`,
`capture_pageview: true` and `disable_session_recording: true`, so autocapture does not
collect element text or attributes and no session replay runs. The bootstrap does not patch
`fetch`, so the early access JSON request is not observed by analytics. No form values are
sent to GA4 or PostHog by this code.

Consent: like landings/pyrlyn and landings/mailune, this site has no cookie consent banner.
Whether Vylnar needs one before analytics is enabled is an open question.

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
