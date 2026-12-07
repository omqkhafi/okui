---
title: Installation
description: What your project needs, and the three steps to install your first OKUI item.
kind: doc
order: 2
---

## Prerequisites {#prerequisites}

OKUI installs through the shadcn CLI, so your project needs the following.

- A project set up with the shadcn CLI, which means it has a `components.json`, and Tailwind CSS v4.
- The `@/*` import alias mapped to the project root, or to `src/` if your project has one.
- A `dark` class on an ancestor of the page if you use the neutral theme in dark mode.

The install is tested on Next.js projects created with `shadcn init`, with and without a `src/` folder, on the default, UI SDK and Radix bases.

## Add the registry {#registry}

Add an `@okui` entry under `registries` in `components.json`:

```json title=components.json
{
  "registries": {
    "@okui": "https://ui.omqkhafi.dev/r/{name}.json"
  }
}
```

The registry index is at `/r/registry.json`, and every item is at `/r/<name>.json`.

## Install an item {#install}

Pass the item name with the `@okui/` prefix. Items that depend on others install them too, so Icon brings Foundation with it.

```install
@okui/icon
```

Three things happen on the first install, and you can check each of them in your project afterwards.

- Components are written to `components/okui/`, never to `components/ui/`. Library code goes to `lib/okui/` and hooks to `hooks/okui/`.
- The installer adds the UI SDK layer line, `@layer ui-sdk, ok;`, to your global CSS, before the Tailwind import. You do not write it yourself.
- Foundation adds its tokens, shape presets and utilities to your global CSS.

## Wrap the app in MessagesProvider {#messages}

Components read their strings through `useMessages`. Without the provider, the first render uses English and switches to the document language after hydration, so an Arabic page flashes English. Wrap the app once, in the root layout:

```tsx title=app/layout.tsx
import { MessagesProvider } from "@/hooks/okui/use-messages";

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="ar" dir="rtl">
      <body>
        <MessagesProvider lang="ar">{children}</MessagesProvider>
      </body>
    </html>
  );
}
```

Set `lang` and `dir` on `html` from the page's language. Foundation reads `dir` to mirror directional icons.

## Opt in to the theme {#theme}

The neutral theme is not installed with the components. Install it when you want it:

```install
@okui/theme-neutral
```

It replaces the color tokens in your global CSS, for both light and dark. If your project already defines its own colors, they are overwritten. See [Neutral](/themes/neutral) for the tokens.
