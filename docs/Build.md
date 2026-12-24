---
title: Build
tags:
  - landings
  - guide
---

# Build

Tools are managed with [mise](https://mise.jdx.dev). There are three `mise.toml` files and each
one covers only its own directory.

| Directory | Tools | Used for |
| --- | --- | --- |
| Repository root | `cue` 0.18.0 | Generating and checking the workflows |
| `landings/pyrlyn/` | Node 26.12.1, pnpm 12.15.0 | Building the Pyrlyn site |
| `landings/mailune/` | Node 26.12.1, pnpm 12.15.0 | Building the Mailune site |

All three require mise `2026.11.14` or newer. Dependencies of a site are `astro` 7.4.13 and
`marked` 18.4.0, with `@astrojs/ts-content-mapper`, `typescript` and `@types/node` for type
checking. `astro check` does not support TypeScript 7; type checking runs `tsc` with the Astro
content mapper instead. No token or secret is needed to build either site.

## Site tasks

Run these from `landings/pyrlyn/` or `landings/mailune/`. Both projects define the same tasks.

```sh
mise install        # Node and pnpm from mise.toml
mise run dev        # dev server with hot reload on http://localhost:4321
mise run build      # pnpm install --frozen-lockfile, then build into build/site
mise run preview    # build, then serve build/site on http://localhost:4321
mise run typecheck  # astro sync, then tsc --noEmit --runExternalCode
mise run test       # unit tests (node --test, tests/*.test.ts)
mise run check      # build, then check the output
mise run ci         # typecheck, test, build, check, in that order
```

The same scripts exist in each `package.json` (`pnpm dev`, `pnpm build`, `pnpm preview`,
`pnpm typecheck`, `pnpm test`, `pnpm check`).

## Checks on the built site

`pnpm run check` runs `scripts/check-site.ts` on `build/site`, without a browser. It fails when:

- `404.html`, `500.html` or `50x.html` is missing, or `50x.html` differs from `500.html`;
- a page lacks `lang`, a title, a meta description, a canonical link or Open Graph tags, or does
  not have exactly one `h1`;
- an internal link, asset or `srcset` URL does not resolve to a file in the output;
- a third-party script is blocking, a third-party stylesheet is render-blocking, or the font URL
  is not pinned;
- a docs page shows raw Markdown in its prose (a heading marker, a code fence, a Markdown link or
  a bold marker);
- the sitemap is missing or lists a page that does not exist, or `robots.txt` has no `Sitemap`
  line;
- a bundle in `/_assets/` contains a Markdown parser, or the plans chunk is present without
  `API_URL` (or absent with it).

## CI configuration

The workflows in `.github/workflows/` are generated from [`ci/cue/`](../ci/cue/). Never edit the
YAML by hand. From the repository root:

```sh
mise install          # cue, from the root mise.toml
mise run ci:gen       # vet ci/cue and rewrite the workflows
mise run ci:check     # regenerate, fail when a workflow differs from the committed file, run the script tests
```

`ci:check` needs a clean `.github/workflows` folder: the script tests stage and restore edits
there.

## What CI runs

| Workflow | Trigger | Jobs |
| --- | --- | --- |
| `test.yml` | Push to `main`; a pull request, once | `config / cue`: `mise run ci:check`. `typecheck (<landing>)`, one per landing: `mise run typecheck`. `test (<landing>)`, one per landing: `mise run ci`, then `pnpm run build && pnpm run check` again with `API_URL=https://api.e2e.test`. |
| `docker-build.yml` | `test.yml`, after the tests | `docker (<landing>)`, one per landing: build the image from `Dockerfile`, run `mise run build`, build the image from `docker/static/Dockerfile`. Images are not pushed. |
| `lighthouse-nightly.yaml` | 03:00 UTC daily, manual run | `config / cue`, then Lighthouse CI (`@lhci/cli@0.15.1`) on the Pyrlyn landing with `lighthouserc.mobile.json` and `lighthouserc.desktop.json`; reports are uploaded as an artifact. |
| `ci-command.yml` | A `/ci` comment on a pull request | Starts `test.yml` for the last commit of the pull request |

`test.yml` runs in this order, and a failed job stops the rest: `config` and `typecheck`, then `test`,
then the Docker images. A pull request starts it once, when it is opened, reopened or marked ready for
review; drafts and later pushes start nothing. Comment `/ci` or `run ci` on the pull request to run it
for the last commit; this needs write access.

Every job that builds a site runs inside `landings/<landing>/`, and every Docker build uses that
directory (or its `build/site`) as the context. Nothing in CI or in the images reads the
repository-root `docs/` folder or `.obsidian/`.

To run Lighthouse locally, from `landings/pyrlyn/`:

```sh
SITE_URL=https://pyrlyn.dev mise run build
npx --yes --ignore-scripts @lhci/cli@0.15.1 autorun --config=lighthouserc.mobile.json   # or .desktop.json
```

Dependency updates are proposed by Renovate with the shared config from `pyrlyn/.github`
([`renovate.json`](../renovate.json)).
