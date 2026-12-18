# AGENTS.md

If an AGENTS.md or CLAUDE.md exists higher in the tree, follow it too; on conflict, ask the creator.

## What this repo is

Static [Astro](https://astro.build) sites for pyrlyn.dev and mailune.app. Each site is its own project under
`landings/`, with its own Astro config, lockfile, `mise.toml` and Dockerfiles; the two share no code and link to each
other only by public URL. The Markdown under `landings/<site>/content/` is site content that the build publishes, and
most of it is a copy of a product repository's `docs/` folder: change it in the product repository, not here. The
workflows in `.github/workflows/` are generated from the CUE package in `ci/cue/` and are never edited by hand.

| Path | Role |
| --- | --- |
| `landings/pyrlyn/` | The pyrlyn.dev site: catalog, product pages, product docs |
| `landings/mailune/` | The mailune.app site: one product page |
| `ci/cue/`, `scripts/ci/` | Source and generator of the GitHub Actions workflows |
| `docs/` | Notes about this repository (not published by either site) |

## Documentation

Docs and specs are kept in Obsidian format. The repository root is the vault (`.obsidian/`);
notes live in `docs/` and start from `docs/Home.md`.

- Every note starts with YAML frontmatter: `title` and `tags` (the repository name plus the note
  type: `moc`, `overview`, `architecture`, `module`, `guide`, `reference`, `spec`, `research` or
  `adr`).
- Link notes with wiki-links (`[[Note]]`, `[[Note#Heading]]`, `[[Note|text]]`) and embed with
  `![[file]]`. Use Markdown links only for URLs and for source files and folders.
- Every new note is linked from `docs/Home.md` or from a note it links to. No orphan notes and no
  broken wiki-links.
- `README.md`, `AGENTS.md`, `CONTRIBUTING.md`, the changelog and the plan files stay plain GitHub
  Markdown.
- A change that alters behavior a note describes updates that note in the same pull request.
