<h1><picture><source media="(prefers-color-scheme: dark)" srcset="landings/pyrlyn/public/pyrlyn/pyrlyn-mark-on-dark.svg"><img src="landings/pyrlyn/public/pyrlyn/pyrlyn-mark-on-light.svg" width="32" height="32" alt="" align="absmiddle"></picture> landings</h1>

Static [Astro](https://astro.build) sites for [pyrlyn.dev](https://pyrlyn.dev) and [mailune.app](https://mailune.app).

Each landing is its own Astro project under `landings/`, with its own `mise.toml`, `package.json` and lockfile:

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
secret is needed to build either site. See [`landings/pyrlyn/README.md`](landings/pyrlyn/README.md) and
[`landings/mailune/README.md`](landings/mailune/README.md) for the full documentation (checks, environment, deploy,
limitations).
