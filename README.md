<h1><picture><source media="(prefers-color-scheme: dark)" srcset="landings/pyrlyn/public/pyrlyn/pyrlyn-mark-on-dark.svg"><img src="landings/pyrlyn/public/pyrlyn/pyrlyn-mark-on-light.svg" width="32" height="32" alt="" align="absmiddle"></picture> landings</h1>

Kotlin/JVM static site for [pyrlyn.dev](https://pyrlyn.dev).

Each landing is its own Gradle project under `landings/`:

| Landing | Site | Directory |
| --- | --- | --- |
| Pyrlyn | [pyrlyn.dev](https://pyrlyn.dev) | [`landings/pyrlyn/`](landings/pyrlyn/) |
| Mailune | [mailune.app](https://mailune.app) | [`landings/mailune/`](landings/mailune/) |

Further landings can be added next to them. GitHub Actions workflows stay at the repository root and run the Gradle project from that directory.

```sh
cd landings/pyrlyn
gh auth refresh -s read:packages
GITHUB_TOKEN=$(gh auth token) ./gradlew generateSite   # output: landings/pyrlyn/build/site
```

The Mailune landing builds the same way from `landings/mailune` (output: `landings/mailune/build/site`).
See [`landings/pyrlyn/README.md`](landings/pyrlyn/README.md) and [`landings/mailune/README.md`](landings/mailune/README.md) for the full documentation.
