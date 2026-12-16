---
name: okui-component
description: The checklist for adding or changing a component in the OKUI repository (registry/okui, its docs in EN and AR, examples, registry item and CI mapping). Use when authoring or editing a file under registry/okui/components, content/*/docs/components or content/examples in this repo.
---

# Author an OKUI component

`AGENTS.md` holds every rule. This page is the order of the steps and the traps; it copies no rule text. When a step says "AGENTS.md: X", read section X there.

## Order

1. **Read first.** AGENTS.md "Code rules for shipped source", "Design system", "Agent skills" and "Agent operability", then `docs/design-system.md`. For UI SDK work, read the pinned docs in `node_modules/@ui-sdk/` before writing code, then the `ui-sdk` skill.
2. **Source.** `registry/okui/components/<name>.tsx`, with helpers in `registry/okui/lib/` and `hooks/`. Start with the SPDX line. Apply every shipped-source rule, and the 15 rules of `docs/design-system.md` (they say which token a size, a color, a shadow, a duration, a layer or a radius comes from). Logical CSS only, strings from `lib/okui/messages.ts` (add the key to the `Messages` type and to both `ar` and `en`), OKUI icons only.
3. **Field?** A text field takes `variant` and `focusRing` through `useFieldLook`; add it to the list in `tests/unit/field-look.test.tsx`.
4. **Icons.** A new icon: name in `scripts/icons-list.ts`, `bun run icons:sync`, then `bun run registry:sync`. Never edit `lib/okui/icons/*` or write `@okui/icon-*` dependencies by hand.
5. **Registry item.** Add the item to `registry.json` (name, files with `components/okui/` targets, dependencies, `meta.license`), then `bun run registry:sync`. Add the name to the list in `tests/unit/registry-items.test.ts`. No path may contain `components/ui/`. Pin UI SDK to the exact version already used.
6. **Docs, EN and AR.** `content/en/docs/components/<name>.mdx` and the same file in `content/ar/`: same headings and ids, English has no Arabic letters, Arabic description is Arabic. Frontmatter needs `kind: component`, `group`, `order`, `category`, `item`, `example`, and a one-sentence `description` (`tests/unit/aeo.test.ts`). Required sections: usage, api, accessibility, rtl. A new page that is not below another needs a sidebar icon in `app/_lib/nav-icons.ts`. AGENTS.md: "AEO layer".
7. **Examples.** `content/examples/<name>/<example>.tsx` and `<example>.ar.tsx`, then `bun run examples:sync` (it writes the two `index` files; do not edit them). A page `example:` names `<name>/<example>`.
8. **CI mapping.** `scripts/ci/groups.ts`: the component in `COMPONENT_SPECS`, a lab page under `app/lab/<page>/` in `LAB_SPECS`, a new `tests/e2e/*.e2e.ts` in one `E2E_GROUPS` group. AGENTS.md: "CI runs what a change affects".
9. **Licence.** If a file is adapted from MIT code, keep its notice and add a line to `NOTICE` in the same PR. Do not touch `LICENSE`.
10. **Design-system ratchets.** `tests/unit/{arbitrary-values,scale,token-coverage,component-tokens}.test.ts` must pass without a new `ALLOWED` entry. Add the component's name to `COMPONENTS` in `component-tokens.test.ts` (that registers `--ok-<name>-*`); when you move a component onto the tokens, lower or delete its entries in the same PR. Fix the use; do not add to a list.
11. **Agent contract.** `tests/unit/agent-contract.test.ts` must pass without a new allow-list entry: name every control, links through `Button` `render`, no clickable `div`, `data-agent-confirm={messages.confirmByPerson}` on destructive actions. Fix the component; do not add to `ALLOWED`.
12. **Verify.** `bun run verify` before every push, and `bun run registry:sync` after a style or generator edit. Commit on a branch, never on `main`.

## Traps

- `bun run registry:sync` rewrites `registry.json`, themes and `init`; commit its output, never edit a generated file by hand.
- `public/r/` is generated and git-ignored.
- A client component imported by a docs page lands in every page's scripts: load a rarely used one through a lazy file (AGENTS.md: "Site performance").
- No visual change to another component, no new dependency, no Radix or Base UI patterns, no `asChild`.
- English only in code and commits; Arabic only in product strings and AR pages.
