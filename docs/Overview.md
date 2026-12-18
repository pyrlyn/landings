---
title: Overview
tags:
  - landings
  - overview
---

# Overview

`pyrlyn/landings` holds the static websites of the Pyrlyn organization. Each site is a separate
[Astro](https://astro.build) project under `landings/`:

| Landing | Site | Directory | What it serves |
| --- | --- | --- | --- |
| Pyrlyn | pyrlyn.dev | [`landings/pyrlyn/`](../landings/pyrlyn/) | Product catalog, one page per product, product documentation, Support and Team pages |
| Mailune | mailune.app | [`landings/mailune/`](../landings/mailune/) | One product page for Mailune at `/` |

The two projects are peers. Each has its own Astro config, `package.json`, lockfile, `tsconfig`,
`mise.toml`, tests and Dockerfiles. They do not import each other's code and link to each other
only by public URL (`MAILUNE_URL` on the Pyrlyn site, `PYRLYN_URL` on the Mailune site). The
Mailune landing started as a copy of the Pyrlyn landing trimmed to one product, so a change to the
shared design has to be made in both.

## Who it is for

- People who maintain the sites: page templates, styles, browser scripts, deploy images.
- People who maintain a Pyrlyn product and need to know how its `docs/` folder becomes pages on
  pyrlyn.dev. See [[docs/Architecture#How product docs reach the sites|How product docs reach the sites]].

## Current state

What works today:

- Both sites build to fully static output in `build/site` with no secret or token.
- The Pyrlyn site generates pages only for the products listed in `VISIBLE_PRODUCTS`
  ([`landings/pyrlyn/src/lib/site.ts`](../landings/pyrlyn/src/lib/site.ts)): `rtok`, `ketch` and
  `mailune`. Content for nine more products (`aulo`, `bindsmith`, `cox`, `kerf`, `runa`, `scull`,
  `stator`, `swarfr`, `weft`) is kept under `content/` but is hidden: no product page and no docs
  pages are generated for them.
- The Pyrlyn site keeps Mailune in the catalog with a short teaser page at `/mailune/` whose
  buttons lead to the Mailune site.
- The Mailune site has no docs pages: `landings/mailune/content/docs/` holds only a README.
- CI type-checks, tests, builds and checks both sites, build-checks both Docker images of each
  site, and runs Lighthouse nightly against the Pyrlyn site.

Stated in the project READMEs:

- The Pyrlyn landing is deployed to production as a Docker Compose service, rolled out with
  Ansible from `pyrlyn/infra`.
- The Mailune landing is not deployed yet. Serving `mailune.app` needs DNS, TLS, proxy and service
  changes in `pyrlyn/infra`, listed in
  [landings/mailune/README.md](../landings/mailune/README.md).
- Both landings replaced a Kotlin/JVM generator in 2026-12 and render the same routes and HTML.

One plan task is open: [plan/EA/task.md](../plan/EA/task.md), an early-access coming-soon site.
No code for it exists in this repository.

## Related Pyrlyn repositories

| Repository | Relation |
| --- | --- |
| Product repositories (`pyrlyn/ketch`, `pyrlyn/cox`, and others) | Source of the Markdown under `landings/pyrlyn/content/`. A `sync-docs.yml` workflow in the product repository pushes its `docs/` folder here. |
| `pyrlyn/backend` | Landing API for plans and the Pro wishlist, called from the browser when a site is built with `API_URL`. |
| `pyrlyn/infra` | Builds and deploys the images; holds the Ansible playbooks. |
| `pyrlyn/.github` | Shared Renovate config that [`renovate.json`](../renovate.json) extends. |
| `pyrlyn/support` | The Support page opens a prefilled GitHub issue there. |

The build of either site depends on none of these: all content is already in this repository.
