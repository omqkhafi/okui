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
    "Sets its own component var to a raw value in a class, per size or state. The value becomes a control-bundle or --ok-<component>-* token (rules 2 and 13) when the component is reviewed.",
  gutterSwitch:
    "A unitless 0, 1 or 3 that switches a part of the end gutter on (the close button, the paging buttons) from a data attribute or a breakpoint. A number has no token and no unit; the lengths it multiplies are tokens.",
  categoricalHue:
    "The six categorical hues of Badge (`color`): each is the lightness and chroma of the `info` role at its own hue angle, written as a relative color. A role cannot say a hue angle, and a token for each would be a theme change of its own.",
  cssProperty:
    "A CSS property with no Tailwind utility, written as an arbitrary property (direction, clip-path, mask-image, outline, scrollbar-width). A utility or a token replaces it where it carries a visual value.",
  size: "A raw size, offset, ratio or grid track in a class. A token or a step of the scale replaces it when the component is reviewed (rules 1 and 2).",
  shape:
    "A raw radius or ring, or `inherit`. The radius tokens and rounded-inner replace it (rules 1 and 11).",
  color:
    "A raw color: color-mix(), a system color outside forced-colors, a gradient. A semantic role or an --ok-fill-* step replaces it (rules 1 and 4).",
  type: "A raw font value (`font-[inherit]`). A step of the type scale replaces it (rule 12).",
  content:
    "`content-['']` is redundant: Tailwind 4's before: and after: variants already set an empty content. Delete the class when the component is reviewed.",
};

const ALLOWED = [
  ...listed("shape", REASON.shape, {
    "components/accordion.tsx": 1,
    "components/button.tsx": 4,
    "components/card.tsx": 1,
    "components/choropleth-chart-tooltip.tsx": 1,
    "components/code-input.tsx": 2,
    "components/code.tsx": 1,
    "components/collapsible.tsx": 1,
    "components/color-picker.tsx": 2,
    "components/confirm-button.tsx": 3,
    "components/date-input.tsx": 1,
    "components/expanding-search.tsx": 2,
    "components/file-dropzone.tsx": 1,
    "components/gantt-chart-bars.tsx": 1,
    "components/gantt-chart-connect.tsx": 1,
    "components/gantt-chart-fill.tsx": 1,
    "components/heatmap-chart-tooltip.tsx": 1,
    "components/hold-button.tsx": 1,
    "components/menu.tsx": 1,
    "components/popover.tsx": 1,
    "components/sankey-chart.tsx": 1,
    "components/scroll-area.tsx": 2,
    "components/slide-button.tsx": 2,
    "components/slider-strip.tsx": 1,
    "components/slider-styles.tsx": 1,
    "components/toggle.tsx": 1,
    "components/toolbar.tsx": 2,
    "components/tooltip.tsx": 1,
    "lib/calendar-system.tsx": 2,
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
    "components/accordion.tsx": 10,
    "components/breadcrumb.tsx": 4,
    "components/button.tsx": 3,
    "components/card.tsx": 2,
    "components/carousel.tsx": 5,
    "components/code-command.tsx": 2,
    "components/collapsible.tsx": 8,
    "components/color-picker.tsx": 8,
    "components/command.tsx": 7,
    "components/countdown.tsx": 4,
    "components/date-input.tsx": 3,
    "components/date-picker.tsx": 14,
    "components/dialog.tsx": 2,
    "components/drawer.tsx": 2,
    "components/empty-state.tsx": 19,
    "components/expanding-search.tsx": 1,
    "components/field.tsx": 3,
    "components/file-dropzone.tsx": 1,
    "components/float-button.tsx": 1,
    "components/float.tsx": 1,
    "components/gantt-chart-labels.tsx": 2,
    "components/image-cropper.tsx": 12,
    "components/inline-edit.tsx": 1,
    "components/input.tsx": 2,
    "components/marquee.tsx": 4,
    "components/mention-input.tsx": 1,
    "components/menu.tsx": 9,
    "components/morph-select.tsx": 22,
    "components/popover.tsx": 2,
    "components/rating.tsx": 4,
    "components/scroll-area.tsx": 18,
    "components/segmented.tsx": 11,
    "components/select.tsx": 1,
    "components/signature-pad.tsx": 7,
    "components/slide-button.tsx": 1,
    "components/slider-strip.tsx": 2,
    "components/slider-styles.tsx": 46,
    "components/slider.tsx": 7,
    "components/swap-button.tsx": 1,
    "components/table.tsx": 13,
    "components/tag-input.tsx": 2,
    "components/timeline.tsx": 26,
    "components/toast.tsx": 10,
    "components/toggle.tsx": 2,
    "components/toolbar.tsx": 5,
    "components/tooltip.tsx": 1,
    "components/trace.tsx": 2,
    "components/tree.tsx": 10,
    "components/trigger-menu.tsx": 2,
    "components/undo-toast.tsx": 1,
    "components/waterfall.tsx": 10,
    "lib/choice.ts": 4,
    "lib/control.ts": 2,
    "lib/look-maps.ts": 3,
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
    "components/carousel.tsx": 1,
    "components/chart-brush.tsx": 4,
    "components/chart-projection.tsx": 1,
    "components/chart.tsx": 4,
    "components/checkbox.tsx": 6,
    "components/choropleth-chart-marker.tsx": 3,
    "components/code-input.tsx": 4,
    "components/code.tsx": 4,
    "components/color-picker.tsx": 11,
    "components/confirm-button.tsx": 2,
    "components/countdown-animated.tsx": 1,
    "components/countdown.tsx": 2,
    "components/date-input.tsx": 1,
    "components/date-picker.tsx": 7,
    "components/dialog.tsx": 1,
    "components/drawer.tsx": 2,
    "components/expanding-search.tsx": 1,
    "components/file-dropzone.tsx": 1,
    "components/gantt-chart-bars.tsx": 4,
    "components/gantt-chart.tsx": 2,
    "components/gauge-chart.tsx": 2,
    "components/heatmap-chart.tsx": 2,
    "components/hold-button.tsx": 5,
    "components/image-cropper.tsx": 8,
    "components/inline-edit.tsx": 2,
    "components/input.tsx": 3,
    "components/markdown.tsx": 1,
    "components/marquee.tsx": 3,
    "components/mention-input.tsx": 3,
    "components/menu.tsx": 4,
    "components/message-scroller.tsx": 2,
    "components/morph-select.tsx": 10,
    "components/popover.tsx": 2,
    "components/rating.tsx": 2,
    "components/resizable.tsx": 2,
    "components/reveal-button.tsx": 3,
    "components/rich-text-editor.tsx": 1,
    "components/scroll-area.tsx": 5,
    "components/scrub-input.tsx": 1,
    "components/segmented.tsx": 4,
    "components/slider-strip.tsx": 1,
    "components/slider-styles.tsx": 4,
    "components/slider.tsx": 2,
    "components/switch.tsx": 1,
    "components/textarea.tsx": 1,
    "components/toast.tsx": 1,
    "components/tooltip.tsx": 2,
    "components/tree.tsx": 5,
    "lib/chart-core.ts": 1,
    "lib/look-maps.ts": 8,
  }),
  ...listed("content", REASON.content, {
    "components/button.tsx": 1,
    "components/carousel.tsx": 1,
    "components/code.tsx": 4,
    "components/file-dropzone.tsx": 1,
    "components/image-cropper.tsx": 1,
    "components/input.tsx": 1,
    "components/label.tsx": 1,
    "components/mention-input.tsx": 1,
    "components/rich-text-editor.tsx": 1,
    "components/segmented.tsx": 1,
    "components/select.tsx": 1,
    "components/slider-styles.tsx": 1,
    "components/toggle.tsx": 1,
    "components/tree.tsx": 1,
    "components/waterfall.tsx": 2,
    "lib/calendar-look.tsx": 1,
    "lib/choice.ts": 1,
  }),
  ...listed("size", REASON.size, {
    "components/alert.tsx": 1,
    "components/button.tsx": 1,
    "components/calendar.tsx": 3,
    "components/card.tsx": 1,
    "components/carousel.tsx": 2,
    "components/chart-annotations.tsx": 1,
    "components/code-input.tsx": 1,
    "components/code.tsx": 3,
    "components/color-picker.tsx": 2,
    "components/command.tsx": 1,
    "components/confirm-button.tsx": 1,
    "components/context.tsx": 1,
    "components/countdown-animated.tsx": 1,
    "components/countdown.tsx": 6,
    "components/data-grid.tsx": 1,
    "components/data-table.tsx": 1,
    "components/date-input.tsx": 8,
    "components/date-picker.tsx": 1,
    "components/dialog.tsx": 3,
    "components/drawer.tsx": 6,
    "components/empty-state.tsx": 1,
    "components/expanding-search.tsx": 8,
    "components/field.tsx": 6,
    "components/file-dropzone.tsx": 4,
    "components/float-button.tsx": 2,
    "components/funnel-chart.tsx": 4,
    "components/gantt-chart-axis.tsx": 1,
    "components/gantt-chart-dependencies.tsx": 1,
    "components/gantt-chart-tooltip.tsx": 1,
    "components/gauge-chart.tsx": 2,
    "components/hold-button.tsx": 1,
    "components/inline-edit.tsx": 1,
    "components/input.tsx": 2,
    "components/markdown.tsx": 1,
    "components/menu.tsx": 9,
    "components/message.tsx": 1,
    "components/morph-select.tsx": 4,
    "components/phone-input.tsx": 1,
    "components/popover.tsx": 1,
    "components/rating.tsx": 2,
    "components/rich-text-editor.tsx": 2,
    "components/scroll-area.tsx": 5,
    "components/segmented.tsx": 1,
    "components/select.tsx": 2,
    "components/separator.tsx": 1,
    "components/slider-strip.tsx": 1,
    "components/slider-styles.tsx": 10,
    "components/slider.tsx": 4,
    "components/slot-picker.tsx": 1,
    "components/switch.tsx": 1,
    "components/tag-input.tsx": 4,
    "components/timeline.tsx": 11,
    "components/toast.tsx": 1,
    "components/toolbar.tsx": 2,
    "components/trace.tsx": 1,
    "components/trigger-menu.tsx": 2,
    "components/undo-toast.tsx": 1,
    "components/waterfall.tsx": 5,
    "lib/chart-core.ts": 1,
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
    "components/bar-chart.tsx": 4,
    "components/breadcrumb.tsx": 1,
    "components/chart-legend.tsx": 2,
    "components/code-input.tsx": 2,
    "components/code.tsx": 1,
    "components/color-picker.tsx": 5,
    "components/command.tsx": 1,
    "components/date-input.tsx": 2,
    "components/date-picker.tsx": 1,
    "components/file-dropzone.tsx": 2,
    "components/float-button.tsx": 5,
    "components/gantt-chart-bars.tsx": 3,
    "components/gantt-chart-connect.tsx": 2,
    "components/gantt-chart-labels.tsx": 1,
    "components/hold-button.tsx": 1,
    "components/mention-input.tsx": 2,
    "components/menu.tsx": 6,
    "components/morph-select.tsx": 1,
    "components/password-input.tsx": 3,
    "components/scroll-area.tsx": 1,
    "components/separator.tsx": 2,
    "components/slider-strip.tsx": 1,
    "components/split-button.tsx": 1,
    "components/toast.tsx": 4,
    "lib/control.ts": 4,
    "lib/look-maps.ts": 8,
  }),
  ...listed("type", REASON.type, {
    "components/accordion.tsx": 1,
    "components/date-input.tsx": 1,
    "components/file-dropzone.tsx": 1,
    "components/inline-edit.tsx": 1,
    "components/select.tsx": 2,
    "components/tag-input.tsx": 1,
    "lib/calendar-system.tsx": 1,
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
