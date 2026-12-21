# Performance

OKUI is at Level 1: we watch **sizes**, and measure no time until a real problem shows. Everything here is
report only. Nothing blocks a merge.

`bun run registry:build && bun run report:size --base origin/main` prints the report. CI writes it to the job
summary of `verify` (compared with the base commit).

## What is measured

- **Item size.** For each registry item: the gzip bytes of what `shadcn add` writes for it and its registry
  dependencies, all the way down (each file once, gzipped one by one, plus the CSS the items merge). It is
  source as installed, not a bundled build. Single-icon and icon-group items are not rows; the icons a
  component imports are counted inside it.
- **Icon payload.** Every icon of `icons/source` drawn as SVG, per family and style, gzipped one by one. The
  budget is on the average per icon, so adding icons does not trip it and heavier drawings do.
- **New npm dependencies.** Names that the base did not have, in `package.json` or in what an item installs.

## Budgets

The script reads this table. Keep the keys and put only the number in the second column.

| Key                | Budget | Unit and scope                         | Largest on 2026-12-21       |
| ------------------ | ------ | -------------------------------------- | --------------------------- |
| `item-kb`          | 430    | KB gzip, each item                     | 389.4 (`spreadsheet`)       |
| `icon-bytes`       | 520    | bytes gzip per icon, each family/style | 473 (`rounded` / `bulk`)    |
| `new-dependencies` | 0      | new npm packages in one PR             | a new one is always flagged |

To change a budget, edit this table in the PR that needs it and say why in the PR body.

## What is not measured, and why

- **Render and interaction timing, Web Vitals, benchmarks.** No performance problem has been reported, shared
  CI runners give noisy timings, and each would add upkeep and CI time. They are added when a real problem
  shows, for the part that has it.
- **Bundled size in an app.** It depends on the app's bundler and on what it already ships.
- **The size of npm packages.** Only their names are reported; review a new one by hand.
- **The docs site.** `bun run report:js` lists the scripts each page loads, by hand, not in CI.
