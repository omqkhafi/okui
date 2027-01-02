# AGENTS.md

Rules for every agent and contributor working in this repository. `CLAUDE.md` only points here.

## What OKUI is

A UI library for the OK (Omq Khafi) family: shadcn-compatible components on the UI SDK behavior base, Arabic-first with full RTL, a light/dark achromatic theme, and future sound support.

It is consumed only through a shadcn registry served at `ui.omqkhafi.dev`. Nothing is published to npm.

Components install into the user's project at `components/okui/<name>.tsx`, never `components/ui/`. Library code goes to `lib/okui/`, hooks to `hooks/okui/`.

## Layout

One Next.js app (App Router, run on Bun) that is both the docs site and the registry host. No monorepo.

| Path                                           | Purpose                                                                                                                                                   |
| ---------------------------------------------- | --------------------------------------------------------------------------------------------------------------------------------------------------------- |
| `registry.json`                                | Registry index (shadcn schema). Valid with zero items.                                                                                                    |
| `registry/okui/{components,lib,hooks,styles}/` | Shipped source. Everything here is distributed to users.                                                                                                  |
| `icons/`                                       | The OKUI icon set: `source/` (one JSON per icon, the designer's), `GUIDELINES.md`, `reference/` (SVG build, golden).                                      |
| `public/r/`                                    | Built registry output. Generated, git-ignored (see below).                                                                                                |
| `app/`                                         | The Next.js app (docs site + registry host).                                                                                                              |
| `content/<locale>/`, `content/examples/`       | The home page (`index.mdx`), the docs as MDX under `docs/` (`en`, `ar`, same structure) and live example TSX files.                                       |
| `docs/`                                        | Design documents. Do not edit unless the step says so.                                                                                                    |
| `scripts/`, `scripts/ci/`                      | Repo tooling run by Bun (`registry:sync`, the release scripts); `scripts/ci/` plans CI. Never shipped.                                                    |
| `tests/unit/`, `tests/e2e/`, `tests/hosts/`    | `bun test` suites, Playwright specs (`*.e2e.ts`), install harness (below).                                                                                |
| `skills/`                                      | Our own agent skills (`okui`, `okui-component`, `okui-showcase`, `perf-review`, `perf-bench`): the source, edited here, installed into the agent folders. |
| `.agents/skills/`, `.claude/skills/`           | Installed skills, third-party and ours (CLI output, see "Agent skills"). Not edited.                                                                      |
| `skills-lock.json`                             | Skills CLI lock file: source, commit and hash of each installed skill.                                                                                    |

`public/r/` is git-ignored: it is derived from `registry.json` and `registry/`, so committing it would add generated diffs and stale-output risk to every PR. `bun run build` runs `registry:build` first, so every deploy and CI run produces it fresh.

## Toolchain

Bun only: `bun install`, `bun run`, `bunx`. No npm, pnpm or yarn in scripts, CI or contributor docs. The one exception is the product docs: the install tabs on the docs site show bun, npm, pnpm and yarn for people who use OKUI. That is how they install it, not how this repo is built. Lockfile: `bun.lock`. The Bun version is pinned in `package.json` (`packageManager`), in `.github/workflows/ci.yml` and as the `BUN_VERSION` default in `Dockerfile`; change all three together. The release workflows read it from `package.json`.

TypeScript strict, oxlint, oxfmt, `bun test`, Playwright with axe.

| Script                   | What it does                                                                                                                                                    | Used by                                                    |
| ------------------------ | --------------------------------------------------------------------------------------------------------------------------------------------------------------- | ---------------------------------------------------------- |
| `bun run dev`            | Next dev server                                                                                                                                                 | Playwright, humans                                         |
| `bun run build`          | `registry:build` then `next build`                                                                                                                              | CI                                                         |
| `bun run typecheck`      | `tsc --noEmit`                                                                                                                                                  | `verify`                                                   |
| `bun run lint`           | oxlint                                                                                                                                                          | `verify`                                                   |
| `bun run format`         | oxfmt, writes files                                                                                                                                             | humans                                                     |
| `bun run format:check`   | oxfmt `--check`                                                                                                                                                 | `verify`                                                   |
| `bun run test`           | `bun test ./tests/unit`                                                                                                                                         | `verify`                                                   |
| `bun run test:hosts`     | Install harness: generates Next hosts, installs the items, builds them; CI runs one group of hosts per job                                                      | CI jobs `hosts (<hosts>)`, gated by `hosts` (not required) |
| `bun run test:e2e`       | Playwright with axe (builds and starts the production server); a PR runs only the specs its change needs                                                        | CI jobs `e2e (<specs>)`, gated by `e2e` (not required)     |
| `bun run report:js`      | Gzip size of the scripts each built page loads (run after `build`)                                                                                              | humans                                                     |
| `bun run report:size`    | Size report of `PERF.md` (run after `registry:build`; `--base <ref>` compares)                                                                                  | humans, a step of CI job `verify` (report only)            |
| `bun run registry:sync`  | Copies the foundation CSS into `registry.json`, pins its dependencies to `package.json`, and writes every theme item and `theme-neutral.css` from the generator | humans, after editing a style or the generator             |
| `bun run icons:sync`     | Writes `registry/okui/lib/icons/` from `icons/source` for the names in `scripts/icons-list.ts`                                                                  | humans, after using a new icon or changing a drawing       |
| `bun run colors:sync`    | Writes `app/_lib/tailwind-colors.ts` from Tailwind's `theme.css`                                                                                                | humans, after a Tailwind upgrade                           |
| `bun run examples:sync`  | Writes `content/examples/<item>/index.ts`, the list pages load from                                                                                             | humans, after adding examples                              |
| `bun run registry:build` | `shadcn build`, then `scripts/icons-registry.ts` adds the icon items, into `public/r/`                                                                          | `verify`, `build`                                          |
| `bun run verify`         | typecheck, lint, format:check, test, registry:build                                                                                                             | CI                                                         |

### CI runs what a change affects

| Run                                                      | What runs                                              |
| -------------------------------------------------------- | ------------------------------------------------------ |
| Pull request                                             | `verify`, plus the specs, axe pages and hosts it needs |
| Push to `main`                                           | `verify` only                                          |
| Nightly on `main`, by hand, and Release (before the tag) | everything: every e2e group and every host             |
| Pull request that changes a framework dependency         | everything                                             |

A framework dependency is `next`, `react`, `react-dom`, `playwright`, `@playwright/test`, `tailwindcss`, `@tailwindcss/*`, `motion` or `@ui-sdk/*`. So a break outside what a PR picked shows up the next night, or at the latest when a release is asked for.

The job `changes` plans a PR with `scripts/ci/plan.ts`. It diffs the merge commit Actions checks out against its first parent (the base) with plain git, no API and no token, and reads files of both sides. Its job summary lists each changed file, the rule that matched and what it runs, and the jobs; read it to see why something was skipped. Run it locally with `bun scripts/ci/plan.ts --base origin/main` or `bun scripts/ci/plan.ts <file>...`. It must run without `bun install`, so it imports no package.

A PR's plan is the union over its files. The rules are `RULES` in `scripts/ci/plan.ts`; the first match wins:

- **A component** (`registry/okui/components/<name>.tsx`): its own specs (`COMPONENT_SPECS`) and axe on its docs pages, both languages and themes. Components that use it are not planned. No hosts: hosts install every item into one project, and the nightly and release runs do that.
- **Docs pages and examples:** a component page or an example runs the specs of the page's item and axe on that page (an example, on the pages that show it). The home page, foundation and other docs pages run `site` and axe on them; the Create, Colors and Icons pages their own specs. The changelog runs `site` and axe on it when it changes alone, and nothing beside a component change.
- **`registry/okui/lib` and `hooks`:** read from the import graph. Used by at most 10 components (`WIDE_USE`): their specs and pages. Used by more, or by none: the smoke set.
- **The smoke set** (`SMOKE` in `scripts/ci/groups.ts`, which says why each is in it): one spec per family, `geometry`, and axe on a few pages. It also runs for `styles/`, the workflows, `scripts/ci/`, test and build config, and e2e helpers.
- **`registry.json`:** compared item by item. A changed item runs its components; hosts run only when what `shadcn add` installs changes (files, dependencies, registry dependencies, CSS, a new or removed item), not its words.
- **`package.json` and `bun.lock`:** compared by content. Version, scripts and metadata: `verify`. A dependency: what imports it. A framework one: everything. A lock change that moves no direct dependency: the smoke set.
- **Hosts** otherwise run only for `tests/hosts/`, the registry build (`scripts/icons-*.ts`, the `registry:build` script) and the init item (`app/_lib/preset-item.ts`).
- **`scripts/`:** only what reads the script. **`verify` only:** `docs/`, root `*.md`, agent skills, `.github/` outside `workflows/`, `tests/unit/`, lint and deploy config.

Every tracked file matches a rule: `tests/unit/ci-plan.test.ts` fails on one that does not, so the PR that adds a new kind of path adds its rule (and a fixture). Confirm what reads it first.

A PR's specs are packed into as few jobs as hold them, at most `JOB_SECONDS` of recorded test time each (`SPEC_SECONDS`, `PAGE_SECONDS`), named by content (`e2e (badge, axe /docs/components/badge)`). `geometry` keeps two shards, and the whole a11y spec its eight. The a11y spec takes its pages from `OKUI_A11Y_PAGES` (locale-free paths, space-separated); unset, it runs every test. The full run uses `E2E_GROUPS` as they are, one job per group or shard (`e2e (a11y 1/8)`).

The e2e jobs of a run share one site build. With two or more planned, the job `site-build` runs `bun run build` and uploads `.next` (without its cache and the `standalone` copy) and `public/r` as the artifact `site-build`, kept for one day; each e2e job unpacks it and Playwright only starts it (`OKUI_E2E_PREBUILT=on`, which stops with an error when no build is there and never builds). One planned job builds for itself, and none builds nothing: the planner's output `site-build-run` says which. `site-build` runs in the same container and workspace path as the e2e jobs, through the YAML anchors both use. `verify` keeps its own build, so the required check does not wait for it. To re-run only failed jobs after the artifact expired, re-run all jobs instead.

The gates `verify`, `e2e` and `hosts` keep their names and report on every run. `e2e` and `hosts` pass when every planned job passed or nothing was planned, and fail on a failed or cancelled job (`site-build` counts for `e2e`) or when `changes` failed. Required checks are set in the repository rulesets, not here.

The `site-build` and `e2e-group` jobs run inside the official Playwright image (`container:` in `ci.yml`, `mcr.microsoft.com/playwright:v<version>-resolute`), so no browser is downloaded and no system package installed. The tag's version is the `@playwright/test` of `bun.lock`: an upgrade changes both, and `tests/unit/ci-groups.test.ts` fails otherwise. In the image, the job runs as the runner's user (`--user 1001`) with `--ipc=host`; Bun comes from its npm package with `curl` and `tar` (no `unzip` there for `setup-bun`), at the version in `packageManager`; there is no `jq`, so the job summary is `scripts/ci/e2e-summary.ts`. The system fonts are the image's, not the runner's. `hosts` jobs install no browser and run on the runner.

The data is in `scripts/ci/groups.ts`, read by the planner and the tests. To add things:

- A new `tests/e2e/*.e2e.ts`: add it to one group in `E2E_GROUPS` and give it a time in `SPEC_SECONDS`. A group that holds a spec using the dev server (port 3100) sets `dev: "on"`; the others set `"off"`, which sets `OKUI_E2E_DEV_SERVER=off` so Playwright does not start it.
- A new host in `tests/hosts/lib/hosts.ts`: add it to one group in `HOSTS_GROUPS`.
- A new component file in `registry/okui/components/`: add it to `COMPONENT_SPECS` with its own specs (the spec with its name, or the specs that exist to test it), or `[]` when it has none; it then needs a docs page axe can check. A new lab page in `app/lab/<page>/`: add it to `LAB_SPECS` with the specs that open it.
- A new slow docs page: give it a time in `PAGE_SECONDS`.

`tests/unit/ci-groups.test.ts` and `tests/unit/ci-plan.test.ts` (part of `verify`) fail when a spec or host is in no group or in two, a spec has no time, `dev` does not match the specs that use port 3100, a component or lab page is unmapped, a mapped spec does not exist, a component with a spec of its own name is not mapped to it, a lab page map misses a spec that opens the page, the planner reads a docs page differently from the site, a tracked file matches no rule, and on the planner fixtures.

Run `bun run verify` before every push. Tool scripts use `bun --bun` so they run on the Bun runtime, not Node. If a tool only works on Node, say so in the PR and propose the fallback; do not switch silently.

## Language

English only in code, docs and commits. Arabic appears only inside product strings and the AR docs pages.

## Licensing

- Every shipped source file starts with `// SPDX-License-Identifier: Apache-2.0`.
- A file adapted from MIT code also keeps the original copyright and permission notice.
- `NOTICE` lists the sources: shadcn/ui, UI SDK, motion. Add a line there in the same PR that first uses a source.
- Do not change `LICENSE`.

## Code rules for shipped source (`registry/okui/**`)

- Logical CSS only. Forbidden: `left`, `right`, `ml-`, `mr-`, `pl-`, `pr-`, `text-left`, `text-right`, `rounded-l`, `rounded-r`, `border-l`, `border-r`. Use `start`/`end`, `ms-`, `me-`, `ps-`, `pe-`, `text-start`, `text-end`, `rounded-s`, `rounded-e`, `border-s`, `border-e`.
- Strings come from `lib/okui/messages.ts` (`ar`, `en`), never inline English.
- Icons: shipped code uses OKUI icons only (`icons/source`); `Icon` also takes a user's own element. A module in `lib/okui/icons/` is generated: add its name to `scripts/icons-list.ts`, run `bun run icons:sync`, then `bun run registry:sync`. Never edit one by hand. `registry:sync` makes each item depend on the icons its files import (`@okui/icon-<name>`); do not write those dependencies yourself.
- UI SDK is pinned to an exact version.
- **Semantic fields.** Shared implementation, independent public APIs, selective composition. `Input` stays the one-line primitive. `EmailInput`, `SearchInput` and `UrlInput` are dedicated APIs. `PasswordField` is compound. `InputGroupContext` groups them. Internals are flat and acyclic: `lib/okui/input-core.ts` then `input-context`, `input-control`, `input-suggest` and `input-group`. Native `onSelect` is the HTML event; a trigger choice uses `onTriggerSelect`.
- **Looks.** OKUI has one flat style. A text field has two looks, `soft` (a fill with no edge, the default) and `bare` (no box), and `focusRing` (off by default), with the same names on every field (Input, EmailInput, SearchInput, UrlInput, PasswordField, Textarea, Select, date and time inputs, Date picker, Code input, Input group, Tag input, Mention input, File Dropzone). They are resolved by `useFieldLook` in `hooks/okui/use-field-look.tsx`: the field's own prop, then the nearest `FieldLookProvider`, then `DEFAULT_LOOK` (`lib/okui/look.ts`, which a preset writes). `tests/unit/field-look.test.tsx` lists the fields; a new field goes in that list. No rule may read a look from an ancestor (`tests/unit/look-instance.test.tsx`). There is no `outline` look, variant or border anywhere: a stored, cookied or coded `outline` is refused, not mapped.
- **Focus.** Every text field shows a keyboard focus mark of at least 3:1 in both looks, from `FIELD_FOCUS` in `lib/okui/look-maps.ts` (`self`, `within`, `part` or `editor`, by where the focus lands), read through `fieldFocus()` in `lib/okui/control.ts`, never `FIELD_FOCUS` directly; `focusRing` only adds the soft halo and never turns the mark off (D82). A field answers in steps of its fill (rest, hover, focus), never with a border, and the mark is for focus moved by keyboard: a click shows the fill alone (`--ok-field-mark`, set through `data-ok-pointer` on `<html>`). Every other control (Button, Toggle, Switch, Checkbox, Radio, Segmented, Calendar, menu items) draws its always-on mark from `CONTROL_FOCUS`, `CONTROL_FOCUS_INSET` or `CARD_FOCUS` in the same file; `ok-focus-ring` stays for plain elements outside those. Under more contrast a 1px mark is 2px in a color close to the text (`contrast-more:` classes beside it, held by `tests/unit/field-focus.test.tsx`), and what turns the ring red for an invalid value also sets `--ok-mark-share:100%`. A `bare` text field has no box in any state (no edge, fill, radius, side padding or shadow; `forced-colors` gives it a border): while it has the focus it shows the caret alone, and `focusLine` (bare only) adds a line under the text where the place does not show that the text is editable (`docs/design-system.md`, "Bare text fields"). A new field reads `fieldFocus()` and is added to `tests/unit/field-focus.test.tsx`.
- **Flat rules.** No borders (high contrast mode gets one back); controls have no shadows or rings of any kind; a raised surface (a card, a calendar, a chart panel) is set off by `shadow-md` in place of an edge; what floats (a menu, a list, a toast) is told by its fill: the lightest layer, white in light and a step off the card's fill in the dark, never a gray one (`POPUP_LOOK` for the list of a field); toasts behind in a stack are told apart by steps of fill; a fill tells variants apart, and no component has an outline variant; a press washes deeper than a hover (`--ok-press-overlay` over `--ok-hover-overlay`, `--ok-press-quiet` over `--ok-hover-quiet` on a pale fill, where on a dark page the press steps back from the hover instead of going past it, and the destructive tint does the same there); every size of a control has the one radius (`--ok-radius-control`). Checkbox and Radio: the box is a flat fill (`bg-foreground/45`, 3:1 on the surface in both modes) with a transparent border, and the edge comes back under more contrast. Toggle off is quiet ink and on is full ink on a fill, every fill a wash of the text color, with an edge only under more contrast or forced colors. Toolbar has no `variant` for its controls, and its box is `soft` or `bare`. Badge (with its animated content), Avatar, Kbd, Alert, Announcement Bar, Marker and Meter have no `look` and no border, and what says a status in them (neutral, info, success, warning, destructive) is one recipe in `lib/tone.ts`, a soft fill (a step of `--ok-fill-*` with the tone as ink) or a solid one (the role with its foreground), built from roles and fill steps with no `color-mix()`. On a card's footer a quiet action is `ghost` (a `default` Toggle), not a filled one, and the footer is a band of a step off the card's fill, not a line.
- No registry file path or target may contain `components/ui/` (enforced by `tests/unit/registry.test.ts`).

## Design system

The design rules for shipped source (tokens, the control ladder, rows, type, fills, surfaces, shadows, states, motion, layers) are written in `docs/design-system.md`: the reference for what `foundation.css` declares, and the 15 rules every file in `registry/okui/**` follows. Read it before writing or restyling a component.

Four ratchet tests hold the rules against today's code without failing on it: `tests/unit/arbitrary-values.test.ts`, `scale.test.ts`, `token-coverage.test.ts` and `component-tokens.test.ts`. Each has an `ALLOWED` list (file, rule, count, reason) that matches the code as it is: a use that is not in it fails, and an entry whose count dropped fails until it is lowered, so the lists only shrink. Fix the use; never add to a list to get a new one through. A component that moves onto the tokens lowers or deletes its entries in the same PR. Their readers are `tests/unit/helpers/{classes,design-rules,tokens}.ts`; the physical-class lint reads through the same class reader.

## Agent skills

Installed with the skills CLI (`bunx skills@latest add ...`) for Claude Code, Cursor and Codex. The real files live in `.agents/skills/<name>/` (read directly by Cursor and Codex); `.claude/skills/<name>` is a symlink to them, so there is one copy. `skills-lock.json` pins the upstream commit and hash. Never edit installed skills; refresh a third-party one with `bunx skills@latest update`, and ours by editing `skills/` and installing again (below).

| Skill            | Source                  | Use it when                                                                                                                  |
| ---------------- | ----------------------- | ---------------------------------------------------------------------------------------------------------------------------- |
| `ui-sdk`         | `vercel-labs/ui`        | Any work on UI SDK parts, behaviors, rendering, RTL, keyboard/focus/ARIA tests, agent tools.                                 |
| `shadcn`         | `shadcn/ui`             | Authoring registry items, `registry.json`, shadcn CLI usage, or checking how a shadcn component is composed.                 |
| `okui`           | `skills/okui`           | Using OKUI in a project: the `@okui` registry, `init` and presets, the looks, RTL, messages, icons, the docs and `llms.txt`. |
| `okui-component` | `skills/okui-component` | Adding or changing a component in this repo: the order of steps and the traps, pointing here for each rule.                  |
| `okui-showcase`  | `skills/okui-showcase`  | Redesigning or polishing a component's page and examples: the bar the Float Button page set.                                 |
| `perf-review`    | `skills/perf-review`    | Reviewing a change for its size cost: dependencies, imports, registry chains, icons.                                         |
| `perf-bench`     | `skills/perf-bench`     | Running the size report, reading it, and what a PR body says about it.                                                       |

Our own skills live in `skills/`, which is the only place to edit them. After a change, install them again with the command in `skills/README.md`, and commit the copies and `skills-lock.json` with it. They add no rule to this file: they give the order of steps and the traps, and point here for each rule. Change a rule here, then check the skills still say the same.

UI SDK work: before writing code, read `node_modules/@ui-sdk/core/skills/ui-sdk/SKILL.md` and `node_modules/@ui-sdk/react/docs/{llms.txt,core.md,rendering.md}`. They match the pinned version, so they win over the committed copy of the `ui-sdk` skill and over online docs. These paths are available after UI SDK is installed in P01. Until then the committed copies are the only reference. The committed copies are refreshed in the same PR as any UI SDK upgrade.

OKUI rules win over the `shadcn` skill wherever they differ:

- Components install to `components/okui/`, never `components/ui/`. Ignore `components/ui` paths, `@/components/ui/...` imports and `aliases.ui` examples in the skill.
- No Radix or Base UI patterns (Radix or Base UI imports, `asChild`). Behavior comes from UI SDK parts; where the skill describes `render` for `ui-sdk` projects, the installed UI SDK docs decide.
- Logical CSS only (see the forbidden list above).
- Strings come from `lib/okui/messages.ts`, never inline English.
- Run the shadcn CLI with `bunx --bun shadcn@latest`, never `npx` or `pnpm dlx`, even where the skill says so. This repo is a registry source, not a consumer project, so the skill's project-context commands (`shadcn info`) have no `components.json` to read here.

## Init and presets

`shadcn init` can set a project up for OKUI. Both forms go through a registry item of type `registry:base` (`extends: "none"`, so the CLI does not install shadcn's own style):

- `init` is the static item `/r/init.json`, also served at the short address `/init` (a rewrite in `next.config.ts`, the one the commands show), written into `registry.json` by `bun run registry:sync` from `presetItem(DEFAULT_PRESET, { withLook: false })` (`app/_lib/preset-item.ts`). It depends on `utils` (the shadcn `cn`, the one shipped file allowed to import `clsx` and `tailwind-merge`), `foundation`, `font-estedad` and `theme-neutral`, and sets `config` (the `@okui` registry; it names no icon library) and the printed `docs`.
- A preset is `/r/preset/<code>.json` (`app/r/preset/[code]/route.ts`), the same item built from a code and refused with 400 when the code is invalid. The CLI cannot take a bare third-party code, so the command is `init --preset <that URL>`; `@okui/init` does not resolve on a fresh project because `@okui` is not in shadcn's index.
- The code is `app/_lib/preset-code.ts`: a version digit, a mixed-radix number, an optional tint and color part, a check character. There is one version: a code of any other, the old `2` included, is refused. The tables of `V1` are frozen: a new option is a new version, and `tests/unit/preset-code.test.ts` compares the tables with the Preview settings sheet so a change there fails until a version is added.
- There are two shapes, `sharp` and `rounded`. The largest radius is `max`, where a control is fully round and surfaces stop short of it (foundation.css). `pill` was a shape: its digit in the frozen `V1.shape` table now means rounded at `max`, and a stored `pill` setting reads the same way.
- A preset holds the look only: shape, radius, variant, focus ring, base and accent. Color mode and direction are controls of the Preview settings, not part of a preset: new codes carry 0 in their digits, older codes decode with them ignored, and Reset and Shuffle leave them alone.
- Shape and radius go in the item's `css` field, never in `cssVars`: the CLI copies every `cssVars` key into `@theme inline` as `--key: var(--key)`. The default look of the fields is `lib/okui/look.ts` (`DEFAULT_LOOK`, read by `useFieldLook`); a preset overwrites it.
- The item sets no `aliases`: the files carry explicit targets, and a project's own alias prefix is not known.
- The Preview settings sheet encodes, copies and loads codes (`preset-share.tsx`); its strings are in `messages.ts`.
- `init` replaces what `shadcn init` chose (`--force` rebuilds components.json from the CLI's defaults, so the style and menu settings reset), so the docs send a project that already ran `shadcn init` to `shadcn registry add "@okui=<template>"` instead. The short form `init @okui/init` resolves only when `@okui` is in `components.json`, `package.json` or shadcn's registry directory; it is not listed there, so the docs use the item's address.
- The install harness has `init-fresh`, `init-src` and `init-shadcn` hosts (`INITS` in `tests/hosts/lib/hosts.ts`; the last runs over a project that ran `shadcn init`), in the CI hosts groups. They check that running init twice changes nothing but the order of CSS lines. After editing the codec or the item, run `bun run registry:sync`.

## Install harness

`bun run test:hosts` builds the registry, serves `public/r` from the test process, generates Next hosts (fresh, default base, UI SDK base, Radix, each with and without `src/`, plus alias probes) into `tests/hosts/.work/` (git-ignored), runs `bunx --bun shadcn@latest add <local url>` per item, and builds each host with `bun --bun run build`. It needs network access for npm and the shadcn registry, and takes minutes. A host must declare `"@okui": "<registry>/{name}.json"` under `registries` in `components.json`, because `icon` depends on `@okui/foundation`; the harness does the same.

Helpers: `lib/registry.ts` serves, `lib/hosts.ts` generates and installs, `lib/inspect.ts` snapshots and diffs files and CSS, `hosts.test.ts` holds every assertion. Env: `OKUI_HOSTS_ONLY=fresh,shadcn-base` runs a subset, `OKUI_HOSTS_CONCURRENCY` sets parallel hosts, `OKUI_HOSTS_SHADCN` and `OKUI_HOSTS_CREATE_NEXT_APP` pin tool versions (default `latest`).

## Font

`registry/okui/styles/font-estedad.css` is the one place the Estedad `@font-face` rules and their `ascent-override` / `descent-override` live: `app/globals.css` imports it, the registry item `font-estedad` ships it (to `styles/okui/font-estedad.css`, with `public/fonts/OFL.txt` at the project root through `~/`) and `tests/unit/font-metrics.test.ts` reads it. A registry file is text (`shadcn build` reads it as UTF-8), so the woff2 files cannot be in the item: `init` and the item print the one `curl` step that copies them from `ui.omqkhafi.dev/fonts` into the project's `public/fonts`, and the docs (Installation, #font) cover it, the `next/font/local` form and the note for another font. Estedad is two families of the same files, "Estedad" and "Estedad AR", picked by the element's `lang` (the rule, the bands and the tolerance are in `docs/design-system.md`, "Where text is centered"); a component whose content is only figures takes `ok-figures`. Change a number there with `tests/unit/font-metrics.test.ts` and `tests/e2e/geometry.e2e.ts`.

## Themes

Themes are generated, not hand-written. `app/_lib/theme-gen.ts` builds a theme from a base (Tailwind's neutral and its tinted grays, or a tint of your own) and an accent (a Tailwind color or your own): each role keeps the lightness it has in the neutral theme, takes chroma and hue from the base, and is nudged until text has 4.5:1 and the ring and `border-strong` 3:1. The registry holds nine base items (`theme-<name>`, the full token set) and seventeen accent items (`theme-accent-<name>`, only the eleven tokens an accent owns, so a base then an accent equals what the generator shows). `registry/okui/styles/theme-neutral.css` is the generator's neutral output, which `app/globals.css` imports; `tests/unit/theme-gen.test.ts` checks the file, every base with every accent, and colors of your own. A choice that is not a preset is served by the route `app/r/theme/route.ts` from a query. Change a role in the generator, then run `bun run registry:sync`; never edit a theme item or `theme-neutral.css` by hand.

## Icon items and the Icons page

- Every icon is a registry item (`@okui/icon-<name>`) and so is every subcategory (`@okui/icons-<id>`). They are built into `public/r/` by `scripts/icons-registry.ts` and are not in `registry.json` or the repository: they follow from `icons/source`, and committing them would add some 1,700 files that change with every redraw. Their names and file layout are in `app/_lib/icon-items.ts`.
- An icon is listed in one subcategory. A category may also name icons of other categories in `related` (in `categories.json`): the page shows them as a last group when that category is chosen, and no registry item holds them.
- `/<locale>/icons` is an app page like Colors (`app/_components/icons/`, words in `content/<locale>/icons.mdx`). It loads the set as data from the static `/icons.json`, so no drawing is in a page's scripts, and draws only the rows near the window. `app/_lib/icons-view.ts` holds what is not markup (search, the address, the code and the SVG), and the lab page shares it. The page draws the set and nothing under it; installing one icon or a group (`<IconGroups />`) is written in `content/<locale>/docs/foundation/icons.mdx`.

## Agent operability

Rules for shipped components so that agents can drive them:

- Interactive controls stay on UI SDK parts. No hand-rolled clickable `div`s.
- Every interactive control has an accessible name.
- Links are rendered through `Button`.
- Destructive actions carry `data-agent-confirm`, with its text from `messages.confirmByPerson`.

`tests/unit/agent-contract.test.ts` enforces these on `registry/okui/components/**`. It reads the JSX statically, so its header says what each check proves and what it cannot. A component that fails is fixed, not added to `ALLOWED`; that list holds the known violations with a reason each and can only shrink (an entry whose file no longer violates fails the test).

## AEO layer (docs site)

How the docs are read by answer engines and by coding agents. All of it is generated at build time from `content/`; nothing is written per page.

- `app/_lib/site.ts` holds the base URL (`https://ui.omqkhafi.dev`), the name, the description and `SAME_AS`. Everything below reads it. `SAME_AS` holds only what is certain; the owner adds other profiles by hand.
- Markdown twins: `/<locale>/<path>.md` (`/en/docs/components/button.md`, `/en.md`), and `Accept: text/markdown` on the page URL. `app/_lib/markdown.ts` is the only converter, shared with "Copy page". `next.config.ts` rewrites the suffix and `proxy.ts` rewrites by Accept, both to the static route `app/twin/`. Paths with an extension still skip the proxy. Negotiation by Accept is best effort for shared caches: Next keeps `Vary: Accept` on the Markdown response but drops it from prerendered HTML, so the `.md` URL and the `<link rel="alternate" type="text/markdown">` are the dependable channel.
- `app/_lib/llms.ts` builds `/llms.txt`, `/<locale>/llms.txt` and the `llms-full.txt` files. A page with an `item` gets its install token and command on its line.
- `app/_lib/jsonld.ts` builds the JSON-LD: WebSite and Organization on the home page, BreadcrumbList and TechArticle on every other page, FAQPage when the page has a FAQ.
- A component page reads in the order of use: Usage, the examples (realistic, mostly inside a `Card`, with its actions in `CardFooter`), Accessibility, RTL, API reference, FAQ. The template draws the frontmatter `example` at the top, so the body does not show it again. The Button family, Toggle and Confirm Button pages follow this; move another page when its component is reviewed.
- A page may end with `## FAQ {/* #faq */}`: each `###` is a question and the text under it the answer, with no components. It renders as plain headings and feeds the JSON-LD (`app/_lib/faq.ts`). Do not put inline code in a question.
- A page's frontmatter `description` is its one-sentence definition. It is the meta description, the `llms.txt` line and the `TechArticle` description, and `tests/unit/aeo.test.ts` fails with the page name when it is missing or is more than one sentence.
- `app/_lib/crawlers.ts` is the one list of crawlers `robots.txt` names. `/lab/` is disallowed.
- `tests/support/aeo.ts` lists the library names no generated file may contain. Radix and Base UI are not in it, so a page may say OKUI is not built on them.
- A page can sit below another in the sidebar: give it `parent: /docs/components/input` in its frontmatter (a `kind: doc` page, in a folder named like the parent, such as `content/en/docs/components/input/search.mdx`). The sidebar always lists it under the parent, and reading order puts it right after it. Input's types and its Input Group, and Button's icon, stateful, group, float, toggle and toolbar pages, are pages of this kind. Foundation is a hub of this kind: its page shows every page below it as a card, in groups (`<ObjectCards to="…" />`, icons in `app/_components/mdx/object-cards.tsx`), and `tests/unit/site.test.ts` fails when a page below it is missing from the cards or listed twice. A new page below Foundation goes in a group there, with an icon, and its `order` places it in the sidebar. Such a page may add `nav: Icon` in its frontmatter, a shorter name for the sidebar that drops the word the parent already says; its title stays the heading and the search result.
- Every docs page lives under `/docs` (`content/<locale>/docs/`, `/en/docs/components/button`); only the home page is outside it. The addresses from before the move (`/en/components/button`, `/en/installation`, their `.md` twins) are permanent redirects in `next.config.ts`; a new top-level docs section needs no redirect.
- Create (`/<locale>/create`) and Colors (`/<locale>/colors`) are app pages, not docs pages: their routes are `app/<locale>/create/` and `app/<locale>/colors/`, and their words live in `content/<locale>/create.mdx` and `colors.mdx` with `kind: app`. That kind lists the page in the sitemap, search, `llms.txt`, JSON-LD (FAQ included) and its Markdown twin, and keeps it out of the sidebar and the reading order. The Colors page draws the MDX body itself, with its own `ColorFormat` and `ColorPalettes`, so a new colors section is written in the MDX. Create draws its MDX body under the tool, so the FAQ in its structured data is on the page. Their old docs addresses (`/docs/themes/generator`, `/docs/themes/colors`) are redirects in `next.config.ts`.
- A new docs page needs no AEO work: it gets its twin, its `llms.txt` line, its JSON-LD, its hreflang links and its sitemap entry from the content.

## Site performance

What keeps the docs site fast, so a change does not undo it.

- Every docs page and the home page are one route (`app/<locale>/[[...slug]]`), so a client component imported by a server component in that graph lands in the script list of every page. A client component that only some pages draw (a lab, a generator, the home hero, the home wall) is loaded through a client file that calls `next/dynamic` (`app/_components/mdx/lazy-labs.tsx`, `app/_components/home/wall-lazy.tsx`). It still renders on the server. The hero is its own chunk, so the claim can show while the wall of scenes is still loading. Check with `bun run build && bun run report:js` (the same list for every page is expected; compare the totals).
- Links on the site are `IntentLink` (`app/_components/layout/intent-link.tsx`), which prefetches on pointer, focus or touch and never when scrolled into view. The sidebar lists every page, and the default prefetch fetched the full data of a screenful of them on each page view.
- The sidebar element is made once per page and passed to both the column and the header's drawer (`nav` on `SiteFrame`), so it is serialized once.
- In development `getPages` is cached against file modification times (`app/_lib/content.ts`); a page asks for the list many times, and parsing every MDX file on each call made a request take half a minute. Do not read `content/` per call.

## Look on first paint

The docs site lets a reader change the look at runtime, and the field variant and the focus ring reach every component as a class string chosen in JavaScript (`useFieldLook`), so the static HTML cannot be drawn in the stored look by CSS. The server draws it instead, with no per-component work.

- `app/_lib/look-cookie.ts`: the first-party cookie `ok-look` (`soft.1`: variant, focus ring), written by `setPreviewSettings` and by the head script (`preview-init.ts`) for a reader who only has localStorage. The default look is never a cookie value.
- `proxy.ts` rewrites the home page and `/docs/**` of a request that carries a valid cookie to `/<locale>/~soft-1/...`, the same `[[...slug]]` page with the look as its first segment. `ContentRoute` strips it, wraps the page in `ServerLook` (`app/_lib/server-look.tsx`: the look provider and the server snapshot of `usePreviewSettings` follow the cookie while React hydrates) and starts it with `servedScript`. Those pages are generated on demand and cached (`dynamicParams`), not at build: the build, its output and the default pages are unchanged. Create, Colors, Markdown twins and requests without a cookie (crawlers) are never rewritten.
- Next drops `Vary` and our `Cache-Control` from prerendered responses, so a CDN in front of the site must bypass its cache for requests with an `ok-look` cookie.
- Shape, radius, colors, mode and direction stay CSS and attributes (`data-pv` markers, the body script). The placeholder machinery (`data-pv-stale`, `.stage-loading`, the rolling line, the 4 s reveal) is now only the fallback for a reader whose page was drawn in another look than the stored one (no cookie yet, a cookie that disagrees, cookies blocked) and for custom colors whose sheet is not cached yet.
- A new component needs nothing: `tests/e2e/site.e2e.ts` ("the stored look on the first paint") compares whole subtrees.

## Pull requests

- Branch from `main`; never commit on `main`.
- Title: `type(scope): summary`. Types: feat, fix, perf, docs, test, chore, refactor, security. Squash merges.
- Labels: one `type:` label matching the title, plus `area:` and optionally `needs:` labels.
- One theme per PR. Docs and decision lines are part of the step.
- Size and speed are measured and reported in the PR, never used as a failing gate. What is measured and the budgets are in `PERF.md`; OKUI runs no timing benchmarks until a real problem shows.
- `.github/workflows/pr-metadata.yml` checks title and type label from the event payload only; it must never check out PR code.

## Releases

Production (`ui.omqkhafi.dev`) runs on our own server (Hetzner, with Dokploy) from the image `ghcr.io/omqkhafi/okui-site`, and changes only on a release. GitHub Actions builds the image; the server only pulls and runs it. A merge to `main` publishes nothing, and pull requests get no preview.

1. In a PR, set `version` in `package.json` (X.Y.Z, no prerelease for now) and add its entry under `## X.Y.Z` in `content/en/docs/changelog.mdx` and `content/ar/docs/changelog.mdx`. Merge it.
2. Run the **Release** workflow (`.github/workflows/release.yml`) on `main` with that version. `scripts/release.ts` refuses it, before anything is created, when the version is not `package.json`'s, a changelog entry is missing, or the tag `vX.Y.Z` exists. It then needs a successful full run of CI on that exact commit (verify, the build, all e2e, all hosts): if the newest finished nightly or manual run on it passed, that counts; otherwise Release calls `ci.yml` itself and waits. Only then it creates the tag and a GitHub Release with the English entry as its body.
3. **Deploy site** (`.github/workflows/deploy-site.yml`) runs after it: it builds the image of the tagged commit, pushes it to GHCR as `:<version>` and `:latest`, asks Dokploy to run `:latest`, and waits up to 12 minutes for the home page to show the version (the `data-okui-version` attribute of the hero). Run it by hand with a `v*` tag to redeploy or roll back. While the repository variable `DOKPLOY_APP_ID` is unset, it only pushes the image. The deploy also needs the variable `DOKPLOY_URL` and the secret `DOKPLOY_API_KEY`.

No CDN caches pages in front of the site: a page is drawn by the `ok-look` cookie (see "Look on first paint"). Nothing pushes the branch `release` any more. `vercel.json` stays until the Vercel project is deleted: it stops Vercel from building `main`.

## Claude Code Cloud

`gh pr create/list/merge` and `gh issue create` fail there. Use `gh api` (REST) or the GitHub tools instead, for example `gh api repos/omqkhafi/okui/pulls -f title=... -f head=... -f base=main`.
