---
title: Landings documentation
tags:
  - landings
  - moc
---

# Landings documentation

Notes about the `pyrlyn/landings` repository: the static sites for pyrlyn.dev and mailune.app.
These notes are not published by either site. The Markdown that the sites publish lives in
`landings/<site>/content/` and is not part of this vault's notes.

## Start here

- [[docs/Overview|Overview]]: what the repository holds, its current state, and the other Pyrlyn
  repositories it works with.
- [[docs/Architecture|Architecture]]: how a site is built, and how documentation from product
  repositories reaches pyrlyn.dev.

## Reference

- [[Modules]]: each project and folder, its entry points and what it depends on.
- [[docs/Architecture#What the docs renderer supports|What the docs renderer supports]]: the
  Markdown features and front matter keys that work in synced product docs.

## Guides

- [[Build]]: toolchain, build, test and check commands, and what CI runs.
- [[docs/Usage|Usage]]: running a site locally, build-time configuration, Docker images, and
  adding a product or a landing.

## Root files

- [README.md](../README.md): repository introduction and the CI config commands.
- [landings/pyrlyn/README.md](../landings/pyrlyn/README.md): the Pyrlyn landing in detail
  (environment, deploy, migration notes).
- [landings/mailune/README.md](../landings/mailune/README.md): the Mailune landing in detail
  (routes, environment, deploy prerequisites).
- [landings/pyrlyn/content/projects/README.md](../landings/pyrlyn/content/projects/README.md) and
  [landings/pyrlyn/content/docs/README.md](../landings/pyrlyn/content/docs/README.md): the content
  contract for synced project pages and docs.
- [plan/EA/task.md](../plan/EA/task.md): the open plan task.
- [AGENTS.md](../AGENTS.md): working rules for this repository.
