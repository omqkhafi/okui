# OKUI design system

The reference for how a shipped component gets its sizes, colors, motion and layers. It describes `registry/okui/styles/foundation.css` as it is today, then states the rules every file in `registry/okui/**` follows and says which of them a test holds.

`AGENTS.md` still holds the repository rules (toolchain, licensing, registry, CI). This file holds the design rules. Where the two touch (logical CSS, strings, icons), the rule is written once here as rule 14 and `AGENTS.md` points here.

## Status

The system is being adopted one component at a time. Foundation already declares every token below, and a component moves onto them when it is reviewed. Until then the code has drift, and the drift is counted, not hidden: four ratchet tests in `tests/unit/` list today's uses file by file and fail when one grows, or when an entry is left standing after its uses are gone (see "How the rules are held"). Nothing here changes how a component looks.

## Token tiers

A token has one of three tiers. Read from the top: a component reads semantic tokens, a semantic token reads a primitive, a primitive is a value.

| Tier      | Names                                                                                                                                                                                     | What it is                                                                                                                           |
| --------- | ----------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- | ------------------------------------------------------------------------------------------------------------------------------------ |
| Primitive | `--ok-text-*`, `--ok-dur-instant` to `--ok-dur-slower`, `--ok-ease-*`, `--ok-shadow-*`, `--ok-space-*`, `--ok-radius`, the rem and ms values themselves                                   | A measured value with no meaning of its own. Tailwind's own scale (sizes, spacing, colors) counts here.                              |
| Semantic  | `--ok-control-*`, `--ok-row-*`, `--ok-badge-*`, `--ok-fill-*`, `--ok-surface-*`, `--ok-z-*`, `--ok-disabled-opacity`, `--ok-radius-control`, `--ok-radius-surface`, `--ok-dur-hover`, ... | A role: what a control is made of, what lies under a layer, how long a hover takes. This is what components read.                    |
| Component | `--ok-<component>-*`, such as `--ok-slider-thumb`, `--ok-timeline-marker`                                                                                                                 | A value only one component has. Declared once at the top of that component's file and listed in the component's API table (rule 13). |

The shadcn color names stay exactly as shadcn spells them: `--background`, `--foreground`, `--card`, `--popover`, `--muted`, `--primary`, `--destructive`, `--border`, `--input`, `--ring`, `--chart-*`. They are the semantic color tier. The themes (`theme-<name>`, `theme-accent-<name>`) generate them; a component never hard-codes a color.

Every token OKUI ships is `--ok-*` or one of those shadcn names. The docs site's own tokens are `--site-*` (rule 15).

## The control ladder

Every control has one of six sizes. A size is a bundle of seven tokens: its height and six more. Default is `md`.

| Size  | Height (`--ok-control-<size>`) | `-px` | `-gap` | `-icon` | `-text` | `-leading` |
| ----- | ------------------------------ | ----- | ------ | ------- | ------- | ---------- |
| `xs`  | 24px (1.5rem)                  | 8px   | 4px    | 12px    | `xs`    | `xs`       |
| `sm`  | 28px (1.75rem)                 | 10px  | 4px    | 14px    | 0.8rem  | `sm`       |
| `md`  | 32px (2rem), the default       | 10px  | 6px    | 16px    | `sm`    | `sm`       |
| `lg`  | 36px (2.25rem)                 | 10px  | 6px    | 16px    | `sm`    | `sm`       |
| `xl`  | 40px (2.5rem)                  | 12px  | 8px    | 18px    | `base`  | `base`     |
| `2xl` | 48px (3rem)                    | 16px  | 8px    | 20px    | `lg`    | `lg`       |

`-text` and `-leading` name a step of the type scale (`--ok-text-<step>`, `--ok-leading-<step>`). The one value off the scale is `sm`'s 0.8rem, kept so that nothing changes on screen.

`registry/okui/lib/control.ts` turns a size into the classes (`controlSize("md")` returns `h-(--ok-control-md)`, `px-(--ok-control-md-px)`, and so on, written in full so Tailwind finds each one). A control takes all five from it. Every size has the same radius, `--ok-radius-control`. A touch target is at least `--ok-hit-min` (44px).

## Rows, badges and spacing

- **Rows** of a list, menu, tree or table: `--ok-row-sm`, `--ok-row-md`, `--ok-row-lg`, 28px, 32px, 36px.
- **Badges**: `--ok-badge-sm`, `-md`, `-lg`, `-xl`, 16px, 20px, 24px, 28px.
- **Space** inside a surface is `--ok-space-inset-xs` to `-xl` (8, 12, 16, 24, 32px); space between the things stacked in it is `--ok-space-stack-xs` to `-xl` (4, 8, 12, 16, 24px).
- **Sizes of single parts** that are not controls keep their own semantic tokens: `--ok-avatar-*`, `--ok-choice-size-*`, `--ok-switch-*`, `--ok-loader-*`.

## Type scale

Tailwind's sizes, plus `2xs` below them. Each step has a size, a line height and an Arabic line height.

| Step   | Size | Line height | Arabic line height |
| ------ | ---- | ----------- | ------------------ |
| `2xs`  | 11px | 16px        | 1.75               |
| `xs`   | 12px | 16px        | 1.75               |
| `sm`   | 14px | 20px        | 1.75               |
| `base` | 16px | 24px        | 1.75               |
| `lg`   | 18px | 28px        | 1.75               |
| `xl`   | 20px | 28px        | 1.75               |
| `2xl`  | 24px | 32px        | 1.75               |
| `3xl`  | 30px | 1.2         | 1.75               |

The Arabic line height of each step is its own token (`--ok-leading-<step>-ar`), all 1.75 for now, so one step can be tuned alone. `ok-text` reads the one of the step an element is in; `ok-step-<step>` sets the size, the line height and that Arabic value together. Under `:lang(ar)` `ok-text` also zeroes letter spacing and drops text transform. A component that sets a size sets it through a step, and puts `ok-text` where its text can be Arabic.

## Where text is centered

Text in a box of fixed height (a Button, an Input, a Badge, a chip, a filled box, a row) is centered by the **optical band** of its script, the part of the letters the eye centers, not by its ink. Ink counts descenders and ascenders, so a word with `p`, `g` or `y` looks high when its ink is centered.

| Script                                | Band                                                                                                                                                 | In Estedad | Middle of the band above the baseline |
| ------------------------------------- | ---------------------------------------------------------------------------------------------------------------------------------------------------- | ---------- | ------------------------------------- |
| Latin, Cyrillic, Greek                | baseline to cap height (what `text-box: trim-both cap alphabetic` and Figma's vertical trim center)                                                  | 0.655em    | 0.3275em                              |
| Figures, Western and Arabic-Indic     | baseline to figure height                                                                                                                            | 0.66em     | 0.33em                                |
| Arabic script (Arabic, Persian, Urdu) | baseline to the top of the teeth (the dotless beh), the body of the letters without the tall strokes above the line and the tails and bowls below it | 0.406em    | 0.203em                               |

The band of a run is measured in the font the page draws it in, at 1000px so rounding is a thousandth of an em. A script OKUI cannot name a band for (Hebrew, CJK, Devanagari) is measured from its own ink and reported, not held.

- **Tolerance.** The middle of the band is within 0.5px of the middle of the box (plus one layout unit, 1/64px) for every control size, 24 to 48, and every component: `tests/e2e/geometry.e2e.ts`, `centered`.
- **How.** The baseline of a line is set by the ascent and descent overrides of the first face (`registry/okui/styles/font-estedad.css`). One pair cannot put the Latin band and the Arabic band, 0.1245em apart, on the middle of the box, so Estedad is two families of the same files, "Estedad" and "Estedad AR", and the `lang` of an element picks one. Each family gives its Arabic face the pair of its Latin faces, so an input and a Button share a baseline with no padding.
- **One baseline per line.** A word of the other script inside a line sits where its own band falls (a Latin word in an Arabic line is about 1.5 to 2.8px high, an Arabic word in an English line 1.3 to 2.5px low), and so does a line of figures in an Arabic line (about 1.3 to 2.9px high). Content that is only figures (a date, a number, a phone number, a page, a color code) takes the Latin line whatever the language, through `ok-figures`, so it is centered by the figure band.
- **Arabic-script languages** are `ar`, `fa`, `ur`, `ps`, `sd`, `ug` and `ckb`: the same list picks the family and the Arabic line height of `ok-text`.
- **Not controlled.** What a system font does for a script Estedad does not draw (the sizes it takes, its own ascent and descent) is the machine's. The geometry spec reports the offsets it measures; the pull request that introduced this rule lists them.

## Fills

A fill is a wash of the text color, so it follows the theme and the mode. Steps are one notch apart and every step reads against every surface.

| Token              | Wash of `--foreground`                                             |
| ------------------ | ------------------------------------------------------------------ |
| `--ok-fill-1`      | 5%                                                                 |
| `--ok-fill-2`      | 10%                                                                |
| `--ok-fill-3`      | 15%                                                                |
| `--ok-fill-4`      | 25%                                                                |
| `--ok-fill-strong` | 45%, holds 3:1 against its surface (the box of a check or a radio) |

Variants of a component are told apart by fill and ink (rule 5).

## Surfaces

From the lowest layer to the highest:

| Token                 | Reads                           | Used for                                      |
| --------------------- | ------------------------------- | --------------------------------------------- |
| `--ok-surface-sunken` | `--muted`                       | A well, a track, a code block (the page)      |
| `--ok-surface-page`   | `--background`                  | The page                                      |
| `--ok-surface-raised` | `--card`                        | A card, a panel, a calendar                   |
| `--ok-surface-float`  | `--popover`; in dark, 6% off it | The overlay level: a menu, a popover, a toast |
| `--ok-surface-modal`  | `--popover`; in dark, 3% off it | A dialog, a drawer                            |

A higher level is a lighter surface: white in light, a step off the card's fill in dark, and an overlay one step more than a modal so a menu opened inside a dialog reads on it. `--ok-edge-overlay` is the hairline of an overlay and a modal: clear in light, 12% of the text color in dark. "Layers" below states the rules.

## Shadows

The shadow scale has seven rungs (`2xs` to `2xl`), and a component uses three of them:

| Class       | Means   | Used for                          |
| ----------- | ------- | --------------------------------- |
| `shadow-md` | Raised  | A card, a calendar, a chart panel |
| `shadow-lg` | Overlay | A menu, a popover, a toast        |
| `shadow-xl` | Modal   | A dialog, a drawer, a sheet       |

The sunken and page levels have no shadow.

Every rung is a contact layer, a body layer and a far layer, cast in `--shadow-ink`, which the theme takes from its own base. The other rungs, `--ok-shadow-inset` and `--ok-shadow-pressed` are part of the scale and not for a component's own use. `inset-shadow-lit` is the lit top edge of a raised surface.

## States

- **Hover and press** are overlays. `ok-hover` lays `--ok-hover-overlay` (8% of the current color) on a part and, while pressed, `--ok-press-overlay` (16%), so a press is deeper than a hover. On a pale fill the quiet pair, `--ok-hover-quiet` and `--ok-press-quiet`, replaces them (on a dark page the press steps back from the hover). The fill color itself never changes on hover. `ok-press` scales a part to `--ok-press-scale` (0.97; `-surface` 0.985, `-choice` 0.92) while it is pressed.
- **Disabled** is `--ok-disabled-opacity` (0.5), and nothing else: no 40, no 60.
- **Focus.** `ok-focus-ring` draws a `--ok-ring-width` (3px) outline in `--ok-ring-color`, offset `--ok-ring-offset` (2px). A field and a control draw their own always-on mark from `FIELD_FOCUS`, `CONTROL_FOCUS`, `CONTROL_FOCUS_EDGED` and `CONTROL_FOCUS_INSET` in `lib/look-maps.ts`: at least 3:1 against what it sits on, 2px and close to the text color under more contrast, and shown for focus moved by keyboard, not for a click. These maps belong to the three-look system, which is being retired; the mark itself stays.

### Bare text fields

A `bare` text field (an Input, a Textarea, an Input group and the fields built the same way: a tag, mention, date or scrub field, an inline edit, an expanding search, a select, a command, a rich text editor) is the text alone, like the title field of a block editor. It has no edge, no fill, no radius and no side padding, at rest, under the pointer, while it is typed in and when it holds a value. High contrast mode (`forced-colors`) gives it a border back, so it is still findable there. An invalid one keeps its red text, and a disabled one the 50% opacity.

- **Focus is the caret.** A bare field shows no fill, no edge and no line while it has the keyboard focus. The browser's own focus outline is switched off with `outline-none`: `outline-transparent` only clears its color, and the user agent sheet turns on `outline-style: auto` for `:focus-visible`, which Chromium draws as a rounded white and dark ring whatever the color. Room an icon, a clear button or an addon needs at one edge is the content's, not padding; the edge with nothing against it has none.
- **`focusLine`** (bare only) brings back one thing: a thin line under the text while the field has the keyboard focus, 1px in the mark color and 2px under more contrast. It is the whole of the mark, so it asks for no box and no padding. `focusLine` means nothing on `soft`, which always draws its mark.
- **`focusRing`** is unchanged: the rounded box with its inline padding and the soft halo, drawn only while the field has the keyboard focus. With both, the line sits inside that box.
- The classes live in `FOCUS_LINE` and `fieldFocus()` in `lib/okui/control.ts`; every field reads its focus through `fieldFocus(structure, variant, { focusRing, focusLine })`, never from `FIELD_FOCUS` directly. `tests/unit/bare-box.test.tsx` holds that a bare field has no `border-`, `bg-` (other than transparent), `rounded-`, `px-` or `shadow-` class, at rest or on focus, and that `focusLine` adds only the bottom line; `tests/e2e/bare-fields.e2e.ts` reads the computed style of every bare field.

**Accessibility trade-off.** With the caret alone, the only sign that a field has the focus is the caret: a thin bar the browser draws and blinks, whose size and visibility the page does not control. Every other focus mark in the system is held to 3:1 against what it sits on and to a minimum size; the caret cannot be, and it is easy to lose for a person with low vision or one who is zoomed in or magnifying. So use plain `bare` only where the place itself shows that the text is editable: a title at the top of an editor, a cell being edited in a grid, a field inside a card that draws the focus around it. Anywhere else give the field `focusLine`, `focusRing`, or use `soft`.

## Motion

One motion system: five base durations, three curves, and use-names that point at a base. A class reads a use-name and a curve: `duration-(--ok-dur-hover) ease-(--ok-ease-out)`. Shipped code writes no millisecond, no `duration-200`, no `ease-out`, `ease-in` or `ease-in-out` of Tailwind (a different, gentler curve than ours) and no `cubic-bezier()` in a class; `ease-linear` is for constant motion only (the fill of a hold, a timer, a marquee).

**The bases.** The only milliseconds a transition is measured in.

| Base               | ms  | What it is                                                         |
| ------------------ | --- | ------------------------------------------------------------------ |
| `--ok-dur-instant` | 80  | A press: felt as part of the touch.                                |
| `--ok-dur-fast`    | 150 | A response: hover, a small popup, content leaving.                 |
| `--ok-dur-base`    | 200 | A small surface or content arriving in place.                      |
| `--ok-dur-slow`    | 300 | A surface that fills part of the screen. The longest transition.   |
| `--ok-dur-slower`  | 500 | Reserved for a move of the whole screen. No use-name points at it. |

**The use-names.** Each one points at a base in `foundation.css` (`--ok-dur-hover: var(--ok-dur-fast)`), and `lib/motion.ts` builds `DURATION_MS` from `DURATION_BASE_MS` the same way. An exit is never longer than its enter.

| Use-name               | Base                | ms  | When to use it                                                                                   |
| ---------------------- | ------------------- | --- | ------------------------------------------------------------------------------------------------ |
| `--ok-dur-press`       | `instant`           | 80  | The press scale of `ok-press`, a switch thumb's width, a press in Inline Edit.                   |
| `--ok-dur-hover`       | `fast`              | 150 | Colors and edges on hover and focus, the turn of a chevron.                                      |
| `--ok-dur-popover`     | `fast`              | 150 | A popup that opens from its trigger: Tooltip, Popover, the Select list. Its exit is 65% of this. |
| `--ok-dur-menu`        | `base`              | 200 | Menu and its submenus, accordion and tree indicators, Alert and Announcement Bar closing.        |
| `--ok-dur-modal`       | `slow`              | 300 | Dialog and its dim, Toast, the height of a Skeleton Region, Timeline and Waterfall.              |
| `--ok-dur-swap-in`     | `base`              | 200 | New content arriving in place: a label, a message, a Carousel's controls, `ok-rise`.             |
| `--ok-dur-swap-out`    | `fast`              | 150 | The same content leaving.                                                                        |
| `--ok-dur-switch`      | `base`              | 200 | The track color of a Switch.                                                                     |
| `--ok-dur-nudge`       | `base`              | 200 | The light shake of a press that is blocked.                                                      |
| `--ok-dur-check`       | `base`              | 200 | The mark of a Checkbox drawing itself.                                                           |
| `--ok-dur-flash`       | `slow`              | 300 | The wash of `ok-flash` that confirms a result.                                                   |
| `--ok-dur-morph`       | `slow`              | 300 | A surface growing into its next face. Shrinking takes `base`.                                    |
| `--ok-dur-morph-out`   | `instant`           | 80  | The content of a morph that is leaving.                                                          |
| `--ok-dur-morph-delay` | `--ok-stagger-step` | 30  | How long the content that arrives waits for its frame. Equal to the stagger step by definition.  |

**The named exceptions.** Effects that are not a transition between two states, so no base fits them. Each keeps a length of its own, declared once in `foundation.css` and in `DURATION_MS`, and the tests list them so a new one cannot slip in.

| Use-name          | ms  | Why it is not a base                                               |
| ----------------- | --- | ------------------------------------------------------------------ |
| `--ok-dur-ripple` | 800 | The fade of a ripple that spreads over the whole control.          |
| `--ok-dur-shake`  | 450 | A decaying oscillation of an invalid control, tuned to its cycles. |
| `--ok-dur-draw`   | 350 | A stroke tracing its path, and a bar growing to its width.         |

**The curves.**

| Curve              | Value                             | What it is for                                                                                                              |
| ------------------ | --------------------------------- | --------------------------------------------------------------------------------------------------------------------------- |
| `--ok-ease-out`    | `cubic-bezier(0.16, 1, 0.3, 1)`   | The default, for enters and exits alike: starts fast and settles slowly, so the answer is immediate and the arrival gentle. |
| `--ok-ease-in-out` | `cubic-bezier(0.77, 0, 0.175, 1)` | Something that moves from one place on screen to another and is visible the whole trip.                                     |
| `--ok-ease-drawer` | `cubic-bezier(0.32, 0.72, 0, 1)`  | A sheet or drawer that follows a hand and is released at speed.                                                             |

Not transitions, and so outside the three curves: the ambient loops (shimmer, pulse, beam, loader) keep the CSS `ease-in-out`, whose sine-like turn reads as breathing where `--ok-ease-in-out` holds still for most of a cycle; `ease-linear` is for constant motion, each use listed in `scale.test.ts` with its reason. The only other curve in a class is the overshoot of a stepped Slider thumb's bar, also listed there.

**Reduced motion.** One block in `foundation.css` sets every base and every use-name to `1ms !important` (and the stagger step to `0ms`); `tokens.test.ts` fails when a `--ok-dur-*` token is missing from it. A meaningful fade keeps its own length: `--ok-popup-fade` (100ms) for popups and `--ok-skeleton-swap` (240ms) for a Skeleton Region. Both are deliberately not `--ok-dur-*` tokens. `motion-reduce:duration-0` in a class stays.

`lib/motion.ts` mirrors the durations for JavaScript motion, and `tests/unit/tokens.test.ts` holds the two equal, resolving each use-name to the base it points at.

## Stacking order (z-index)

`--ok-z-raised` 1, `--ok-z-sticky` 10, `--ok-z-float` 20, `--ok-z-overlay` 40, `--ok-z-popup` 50, `--ok-z-toast` 60. A class reads them: `z-(--ok-z-popup)`.

## Radius

One number sets how round a project is: `--ok-radius`. Controls take `--ok-radius-control` (the same for every size), surfaces `--ok-radius-surface` (stops short of fully round) and `--ok-radius-surface-lg`, badges and avatars their own. A thing set into a surface rounds by what is left of the surface's radius: `--ok-radius-inner` is `max(0px, calc(var(--ok-radius-outer) - var(--ok-inset)))`, and `rounded-inner` is the same formula written out in place, so a part that sets `--ok-radius-outer` or `--ok-inset` on itself is read (a token declared at the root cannot see them). `--ok-radius-outer` is the surface's radius (`--ok-radius-surface` unless a part says otherwise) and `--ok-inset` the space between the two edges (`--ok-space-inset-xs` unless a part says otherwise). Layer rule 8 has an example.

## Layers

Where a thing sits decides how deep it looks, not a `depth` prop. These are the rules of the flat style for depth and nesting. They follow Atlassian's elevation levels, Material 3's tonal surfaces and WCAG 1.4.11 (non-text contrast). Cite them as "layer rule N"; the numbered rules further down are the system's own and stay "rule N".

### 1. Five levels, one surface and one shadow each

| Level   | Surface               | Shadow                    | What sits on it                       |
| ------- | --------------------- | ------------------------- | ------------------------------------- |
| Sunken  | `--ok-surface-sunken` | none                      | A well, a track, a code block         |
| Page    | `--ok-surface-page`   | none                      | The page                              |
| Raised  | `--ok-surface-raised` | `shadow-md`               | A card, a calendar, a chart panel     |
| Overlay | `--ok-surface-float`  | `shadow-lg`               | A menu, a popover, a tooltip, a toast |
| Modal   | `--ok-surface-modal`  | `shadow-xl`, plus a scrim | A dialog, a drawer                    |

Nothing else in a component draws a shadow.

```tsx
// Do: the surface's own level.
<div className="rounded-(--ok-radius-surface) bg-(--ok-surface-raised) shadow-md">…</div>
// Don't: a level's shadow on another level's fill, or a shadow of the component's own.
<div className="bg-(--ok-surface-page) shadow-sm">…</div>
```

### 2. One shadow per stack

Anything inside a raised, overlay or modal surface draws no shadow of its own. An overlay may open from an overlay or a modal (a menu in a dialog): it keeps `shadow-lg` and sits on the z layers.

```tsx
// Do: the field is a fill, the card has the shadow.
<Card><Input variant="soft" /></Card>
// Don't: a shadowed tile in a shadowed card.
<Card><div className="shadow-md">…</div></Card>
```

### 3. Sunken is for the page level only

Never inside a raised, overlay or modal surface: an opaque well turns into a gray patch there that matches no surface.

```tsx
// Do: a track on the page.
<div className="bg-(--ok-surface-sunken)">…</div>
// Don't: the same well inside a card or a popup; use a fill step (rule 4).
<Card><div className="bg-(--ok-surface-sunken)">…</div></Card>
```

### 4. Inside a surface, depth is a fill step

`--ok-fill-1` to `-4` are washes of the text color over the parent, so one step reads the same on the page, a card and a popup. At most two steps deep inside one surface; past that use spacing or a divider, never another box.

```tsx
// Do: a field at one step, its hover one more.
<input className="bg-(--ok-fill-2) hover:bg-(--ok-fill-3)" />
// Don't: an opaque color that is right on one surface and wrong on the others.
<input className="bg-muted" />
```

### 5. No box in a box in a box

A component placed inside a surface takes `variant="bare"` explicitly; there is no hidden automatic switch. A list of selectable rows never sits inside a wrapper panel inside a card.

```tsx
// Do: the card is the surface, the rows sit on it.
<Card><CardContent><Question variant="bare" … /></CardContent></Card>
// Don't: a panel in a card, rows in the panel.
<Card><CardContent><Question … /></CardContent></Card>
```

### 6. Selection is a mark first

A filled radio dot or a check, at 3:1 or more against what is next to it. The row may also step one fill deeper and set its label at weight 500. A selected row never turns into an inverted (white) block, and color alone never carries the state.

```tsx
// Do: the mark says it, the fill and the weight agree.
<Field className="bg-(--ok-fill-1) has-data-checked:bg-(--ok-fill-2) has-data-checked:font-medium" />
// Don't: an inverted block.
<Field className="has-data-checked:bg-foreground has-data-checked:text-background" />
```

### 7. Dark mode: higher is lighter, and an overlay has an edge

A higher level is a lighter surface (`--ok-surface-modal`, then `--ok-surface-float`). Shadows stay but are weak in the dark, so an overlay and a modal also get a 1px hairline of `--ok-edge-overlay`, clear in light. The old lit edge (`--ok-lit*`, `inset-shadow-lit*`) is not part of these rules; it goes component by component and in the cleanup of the looks.

```tsx
// Do: the one token.
<div className="border border-(--ok-edge-overlay) bg-(--ok-surface-float) shadow-lg">…</div>
// Don't: a hand-mixed hairline.
<div className="border border-foreground/10 …">…</div>
```

### 8. Nested radius

An inner corner is the outer corner minus the padding between them. Set the two numbers where the nesting is, and the child takes `rounded-inner` (the formula of `--ok-radius-inner`, worked out where the child is).

```tsx
// Do: the child is 8px (p-2, --ok-space-inset-xs) in from the surface, so it rounds by what is left.
<div className="rounded-(--ok-radius-surface) p-2 [--ok-radius-outer:var(--ok-radius-surface)] [--ok-inset:var(--ok-space-inset-xs)]">
  <div className="rounded-inner bg-(--ok-fill-1)">…</div>
</div>
// Don't: a hand-written radius that stops matching when the project changes its radius.
<div className="rounded-[calc(var(--ok-radius)-8px)]">…</div>
```

### 9. More contrast and forced colors give the edge back

Under `prefers-contrast: more` and in forced colors, every raised, overlay and modal surface draws a 1px `border-strong` edge, through the one utility `ok-edge-contrast`. A fill and a shadow are not an edge at 3:1 for a person who needs one (WCAG 1.4.11).

```tsx
// Do
<div className="bg-(--ok-surface-raised) shadow-md ok-edge-contrast">…</div>
// Don't: a border that is always on, which breaks rule 5.
<div className="border border-border bg-(--ok-surface-raised)">…</div>
```

### How the layer rules are held

`/lab/geometry/layers/<locale>/<item>` draws every docs example of an item in a frame, and the "layers" case of `tests/e2e/geometry.e2e.ts` walks the DOM of each. It fails an element that has its own background or shadow inside two ancestors that have their own (layer rules 4 and 5), and an element with a shadow inside a raised, overlay or modal surface (layer rule 2). The examples that fail today are listed in `KNOWN_LAYER_FAILURES` in that spec, which only shrinks. Layer rules 1, 3, 6 to 9 are applied in review, and layer rule 6 is held for Question by `tests/unit/question.test.tsx`.

## The rules

These are the rules of the system. A reviewer cites them by number.

1. Every visual value in `registry/okui/**` is a token or a Tailwind utility on the scale. No `[...]` values except a `calc()` of tokens, a system color under `forced-colors`, a `transition-[...]` property list, `env(safe-area-*)`, and allow-list items.
2. Every control takes height, padding, gap, icon and text from the control bundle for its size. No `h-8` or `px-3` on a control.
3. Every list row takes `--ok-row-*`.
4. Color: semantic roles and fill steps only. No `foreground/10` or `color-mix()` in a component; use `--ok-fill-*` or a state layer.
5. Variants differ by fill and ink, never by a border. No outline variant.
6. Raised = `shadow-md`, floating = `shadow-lg`, modal = `shadow-xl`. No other shadow on a component.
7. Hover and press are overlays (`ok-hover`), press deeper than hover. Never change the fill color itself on hover.
8. Disabled = `--ok-disabled-opacity`. Never 40 or 60.
9. Motion through `--ok-dur-*` and `--ok-ease-*`. No `duration-200`, `ease-out`, `ease-in`, `ease-in-out` or `cubic-bezier()` in a class, and no use-name with a length of its own except the named exceptions.
10. z-index through `--ok-z-*`.
11. Nested radius through `rounded-inner`. No hand-written `calc(radius - pad)`.
12. Text through the type scale; Arabic leading comes with `ok-text`. No `text-[13px]` or `leading-[1.4]`.
13. Component tokens are `--ok-<component>-*`, declared once at the top of the file, listed in the component's API table.
14. Logical CSS only, strings from `messages.ts`, icons from the OKUI set.
15. The docs site may not redefine a shipped token; site-only tokens use `--site-*`.

### What counts as "on the scale" in rule 1

The reader in `tests/unit/helpers/design-rules.ts` allows these bracket forms and no others:

- a `calc()` whose operands are all tokens: `var(--ok-*)`, unitless numbers, and `calc`, `min`, `max`, `clamp`. `min-h-[calc(var(--ok-textarea-min)*1.5)]` passes; `max-w-[calc(100vw-1rem)]` does not (it has a length of its own);
- a system color on a `forced-colors:` variant (`forced-colors:bg-[Highlight]`);
- a `transition-[...]` property list (`transition-[opacity,scale]`);
- `env(safe-area-*)`, with or without a `max()` around it;
- a custom property given a token (`[--ok-edge:var(--border-strong)]`). This is the only way a class scopes a token to a state or a size, and the value is a token, so it is not a value of its own.

Arbitrary variants (`data-[state=open]:`, `[&_svg]:`) are selectors, not values, and are not read. The form for a token in a utility is the parenthesized one, `h-(--ok-control-md)`, not `h-[var(--ok-control-md)]`.

## How the rules are held

Four ratchet tests read every shipped TypeScript file (`registry/okui/**/*.ts{,x}`, the generated icon modules excepted) and compare what they find with an `ALLOWED` list that matches today's code: file, rule, count and reason. They follow the pattern of `tests/unit/agent-contract.test.ts`:

- a use that is not in the list fails, and so does a count that grew;
- an entry whose file now has fewer than it lists fails until the count is lowered, so the list can only shrink;
- an entry names an existing file, once, with a reason.

| Test                                  | Rules held                                                                                                                                                                                                                                                 |
| ------------------------------------- | ---------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| `tests/unit/arbitrary-values.test.ts` | 1. Bracket values in class strings, by kind: `component-var`, `css-property`, `size`, `shape`, `color`, `type`, `content`.                                                                                                                                 |
| `tests/unit/scale.test.ts`            | 2 (raw `h-6` to `h-12`), 6 (a shadow other than `md`, `lg`, `xl`), 8 (`opacity-40`, `-60`), 9 (`duration-*`, `ease-out`, `ease-in`, `ease-in-out`, `ease-linear`), 10 (raw `z-*`), 11 (`rounded`, `-sm`, `-md`, `-lg`), 12 (`text-[...]`, `leading-[...]`) |
| `tests/unit/token-coverage.test.ts`   | 13 in part: every `var(--ok-*)` read is declared in a style file or by the same file, and every foundation token is read or listed as public API or unused.                                                                                                |
| `tests/unit/component-tokens.test.ts` | 13 in part: a var a component sets starts with a registered component name (the table `COMPONENTS` in the test).                                                                                                                                           |

Rule 14 is held in part: `tests/unit/shipped.test.ts` holds logical CSS, `messages.test.tsx` holds that `ar` and `en` have the same keys, and `icon-modules.test.ts` holds that the icon modules are generated. The agent-operability rules of `AGENTS.md` are held by `tests/unit/agent-contract.test.ts`.

Not yet held by a test: rules 3, 4, 5, 7, 15, the strings half of rule 14, the "declared once at the top" and "listed in the API table" halves of rule 13, and the padding, gap, icon and text halves of rule 2. They are rules a reviewer applies today. Add a ratchet for each in the PR that adopts it.

### Adding a component or changing one

- A new class string follows the rules above. A new `text-[13px]`, `duration-200`, `z-50` or `shadow-sm` fails `scale.test.ts` with the file, the line and the token to use.
- A new component file needs its name in `COMPONENTS` in `tests/unit/component-tokens.test.ts`. That registers `--ok-<name>-*`.
- A token that nothing reads yet is listed in `PUBLIC` in `tests/unit/token-coverage.test.ts`, with why; it is removed from there when a component reads it.
- When a component is reviewed and moves onto tokens, lower or delete its entries in the same PR. The tests fail until you do.
- Never add to an `ALLOWED` list to get a new use through. Fix the use.

### What the readers cannot see

They read strings, not the DOM. They do not know which element a class lands on, so `h-8` counts wherever it is written (a control or a layout part), and a class built at run time (`w-${n}`) is not seen. Each test's header says what it proves and what it cannot.

## Retiring: the three looks

The three looks (`outline`, `soft`, `bare`), the look maps (`FIELD_FOCUS`, `CONTROL_FOCUS`, `SURFACE_LOOK`, `POPUP_LOOK`), `FieldLookProvider`, `useFieldLook` and the `variant`, `focusRing` and `depth` props are being replaced by one flat style, one component at a time. They are removed in the final cleanup PR. Until then `AGENTS.md` keeps their rules, marked as retiring, and the design rules above are the ones every new change follows.
