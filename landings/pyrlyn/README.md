# Pyrlyn landing

This project lives at `landings/pyrlyn/` in the [pyrlyn/landings](https://github.com/pyrlyn/landings) repository. Run the
commands below from this directory.

The static site for [pyrlyn.dev](https://pyrlyn.dev), built with [Astro](https://astro.build). It replaced a Kotlin/JVM
generator (kotlinx.html, kotlin-css, Kotlin/JS) in 2026-12 and renders the same routes, HTML, CSS and assets: every page
of the Astro build was compared with the Kotlin output and matches it (see "Migration notes" below).

- **Pages:** `src/pages/` (`.astro`), with the shared shell in `src/layouts/Base.astro` and `DocsLayout.astro` and the
  widgets in `src/components/`. Output is fully static (`output: "static"`), one `index.html` per route.
- **Content:** `content/projects/*.md` (products) and `content/docs/<product>/` (docs). Markdown is parsed only at build
  time with [marked](https://marked.js.org) (`src/lib/sections.ts`, `src/lib/docs.ts`), sanitised by `src/lib/html.ts`
  and baked into the HTML. No Markdown parser ships to the browser (`mise run check` fails if one does).
- **Data:** `src/data/*.json` (showcase demos and flows, docs overviews and navigation), `src/lib/site.ts` (per-product
  facts the docs sync must not overwrite: themes, release status, licenses, Pro placeholders, visible products).
- **CSS:** plain CSS in `src/styles/`, minified at build time by `src/lib/minify.ts` and inlined into each page
  (`src/lib/css.ts`); docs pages add `docs.css`, the Support and Team pages their own small sheets.
- **JS:** TypeScript in `src/scripts/`, bundled by Astro/Vite into `/_assets/`. `site.ts` is the entry (menus, theme,
  header pin, copy buttons, reveals, terminals, visuals, carousels, docs nav and TOC, search, team photo, error
  routing). Two chunks load lazily: `intro.ts` (the WebGL intro sweep, only on hero pages when motion is allowed) and
  `plans.ts` (plans and the wishlist form, only on a site built with `API_URL`; without it the chunk is not built).
  Pages are fully pre-rendered and work without JS; the scripts only enhance them.
- **Font:** Satoshi from the Fontshare CDN, preloaded with `font-display: swap`.

## Commands

Tools come from `mise.toml` (Node 26.12.1, pnpm 12.15.0): run `mise install` once.

```sh
mise run dev        # dev server with hot reload on http://localhost:4321
mise run build      # pnpm install --frozen-lockfile, then build the static site into build/site
mise run preview    # build, then serve build/site on http://localhost:4321
mise run typecheck  # astro sync, then tsc (TypeScript in .astro and .ts files)
mise run test       # unit tests (node --test, tests/*.test.ts)
mise run check      # build, then check the output: metadata, internal links, sitemap, raw Markdown, shipped JS
mise run ci         # everything CI runs, in order
```

The same scripts exist in `package.json` (`pnpm dev`, `pnpm build`, `pnpm preview`, `pnpm typecheck`, `pnpm test`,
`pnpm check`) if Node and pnpm are already on your PATH.

## Backend: plans and the wishlist

Plans and the wishlist come from the landing API of [pyrlyn/backend](https://github.com/pyrlyn/backend). The
browser calls it directly with `fetch` (`src/scripts/plans.ts`); no generated client and no package token are needed.

- With `API_URL` set, each product page with a Pro tier carries `data-plans`/`data-api` and a `<template>` of a tier
  card; the site script loads the plans chunk on idle. It calls `GET /v1/projects/{slug}/plans` and swaps the
  placeholder tiers for the API's plans: a waitlist plan gets the join form, a free plan the install link, a paid plan
  on sale neither (the API has no checkout yet).
- The join form sends `POST /v1/projects/{slug}/waitlist` with `{"email": ...}` and reports success, an invalid
  address (400), a closed wishlist (404), rate limiting (429) and an unreachable API.
- Without `API_URL`, without JS, or when the API fails or does not know the product (404), the placeholder tiers stay,
  with the disabled "Join the Pro wishlist" button.

## Checks and CI

- `tests/*.test.ts`: unit tests for the config, the HTML guards, SEO helpers, the search highlighter, the plans
  formatting and the CSS minifier.
- `scripts/check-site.ts` runs on the built output (no browser): title, description, canonical, Open Graph, `lang` and
  one `h1` on every page; every internal link, asset and sitemap URL resolves; error pages exist and `50x.html` equals
  `500.html`; docs prose has no raw Markdown; third-party scripts are non-blocking and the font URL is pinned; no
  Markdown parser in `/_assets/`; the plans chunk exists only with `API_URL`.
- The repository-root `.github/workflows/test.yml` runs `mise run ci` for both landings on every pull request and on
  pushes to `main`, then builds and checks once more with a stub `API_URL`.

## Lighthouse

The repository-root `.github/workflows/lighthouse-nightly.yaml` (generated from `lighthouse-nightly.main.kts` with
github-workflows-kt) runs Lighthouse CI `@lhci/cli@0.15.1` nightly from this directory (03:00 UTC = 05:00 Kyiv in
winter, 06:00 in summer) and on workflow_dispatch against `/`, `/rtok/`, `/rtok/docs/` with the budgets from
`lighthouserc.{mobile,desktop}.json`; reports are uploaded as artifacts. Locally:

```sh
SITE_URL=https://pyrlyn.dev mise run build
npx --yes --ignore-scripts @lhci/cli@0.15.1 autorun --config=lighthouserc.mobile.json   # or .desktop.json
# From the repository root, after editing the script:
kotlin .github/workflows/lighthouse-nightly.main.kts
```

## Environment

All variables are optional at build time (`src/lib/config.ts`, `astro.config.mjs`). Only public values belong here: the
Algolia key must be the search-only key.

| var | purpose |
|-|-|
| `SITE_URL` | canonical origin (default `https://pyrlyn.dev`) |
| `SITE_BASE` | path prefix (default `/`) |
| `GA_MEASUREMENT_ID` | GA4 (public fallback built in; `off` disables) |
| `POSTHOG_KEY`, `POSTHOG_HOST` | PostHog EU (public fallback built in; `off` disables) |
| `PERF_DEFER_ANALYTICS` | `0` loads analytics immediately (default: after load + idle) |
| `API_URL` | landing API for plans and the wishlist (empty means placeholders); see Backend above |
| `MAILUNE_URL` | the standalone Mailune landing that `/mailune/` links to (default `https://mailune.app/`); see Mailune below |
| `ALGOLIA_APP_ID`, `ALGOLIA_SEARCH_KEY`, `ALGOLIA_INDEX` | header search (off when unset) |

Search Console is verified via a DNS TXT record, so the site needs no meta tag.

## Deploy

This project is independent of `landings/mailune/`: it has its own Astro config, lockfile, tests and Dockerfiles, and
it does not import that site's code. The two sites may link to each other by public URL (`MAILUNE_URL`) only.

`Dockerfile` (build context = this directory) builds the site with Node and pnpm and serves `build/site` with
`nginx:1.30-alpine` on port 80 (`docker/paas-nginx.conf`). That is the image [pyrlyn/infra](https://github.com/pyrlyn/infra)
builds for the Coolify/PaaS app still named `landing-kotlin` (context `landings/pyrlyn`, image `…/landing`, container
port 80, host port 8101 on the dev stand). `docker/static/Dockerfile` packs an already built `build/site` into the same
nginx image for the production Compose stack (tag `pyrlyn-landing-kotlin:<sha12>`). Neither image needs a build secret.
The output contract is unchanged: `build/site`, the same routes, `404.html` for misses and `50x.html` for upstream errors.

Build and run the PaaS image (needs a running Docker daemon):

```sh
docker build -t pyrlyn-landing .
docker run --rm -p 8080:80 pyrlyn-landing
# open http://localhost:8080
```

Pack an already built site for the production Compose stack (from this directory):

```sh
mise run build
docker build --platform linux/amd64 -f docker/static/Dockerfile \
  --build-context conf=docker/static -t pyrlyn-landing-kotlin:<sha12> build/site
```

Limitations:

- The site is static: there is no server-side rendering, and `API_URL`, `SITE_URL` and the other variables are fixed at
  build time. Changing one means a rebuild.
- The plans widget needs the backend to allow the site's origin (CORS) for `GET` and `POST`.
- Browser behaviour (menus, carousels, the plans widget against a stub API) was covered by the removed Playwright
  suite; CI now checks the static output only. See "Migration notes".

## Mailune

Mailune has its own landing in [`landings/mailune/`](../mailune/), served at `https://mailune.app/`. This site keeps
Mailune in the catalog, menu, footer and home page, and keeps `/mailune/` as a short teaser in the usual product-page
layout: `content/projects/mailune.md` carries a trimmed copy, and the hero and closing CTAs ("Visit the Mailune site")
link to `MAILUNE_URL`. The full copy lives only in `landings/mailune/content/projects/mailune.md`.
`standaloneSites` in `src/lib/config.ts` lists the products with their own landing.

## Layout

```
astro.config.mjs   static output into build/site, assets in /_assets/, 50x.html alias, plans flag
mise.toml          node + pnpm, tasks
src/
  pages/           index, [slug]/ (product), [slug]/docs/ (docs index and pages), support, team, 404, 500,
                   sitemap-0.xml, sitemap-index.xml, robots.txt
  layouts/         Base.astro (page shell, head, header, footer), DocsLayout.astro
  components/      widgets (terminal, visuals, carousel, pricing, docs nav, ...)
  lib/             config, catalog, content parsing, docs, SEO, CSS pipeline, site facts
  scripts/         browser TypeScript (site bundle, intro, plans)
  styles/          CSS
  data/            JSON data
  assets/brand/    logo SVGs inlined into the header
tests/             unit tests (node --test)
scripts/           check-site.ts (post-build checks)
content/           Markdown content
public/            static files copied as-is
docker/            nginx config and the static image
```

## Migration notes (Kotlin → Astro, 2026-12)

- Removed: the Gradle build (`build.gradle.kts`, `settings.gradle.kts`, `gradle/`, wrapper), the Kotlin generator
  (`src/main`, `src/test`), the Kotlin/JS bundles (`web/`, `web-intro/`, `web-plans/`, `kotlin-js-store/`), the Ktor
  preview and the Playwright for Java e2e suite (`e2e/`). The backend client package (`backend:landing-client`) and
  its `BACKEND_PACKAGES_TOKEN` are no longer used.
- Dependencies: `astro` and `marked` at runtime; `@astrojs/ts-content-mapper`, `typescript` and `@types/node` for type checking.
- Comparison: both builds were rendered and compared page by page (DOM structure, attributes, text, inline CSS hash and
  inline scripts), with and without `API_URL`. Every page is identical except: the module script tag now points to
  Vite's hashed bundle and no longer carries `data-intro`/`data-plans` (the chunks are imported directly);
  boolean attributes render as `required=""` instead of `required="required"`. All static files (images, favicons,
  `robots.txt`, sitemaps) are byte-identical. The client bundle is about 25 KB instead of 37.5 KB.
- Before the e2e suite was removed, it was run once against the Astro output (both the plain and the `API_URL`
  build): all 20 tests passed.

## Production deploy notes (2026-11-03)

1. The first deploy attempt failed: the production site runs in a Docker Compose stack, not where the sites playbook expected.
2. The rollout was redone for that stack via Ansible ([pyrlyn/infra#22](https://github.com/pyrlyn/infra/pull/22)): first a `--check --diff` run, then the live run as the `deploy` user.
3. Canonical tags on the landing pages were already correct (each page points to itself), so no code changes were needed.
4. Other variants (the old Astro landing in pyrlyn-archive, the CV) were left untouched; only this landing was changed.

Those notes describe the Kotlin build this directory had at the time. Since the move to Astro (2026-12) the output
directory, routes and HTML are unchanged, so the steps below apply with the new build command.

### Site and how to deploy

- Site: https://pyrlyn.dev (production, Contabo host, Docker Compose stack in `/opt/sites/web/web`, service `landing`).
- Deploy is done with Ansible from [pyrlyn/infra](https://github.com/pyrlyn/infra) (playbook `web-landing-production.yml`, added in pyrlyn/infra#22):
  1. Build the site from this directory: `mise run build` (output in `landings/pyrlyn/build/site`).
  2. Build the amd64 image with `docker/static/Dockerfile` in this directory (context = `build/site`, `--build-context conf=docker/static`, tag `pyrlyn-landing-kotlin:<sha12>`) and save it as a `.tar.gz`. Infra still has a copy of the nginx config under `web/landing-kotlin/`; the image itself is built from this repository.
  3. Check first: `CONTABO_HOST=<host> ANSIBLE_SSH_ARGS='-o IdentitiesOnly=yes' ansible-playbook -i inventory web-landing-production.yml -e confirm_production=production -e landing_image=pyrlyn-landing-kotlin:<sha> -e landing_image_tar=<path-to-tar.gz> --check --diff`
  4. If the check shows `failed=0` and only the landing changes, run the same command without `--check --diff`.
  5. Rollback: the same command with `-e landing_image=pyrlyn-landing:dev -e landing_image_tar=`.

### Credentials (values are never stored in this repo)

- Login (SSH username): set in pyrlyn/infra `inventory` as `ansible_user=deploy` (for the sites playbooks, `deploy_remote_user` in `sites/playbooks/deploy.yml`, default `deploy`).
- SSH: user `deploy` with the private key `~/.ssh/id_ed25519` on Ivan's Mac. Do not try other users: fail2ban bans the IP after a few failed logins.
- Ansible vault password: file `~/Grok/secrets/infra_vault_pass` on Ivan's Mac (mode 600), passed via `ANSIBLE_VAULT_PASSWORD_FILE`.
- `CONTABO_HOST`: see `deploy/deploy-contabo.md` in the cox repo; it is not stored in infra.
