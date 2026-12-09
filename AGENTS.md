# AGENTS.md

Rules for every agent and contributor working in this repository. `CLAUDE.md` only points here.

## What OKUI is

A UI library for the OK (Omq Khafi) family: shadcn-compatible components on the UI SDK behavior base, Arabic-first with full RTL, a light/dark achromatic theme, and future sound support.

It is consumed only through a shadcn registry served at `ui.omqkhafi.dev`. Nothing is published to npm.

Components install into the user's project at `components/okui/<name>.tsx`, never `components/ui/`. Library code goes to `lib/okui/`, hooks to `hooks/okui/`.

## Layout

One Next.js app (App Router, run on Bun) that is both the docs site and the registry host. No monorepo.

| Path                                           | Purpose                                                                           |
| ---------------------------------------------- | --------------------------------------------------------------------------------- |
| `registry.json`                                | Registry index (shadcn schema). Valid with zero items.                            |
| `registry/okui/{components,lib,hooks,styles}/` | Shipped source. Everything here is distributed to users.                          |
| `public/r/`                                    | Built registry output. Generated, git-ignored (see below).                        |
| `app/`                                         | The Next.js app (docs site + registry host).                                      |
| `content/<locale>/`, `content/examples/`       | Docs pages as MDX (`en`, `ar`, same structure) and live example TSX files.        |
| `docs/`                                        | Design documents. Do not edit unless the step says so.                            |
| `scripts/`, `scripts/ci/`                      | Repo tooling run by Bun (`registry:sync`); `scripts/ci/` plans CI. Never shipped. |
| `tests/unit/`, `tests/e2e/`, `tests/hosts/`    | `bun test` suites, Playwright specs (`*.e2e.ts`), install harness (below).        |
| `skills/`                                      | Our own agent skills (`okui`, `okui-component`), added in later steps.            |
| `.agents/skills/`, `.claude/skills/`           | Installed third-party skills (CLI output, see "Agent skills"). Not edited.        |
| `skills-lock.json`                             | Skills CLI lock file: source, commit and hash of each installed skill.            |

`public/r/` is git-ignored: it is derived from `registry.json` and `registry/`, so committing it would add generated diffs and stale-output risk to every PR. `bun run build` runs `registry:build` first, so every deploy and CI run produces it fresh.

## Toolchain

Bun only: `bun install`, `bun run`, `bunx`. No npm, pnpm or yarn in scripts, CI or contributor docs. The one exception is the product docs: the install tabs on the docs site show bun, npm, pnpm and yarn for people who use OKUI. That is how they install it, not how this repo is built. Lockfile: `bun.lock`. The Bun version is pinned in `package.json` (`packageManager`) and in `.github/workflows/ci.yml`; change both together.

TypeScript strict, oxlint, oxfmt, `bun test`, Playwright with axe.

| Script                   | What it does                                                                                               | Used by                                                    |
| ------------------------ | ---------------------------------------------------------------------------------------------------------- | ---------------------------------------------------------- |
| `bun run dev`            | Next dev server                                                                                            | Playwright, humans                                         |
| `bun run build`          | `registry:build` then `next build`                                                                         | CI                                                         |
| `bun run typecheck`      | `tsc --noEmit`                                                                                             | `verify`                                                   |
| `bun run lint`           | oxlint                                                                                                     | `verify`                                                   |
| `bun run format`         | oxfmt, writes files                                                                                        | humans                                                     |
| `bun run format:check`   | oxfmt `--check`                                                                                            | `verify`                                                   |
| `bun run test`           | `bun test ./tests/unit`                                                                                    | `verify`                                                   |
| `bun run test:hosts`     | Install harness: generates Next hosts, installs the items, builds them; CI runs one group of hosts per job | CI jobs `hosts (<hosts>)`, gated by `hosts` (not required) |
| `bun run test:e2e`       | Playwright with axe (builds and starts the production server); CI runs one group of spec files per job     | CI jobs `e2e (<files>)`, gated by `e2e` (not required)     |
| `bun run report:js`      | Gzip size of the scripts each built page loads (run after `build`)                                         | humans                                                     |
| `bun run registry:sync`  | Copies `registry/okui/styles/*.css` into `registry.json` (CSS and theme)                                   | humans, after editing a style                              |
| `bun run examples:sync`  | Writes `content/examples/<item>/index.ts`, the list pages load from                                        | humans, after adding examples                              |
| `bun run registry:build` | `shadcn build` into `public/r/`                                                                            | `verify`, `build`                                          |
| `bun run verify`         | typecheck, lint, format:check, test, registry:build                                                        | CI                                                         |

### CI runs what a change affects

`verify` runs on every event. `e2e` and `hosts` are split into groups, one job per group, named by content (`e2e (button, badge-animated)`, `hosts (shadcn-radix, fresh)`), and a first job `changes` plans which groups run:

- On a pull request it diffs the merge commit Actions checks out against its first parent (the base) with plain git, no API and no token, and `scripts/ci/plan.ts` turns the file list into groups. The job summary of `changes` prints each changed file, the rule that matched and the groups it runs; read it to see why a group was skipped. Run it locally with `bun scripts/ci/plan.ts --base origin/main` or `bun scripts/ci/plan.ts <file>...`.
- Skipping is allow-listed. A path no rule matches runs everything, and so do `push` to main, `workflow_dispatch`, the nightly `schedule` (main only) and a diff that cannot be computed. Nothing on main is skipped, and runs on main are never cancelled; runs on a PR ref are cancelled by the next push.
- The rules are `RULES` in `scripts/ci/plan.ts`; the first match wins, and a PR's plan is the union over its files:
  - `verify` only: `docs/`, root `*.md`, `LICENSE`, `NOTICE`, `skills/`, `.agents/`, `.claude/`, `skills-lock.json`, issue and PR templates, `tests/unit/`. No e2e spec, host or build reads them.
  - All hosts and all e2e: `registry.json`, `scripts/` (except `scripts/ci/`), `package.json`, `bun.lock`, and the shared registry files `registry/okui/{lib,hooks,styles}/`.
  - All hosts, narrowed e2e: `registry/okui/components/<name>.tsx` runs the specs that show the component (`COMPONENT_SPECS`), plus the groups holding `a11y` and `site`.
  - All hosts, no e2e: `tests/hosts/`.
  - All e2e, no hosts: `app/` (except a lab page), `content/`, `proxy.ts`, `next.config.ts`, `playwright.config.ts`, tsconfig and postcss files, `public/` (except `public/r`), `tests/e2e/helpers.ts` and other non-spec files in `tests/e2e/`.
  - Narrowed e2e, no hosts: `app/lab/<page>/` runs the specs that open the page (`LAB_SPECS`), plus `a11y` and `site`; a changed `tests/e2e/<name>.e2e.ts` runs its own group only.
  - Everything: `.github/workflows/`, `scripts/ci/`, and every path no rule matches (`Dockerfile`, `.github/CODEOWNERS`, `tests/support/`, lint and format configs, a new top-level file or folder).
- The gates `verify`, `e2e` and `hosts` keep their names and report on every run. `e2e` and `hosts` pass when every planned group passed or nothing was planned, and fail on a failed or cancelled group or when `changes` failed. Required checks are set in the repository rulesets, not here.

The groups are data in `scripts/ci/groups.ts`: labels, spec files, hosts and the `dev` flag, read by the planner, the workflow (the matrices are `fromJSON` of the plan) and the tests. To add things:

- A new `tests/e2e/*.e2e.ts`: add it to one group in `E2E_GROUPS`. A group that holds a spec using the dev server (port 3100) sets `dev: "on"`; the others set `"off"`, which sets `OKUI_E2E_DEV_SERVER=off` so Playwright does not start it.
- A new host in `tests/hosts/lib/hosts.ts`: add it to one group in `HOSTS_GROUPS`.
- A new component file in `registry/okui/components/`: add it to `COMPONENT_SPECS` with the specs that open a page showing it (directly or through another component), or `"all"` for one that nearly every page shows. A new lab page in `app/lab/<page>/`: add it to `LAB_SPECS` with the specs that open it (an unmapped page runs all e2e).
- A new path that should skip checks: add a rule to `RULES` and a fixture to `tests/unit/ci-plan.test.ts`. Confirm first that no spec, host or build reads it.

`tests/unit/ci-groups.test.ts` and `tests/unit/ci-plan.test.ts` (part of `verify`) fail when a spec or host is in no group or in two, when `dev` does not match the specs that use port 3100, when a component or lab page is unmapped, when a map misses a spec that opens a page showing the component (derived from the lab page sources), and on the planner fixtures.

Run `bun run verify` before every push. Tool scripts use `bun --bun` so they run on the Bun runtime, not Node. If a tool only works on Node, say so in the PR and propose the fallback; do not switch silently.

## Language

English only in code, docs and commits. Arabic appears only inside product strings and the AR docs pages.

## Licensing

- Every shipped source file starts with `// SPDX-License-Identifier: Apache-2.0`.
- A file adapted from MIT code also keeps the original copyright and permission notice.
- `NOTICE` lists the sources: shadcn/ui, UI SDK, Hugeicons free, motion. Add a line there in the same PR that first uses a source.
- Do not change `LICENSE`.

## Code rules for shipped source (`registry/okui/**`)

- Logical CSS only. Forbidden: `left`, `right`, `ml-`, `mr-`, `pl-`, `pr-`, `text-left`, `text-right`, `rounded-l`, `rounded-r`, `border-l`, `border-r`. Use `start`/`end`, `ms-`, `me-`, `ps-`, `pe-`, `text-start`, `text-end`, `rounded-s`, `rounded-e`, `border-s`, `border-e`.
- Strings come from `lib/okui/messages.ts` (`ar`, `en`), never inline English.
- Icons: Hugeicons free pack only.
- UI SDK is pinned to an exact version.
- No registry file path or target may contain `components/ui/` (enforced by `tests/unit/registry.test.ts`).

## Agent skills

Installed with the skills CLI (`bunx skills@latest add ...`) for Claude Code, Cursor and Codex. The real files live in `.agents/skills/<name>/` (read directly by Cursor and Codex); `.claude/skills/<name>` is a symlink to them, so there is one copy. `skills-lock.json` pins the upstream commit and hash. Never edit installed skills; refresh with `bunx skills@latest update`.

| Skill    | Source           | Use it when                                                                                                  |
| -------- | ---------------- | ------------------------------------------------------------------------------------------------------------ |
| `ui-sdk` | `vercel-labs/ui` | Any work on UI SDK parts, behaviors, rendering, RTL, keyboard/focus/ARIA tests, agent tools.                 |
| `shadcn` | `shadcn/ui`      | Authoring registry items, `registry.json`, shadcn CLI usage, or checking how a shadcn component is composed. |

Our own skills, `okui` and `okui-component`, will live in `skills/` and be installed into the agent folders from there (added in later steps).

UI SDK work: before writing code, read `node_modules/@ui-sdk/core/skills/ui-sdk/SKILL.md` and `node_modules/@ui-sdk/react/docs/{llms.txt,core.md,rendering.md}`. They match the pinned version, so they win over the committed copy of the `ui-sdk` skill and over online docs. These paths are available after UI SDK is installed in P01. Until then the committed copies are the only reference. The committed copies are refreshed in the same PR as any UI SDK upgrade.

OKUI rules win over the `shadcn` skill wherever they differ:

- Components install to `components/okui/`, never `components/ui/`. Ignore `components/ui` paths, `@/components/ui/...` imports and `aliases.ui` examples in the skill.
- No Radix or Base UI patterns (Radix or Base UI imports, `asChild`). Behavior comes from UI SDK parts; where the skill describes `render` for `ui-sdk` projects, the installed UI SDK docs decide.
- Logical CSS only (see the forbidden list above).
- Strings come from `lib/okui/messages.ts`, never inline English.
- Run the shadcn CLI with `bunx --bun shadcn@latest`, never `npx` or `pnpm dlx`, even where the skill says so. This repo is a registry source, not a consumer project, so the skill's project-context commands (`shadcn info`) have no `components.json` to read here.

## Install harness

`bun run test:hosts` builds the registry, serves `public/r` from the test process, generates Next hosts (fresh, default base, UI SDK base, Radix, each with and without `src/`, plus alias probes) into `tests/hosts/.work/` (git-ignored), runs `bunx --bun shadcn@latest add <local url>` per item, and builds each host with `bun --bun run build`. It needs network access for npm and the shadcn registry, and takes minutes. A host must declare `"@okui": "<registry>/{name}.json"` under `registries` in `components.json`, because `icon` depends on `@okui/foundation`; the harness does the same.

Helpers: `lib/registry.ts` serves, `lib/hosts.ts` generates and installs, `lib/inspect.ts` snapshots and diffs files and CSS, `hosts.test.ts` holds every assertion. Env: `OKUI_HOSTS_ONLY=fresh,shadcn-base` runs a subset, `OKUI_HOSTS_CONCURRENCY` sets parallel hosts, `OKUI_HOSTS_SHADCN` and `OKUI_HOSTS_CREATE_NEXT_APP` pin tool versions (default `latest`).

## Agent operability

Rules for shipped components so that agents can drive them:

- Interactive controls stay on UI SDK parts. No hand-rolled clickable `div`s.
- Every interactive control has an accessible name.
- Links are rendered through `Button`.
- Destructive actions carry `data-agent-confirm`.

The agent contract test that enforces these comes in a later step.

## AEO layer (docs site)

How the docs are read by answer engines and by coding agents. All of it is generated at build time from `content/`; nothing is written per page.

- `app/_lib/site.ts` holds the base URL (`https://ui.omqkhafi.dev`), the name, the description and `SAME_AS`. Everything below reads it. `SAME_AS` holds only what is certain; the owner adds other profiles by hand.
- Markdown twins: `/<locale>/<path>.md` (`/en/components/button.md`, `/en.md`), and `Accept: text/markdown` on the page URL. `app/_lib/markdown.ts` is the only converter, shared with "Copy page". `next.config.ts` rewrites the suffix and `proxy.ts` rewrites by Accept, both to the static route `app/twin/`. Paths with an extension still skip the proxy. Negotiation by Accept is best effort for shared caches: Next keeps `Vary: Accept` on the Markdown response but drops it from prerendered HTML, so the `.md` URL and the `<link rel="alternate" type="text/markdown">` are the dependable channel.
- `app/_lib/llms.ts` builds `/llms.txt`, `/<locale>/llms.txt` and the `llms-full.txt` files. A page with an `item` gets its install token and command on its line.
- `app/_lib/jsonld.ts` builds the JSON-LD: WebSite and Organization on the home page, BreadcrumbList and TechArticle on every other page, FAQPage when the page has a FAQ.
- A page may end with `## FAQ {/* #faq */}`: each `###` is a question and the text under it the answer, with no components. It renders as plain headings and feeds the JSON-LD (`app/_lib/faq.ts`). Do not put inline code in a question.
- A page's frontmatter `description` is its one-sentence definition. It is the meta description, the `llms.txt` line and the `TechArticle` description, and `tests/unit/aeo.test.ts` fails with the page name when it is missing or is more than one sentence.
- `app/_lib/crawlers.ts` is the one list of crawlers `robots.txt` names. `/lab/` is disallowed.
- `tests/support/aeo.ts` lists the library names no generated file may contain. Radix and Base UI are not in it, because the corrections page must say OKUI is not built on them.
- A new docs page needs no AEO work: it gets its twin, its `llms.txt` line, its JSON-LD, its hreflang links and its sitemap entry from the content.

## Pull requests

- Branch from `main`; never commit on `main`.
- Title: `type(scope): summary`. Types: feat, fix, perf, docs, test, chore, refactor, security. Squash merges.
- Labels: one `type:` label matching the title, plus `area:` and optionally `needs:` labels.
- One theme per PR. Docs and decision lines are part of the step.
- Size and speed are measured and reported in the PR, never used as a failing gate.
- `.github/workflows/pr-metadata.yml` checks title and type label from the event payload only; it must never check out PR code.

## Claude Code Cloud

`gh pr create/list/merge` and `gh issue create` fail there. Use `gh api` (REST) or the GitHub tools instead, for example `gh api repos/omqkhafi/okui/pulls -f title=... -f head=... -f base=main`.
