---
title: OKUI
description: An Arabic-first shadcn registry on UI SDK, complete in right-to-left, installed as source with nothing on npm.
kind: home
order: 1
---

## What OKUI is {#what}

OKUI is the UI library of the OK (Omq Khafi) family. It is a shadcn registry whose components are built on UI SDK behavior parts, so keyboard, focus and ARIA come from the same base.

- **Arabic-first.** Every string has an Arabic and an English version, and Arabic typography is part of the foundation.
- **RTL-complete.** Layout uses logical CSS only, and directional icons mirror by themselves.
- **Install-only.** The shadcn CLI copies the source into your project. There is no OKUI package on npm, so there is nothing to upgrade by version number.
- **Neutral by default.** An opt-in light and dark theme with no accent hue.

## Quick start {#quick-start}

1. Add the registry to `components.json`:

```json title=components.json
{
  "registries": {
    "@okui": "https://ui.omqkhafi.dev/r/{name}.json"
  }
}
```

2. Install an item. This installs the Icon and the Foundation it depends on:

```install
@okui/icon
```

3. Wrap your app in `MessagesProvider` in the root layout, so Arabic pages never flash English strings. [Installation](/installation) shows how.

## Where to go next {#next}

- [Installation](/installation) lists what your project needs before the first install.
- [Components](/components) lists every item in the registry, with a live preview of each.
