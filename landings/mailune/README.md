# Mailune landing

This project lives at `landings/mailune/` in the [pyrlyn/landings](https://github.com/pyrlyn/landings) repository. Run the
commands below from this directory.

The standalone site for [Mailune](https://github.com/pyrlyn/mailune), a local-first mail client with private AI,
served at `https://mailune.app/`. It is a self-contained copy of the Pyrlyn landing ([`landings/pyrlyn/`](../pyrlyn/))
trimmed to one product: the same static [Astro](https://astro.build) site (pages, layouts, components, CSS, browser
TypeScript, Dockerfile and nginx config), with its own content, assets and config. Nothing here is shared with
`landings/pyrlyn` at build time; a change to the shared design has to be made in both. The architecture, the plans
widget and the checks are described in [`landings/pyrlyn/README.md`](../pyrlyn/README.md).

It replaced a Kotlin/JVM generator in 2026-12; the Astro output was compared page by page with the Kotlin output and
is identical apart from the module script tag (see "Migration notes" in the Pyrlyn README).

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

Tools come from `mise.toml` (Node 26.12.1, pnpm 12.15.0): run `mise install` once.

```sh
mise run dev        # dev server with hot reload on http://localhost:4321
mise run build      # pnpm install --frozen-lockfile, then build the static site into build/site
mise run preview    # build, then serve build/site on http://localhost:4321
mise run typecheck  # astro check
mise run test       # unit tests (node --test)
mise run check      # build, then check the output (metadata, links, sitemap, shipped JS)
mise run ci         # everything CI runs, in order
```

CI: the repository-root `test.yml` runs `mise run ci` for both landings through a `landing` matrix on every pull
request and push to `main`. Lighthouse nightly still covers only the Pyrlyn landing; `lighthouserc.{mobile,desktop}.json`
here are set up for `/` if it is added.

## Environment

The same variables as the Pyrlyn landing, all optional at build time:

| var | purpose |
|-|-|
| `SITE_URL` | canonical origin (default `https://mailune.app`) |
| `SITE_BASE` | path prefix (default `/`) |
| `PYRLYN_URL` | the Pyrlyn site linked from the header and footer (default `https://pyrlyn.dev`) |
| `GA_MEASUREMENT_ID` | GA4 (public fallback built in; `off` disables) |
| `POSTHOG_KEY`, `POSTHOG_HOST` | PostHog EU (public fallback built in; `off` disables) |
| `PERF_DEFER_ANALYTICS` | `0` loads analytics immediately (default: after load + idle) |
| `API_URL` | landing API for plans and the wishlist (empty means placeholders) |
| `ALGOLIA_APP_ID`, `ALGOLIA_SEARCH_KEY`, `ALGOLIA_INDEX` | search (off when unset) |

## Layout

```
astro.config.mjs   static output into build/site (default site https://mailune.app)
mise.toml          node + pnpm, tasks
src/
  pages/           index.astro (the Mailune page at /), mailune/index.html.ts (the /mailune/ stub), 404, 500,
                   sitemap-0.xml, sitemap-index.xml, robots.txt
  layouts/         Base.astro
  components/      widgets
  lib/             config (with PYRLYN_URL), catalog (Mailune only), content parsing, SEO, CSS pipeline
  scripts/         browser TypeScript (site bundle, intro, plans)
  styles/ data/ assets/brand/
tests/             unit tests (node --test)
scripts/           check-site.ts (post-build checks)
content/           projects/mailune.md (the page), docs/ (empty until Mailune has docs)
public/            images/mailune, Pyrlyn favicons and logos
docker/            nginx config for the image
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
