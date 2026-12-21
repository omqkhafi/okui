---
name: perf-review
description: A short checklist for reviewing a change for its size cost in the OKUI repository (new npm dependencies, heavy imports in a registry item, registry dependency chains, icon payload, duplicated code). Use when reviewing or preparing a change under registry/, icons/ or package.json.
---

# Review a change for size cost

Budgets and what is measured are in `PERF.md`; this page copies no number. Run the report first
(skill `perf-bench`), then look at the diff.

1. **New npm dependency.** Is it needed, or does the platform, UI SDK or code already here do it? Is it
   pinned? Which items now install it? Say its name and why in the PR body.
2. **Heavy import in an item.** A new import in `registry/okui/**` lands in every user who installs the item.
   Watch for a whole library for one function, and a component imported for one helper.
3. **Registry dependency chain.** An added `registryDependencies` entry (or an import that makes
   `registry:sync` add one) brings that item's whole closure. Check the changed rows of the report: an item
   that grew with no change of its own got it from a dependency. Small shared code belongs in `lib/okui/`.
4. **Lazy what is rare.** Code most users of an item never reach can be a separate item or a dynamic import.
5. **Icons.** A new icon in a component counts in that item. A redraw shows in the icon table: check the
   per-icon average, not only the total.
6. **Duplication.** The same block in two items is installed twice over. Move it to `lib/okui/` or `hooks/okui/`.

Report what grew, by how much, and whether the growth is worth it. Size never blocks a merge; a budget that no
longer fits is changed in `PERF.md`, in the same PR, with the reason.
