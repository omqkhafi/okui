---
name: okui-showcase
description: Raise an OKUI component's docs page and behavior to showcase level, the bar of the Float Button page. Use when asked to redesign, review, polish or improve a component's page or examples in this repo.
---

# Showcase an OKUI component

The bar: a reader understands each feature by using it, without reading the code. `content/en/docs/components/button/float.mdx` and `content/examples/float-button/` are the reference; open them before starting.

`AGENTS.md` holds every rule (page order: "AEO layer"; source rules and the flat style: "Code rules for shipped source"). The order of work for component source is the `okui-component` skill. This page adds only the bar.

## Order

1. **Use it first.** Open the page in both locales and press every control, by pointer and by keyboard. Write down what looks bare, repeats, breaks the flat style or teaches nothing. Done when every section has a verdict: keep, change or remove.
2. **Behavior.** Fix what using it showed, in the component: focus returns where it came from, arrows follow the page direction, Escape and outside press dismiss, motion stops under reduced motion, a new prop is justified by a real use. Each change gets a unit test.
3. **Examples**, to the bar below, `.tsx` and `.ar.tsx` together.
4. **Page.** EN and AR, one short paragraph per example saying what to try.
5. **Prove it.** `bun run verify`, then the browser: both locales, light and dark, each example operated, no console errors. Done when every example has been operated, not only looked at.

## The bar

- **A real setting.** The component sits in the small piece of an app that needs it: a note list, a message composer, a settings card. Its container is a surface (`bg-card shadow-md`), set off without borders or divider lines.
- **Every action has a visible result.** Pressing changes something on the page: a row arrives, a value moves, a state flips.
- **A change flashes, then settles.** Added takes `success`, edited `warning`, removed `destructive` with a line through; a word says the same, a polite status line says it to screen readers, and the row returns to its own color after about 2 seconds.
- **In place or a toast** follows the Toast page's Usage section (`content/en/docs/components/toast.mdx`); an example's toaster is its own (`useToaster`), and its `Toaster` takes its own `aria-label` when a page has more than one.
- **One solid fill per surface**, on its main action. A current page, a selection or a pressed state is a step of fill and weight, so it reads without shouting.
- **Long content scrolls in `ScrollArea`**, with room under the last row so nothing covers it.
- **One idea per example.** A section that says "shape and place" is two examples.
- **Options are seen side by side or tried.** A few fixed looks: small previews in a row, each captioned with the prop that made it. Many values (positions, offsets): a picker laid out like the thing it moves, with the live prop text under it.
- **Small enough to copy.** The code under an example is what a reader takes; keep helpers local and few.

## Traps

- A tinted button state is a wash: over content, mix it solid.
- A preview that changes on the server's first paint needs `"use client"` and deterministic initial state.
- In a background browser tab, transitions and scroll events wait for a frame: take a screenshot before measuring.
