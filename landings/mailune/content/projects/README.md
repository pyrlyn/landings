# content/projects — the Mailune page

`mailune.md` is a copy of `docs/site.md` from
[`pyrlyn/mailune`](https://github.com/pyrlyn/mailune/blob/main/docs/site.md), copied by hand until Mailune
has a `sync-docs.yml`. It is the only project file: this landing renders it at the site root. Do not
edit it here; change `docs/site.md` in `pyrlyn/mailune` instead. The Pyrlyn landing
(`landings/pyrlyn/content/projects/mailune.md`) keeps a short teaser that links here.

## How files arrive

When `pyrlyn/mailune` gets one, `.github/workflows/sync-docs.yml` (the same workflow the other Pyrlyn products use) runs on a push to `main` that changes
anything under `docs/` (or the workflow itself), on every `v*` tag and published release, and by
hand (`workflow_dispatch`). It copies `docs/site.md` to
`landings/mailune/content/projects/mailune.md` on this repository's default branch and commits as
`github-actions[bot]` only when the file changed. It authenticates with a write-enabled deploy key
(`docs-sync`) on this repository; the source repository holds the private half as the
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

## Body

An HTML comment naming the source, then these H2 sections in this order:

1. `## Overview` — one or two paragraphs, including any status caveat.
2. `## Features` — bullets, each starting with a bold name.
3. `## Install` — primary command first, then alternatives, in fenced code blocks.
4. `## Usage examples` — fenced blocks of real commands, checked against the project's CLI.
5. `## Links` — repository, documentation, releases, and the license.

This `README.md` is not a project page; a content loader globbing `*.md` here must exclude it.
