---
title: Usage
tags:
  - landings
  - guide
---

# Usage

How to run a site, configure a build, build the images, and make the common content changes.
Toolchain and checks are in [[Build]].

## Run a site locally

```sh
cd landings/pyrlyn      # or landings/mailune
mise install
mise run dev            # http://localhost:4321
```

`mise run build` writes the static site to `build/site`; `mise run preview` builds and serves it.

## Build-time configuration

Every variable is optional and is fixed at build time: changing one means a rebuild. Only public
values belong in them; the Algolia key must be the search-only key.

| Variable | Purpose | Landing |
| --- | --- | --- |
| `SITE_URL` | Canonical origin. Default `https://pyrlyn.dev` or `https://mailune.app`. | Both |
| `SITE_BASE` | Path prefix. Default `/`. | Both |
| `GA_MEASUREMENT_ID` | GA4 ID. A public fallback is built in; `off` disables it. | Both |
| `POSTHOG_KEY`, `POSTHOG_HOST` | PostHog key and host. A public fallback is built in; `off` disables it. | Both |
| `PERF_DEFER_ANALYTICS` | `0` loads analytics at once. Default: after load and idle. | Both |
| `API_URL` | Landing API for plans and the wishlist. Empty keeps the placeholder tiers. | Both |
| `ALGOLIA_APP_ID`, `ALGOLIA_SEARCH_KEY`, `ALGOLIA_INDEX` | Header search. Off when the ID or key is unset. | Both |
| `MAILUNE_URL` | The Mailune site that `/mailune/` links to. Default `https://mailune.app/`. | Pyrlyn |
| `PYRLYN_URL` | The Pyrlyn site linked from the header and footer. Default `https://pyrlyn.dev`. | Mailune |

The values are read in `src/lib/config.ts` and `astro.config.mjs` of each project.

## Docker images

Each project has two Dockerfiles. Run the commands from the project directory.

```sh
# Build the site inside the image and serve it with nginx
docker build -t pyrlyn-landing .          # landings/pyrlyn, listens on port 80
docker run --rm -p 8080:80 pyrlyn-landing

docker build -t mailune-landing .         # landings/mailune, listens on port 8080
docker run --rm -p 8080:8080 mailune-landing
```

`docker/static/Dockerfile` packs an already built `build/site` into the same nginx base:

```sh
mise run build
docker build --platform linux/amd64 -f docker/static/Dockerfile \
  --build-context conf=docker/static -t mailune-landing:<sha12> build/site
```

The Pyrlyn static image is built the same way with the tag `pyrlyn-landing-kotlin:<sha12>`, which
the deploy playbook expects. Deploy steps are in
[landings/pyrlyn/README.md](../landings/pyrlyn/README.md) and
[landings/mailune/README.md](../landings/mailune/README.md).

## Change product content

The files under `content/projects/` and `content/docs/` are copies. Change the source and let
the sync bring it here:

- A product page: edit `docs/site.md` in the product repository.
- A docs page: edit the file in the product repository's `docs/` folder.

What the renderer accepts is listed in
[[docs/Architecture#What the docs renderer supports|What the docs renderer supports]]. The files
that are written for this site by hand, or copied by hand, are listed in
[content/projects/README.md](../landings/pyrlyn/content/projects/README.md) and
[content/docs/README.md](../landings/pyrlyn/content/docs/README.md).

## Change the docs navigation

Edit [`landings/pyrlyn/src/data/docs-nav.json`](../landings/pyrlyn/src/data/docs-nav.json). Each
product has:

- `groups`: a list of `{ "label", "items" }`. An item is `{ "file", "title" }` for a synced file
  (path relative to the product's `docs/` folder) or `{ "page", "title", "summary" }` for a page
  written in this site. An item may carry a `summary` that replaces the first paragraph on cards.
- `exclude`: a map from a file, or a folder prefix ending in `/`, to the reason it has no page.

A synced file that is in neither list still gets a page in a trailing "More" group.

## Show or hide a product

A product appears on the Pyrlyn site when all of these hold:

1. `content/projects/<product>.md` exists with valid front matter.
2. The product is in `VISIBLE_PRODUCTS` in
   [`landings/pyrlyn/src/lib/site.ts`](../landings/pyrlyn/src/lib/site.ts).
3. The product has a category in `PRODUCT_CATEGORY` in the same file. Without one it is shown in
   the last category.

Themes, release status, license wording and placeholder Pro tiers of a product are in the same
file. The build fails when a product in `VISIBLE_PRODUCTS` has no project file.

## Add a landing

1. Create the project under `landings/<name>/` with its own Astro config, `package.json`,
   lockfile, `mise.toml` and Dockerfiles.
2. Add `<name>` to `landings` in [`ci/cue/landings.cue`](../ci/cue/landings.cue).
3. Run `mise run ci:gen` from the repository root and commit the regenerated workflows.

The `test` and `docker-build` workflows then run one more job for the new landing. They expect
the `ci` and `build` mise tasks, a `Dockerfile` and a `docker/static/Dockerfile` in the project.
