---
name: okui
description: Installs and uses OKUI, the Arabic-first, RTL-ready shadcn registry served at ui.omqkhafi.dev. Use when a project has an `@okui` registry in components.json, imports from `components/okui/`, or the user asks to add, install, theme or use an OKUI component, preset, icon or message.
---

# Use OKUI in a project

OKUI is a set of shadcn-compatible components on the UI SDK, Arabic first, with full RTL and a light/dark achromatic theme. It is served only as a shadcn registry at `https://ui.omqkhafi.dev`. Nothing is on npm.

Facts live in the docs, not here. Read the page before you answer from memory. Every docs page has a Markdown twin: add `.md` (`https://ui.omqkhafi.dev/en/docs/components/button.md`; Arabic is `/ar/...`). The index of all items is `/llms.txt` (`/en/llms.txt`, `/ar/llms.txt`); the full text is `/llms-full.txt`. Do not list items from memory.

## Install

Read `/en/docs/installation.md` and `/en/docs/installation/presets.md`. In short:

- New project, Tailwind CSS v4, no `components.json`: `bunx --bun shadcn@latest init https://ui.omqkhafi.dev/r/init.json`. With a saved look: `init --preset https://ui.omqkhafi.dev/r/preset/<code>.json`. The bare `@okui/init` does not resolve on a fresh project.
- A project that already ran `shadcn init`: `bunx --bun shadcn@latest registry add "@okui=https://ui.omqkhafi.dev/r/{name}.json"`. Never run `init` over it.
- An item: `bunx --bun shadcn@latest add @okui/<name>`. Dependencies install with it.
- Files land in `components/okui/`, `lib/okui/` and `hooks/okui/`. Never `components/ui/`, and import from `@/components/okui/<name>`. If a file went to `components/ui/`, the registry is not `@okui`.
- Use the package manager the project already uses for the CLI; the commands above are the bun form.
- `init` cannot edit the root layout or copy binary files. Wrap the app in `MessagesProvider` from `@/hooks/okui/use-messages` with `lang` and `dir` on `html`, import `@/styles/okui/font-estedad.css` there, and copy the three Estedad woff2 files into `public/fonts` (the command is in the `init` output and in Installation, #font). Without the faces and their metrics, controls sit a pixel or two off the middle.

## Use

- **Looks.** Text fields (Input and its types, Textarea, Select, date and time inputs, Date picker, Code input, Input group) share three looks through `variant`: `outline`, `soft` (default), `bare`, and `focusRing` (off by default). Set them on one field, or for a tree with `FieldLookProvider` from `@/hooks/okui/use-field-look`; a field's own props win. The project default is `lib/okui/look.ts` (`DEFAULT_LOOK`), which a preset writes. See `/en/docs/components/input.md#variants`.
- **Shape, colors.** Shape and radius are CSS tokens; base and accent come from themes (`/en/docs/themes.md`). Do not hard-code colors, use the tokens.
- **RTL and Arabic.** Components work in both directions and read `dir`. OKUI itself uses logical CSS only (`ms-`, `me-`, `ps-`, `pe-`, `text-start`, `text-end`, `rounded-s`, `border-e`, never `left` or `right`); do the same in code next to it. Give text the `ok-text` class, which keeps Latin and Arabic text each in its own rules; do not add letter spacing or uppercase to Arabic. See `/en/docs/foundation/language.md`.
- **Strings.** Components read their text through `useMessages` from `lib/okui/messages.ts` (`ar`, `en`). To change a text, pass `messages` to `MessagesProvider` with only the entries that differ. Do not write English into a component you install.
- **Icons.** OKUI has its own icon set; install one icon (`@okui/icon-<name>`) or a group (`@okui/icons-<id>`), and draw it with `Icon`. `Icon` also takes your own element or another library's icon. OKUI depends on no icon library. See `/en/docs/foundation/icons.md` and `/en/docs/components/icon.md`.
- **For agents that drive the page.** A destructive Button carries `data-agent-confirm`: ask a person before you press one. Links are a Button with `render={<a href="…" />}`, there is no `asChild`. Controls have accessible names; give an icon-only control an `aria-label`.

## Do not

- Do not edit an installed file to change what a prop or a token already changes.
- Do not add Radix or Base UI patterns. Behavior comes from the UI SDK.
- Do not guess a prop. Read the component's page, "API reference".
