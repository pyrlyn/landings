# Mailune landing

This project lives at `landings/mailune/` in the [pyrlyn/landings](https://github.com/pyrlyn/landings) repository. Run Gradle commands from this directory.

The standalone site for [Mailune](https://github.com/pyrlyn/mailune), a local-first mail client with private AI,
served at `https://mailune.app/`. It is a self-contained copy of the Pyrlyn landing
([`landings/pyrlyn/`](../pyrlyn/)) trimmed to one product: the same Kotlin/JVM static generator
(kotlinx.html, kotlin-css, JetBrains markdown), Ktor preview, Kotlin/JS bundles (`web/`, `web-intro/`,
`web-plans/`), Playwright e2e tests, Dockerfile and nginx config, with its own content, styles, assets and
config. Nothing here is shared with `landings/pyrlyn` at build time; a change to the shared design has to be
made in both.

## Routes

| Path | What |
| --- | --- |
| `/` | The Mailune page, rendered from `content/projects/mailune.md` |
| `/mailune/` | A noindex meta-refresh stub to `/`, so a `/mailune/` path copied from pyrlyn.dev still lands on this host |
| `/404.html`, `/500.html`, `/50x.html` | Error pages |

The header logo, "Browse tools", the catalog links, Team and Support go to the Pyrlyn site (`PYRLYN_URL`).
On pyrlyn.dev, `/mailune/` stays a short teaser in the usual product-page layout whose main buttons link here
(see "Mailune" in [`landings/pyrlyn/README.md`](../pyrlyn/README.md)).

## Commands

```sh
gh auth refresh -s read:packages
GITHUB_TOKEN=$(gh auth token) ./gradlew generateSite   # build the static site into build/site
./gradlew run            # generateSite, then preview on http://localhost:4321 (PORT overrides)
./gradlew dev            # the same preview with live reload
./gradlew build          # compile + unit tests
./gradlew e2eTest        # generateSite + generateApiSite, then Playwright e2e tests in headless Chromium
```

Requires JDK 21. The token is needed for the backend's `landing-client` package, exactly as for the
Pyrlyn landing (see "Backend: plans and the wishlist" there; `-PbackendDir=../backend` works here too).
Install Chromium for the e2e tests once with `./gradlew :e2e:playwrightInstall`.

CI: the repository-root `test.yml` (unit tests on every pull request) and `e2e-nightly.yml` run for both
landings through a `landing` matrix. Lighthouse nightly still covers only the Pyrlyn landing;
`lighthouserc.{mobile,desktop}.json` here are set up for `/` if it is added.

## Environment

The same variables as the Pyrlyn landing, all optional at build time:

| var | purpose |
|-|-|
| `SITE_URL` | canonical origin (default `https://mailune.app`) |
| `SITE_BASE` | path prefix (default `/`) |
| `PYRLYN_URL` | the Pyrlyn site linked from the header and footer (default `https://pyrlyn.dev`) |
| `GA_MEASUREMENT_ID` | GA4 (public fallback built in) |
| `POSTHOG_KEY`, `POSTHOG_HOST` | PostHog EU (public fallback built in) |
| `PERF_DEFER_ANALYTICS` | `0` loads analytics immediately (default: after load + idle) |
| `API_URL` | landing API for plans and the wishlist (empty means placeholders) |
| `ALGOLIA_APP_ID`, `ALGOLIA_SEARCH_KEY`, `ALGOLIA_INDEX` | search (off when unset) |

## Layout

```
src/main/kotlin/dev/pyrlyn/mailune/
  config/     SiteConfig (env)
  content/    front matter, catalog (Mailune only), sections, docs, names
  markdown/   MarkdownRenderer, escaping, HTML guards
  seo/        JSON-LD, titles
  html/       layout, components, icons
  pages/      product page (served at /), docs pages, error pages, the /mailune/ stub
  styles/     kotlin-css stylesheets
  build/      CSS/JS pipeline
  Generate.kt static generator, sitemap, robots
  Preview.kt  Ktor dev server
web/ web-intro/ web-plans/   Kotlin/JS bundles
e2e/          Playwright browser tests
content/      projects/mailune.md (the page), docs/ (empty until Mailune has docs)
public/       images/mailune, Pyrlyn favicons and logos
docker/       nginx config for the image
```

## Deploy

Not deployed yet. The repository builds the image (`Dockerfile`, build context = this directory, nginx on
:80), but serving `mailune.app` needs changes in [pyrlyn/infra](https://github.com/pyrlyn/infra), made
through Ansible like the Pyrlyn landing (check run first, then live, only with Ivan's go):

1. Domain and DNS: `mailune.app` as a Cloudflare zone (registered and delegated to Cloudflare), with proxied
   apex and `www` records to the Contabo host in the Cloudflare DNS role (`ansible/roles/cloudflare_dns`).
2. TLS: a Let's Encrypt certificate for `mailune.app` and `www.mailune.app` (`web/proxy/certs.yml`, like the
   `pyrlyn.com` alias domain).
3. Proxy: a server block for `mailune.app` (and a `www` redirect) in the Compose proxy (`web/proxy/`) that
   forwards to a new service. Not an alias of `pyrlyn.dev`: it serves a different site.
4. Service: a `landing-mailune` service in the Compose stack (`/opt/sites/web/web`) running this image, and a
   playbook like `web-landing-production.yml` to roll it out.

`.app` is on the HSTS preload list, so the domain works only over HTTPS: step 2 must be in place before the
first request. Until `https://mailune.app/` is live, the "Visit the Mailune site" buttons on
pyrlyn.dev/mailune/ lead nowhere: deploy this landing before (or together with) the Pyrlyn landing that
carries the teaser.
