---
name: perf-bench
description: How to run the OKUI size report locally, read it against main and the PERF.md budgets, and what to write in the PR body. Use when asked about performance, size, benchmarks or budgets in the OKUI repository.
---

# Run and read the size report

OKUI is at Level 1: **sizes only. It runs no timing benchmarks** (no render timing, no Web Vitals) until a
real problem shows. Do not add one without that problem; `PERF.md` says why.

## Run

```sh
bun run registry:build
bun run report:size --base origin/main
```

Without `--base` it shows this tree against the budgets only. `--base` builds that ref in a temporary
worktree with this tree's `node_modules`. Fetch first, so `origin/main` is current. In CI the same table is in
the job summary of `verify`, under the step `perf-report`.

`bun run report:js` is a different list: the scripts each docs page loads (after `bun run build`).

## Read

- **Change**: against the base. `new` is an item the base does not have.
- **Changed items**: check each is one you meant to change, or depends on one.
- **Budget**: `PERF.md`. `⚠️ over` is a question to answer, not a failure.
- **Icons**: the budget is on the average per icon; the total also moves when icons are added.
- **New npm dependencies**: every one is listed and needs a reason.

## In the PR body

The changed rows that matter (item, size, change), any new dependency and why, anything over budget and why,
and a budget change in `PERF.md` with its reason. If nothing moved, say "size report: no change".
