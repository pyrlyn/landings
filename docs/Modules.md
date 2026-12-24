---
title: Modules
tags:
  - landings
  - module
---

# Modules

The repository has two site projects and the tooling that generates its CI workflows. How the
parts of a site work together is in [[docs/Architecture|Architecture]].

| Path | What it is |
| --- | --- |
| [`landings/pyrlyn/`](../landings/pyrlyn/) | The pyrlyn.dev site |
| [`landings/mailune/`](../landings/mailune/) | The mailune.app site |
| [`ci/cue/`](../ci/cue/) | CUE source of the GitHub Actions workflows |
| [`scripts/ci/`](../scripts/ci/) | Generator and tests for the workflows |
| [`plan/`](../plan/) | Plan tasks |
| [`docs/`](.) | These notes |

## Pyrlyn landing

Path: [`landings/pyrlyn/`](../landings/pyrlyn/). An Astro project (`astro` 7.4.13, `marked`
18.4.0) that depends on nothing else in the repository.

### Pages (`src/pages/`)

| File | Route |
| --- | --- |
| `index.astro` | `/`, the catalog home |
| `[slug]/index.astro` | `/<product>/`, one page per visible product |
| `[slug]/docs/index.astro` | `/<product>/docs/`, the docs overview of a product |
| `[slug]/docs/[doc].astro` | `/<product>/docs/<slug>/`, one docs page |
| `support.astro` | `/support/`, a form that opens a prefilled GitHub issue |
| `team.astro` | `/team/` |
| `404.astro`, `500.astro` | Error pages; the build also writes `50x.html` |
| `robots.txt.ts`, `sitemap-index.xml.ts`, `sitemap-0.xml.ts` | Robots file and sitemap, from `src/lib/routes.ts` |

### Layouts and components

- `src/layouts/Base.astro`: the site shell (head, header, main, footer).
- `src/layouts/DocsLayout.astro`: the docs shell (sticky docs navigation, optional table of
  contents, previous and next links).
- `src/components/`: widgets used by the pages, for example `Terminal.astro` (console demo
  rendered in its final state), `ProductsMenu.astro`, `Search.astro`, `DocsNav.astro`,
  `RingCarousel.astro` (home hero), `PlanTemplate.astro` and `ProWishlist.astro` (pricing), and
  product visuals such as `CodeGraph.astro` and `KetchRoute.astro`.

### Library (`src/lib/`)

| File | Purpose |
| --- | --- |
| `config.ts` | Build-time configuration from the environment; `url()` and `abs()` path helpers |
| `site.ts` | Site-owned product facts: visible products, categories, themes, release status, licenses, placeholder Pro tiers |
| `project-schema.ts` | zod schema of the project front matter |
| `catalog.ts` | Reads the `projects` collection into `Project` objects; ordering, categories, accents |
| `sections.ts` | Splits a project body into sections; parses features, usage examples and links |
| `docs.ts` | Loads, filters and renders synced docs; builds groups, slugs, table of contents |
| `doc-source.ts` | Strips front matter and extracts the title of a doc |
| `html.ts` | Sanitisers for HTML and link targets that come from synced Markdown |
| `names.ts` | Capitalises product names in prose, keeps them lowercase as commands |
| `data.ts` | Typed access to `src/data/*.json` |
| `routes.ts` | Every indexable path, for the sitemap |
| `seo.ts` | Meta text and schema.org JSON-LD |
| `css.ts`, `minify.ts` | Minify and inline the stylesheets |
| `head-scripts.ts` | Inline head scripts: theme before first paint, analytics bootstrap |
| `product-copy.ts`, `bento.ts`, `icons.ts`, `logo.ts` | Hero copy, docs overview layout, inline icons, the logo |

### Other folders

- `src/data/`: `showcase.json` (demos and flows), `docs-overview.json` (docs overview copy),
  `docs-nav.json` (docs navigation and exclusions).
- `src/scripts/`: browser TypeScript. `site.ts` is the entry; `intro.ts` and `plans.ts` are lazy
  chunks.
- `src/styles/`: plain CSS.
- `content/`: published Markdown, mostly synced from product repositories. Do not edit it here.
- `public/`: static files copied as they are (product images, brand assets, favicons).
- `docs/screenshots/`: screenshots kept with the project. Both `.dockerignore` files exclude
  `docs/` from the image build.
- `tests/`: unit tests run with `node --test` (`config`, `html`, `seo`, `client`).
- `scripts/check-site.ts`: checks on the built output.
- `docker/`: nginx configs and the static image.

## Mailune landing

Path: [`landings/mailune/`](../landings/mailune/). A self-contained copy of the Pyrlyn landing
trimmed to one product. It depends on nothing else in the repository.

Differences from the Pyrlyn landing:

- **Pages.** `src/pages/index.astro` renders `content/projects/mailune.md` at `/` and fails the
  build when that file is missing. `src/pages/mailune/index.html.ts` writes a `noindex`
  meta-refresh stub at `/mailune/` that sends old links to `/`. There are no product, docs,
  Support or Team pages. The sitemap lists only `/`.
- **Configuration.** `src/lib/config.ts` defaults `SITE_URL` to `https://mailune.app` and reads
  `PYRLYN_URL` (default `https://pyrlyn.dev`) for the header and footer links to the Pyrlyn site.
  It has no `MAILUNE_URL`.
- **Catalog.** `VISIBLE_PRODUCTS` in `src/lib/site.ts` is `mailune` only. The project schema has
  no `language` key.
- **Docs.** `src/lib/docs.ts` and `src/data/docs-nav.json` are present but there are no docs
  pages; `content/docs/` holds only a README.
- **Images.** The image runs unprivileged nginx (uid 101) on port 8080 with a `/healthz` health
  check; the Pyrlyn image listens on port 80.

## CI configuration

Path: [`ci/cue/`](../ci/cue/). A CUE package (`github.com/pyrlyn/landings/ci@v0`, CUE language
version `v0.18.0`) that imports the `cue.dev/x/githubactions` schema.

| File | Content |
| --- | --- |
| `landings.cue` | The list of landings (`pyrlyn`, `mailune`) used as the job matrix, and job timeouts |
| `actions.cue` | Third-party actions pinned to commit SHAs, shared steps, the config check step |
| `test.cue` | The `test` workflow |
| `docker_build.cue` | The `docker-build` workflow |
| `ci_command.cue` | The `ci-command` workflow |
| `lighthouse.cue` | The `lighthouse-nightly` workflow |

## CI scripts

Path: [`scripts/ci/`](../scripts/ci/). Needs `cue`, `bash`, `python3` and `git`.

- `cue-ci.sh`: vets the CUE package and exports each workflow to `.github/workflows/` with a
  do-not-edit header. In `check` mode it then fails when a generated file differs from the
  committed one.
- `annotate-action-pins.py`: rewrites each pinned `uses:` line to `repo@sha # tag`.
- `cue-ci.test.sh`: tests that `cue-ci.sh check` accepts the committed workflows and rejects a
  hand-edited one.

The commands that run these are in [[Build#CI configuration|Build]].
