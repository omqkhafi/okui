// SPDX-License-Identifier: Apache-2.0
import { describe, expect, test } from "bun:test";
import { readdirSync } from "node:fs";
import { join } from "node:path";

import { listed, overAllowance, ratchet, type Allowed, type Finding } from "./helpers/design-rules";
import { shippedRoot } from "./helpers/files";
import { foundationTokens, tokenUses, tokenUsesOf } from "./helpers/tokens";

// Rule 13 of docs/design-system.md: a component's own tokens are `--ok-<component>-*`, where the
// component is one of the names in COMPONENTS. A var that a component file gives a value to
// (`[--ok-btn-gap:0.5rem]`, a style object's `"--ok-crumb-max"` key) must start with a registered
// name, whether it is the component's own or the one it sets for a part it is built on
// (`--ok-loader-size` on a Loader). A foundation token that the file only overrides for its own
// subtree (`--ok-ring-color`) is not a component var. Today's others are in ALLOWED, by file and
// first word, with how many names each has. The list only shrinks, and a new component file needs
// its name in COMPONENTS, which is how its prefix is registered.
//
// PROVES: no component file sets a var of a name that is not registered, beyond ALLOWED.
// CANNOT PROVE: that a token is declared once at the top of its file, or that it is in the
// component's API table (those are documented by hand); lib/ and hooks/ are not read, so a token a
// shared module sets (`--ok-mark-share` in lib/control.ts) is checked only where a component sets it.

// One name per component family: a file named `<name>-*.tsx` (gantt-chart-axis) is a part of it.
const COMPONENTS = `
  accordion activity agent-status alert announcement-bar area-chart async-table attachment
  avatar badge bar-chart beam breadcrumb button calendar card carousel chart checkbox
  choropleth-chart citation code collapsible color-picker command confirm-button confirmation
  context countdown data-grid data-table date-input date-picker dialog diff-review doubt-button
  drawer editable-table empty-state expanding-search field file-dropzone float funnel-chart
  gantt-chart gauge-chart heatmap-chart hold-button icon image-cropper inline-edit input kbd
  label line-chart loader markdown marker marquee matrix-chart mention-input menu message meter
  model-picker morph-select number-input pagination password-input phone-input pie-chart plan
  polar-stat popover prompt-input question radar-chart radial-chart radio rating reasoning
  resizable reveal-button rich-text-editor ring-chart sankey-chart scroll-area scrub-input
  segmented select separator signature-pad skeleton slide-button slider slot-picker split-button
  spreadsheet stack-trace suggestions sunburst-chart swap-button switch table tag-input terminal
  textarea timeline toast toggle tool toolbar tooltip trace tree trigger-menu undo-toast voice
  waterfall wave
`
  .trim()
  .split(/\s+/);

const SHORT =
  "A short or part name for the component's own token (ab for announcement-bar, tl for timeline, seg for segmented). It becomes --ok-<component>-* when the component is reviewed (rule 13).";
const SHARED =
  "A name several components set (edge, mark-share, popup-duration, draw-length, start-guess, radius-self, i). It is a token of the system, so it moves to foundation.css when the components are reviewed (rule 13).";

const ALLOWED: Allowed[] = [
  ...listed("ab", SHORT, {
    "components/announcement-bar.tsx": 15,
  }),
  ...listed("ac", SHORT, {
    "components/accordion.tsx": 5,
  }),
  ...listed("bar", SHORT, {
    "components/toolbar.tsx": 3,
  }),
  ...listed("btn", SHORT, {
    "components/button.tsx": 2,
    "components/color-picker.tsx": 1,
    "components/float-button.tsx": 1,
  }),
  ...listed("car", SHORT, {
    "components/carousel.tsx": 5,
  }),
  ...listed("cd", SHORT, {
    "components/countdown.tsx": 1,
  }),
  ...listed("chip", SHORT, {
    "components/mention-input.tsx": 2,
  }),
  ...listed("co", SHORT, {
    "components/collapsible.tsx": 5,
    "components/trace.tsx": 2,
  }),
  ...listed("cp", SHORT, {
    "components/color-picker.tsx": 2,
  }),
  ...listed("cropper", SHORT, {
    "components/image-cropper.tsx": 6,
  }),
  ...listed("crumb", SHORT, {
    "components/breadcrumb.tsx": 2,
  }),
  ...listed("empty", SHORT, {
    "components/empty-state.tsx": 8,
  }),
  ...listed("face", SHORT, {
    "components/confirm-button.tsx": 1,
  }),
  ...listed("fade", SHORT, {
    "components/scroll-area.tsx": 3,
  }),
  ...listed("fill", SHORT, {
    "components/confirm-button.tsx": 1,
  }),
  ...listed("gantt", SHORT, {
    "components/gantt-chart-connect.tsx": 1,
  }),
  ...listed("gutter", SHORT, {
    "components/code.tsx": 1,
  }),
  ...listed("hold", SHORT, {
    "components/hold-button.tsx": 1,
  }),
  ...listed("ie", SHORT, {
    "components/inline-edit.tsx": 2,
  }),
  ...listed("inactive", SHORT, {
    "components/matrix-chart.tsx": 1,
  }),
  ...listed("ink", SHORT, {
    "components/signature-pad.tsx": 4,
  }),
  ...listed("lead", SHORT, {
    "components/code.tsx": 1,
  }),
  ...listed("margin", SHORT, {
    "components/code.tsx": 1,
  }),
  ...listed("panel", SHORT, {
    "components/menu.tsx": 1,
  }),
  ...listed("pe", SHORT, {
    "components/input.tsx": 1,
  }),
  ...listed("ps", SHORT, {
    "components/input.tsx": 1,
  }),
  ...listed("ring", SHORT, {
    "components/matrix-chart.tsx": 1,
  }),
  ...listed("row", SHORT, {
    "components/menu.tsx": 1,
  }),
  ...listed("scale", SHORT, {
    "components/matrix-chart.tsx": 1,
  }),
  ...listed("scrollbar", SHORT, {
    "components/scroll-area.tsx": 1,
  }),
  ...listed("scroller", SHORT, {
    "components/message-scroller.tsx": 1,
  }),
  ...listed("seg", SHORT, {
    "components/code-command.tsx": 2,
    "components/gantt-chart-labels.tsx": 2,
    "components/segmented.tsx": 9,
  }),
  ...listed("signature", SHORT, {
    "components/signature-pad.tsx": 3,
  }),
  ...listed("slide", SHORT, {
    "components/slide-button.tsx": 1,
  }),
  ...listed("suffix", SHORT, {
    "components/input.tsx": 1,
  }),
  ...listed("tl", SHORT, {
    "components/timeline.tsx": 8,
  }),
  ...listed("tm", SHORT, {
    "components/trigger-menu.tsx": 2,
  }),
  ...listed("undo", SHORT, {
    "components/undo-toast.tsx": 1,
  }),
  ...listed("zoom", SHORT, {
    "components/image-cropper.tsx": 1,
  }),
  ...listed("draw", SHARED, {
    "components/button.tsx": 1,
    "components/field.tsx": 1,
    "components/inline-edit.tsx": 1,
    "components/swap-button.tsx": 1,
    "components/toolbar.tsx": 1,
  }),
  ...listed("edge", SHARED, {
    "components/accordion.tsx": 1,
    "components/badge.tsx": 1,
    "components/code-input.tsx": 1,
    "components/collapsible.tsx": 1,
    "components/color-picker.tsx": 1,
    "components/command.tsx": 1,
    "components/countdown.tsx": 1,
    "components/date-input.tsx": 1,
    "components/date-picker.tsx": 1,
    "components/dialog.tsx": 1,
    "components/drawer.tsx": 1,
    "components/expanding-search.tsx": 1,
    "components/file-dropzone.tsx": 1,
    "components/inline-edit.tsx": 1,
    "components/input.tsx": 1,
    "components/menu.tsx": 1,
    "components/phone-input.tsx": 1,
    "components/popover.tsx": 1,
    "components/resizable.tsx": 1,
    "components/rich-text-editor.tsx": 1,
    "components/scroll-area.tsx": 1,
    "components/segmented.tsx": 1,
    "components/select.tsx": 1,
    "components/slot-picker.tsx": 1,
    "components/switch.tsx": 1,
    "components/tag-input.tsx": 1,
    "components/tree.tsx": 1,
    "components/trigger-menu.tsx": 1,
  }),
  ...listed("i", SHARED, {
    "components/loader.tsx": 1,
    "components/skeleton.tsx": 1,
    "components/slot-picker.tsx": 1,
  }),
  ...listed("mark", SHARED, {
    "components/code-input.tsx": 1,
    "components/date-input.tsx": 1,
    "components/date-picker.tsx": 1,
    "components/file-dropzone.tsx": 1,
    "components/rating.tsx": 1,
    "components/signature-pad.tsx": 1,
    "components/slide-button.tsx": 1,
    "components/slider-strip.tsx": 1,
    "components/slider.tsx": 1,
    "components/tag-input.tsx": 1,
  }),
  ...listed("popup", SHARED, {
    "components/date-picker.tsx": 1,
    "components/menu.tsx": 1,
    "components/morph-select.tsx": 1,
    "components/trigger-menu.tsx": 1,
  }),
  ...listed("radius", SHARED, {
    "components/button.tsx": 1,
    "components/color-picker.tsx": 1,
    "components/confirm-button.tsx": 1,
    "components/toggle.tsx": 1,
  }),
  ...listed("start", SHARED, {
    "components/input.tsx": 1,
    "components/number-input.tsx": 1,
    "components/phone-input.tsx": 1,
  }),
];

const registered = (name: string) => {
  const rest = name.replace(/^--ok-/, "");
  return COMPONENTS.some((component) => rest === component || rest.startsWith(`${component}-`));
};

const files = readdirSync(join(shippedRoot, "components")).filter((file) => file.endsWith(".tsx"));
const stems = files.map((file) => file.replace(/\.tsx$/, ""));
const foundation = foundationTokens();

/** The component vars the shipped files set: a name once per file, not a foundation token. */
function componentVars(): Finding[] {
  const found = new Map<string, Finding>();
  for (const use of tokenUses()) {
    if (use.kind !== "declare" || !use.file.startsWith("components/")) continue;
    if (foundation.has(use.name) || registered(use.name)) continue;
    const word = use.name.replace(/^--ok-/, "").split("-")[0]!;
    found.set(`${use.file}\u0000${use.name}`, {
      file: use.file,
      rule: word,
      line: 0,
      text: use.name,
    });
  }
  return [...found.values()];
}

describe("the table", () => {
  test("every component file is a registered name or a part of one", () => {
    const loose = stems.filter(
      (stem) => !COMPONENTS.some((name) => stem === name || stem.startsWith(`${name}-`)),
    );
    expect(loose).toEqual([]);
  });

  test("every registered name is a component file", () => {
    expect(COMPONENTS.filter((name) => !stems.includes(name))).toEqual([]);
    expect(new Set(COMPONENTS).size).toBe(COMPONENTS.length);
  });

  test("a registered name is the whole name or the start of one, never an abbreviation", () => {
    expect(registered("--ok-button-gap")).toBe(true);
    expect(registered("--ok-slider")).toBe(true);
    expect(registered("--ok-btn-gap")).toBe(false);
    expect(registered("--ok-ab-px")).toBe(false);
    expect(registered("--ok-butto-gap")).toBe(false);
    expect(registered("--ok-edge")).toBe(false);
  });
});

describe("the reader", () => {
  const sets = (source: string) =>
    tokenUsesOf(source, "components/x.tsx")
      .filter((use) => use.kind === "declare")
      .map((use) => use.name);

  test("sees a var given in a class, in a style object and with setProperty", () => {
    expect(
      sets(
        `const a = "[--ok-btn-gap:0.5rem]"; const b = { "--ok-crumb-max": v }; el.style.setProperty("--ok-x", v);`,
      ),
    ).toEqual(["--ok-btn-gap", "--ok-crumb-max", "--ok-x"]);
  });

  test("a new --ok-ab-px in a component is over today's list", () => {
    expect(overAllowance(componentVars(), ALLOWED)).toEqual([]);
    const fresh: Finding = {
      file: "components/button.tsx",
      rule: "ab",
      line: 0,
      text: "--ok-ab-px",
    };
    expect(overAllowance([...componentVars(), fresh], ALLOWED)).toEqual([
      "ab components/button.tsx: 1 found, 0 allowed (0 --ok-ab-px)",
    ]);
  });
});

describe("shipped components", () => {
  ratchet(componentVars(), ALLOWED);
});
