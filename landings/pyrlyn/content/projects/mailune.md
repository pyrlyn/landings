---
title: Mailune
tagline: A local-first mail client with private AI, for macOS, iOS, Windows, Linux, Android and the web.
repo: https://github.com/pyrlyn/mailune
homepage: https://mailune.app/
install: "cargo install --locked --git https://github.com/pyrlyn/mailune mailune-cli"
version: "0.1.0"
status: "In development · no release yet"
accent: "#8FB4D9"
accent2: "#B7D0E8"
accentLight: "#335C8C"
order: 5
---

<!-- Teaser for the Pyrlyn site. Mailune has its own landing in this repository,
landings/mailune/ (https://mailune.app/), which carries the full copy from
pyrlyn/mailune docs/site.md (landings/mailune/content/projects/mailune.md). Keep this page short:
it links there. Front matter follows CONTENT_CONTRACT.md; accents are the dark-theme accent,
the dark-theme accent-bright and the seal blue in pyrlyn/brand brands/mailune/tokens.json. -->

## Overview

Mailune is a local-first mail client: one Rust core talks straight to your mail provider, native
apps sit on top, and AI runs on your device. It is in development, with no release yet. The full
story lives on the [Mailune site](https://mailune.app/).

## Features

- **Your mail stays between you and your provider.** Direct IMAP and SMTP, JMAP, Gmail and
  Microsoft Graph, with no vendor server in the middle.
- **AI on your device by default.** Cloud models are optional, use your own key, and every request
  that leaves the device is on record.
- **Native on every platform.** One Rust core under native apps and a self-hosted web client.

## Install

There is no release yet. The command-line tool builds from source:

```bash
cargo install --locked --git https://github.com/pyrlyn/mailune mailune-cli
```

## Usage examples

Record an account in a scratch directory. Nothing is sent over the network yet.

```bash
export MAILUNE_HOME="$HOME/.mailune-scratch"
mailune account add --address ada@example.com --label Work
```

## Links

- Mailune site: <https://mailune.app/>
- Repository: <https://github.com/pyrlyn/mailune>
