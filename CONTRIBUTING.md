# Contributing to OKUI

OKUI is a shadcn registry for the OK (Omq Khafi) family. Read [AGENTS.md](AGENTS.md) first: it holds the repository rules, the layout and every script.

## Setup

```bash
bun install
bun run verify
```

Bun is the only package manager and script runner. Do not use npm, pnpm or yarn.

## Workflow

1. Branch from `main`. Never commit on `main`.
2. Keep one theme per PR.
3. Run `bun run verify` before pushing.
4. Title the PR `type(scope): summary` (types: feat, fix, perf, docs, test, chore, refactor, security) and add the matching `type:` label. PRs are squash-merged.
5. Report size and speed measurements in the PR description. They are never a failing gate.

## Rules that reviewers check

- English only in code, docs and commits. Arabic only inside product strings and the AR docs pages.
- Every shipped source file starts with `// SPDX-License-Identifier: Apache-2.0`. Code adapted from MIT sources also keeps the original notice and is listed in `NOTICE`.
- Logical CSS only (no `left`/`right`, `ml-`/`mr-`, `pl-`/`pr-`, `text-left`/`text-right`, `rounded-l`/`rounded-r`, `border-l`/`border-r`).
- Components install to `components/okui/`, never `components/ui/`.

By contributing you agree that your contribution is licensed under the Apache License 2.0, as in [LICENSE](LICENSE).
