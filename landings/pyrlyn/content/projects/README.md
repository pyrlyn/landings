# content/projects — synced project pages

Each `<name>.md` here is a copy of `docs/site.md` from the project's own repository. Do not edit
these files in this repository: the next sync overwrites them. Change `docs/site.md` in the
source repository instead.

| File | Source |
| --- | --- |
| `rtok.md` | `pyrlyn/rtok` `docs/site.md` (Rust version; no longer synced) |
| `cox.md` | [`pyrlyn/cox` `docs/site.md`](https://github.com/pyrlyn/cox/blob/main/docs/site.md) |
| `ketch.md` | [`pyrlyn/ketch` `docs/site.md`](https://github.com/pyrlyn/ketch/blob/main/docs/site.md) |
| `mailune.md` | Short teaser written for this site; the full copy of [`pyrlyn/mailune` `docs/site.md`](https://github.com/pyrlyn/mailune/blob/main/docs/site.md) lives in `landings/mailune/content/projects/mailune.md` (the standalone Mailune landing). Do not sync `docs/site.md` here. |
| `weft.md` | Written for this site from [`pyrlyn/weft`](https://github.com/pyrlyn/weft) README and `docs/` (no `docs/site.md` yet; copied by hand) |
| `swarfr.md` | Written for this site from [`pyrlyn/swarfr`](https://github.com/pyrlyn/swarfr) README and `docs/` (no `docs/site.md` yet; copied by hand) |
| `aulo.md` | Written for this site from [`pyrlyn/aulo`](https://github.com/pyrlyn/aulo) README and `docs/` (no `docs/site.md` yet; copied by hand) |
| `scull.md` | Written for this site from [`pyrlyn/scull`](https://github.com/pyrlyn/scull) README and `docs/` (no `docs/site.md` yet; copied by hand) |
| `kerf.md` | Written for this site from [`pyrlyn/kerf`](https://github.com/pyrlyn/kerf) README and `docs/` (no `docs/site.md` yet; copied by hand) |
| `stator.md` | Written for this site from [`pyrlyn/stator`](https://github.com/pyrlyn/stator) README and `docs/` (no `docs/site.md` yet; copied by hand) |
| `bindsmith.md` | Written for this site from [`pyrlyn/bindsmith`](https://github.com/pyrlyn/bindsmith) README and `docs/` (no `docs/site.md` yet; copied by hand) |

## How files arrive

`.github/workflows/sync-docs.yml` in each source repository runs on a push to `main` that changes
anything under `docs/` (or the workflow itself), on every `v*` tag and published release, and by
hand (`workflow_dispatch`). It copies `docs/site.md` to
`content/projects/<repo name>.md` on this repository's default branch and commits as
`github-actions[bot]` only when the file changed. It authenticates with a write-enabled deploy key
(`docs-sync`) on this repository; each source repository holds the private half as the
`SITE_DEPLOY_KEY` secret. On a tag push the `version:` field is set from the tag (`v1.2.3` →
`1.2.3`). The same run mirrors the rest of the user-facing `docs/**/*.md` into
`content/docs/<repo name>/` (see `content/docs/README.md`).

## Front matter

| Field | Type | Meaning |
| --- | --- | --- |
| `title` | string | Project name as the repository spells it (`rtok`, `cox`, `ketch`) |
| `tagline` | string, at most 160 characters | One-sentence pitch |
| `repo` | URL | `https://github.com/pyrlyn/<name>` |
| `homepage` | URL | The project's own documentation site |
| `install` | string | Primary install command, one line |
| `install_alternatives` | list of strings, optional | Other install commands, in the order the README lists them |
| `version` | string, semver without `v` | Latest published release |
| `accent` | `#RRGGBB` | Suggested accent colour, the dark-theme accent of the project's own site |
| `language` | string, optional | Main language of the source code (`Kotlin`, `Rust`, `TypeScript`), emitted as the JSON-LD `programmingLanguage`; left out of the page when unset |

## Body

An HTML comment naming the source, then these H2 sections in this order:

1. `## Overview` — one or two paragraphs, including any status caveat.
2. `## Features` — bullets, each starting with a bold name.
3. `## Install` — primary command first, then alternatives, in fenced code blocks.
4. `## Usage examples` — fenced blocks of real commands, checked against the project's CLI.
5. `## Links` — repository, documentation, releases, and the license.

This `README.md` is not a project page; a content loader globbing `*.md` here must exclude it.
