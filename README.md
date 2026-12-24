<h1><picture><source media="(prefers-color-scheme: dark)" srcset="landings/pyrlyn/public/pyrlyn/pyrlyn-mark-on-dark.svg"><img src="landings/pyrlyn/public/pyrlyn/pyrlyn-mark-on-light.svg" width="32" height="32" alt="" align="absmiddle"></picture> landings</h1>

Static [Astro](https://astro.build) sites for [pyrlyn.dev](https://pyrlyn.dev) and [mailune.app](https://mailune.app).

Each landing is its own Astro project under `landings/`, with its own Astro config, `package.json`, lockfile,
`tsconfig`, `mise.toml` and Dockerfiles. They are equal peers: they do not import each other's code, share no
workspace config, and may only link to each other by public URL. A future shared library would be fine; one site
must never depend on the other.

| Landing | Site | Directory |
| --- | --- | --- |
| Pyrlyn | [pyrlyn.dev](https://pyrlyn.dev) | [`landings/pyrlyn/`](landings/pyrlyn/) |
| Mailune | [mailune.app](https://mailune.app) | [`landings/mailune/`](landings/mailune/) |

Further landings can be added next to them. GitHub Actions workflows stay at the repository root and run each project
from its directory.

```sh
cd landings/pyrlyn
mise install        # Node and pnpm from mise.toml
mise run dev        # http://localhost:4321
mise run build      # output: landings/pyrlyn/build/site
mise run preview    # serve the built site
```

The Mailune landing works the same way from `landings/mailune` (output: `landings/mailune/build/site`). No token or
secret is needed to build any site.

Each project also has its own `Dockerfile` that builds the site and serves it with nginx, and a
`docker/static/Dockerfile` that packs an already built `build/site`. The Pyrlyn image listens on port 80; the Mailune
image runs unprivileged nginx (uid 101) on port 8080 with a `/healthz` health check. From the project directory:

```sh
docker build -t pyrlyn-landing .     # landings/pyrlyn
docker run --rm -p 8080:80 pyrlyn-landing
docker build -t mailune-landing .    # landings/mailune
docker run --rm -p 8080:8080 mailune-landing
```

See [`landings/pyrlyn/README.md`](landings/pyrlyn/README.md) and
[`landings/mailune/README.md`](landings/mailune/README.md) for the full documentation (checks, environment, deploy,
how to run the Docker images, limitations).

Notes about the repository as a whole (overview, architecture, the content pipeline, build and usage) are kept as an
Obsidian vault that starts at [`docs/Home.md`](docs/Home.md).

## CI config

The workflows in `.github/workflows/` (`test.yml`, `docker-build.yml`, `ci-command.yml`, `lighthouse-nightly.yaml`) are generated
from the CUE package in [`ci/cue/`](ci/cue/): GitHub needs YAML on disk, but CUE is the source. Never edit the YAML by hand; each
file starts with a do-not-edit header.

```sh
mise install          # cue, from the root mise.toml
mise run ci:gen       # vet ci/cue and rewrite the workflows
mise run ci:check     # regenerate and fail when a workflow differs from the committed file
```

A pull request starts `test.yml` once, when it is opened or marked ready for review. Comment `/ci` or `run ci` on the
pull request to run it for the last commit. Its `config / cue` job runs `mise run ci:check`. Action versions are pinned to
commit SHAs in `ci/cue/actions.cue`. `pnpm-lock.yaml` in each landing stays YAML: pnpm owns it.
