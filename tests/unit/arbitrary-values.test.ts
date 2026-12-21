// SPDX-License-Identifier: Apache-2.0
import { describe, expect, test } from "bun:test";

import {
  allUses,
  ARBITRARY_KINDS,
  arbitraryFindings,
  listed,
  ratchet,
  usesOf,
} from "./helpers/design-rules";

// Rule 1 of docs/design-system.md: every visual value in registry/okui/** is a token or a Tailwind
// utility on the scale, so a class holds no `[...]` value except:
//   - a calc() of tokens (`min-h-[calc(var(--ok-textarea-min)*1.5)]`: variables, unitless numbers and
//     calc, min, max and clamp, with no length, percentage or keyword of its own);
//   - a system color under forced-colors (`forced-colors:bg-[Highlight]`);
//   - a `transition-[...]` property list;
//   - `env(safe-area-*)`;
//   - a custom property given a token (`[--ok-edge:var(--border-strong)]`), which is how a class scopes
//     a token to a state or a size and is not a value of its own;
//   - what is in ALLOWED below, which is today's code and can only shrink.
// A use that a scale rule owns (`text-[…]`, `leading-[…]`, `z-[…]`, `shadow-[…]`, `duration-[…]`,
// `ease-[…]`) is counted by scale.test.ts and not here, so one use has one entry.
//
// PROVES: no class string of a shipped TypeScript file has a bracket value of a kind not listed. The
// kinds are the rules of ALLOWED: component-var (a raw value given to a custom property), css-property
// (an arbitrary property such as `[direction:ltr]`), size, shape, color, type and content.
// CANNOT PROVE: that a bracket value is in a class. The reader takes every token of every string
// literal, so a string that looks like `w-[3px]` counts, and a class built from pieces at run time
// (`w-${size}`) is not seen. Selectors in variants (`data-[state=open]:`, `[&_svg]:`) are not values
// and are not read. CSS files are not read: foundation.css declares the tokens, so it holds the raw
// values by design.

const REASON = {
  componentVar:
    "Sets its own component var to a raw value in a class, per size or state. Moving it into the control bundle or an --ok-<component>-* token changes that component's sizing, so it waits for the component's own pass (rules 2 and 13).",
  gutterSwitch:
    "A unitless 0, 1 or 3 that switches a part of the end gutter on (the close button, the paging buttons) from a data attribute or a breakpoint. A number has no token and no unit; the lengths it multiplies are tokens.",
  categoricalHue:
    "The six categorical hues of Badge (`color`): each is the lightness and chroma of the `info` role at its own hue angle, written as a relative color. A role cannot say a hue angle, and a token for each would be a theme change of its own.",
  cssProperty:
    "A CSS property with no Tailwind utility, written as an arbitrary property (direction, clip-path, mask-image, outline, scrollbar-width). It stays because nothing else can say it; where it carries a visual value it should take a token.",
  size: "A raw size, offset, ratio or grid track that belongs to one component's layout. A token needs a decision about that layout (rules 1 and 2), so it is the component's own pass, not a swap.",
  shape:
    "A radius that follows its parent (`rounded-[inherit]`, which has no utility, or the control radius less a gap in a calc()), a 1px or 3px sliver, or the 25% halo of the ring color. The followers want `rounded-inner` once each is checked against its parent's radius (rules 1 and 11); the halo is a color-mix that no role says.",
  color:
    "A raw color: color-mix(), a system color outside forced-colors, a gradient. A role or an --ok-fill-* step would replace it, but each is a mix of two states or a fade that no step spells (rules 1 and 4).",
  type: "`font-[inherit]` and `font-[weight:inherit]`: the part takes the font of the text around it, which no step of the type scale says (rule 12).",
};

const ALLOWED = [
  ...listed("shape", REASON.shape, {
    "components/button.tsx": 4,
    "components/color-picker.tsx": 2,
    "components/confirm-button.tsx": 3,
    "components/hold-button.tsx": 1,
    "components/popover.tsx": 1,
    "components/scroll-area.tsx": 2,
    "components/slide-button.tsx": 2,
    "components/slider-strip.tsx": 1,
    "components/slider-styles.tsx": 1,
    "components/toggle.tsx": 1,
    "components/toolbar.tsx": 2,
    "components/tooltip.tsx": 1,
    "lib/look-maps.ts": 4,
  }),
  ...listed(
    "shape",
    "The image and the fallback take the radius of the avatar (`rounded-[inherit]`, which has no utility), and the ring is the color a Card sets in `--ok-avatar-ring`, with the page color as its fallback, which a utility cannot say.",
    { "components/avatar.tsx": 4 },
  ),
  ...listed("component-var", REASON.gutterSwitch, {
    "components/announcement-bar.tsx": 5,
  }),
  ...listed("component-var", REASON.categoricalHue, {
    "components/badge.tsx": 6,
  }),
  ...listed("component-var", REASON.componentVar, {
    "components/accordion.tsx": 4,
    "components/breadcrumb.tsx": 1,
    "components/button.tsx": 3,
    "components/collapsible.tsx": 2,
    "components/color-picker.tsx": 8,
    "components/command.tsx": 4,
    "components/countdown.tsx": 2,
    "components/date-input.tsx": 3,
    "components/date-picker.tsx": 12,
    "components/field.tsx": 1,
    "components/file-dropzone.tsx": 1,
    "components/float-button.tsx": 1,
    "components/inline-edit.tsx": 1,
    "components/menu.tsx": 3,
    "components/morph-select.tsx": 14,
    "components/popover.tsx": 1,
    "components/rating.tsx": 4,
    "components/scroll-area.tsx": 4,
    "components/segmented.tsx": 1,
    "components/signature-pad.tsx": 2,
    "components/slide-button.tsx": 1,
    "components/slider-strip.tsx": 2,
    "components/slider-styles.tsx": 45,
    "components/slider.tsx": 7,
    "components/swap-button.tsx": 1,
    "components/timeline.tsx": 18,
    "components/toggle.tsx": 2,
    "components/toolbar.tsx": 5,
    "components/tooltip.tsx": 1,
    "lib/choice.ts": 4,
    "lib/control.ts": 2,
    "lib/look-maps.ts": 2,
  }),
  ...listed(
    "component-var",
    "The `inherit` size is as high as the text around it, so its height is `1.6em`: an em has no token, and it is the one value a cap of this size takes from its surroundings.",
    {
      "components/kbd.tsx": 1,
    },
  ),
  ...listed("css-property", REASON.cssProperty, {
    "components/announcement-bar.tsx": 1,
    "components/button.tsx": 2,
    "components/checkbox.tsx": 6,
    "components/code.tsx": 4,
    "components/color-picker.tsx": 11,
    "components/confirm-button.tsx": 2,
    "components/date-input.tsx": 1,
    "components/date-picker.tsx": 7,
    "components/dialog.tsx": 1,
    "components/drawer.tsx": 2,
    "components/search-items.tsx": 1,
    "components/hold-button.tsx": 5,
    "components/input-control.tsx": 2,
    "components/input-suggest.tsx": 1,
    "components/markdown.tsx": 1,
    "components/mention-input.tsx": 3,
    "components/menu.tsx": 2,
    "components/message-scroller.tsx": 2,
    "components/morph-select.tsx": 3,
    "components/popover.tsx": 2,
    "components/reveal-button.tsx": 3,
    "components/rich-text-editor.tsx": 1,
    "components/scrub-input.tsx": 1,
    "components/segmented.tsx": 3,
    "components/slider-styles.tsx": 2,
    "components/switch.tsx": 1,
    "components/textarea.tsx": 1,
    "components/tooltip.tsx": 2,
    "components/tree.tsx": 5,
    "lib/look-maps.ts": 4,
  }),
  ...listed(
    "content",
    "A glyph or a counter that CSS draws in a line's margin (`+`, `−`, `$`, the line number), so a selection never copies it. Nothing in a class can say it.",
    {
      "components/code.tsx": 4,
    },
  ),
  ...listed(
    "content",
    "The text of a placeholder read from an attribute (`attr(aria-placeholder)`) and the required mark of a label (`'*' / ''`, read by no screen reader). Nothing in a class can say either.",
    {
      "components/label.tsx": 1,
      "components/mention-input.tsx": 1,
      "components/rich-text-editor.tsx": 1,
    },
  ),
  ...listed("size", REASON.size, {
    "components/alert.tsx": 1,
    "components/button.tsx": 1,
    "components/card.tsx": 1,
    "components/carousel.tsx": 1,
    "components/code.tsx": 1,
    "components/color-picker.tsx": 1,
    "components/command.tsx": 1,
    "components/confirm-button.tsx": 1,
    "components/context.tsx": 1,
    "components/data-grid.tsx": 1,
    "components/date-input.tsx": 1,
    "components/date-picker.tsx": 1,
    "components/dialog.tsx": 1,
    "components/drawer.tsx": 4,
    "components/empty-state.tsx": 1,
    "components/search-items.tsx": 1,
    "components/field.tsx": 6,
    "components/float-button.tsx": 2,
    "components/hold-button.tsx": 1,
    "components/inline-edit.tsx": 1,
    "components/menu.tsx": 9,
    "components/popover.tsx": 1,
    "components/rating.tsx": 2,
    "components/rich-text-editor.tsx": 1,
    "components/scroll-area.tsx": 1,
    "components/segmented.tsx": 1,
    "components/separator.tsx": 1,
    "components/slider-strip.tsx": 1,
    "components/slider-styles.tsx": 10,
    "components/slider.tsx": 2,
    "components/slot-picker.tsx": 1,
    "components/switch.tsx": 1,
    "components/timeline.tsx": 10,
    "components/toolbar.tsx": 2,
    "components/waterfall.tsx": 2,
    "lib/choice.ts": 1,
  }),
  ...listed(
    "size",
    "The `inherit` size pads the cap by `0.4em` of the text around it, with no token for an em; it is the pair of its height `1.6em`.",
    {
      "components/kbd.tsx": 1,
    },
  ),
  ...listed("color", REASON.color, {
    "components/float-button.tsx": 5,
    "components/hold-button.tsx": 1,
    "components/slider-strip.tsx": 1,
    "components/split-button.tsx": 1,
    "lib/control.ts": 4,
    "lib/look-maps.ts": 6,
  }),
  ...listed("type", REASON.type, {
    "components/date-input.tsx": 1,
    "components/inline-edit.tsx": 1,
  }),
];

const uses = allUses();

describe("the reader", () => {
  // The classes of a string in a shipped file, and the bracket values among them that are not allowed.
  const found = (classes: string) =>
    arbitraryFindings(usesOf(`const a = "${classes}";`)).map((f) => f.text);

  test("allows the forms of rule 1", () => {
    for (const allowed of [
      "min-h-[calc(var(--ok-textarea-min)*1.5)]",
      "transition-[opacity,scale]",
      "forced-colors:bg-[Highlight]",
      "pb-[env(safe-area-inset-bottom)]",
      "[--ok-edge:var(--border-strong,var(--border))]",
      "h-(--ok-control-md) rounded-inner w-full",
    ]) {
      expect(found(allowed)).toEqual([]);
    }
  });

  test("catches a value of its own", () => {
    for (const value of [
      "w-[32rem]",
      "max-w-[calc(100vw-1rem)]",
      "bg-[color-mix(in_oklab,var(--muted),var(--foreground)_5%)]",
      "[--ok-button-gap:0.5rem]",
      "[direction:ltr]",
      "bg-[Highlight]",
      "bg-foreground/[0.04]",
      "rounded-[var(--ok-radius-control-sm)]",
      "content-['']",
    ]) {
      expect(found(value)).toEqual([value]);
    }
    expect(found("hover:data-[open]:grid-cols-[1fr_auto]")).toHaveLength(1);
  });

  test("does not read selectors, variants or words that are not classes", () => {
    expect(found("[&_svg]:size-4 data-[state=open]:flex a[href] uColors[4]")).toEqual([]);
  });

  test("a use is counted by one test: the scale owns text, leading, z and shadow", () => {
    expect(found("text-[13px] leading-[1.4] z-[5] shadow-[0_0_0_1px_red] duration-[2s]")).toEqual(
      [],
    );
  });

  test("every kind it reports is one the allow-list can name", () => {
    for (const finding of arbitraryFindings(uses))
      expect(ARBITRARY_KINDS as readonly string[]).toContain(finding.rule);
  });
});

describe("shipped source", () => {
  test("the scan reads every shipped file", () => {
    expect(new Set(uses.map((use) => use.file)).size).toBeGreaterThan(150);
  });

  ratchet(arbitraryFindings(uses), ALLOWED, ARBITRARY_KINDS);
});
