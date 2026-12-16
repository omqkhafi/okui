// SPDX-License-Identifier: Apache-2.0
import { describe, expect, test } from "bun:test";

import {
  allUses,
  listed,
  overAllowance,
  ratchet,
  SCALE_RULES,
  scaleFindings,
  usesOf,
} from "./helpers/design-rules";

// The scale rules of docs/design-system.md: a raw utility where the system has a token or a step.
//   duration      `duration-200`, `duration-[400ms]`            rule 9: --ok-dur-*
//   ease          `ease-out`, `ease-in-out`, `ease-[…]`          rule 9: --ok-ease-*
//   z-index       `z-10`, `z-[50]`                              rule 10: --ok-z-*
//   opacity       `opacity-40`, `opacity-60`                    rule 8: --ok-disabled-opacity
//   radius        `rounded`, `rounded-sm`, `-md`, `-lg`, also on one side or corner (`rounded-s-md`)
//                                                               rule 11: radius tokens, rounded-inner
//   shadow        `shadow`, `-2xs`, `-xs`, `-sm`, `-2xl`, `-inset`, `-pressed`, `shadow-[…]`
//                                                               rule 6: shadow-md, -lg, -xl
//   text-size     `text-[13px]`                                 rule 12: the type scale
//   leading       `leading-[1.4]`                               rule 12: the step's leading, ok-text
//   control-height `h-6` to `h-12`                              rule 2: the control bundle
// `duration-0` is not a duration: under motion-reduce it takes the motion away. A bracket value that
// rule 1 allows (a calc() of tokens) is not raw, so `z-[calc(100-var(--toast-index))]` passes.
//
// PROVES: a shipped TypeScript file has no more of each of these utilities than ALLOWED lists, and a
// use that is new in a file fails with the line and the token to use instead.
// CANNOT PROVE: that `h-8` is on a control (the reader cannot tell a control from a part, so every
// `h-6` to `h-12` counts, which is why the list holds layout parts as well); that a token is the right
// one; anything about a class built at run time. `shadow` and `rounded` alone in a string are words
// ("rounded" is an icon family), not classes, and are skipped.

const REASON = {
  duration:
    "A raw duration in a class. An --ok-dur-* token replaces it when the component is reviewed (rule 9).",
  ease: "A raw easing in a class (ease-out, ease-in-out, a cubic-bezier). --ok-ease-* replaces it when the component is reviewed (rule 9).",
  zIndex:
    "A raw z-index in a class. An --ok-z-* layer replaces it when the component is reviewed (rule 10).",
  opacity:
    "opacity-40 or opacity-60 for a disabled, pending or dimmed state. --ok-disabled-opacity replaces it (rule 8).",
  radius:
    "Tailwind's rounded, rounded-sm, -md or -lg, or one side of them. The control or surface radius, or rounded-inner, replaces it (rule 11).",
  shadow:
    "A shadow outside the three rungs (md raised, lg floating, xl modal). It moves to a rung or goes when the component is reviewed (rule 6).",
  textSize:
    "A raw font size in a class. A step of the type scale replaces it when the component is reviewed (rule 12).",
  leading:
    "A raw line height in a class. The leading of the type step replaces it, with ok-text for Arabic (rule 12).",
  controlHeight:
    "h-6 to h-12 written by hand. A control takes its height from the bundle of its size; a part that is not a control takes a token (rules 2 and 3).",
};

const ALLOWED = [
  ...listed("text-size", REASON.textSize, {
    "components/accordion.tsx": 1,
    "components/activity.tsx": 1,
    "components/area-chart.tsx": 1,
    "components/attachment.tsx": 2,
    "components/avatar.tsx": 2,
    "components/badge.tsx": 1,
    "components/breadcrumb.tsx": 1,
    "components/button.tsx": 1,
    "components/chart-annotations.tsx": 1,
    "components/chart-crosshair.tsx": 1,
    "components/chart-legend.tsx": 2,
    "components/chart-reference.tsx": 1,
    "components/chart.tsx": 2,
    "components/choropleth-chart-marker.tsx": 1,
    "components/code.tsx": 2,
    "components/color-picker.tsx": 4,
    "components/confirm-button.tsx": 1,
    "components/confirmation.tsx": 2,
    "components/countdown.tsx": 1,
    "components/diff-review.tsx": 1,
    "components/expanding-search.tsx": 2,
    "components/field.tsx": 1,
    "components/gantt-chart-axis.tsx": 2,
    "components/gantt-chart-bars.tsx": 5,
    "components/gantt-chart-connect.tsx": 1,
    "components/gantt-chart-labels.tsx": 3,
    "components/gantt-chart-overlays.tsx": 1,
    "components/gantt-chart.tsx": 1,
    "components/gauge-chart.tsx": 1,
    "components/heatmap-chart.tsx": 1,
    "components/inline-edit.tsx": 2,
    "components/input.tsx": 1,
    "components/kbd.tsx": 3,
    "components/markdown.tsx": 2,
    "components/mention-input.tsx": 1,
    "components/morph-select.tsx": 1,
    "components/password-input.tsx": 1,
    "components/pie-chart.tsx": 2,
    "components/rich-text-editor.tsx": 3,
    "components/sankey-chart.tsx": 2,
    "components/segmented.tsx": 1,
    "components/slider-styles.tsx": 1,
    "components/table.tsx": 1,
    "components/tag-input.tsx": 1,
    "components/terminal.tsx": 1,
    "components/toggle.tsx": 1,
    "components/tool.tsx": 1,
    "components/undo-toast.tsx": 1,
    "components/waterfall.tsx": 2,
    "lib/calendar-look.tsx": 2,
    "lib/pie-chart-core.ts": 2,
    "lib/polar-core.tsx": 2,
  }),
  ...listed("shadow", REASON.shadow, {
    "components/carousel.tsx": 2,
    "components/chart-annotations.tsx": 1,
    "components/color-picker.tsx": 1,
    "components/funnel-chart.tsx": 1,
    "components/gantt-chart-bars.tsx": 1,
    "components/gantt-chart-connect.tsx": 1,
    "components/image-cropper.tsx": 4,
    "components/kbd.tsx": 2,
    "components/scroll-area.tsx": 1,
    "components/scrub-input.tsx": 1,
    "components/segmented.tsx": 2,
    "components/slide-button.tsx": 1,
    "components/slider-styles.tsx": 1,
    "components/slider.tsx": 3,
    "components/tooltip.tsx": 1,
    "lib/choice.ts": 2,
    "lib/look-maps.ts": 11,
  }),
  ...listed("z-index", REASON.zIndex, {
    "components/announcement-bar.tsx": 3,
    "components/avatar.tsx": 1,
    "components/badge.tsx": 1,
    "components/bar-chart.tsx": 2,
    "components/button.tsx": 2,
    "components/carousel.tsx": 1,
    "components/chart-annotations.tsx": 1,
    "components/chart-brush.tsx": 1,
    "components/chart-crosshair.tsx": 1,
    "components/chart.tsx": 4,
    "components/choropleth-chart-tooltip.tsx": 1,
    "components/code-input.tsx": 1,
    "components/code.tsx": 1,
    "components/data-grid.tsx": 3,
    "components/date-picker.tsx": 2,
    "components/drawer.tsx": 2,
    "components/expanding-search.tsx": 2,
    "components/file-dropzone.tsx": 4,
    "components/float-button.tsx": 3,
    "components/float.tsx": 3,
    "components/gantt-chart-axis.tsx": 1,
    "components/gantt-chart-tooltip.tsx": 2,
    "components/gantt-chart.tsx": 1,
    "components/heatmap-chart-tooltip.tsx": 1,
    "components/image-cropper.tsx": 2,
    "components/matrix-chart.tsx": 4,
    "components/menu.tsx": 1,
    "components/morph-select.tsx": 3,
    "components/resizable.tsx": 2,
    "components/sankey-chart.tsx": 1,
    "components/scroll-area.tsx": 4,
    "components/scrub-input.tsx": 5,
    "components/segmented.tsx": 3,
    "components/select.tsx": 1,
    "components/slider-strip.tsx": 1,
    "components/slider-styles.tsx": 1,
    "components/slider.tsx": 1,
    "components/table.tsx": 3,
    "components/tag-input.tsx": 1,
    "components/timeline.tsx": 1,
    "components/toggle.tsx": 1,
    "components/toolbar.tsx": 1,
    "components/voice.tsx": 2,
    "components/waterfall.tsx": 2,
    "lib/calendar-system.tsx": 1,
  }),
  ...listed("control-height", REASON.controlHeight, {
    "components/activity.tsx": 1,
    "components/attachment.tsx": 1,
    "components/badge.tsx": 2,
    "components/bar-chart.tsx": 4,
    "components/calendar.tsx": 1,
    "components/carousel.tsx": 1,
    "components/chart-brush.tsx": 3,
    "components/command.tsx": 3,
    "components/countdown.tsx": 4,
    "components/diff-review.tsx": 3,
    "components/drawer.tsx": 1,
    "components/gantt-chart-axis.tsx": 1,
    "components/gantt-chart-fill.tsx": 1,
    "components/gantt-chart-tooltip.tsx": 1,
    "components/kbd.tsx": 1,
    "components/matrix-chart.tsx": 2,
    "components/mention-input.tsx": 4,
    "components/menu.tsx": 2,
    "components/phone-input.tsx": 1,
    "components/pie-chart.tsx": 1,
    "components/question.tsx": 1,
    "components/resizable.tsx": 1,
    "components/select.tsx": 4,
    "components/slider-strip.tsx": 5,
    "components/slider-styles.tsx": 4,
    "components/slider.tsx": 1,
    "components/spreadsheet.tsx": 1,
    "components/tag-input.tsx": 8,
    "components/voice-note.tsx": 1,
    "components/waterfall.tsx": 1,
    "lib/calendar-look.tsx": 3,
    "lib/calendar-system.tsx": 3,
  }),
  ...listed("ease", REASON.ease, {
    "components/area-chart.tsx": 1,
    "components/bar-chart.tsx": 2,
    "components/chart-legend.tsx": 1,
    "components/chart-particle-line.tsx": 1,
    "components/chart-trend.tsx": 1,
    "components/chart.tsx": 8,
    "components/choropleth-chart-dot-grid.tsx": 2,
    "components/choropleth-chart-feature.tsx": 2,
    "components/choropleth-chart-layers.tsx": 2,
    "components/choropleth-chart-marker.tsx": 2,
    "components/choropleth-chart.tsx": 2,
    "components/confirm-button.tsx": 1,
    "components/gantt-chart-axis.tsx": 4,
    "components/gantt-chart-bars.tsx": 1,
    "components/gantt-chart-connect.tsx": 1,
    "components/gantt-chart-dependencies.tsx": 4,
    "components/line-chart.tsx": 1,
    "components/menu.tsx": 3,
    "components/pie-chart.tsx": 1,
    "components/radial-chart.tsx": 12,
    "components/slider-styles.tsx": 1,
    "components/voice-note.tsx": 1,
    "lib/calendar-look.tsx": 1,
  }),
  ...listed("duration", REASON.duration, {
    "components/alert.tsx": 1,
    "components/area-chart.tsx": 1,
    "components/avatar.tsx": 1,
    "components/bar-chart.tsx": 1,
    "components/chart-annotations.tsx": 2,
    "components/chart-legend.tsx": 2,
    "components/chart-particle-line.tsx": 1,
    "components/chart.tsx": 1,
    "components/choropleth-chart-marker.tsx": 2,
    "components/code.tsx": 1,
    "components/confirm-button.tsx": 1,
    "components/context.tsx": 2,
    "components/doubt-button.tsx": 1,
    "components/float-button.tsx": 2,
    "components/float.tsx": 2,
    "components/gantt-chart-axis.tsx": 2,
    "components/gantt-chart-bars.tsx": 4,
    "components/gantt-chart-connect.tsx": 2,
    "components/gantt-chart-dependencies.tsx": 1,
    "components/gantt-chart-labels.tsx": 1,
    "components/hold-button.tsx": 1,
    "components/kbd.tsx": 1,
    "components/meter.tsx": 1,
    "components/radar-chart.tsx": 1,
    "components/radial-chart.tsx": 1,
    "components/reveal-button.tsx": 1,
    "components/scroll-area.tsx": 3,
    "components/slide-button.tsx": 2,
    "components/slider-styles.tsx": 1,
    "components/undo-toast.tsx": 1,
    "components/voice-note.tsx": 1,
    "lib/calendar-look.tsx": 1,
  }),
  ...listed("leading", REASON.leading, {
    "components/code.tsx": 1,
    "components/countdown.tsx": 2,
    "components/field.tsx": 1,
    "components/inline-edit.tsx": 1,
    "components/markdown.tsx": 1,
    "components/mention-input.tsx": 7,
  }),
  ...listed("opacity", REASON.opacity, {
    "components/badge.tsx": 2,
    "components/code.tsx": 1,
    "components/data-grid.tsx": 2,
    "components/data-table.tsx": 2,
    "components/gantt-chart-bars.tsx": 1,
    "components/mention-input.tsx": 1,
    "components/menu.tsx": 1,
    "components/number-input.tsx": 1,
    "components/password-input.tsx": 1,
    "components/select.tsx": 2,
    "components/tag-input.tsx": 1,
    "components/trace.tsx": 1,
    "components/trigger-menu.tsx": 1,
    "lib/date-field.ts": 1,
  }),
  ...listed("radius", REASON.radius, {
    "components/chart-brush.tsx": 1,
    "components/code-input.tsx": 1,
    "components/data-grid.tsx": 1,
    "components/gantt-chart-connect.tsx": 1,
    "components/input.tsx": 2,
    "components/markdown.tsx": 1,
    "components/matrix-chart.tsx": 1,
    "components/popover.tsx": 1,
    "components/slider-strip.tsx": 1,
  }),
  ...listed(
    "shadow",
    "Not a class: `shadow` is a variable of the fold shader's GLSL source, which the reader sees as a token because the string holds several words.",
    { "lib/voice-renderer.ts": 2 },
  ),
];

const uses = allUses();

describe("the reader", () => {
  const found = (classes: string) =>
    scaleFindings(usesOf(`const a = "${classes}";`)).map((f) => f.rule);

  test("catches each raw utility", () => {
    expect(found("text-[13px]")).toEqual(["text-size"]);
    expect(found("leading-[1.4]")).toEqual(["leading"]);
    expect(found("duration-200 hover:duration-[400ms]")).toEqual(["duration", "duration"]);
    expect(found("ease-out ease-in-out ease-[cubic-bezier(0.1,0.2,0.3,0.4)]")).toEqual([
      "ease",
      "ease",
      "ease",
    ]);
    expect(found("z-10 -z-10 z-[50]")).toEqual(["z-index", "z-index", "z-index"]);
    expect(found("opacity-40 disabled:opacity-60")).toEqual(["opacity", "opacity"]);
    expect(found("rounded rounded-sm rounded-md rounded-lg rounded-s-md")).toHaveLength(5);
    expect(found("shadow shadow-sm shadow-xs shadow-2xl shadow-[0_0_0_1px_red]")).toHaveLength(5);
    expect(found("h-6 h-8 h-12 hover:h-10")).toHaveLength(4);
  });

  test("allows the scale", () => {
    expect(
      found(
        "duration-(--ok-dur-hover) ease-(--ok-ease-out) z-(--ok-z-popup) opacity-(--ok-disabled-opacity) " +
          "opacity-50 rounded-(--ok-radius-control) rounded-inner rounded-full shadow-md shadow-lg shadow-xl " +
          "shadow-none shadow-foreground/10 text-sm text-(length:--ok-control-md-text) " +
          "leading-(--ok-control-md-leading) h-(--ok-control-md) h-5 h-14 motion-reduce:duration-0 " +
          "ease-linear z-[calc(100-var(--toast-index,0))] forced-colors:text-[HighlightText]",
      ),
    ).toEqual([]);
  });

  test("a lone word is not a class", () => {
    expect(found("rounded")).toEqual([]);
    expect(found("shadow")).toEqual([]);
    expect(found("rounded flex")).toEqual(["radius"]);
  });

  test("a new text-[13px] in a component fails, with the step to use instead", () => {
    const fixture = usesOf(
      `export const Part = () => <span className="text-[13px] flex" />;`,
      "components/button.tsx",
    );
    // The shipped tree as it is passes; with the fixture added, the one new use is over the list.
    expect(overAllowance(scaleFindings(uses), ALLOWED)).toEqual([]);
    const over = overAllowance([...scaleFindings(uses), ...scaleFindings(fixture)], ALLOWED);
    expect(over).toHaveLength(1);
    expect(over[0]).toContain("text-size components/button.tsx:");
    expect(over[0]).toContain("text-[13px] (rule 12: use a step of the type scale)");
  });

  test("every rule names its rule of the document and a fix to name", () => {
    for (const rule of SCALE_RULES) {
      expect(rule.designRule).toBeGreaterThan(0);
      expect(rule.fix.length).toBeGreaterThan(5);
    }
  });
});

describe("shipped source", () => {
  ratchet(
    scaleFindings(uses),
    ALLOWED,
    SCALE_RULES.map((rule) => rule.rule),
  );
});
