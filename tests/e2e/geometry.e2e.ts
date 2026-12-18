// SPDX-License-Identifier: Apache-2.0
import { expect, test, type Locator, type Page } from "@playwright/test";

import {
  GEOMETRY_PATH,
  measureGeometry,
  readSamples,
  type RowGeometry,
  type RunCenter,
  type SampleGeometry,
} from "../../scripts/measure/geometry";
import {
  LAYERS_PATH,
  readLayers,
  SELECTORS,
  type LayerFinding,
  type LayerRule,
} from "../../scripts/measure/layers";
import { MODES, openPage } from "../../scripts/measure/measure";
import {
  LAYER_LOCALES,
  layerExamples,
  layerItems,
  type LayerLocale,
} from "../../app/lab/geometry/layers/examples";
import { COPY } from "../../app/lab/geometry/toasts/copy";
import { open, textInkOffsets } from "./helpers";

// The size ladders, measured on /lab/geometry before components move to them: control heights against
// `--ok-control-*`, where the text sits (on the baseline of a Button's, and in the middle of its box),
// the icon boxes, text that is cut off, and the rows of a list against `--ok-row-*`. The page is read
// in light and dark, LTR and RTL, English and Arabic.
//
// Each check has a list of what fails today, by component and size. The spec is green with them, and a
// component PR that fixes a size removes its entry: an entry that passes fails the spec until it is
// removed, so a list only ever shrinks. A sample fails if it fails in any of the eight views.

type Check = "height" | "baseline" | "centered" | "icons" | "clipped" | "rows" | "chip";
type Known = Record<string, readonly string[]>;

const KNOWN_FAILURES: Record<Check, Known> = {
  // A control is as high as `--ok-control-<size>`, a badge as `--ok-badge-<size>`.
  height: {},
  // The text of an Input and of a Select sits on the baseline of the Button's at the same size.
  baseline: {},
  // The band of the words (see "Where text is centered" in docs/design-system.md) is within
  // `CENTER_TOLERANCE` of the middle of the box, in every script Estedad draws and in both languages.
  centered: {
    // Why they stay: figures in an Arabic line. One baseline serves a whole line, and the Arabic band is 0.1245em (1.3
    // to 2.9px) lower than the figure band, so a Button or an Input whose label is only figures, in
    // Arabic or Persian, sits with the Arabic words around it. A control that shows nothing but
    // figures (the date, number, phone, page and color fields) takes the Latin line with `ok-figures`
    // and is not listed.
    "script-button/arabic-figures": ["xs", "sm", "md", "lg", "xl", "2xl"],
    "script-input/arabic-figures": ["xs", "sm", "md", "lg", "xl", "2xl"],
    "script-badge/arabic-figures": ["sm", "md", "lg", "xl"],
    "script-button/persian-figures": ["xs", "sm", "md", "lg", "xl", "2xl"],
    "script-input/persian-figures": ["xs", "sm", "md", "lg", "xl", "2xl"],
    "script-badge/persian-figures": ["sm", "md", "lg", "xl"],
  },
  // Every icon is a whole number of pixels wide, high and from the edge it sits against.
  icons: {},
  // No text is cut off by the box that holds it.
  clipped: {},
  // The rows of an open list are as high as `--ok-row-<rung>`, for every field that opens one.
  rows: {},
  // A chip is as high as `--ok-chip-<size>` and sits in the middle of its field: the same space above
  // and below it.
  chip: {},
};

const SIZES = ["xs", "sm", "md", "lg", "xl", "2xl"];
const BADGE_SIZES = ["sm", "md", "lg", "xl"];
const CONTROLS = [
  "button",
  "button-icon",
  "button-text",
  "confirm-button",
  "split-button",
  "input",
  "select",
  "segmented",
  "date-input",
  "date-picker",
  "tag-input",
  "select-multiple",
  "mention-input",
  "morph-select",
  "color-picker",
  "model-picker",
  "scrub-input",
  "number-input",
  "password-input",
  "phone-input",
  "pagination",
  "expanding-search",
  "menubar-trigger",
  "nav-trigger",
  "prompt-input",
  "prompt-input-bare",
  "skeleton",
];
/** The fields whose open list the page measures. */
const ROW_FIELDS = ["select", "select-combobox", "morph-select", "tag-input", "mention-input"];
/** The lists on the row ladder that are not fields, each measured at its three rungs. */
const ROW_LISTS = ["menu", "trigger-menu", "command"];
/** The samples that hold a chip, which is measured against `--ok-chip-<size>`. */
const CHIPS = ["tag-input", "select-multiple"];
/** Within this a height or a position is the same one. */
const HEIGHT_TOLERANCE = 0.01;
/** Half a pixel: text is drawn on whole-pixel baselines, so less than this does not move a line. */
const BASELINE_TOLERANCE = 0.5;
/** The band of the words sits this far, at most, from the vertical middle of its box... */
const CENTER_TOLERANCE = 0.5;
/** ...and a layout unit (1/64px) more, which is what a position the browser lays out is rounded by. */
const LAYOUT_UNIT = 1 / 64;
/** Controls whose words are not drawn: an icon button, a search that is closed, a placeholder. */
const NO_WORDS = [
  "button-icon",
  "expanding-search",
  "prompt-input",
  "prompt-input-bare",
  "skeleton",
];
/** A layout unit is 1/64 px, and a position is the difference of two. */
const WHOLE_TOLERANCE = 0.03;

const whole = (value: number) => Math.abs(value - Math.round(value)) <= WHOLE_TOLERANCE;
const view = (sample: { mode: string; lang: string }) => `${sample.mode}, ${sample.lang}`;

/** `component/size` of each failing sample, with the first view and what it was. */
function failures<T extends { mode: string; lang: string }>(
  items: T[],
  key: (item: T) => string,
  fault: (item: T) => string | null,
) {
  const found = new Map<string, string>();
  for (const item of items) {
    const message = fault(item);
    if (message && !found.has(key(item))) found.set(key(item), `${message} (${view(item)})`);
  }
  return found;
}

/** The spec's one rule: what fails is what is listed, no more and no less. */
function expectKnown(check: Check, found: Map<string, string>) {
  const known = new Set(
    Object.entries(KNOWN_FAILURES[check]).flatMap(([component, sizes]) =>
      sizes.map((size) => `${component}/${size}`),
    ),
  );
  const unexpected = [...found].filter(([key]) => !known.has(key)).map(([k, m]) => `${k}: ${m}`);
  const passing = [...known].filter((key) => !found.has(key));
  expect(unexpected, `${check}: fails and is not in the known failures`).toEqual([]);
  expect(passing, `${check}: passes now, remove it from the known failures`).toEqual([]);
}

test.describe("size geometry", () => {
  // One read of the page in four modes feeds every check.
  test.describe.configure({ mode: "serial" });
  let samples: SampleGeometry[];
  let scripts: SampleGeometry[];
  let rows: RowGeometry[];

  test.beforeAll(async ({ browser }) => {
    test.setTimeout(1_800_000);
    const page = await browser.newPage();
    const read = await measureGeometry(page);
    // The `Scripts` section draws a sample per script, which the checks of the control grid do not
    // count: it has its own checks below.
    samples = read.samples.filter((s) => !s.component.startsWith("script-"));
    scripts = read.samples.filter((s) => s.component.startsWith("script-"));
    rows = read.rows;
    await page.close();
  });

  test("the page draws every control and badge at every size, in every view", () => {
    const wanted = [
      ...CONTROLS.flatMap((component) => SIZES.map((size) => `${component}/${size}`)),
      ...BADGE_SIZES.map((size) => `badge/${size}`),
    ].sort();
    const views = new Set(samples.map(view));
    expect([...views].sort()).toEqual(
      ["dark/ltr", "dark/rtl", "light/ltr", "light/rtl"].flatMap((mode) => [
        `${mode}, ar`,
        `${mode}, en`,
      ]),
    );
    for (const one of views) {
      const drawn = samples.filter((sample) => view(sample) === one);
      expect(drawn.map((s) => `${s.component}/${s.size}`).sort(), one).toEqual(wanted);
    }
    // Five fields that open a list, at six sizes, and three lists on the row ladder (a Menu, a Trigger
    // menu and a Command) at its three rungs, in two languages, in four modes.
    expect(rows).toHaveLength((ROW_FIELDS.length * SIZES.length + ROW_LISTS.length * 3) * 2 * 4);
    expect([...new Set(rows.map((r) => r.component))].sort()).toEqual(
      [...ROW_FIELDS, ...ROW_LISTS].sort(),
    );
    // A reader that finds no words proves nothing about them.
    expect(
      samples
        .filter((s) => !NO_WORDS.includes(s.component) && s.texts === 0)
        .map((s) => s.component),
    ).toEqual([]);
  });

  test("a control is as high as its token", () => {
    expectKnown(
      "height",
      failures(
        samples,
        (s) => `${s.component}/${s.size}`,
        (s) =>
          Math.abs(s.height - s.expectedHeight) > HEIGHT_TOLERANCE
            ? `${s.height}px, the token is ${s.expectedHeight}px`
            : null,
      ),
    );
  });

  test("the text of an Input and a Select sits on the baseline of a Button's", () => {
    const reference = new Map<string, number>();
    const key = (s: SampleGeometry) => `${view(s)}, ${s.row}`;
    for (const s of samples) {
      if (s.component === "button" && s.baseline !== null) reference.set(key(s), s.baseline);
    }
    expect(reference.size).toBe(SIZES.length * 2 * 4);
    for (const s of scripts) {
      if (s.component.startsWith("script-button/") && s.baseline !== null) {
        reference.set(key(s), s.baseline);
      }
    }
    expectKnown(
      "baseline",
      failures(
        [...samples, ...scripts].filter(
          (s) =>
            s.baseline !== null &&
            s.component !== "button" &&
            !s.component.startsWith("script-button/"),
        ),
        (s) => `${s.component}/${s.size}`,
        (s) => {
          const offset = s.baseline! - reference.get(key(s))!;
          return Math.abs(offset) > BASELINE_TOLERANCE
            ? `${offset.toFixed(2)}px from the Button's baseline`
            : null;
        },
      ),
    );
  });

  test("the words sit in the middle of the box, in the band of their script", () => {
    // The controls of the grid, and a Button, an Input and a Badge for each script Estedad draws and for
    // a line of one script inside another's. Both are held to the same band and the same tolerance.
    const asserted = scripts.filter((s) => ASSERTED.includes(s.component.split("/")[1]!));
    expect(asserted.length, "the Scripts section is drawn").toBeGreaterThan(0);
    expectKnown(
      "centered",
      failures(
        [...samples.filter((s) => !NO_WORDS.includes(s.component)), ...asserted],
        (s) => `${s.component}/${s.size}`,
        (s) => {
          const found = worst(s.runs);
          return found && Math.abs(found.offset) > CENTER_TOLERANCE + LAYOUT_UNIT
            ? `${sayOffset(found.run, found.offset)} (${s.lang})`
            : null;
        },
      ),
    );
  });

  test("every script is measured against its own band", () => {
    // A band that is not the height of the letters would hide an offset: the cap height of Estedad is
    // 0.655em and the height of its figures 0.66em (0.69em for the Arabic-Indic ones), the teeth of its Arabic 0.406em.
    const heights: Record<string, [number, number]> = {
      cap: [0.64, 0.68],
      figure: [0.64, 0.7],
      arabic: [0.39, 0.42],
    };
    const wrong: string[] = [];
    for (const s of scripts.filter((one) => ASSERTED.includes(one.component.split("/")[1]!))) {
      for (const run of s.runs) {
        const range = heights[run.script];
        const em = run.band[1] / run.fontSize;
        if (!range || em < range[0] || em > range[1]) {
          wrong.push(`${s.component}/${s.size}: ${run.script} band is ${em.toFixed(3)}em`);
        }
      }
    }
    expect(wrong).toEqual([]);
  });

  test("the word of the other script in a mixed line is read and bounded", () => {
    // One baseline serves a line: the minority word sits where its band falls. Its offset is the cost of
    // mixing, listed in the pull request; it is held to the two scripts' difference.
    const spread: string[] = [];
    for (const s of scripts.filter((one) =>
      /\/(latin-in-arabic|arabic-in-latin)$/.test(one.component),
    )) {
      for (const run of s.runs) {
        expect(run.also, `${s.component}/${s.size} has two scripts`).not.toBeNull();
        const gap = Math.abs(run.also!.offset - run.offset);
        const size = run.fontSize;
        // 0.261em between the middle of the Latin cap band and of the Arabic teeth, and what the
        // browser rounds.
        if (gap > size * 0.27 + 1)
          spread.push(`${s.component}/${s.size}: ${gap.toFixed(2)}px apart`);
      }
    }
    expect(spread).toEqual([]);
  });

  test("a script that falls back to a system font is measured and reported", () => {
    const testInfo = test.info();
    const fallback = ["cyrillic", "greek", "hebrew", "chinese", "japanese", "devanagari"];
    const table: Record<string, Record<string, number>> = {};
    for (const s of scripts.filter((one) => fallback.includes(one.component.split("/")[1]!))) {
      const [component, id] = s.component.split("/") as [string, string];
      expect(s.runs.length).toBeGreaterThan(0);
      const offset = s.runs[0]!.offset;
      expect(Number.isFinite(offset)).toBe(true);
      (table[`${id} ${component.replace("script-", "")}`] ??= {})[`${s.size} ${view(s)}`] =
        +offset.toFixed(2);
    }
    expect(Object.keys(table).length).toBe(fallback.length * 3);
    // What the system font does is the machine's: the numbers go to the report, not to an assertion.
    void testInfo.attach("fallback-offsets.json", {
      body: JSON.stringify(table, null, 1),
      contentType: "application/json",
    });
  });

  test("icon boxes sit on whole pixels", () => {
    expectKnown(
      "icons",
      failures(
        samples,
        (s) => `${s.component}/${s.size}`,
        (s) => {
          const bad = s.icons.find(
            (icon) => ![icon.width, icon.height, icon.top, icon.edge].every(whole),
          );
          return bad
            ? `an icon of ${bad.width}x${bad.height}px is ${bad.top}px from the top and ${bad.edge}px from the edge`
            : null;
        },
      ),
    );
  });

  test("no text is clipped", () => {
    expectKnown(
      "clipped",
      failures(
        samples,
        (s) => `${s.component}/${s.size}`,
        (s) => s.clipped[0] ?? null,
      ),
    );
  });

  test("the rows of a list are as high as its row token", () => {
    expectKnown(
      "rows",
      failures(
        rows,
        (r) => `${r.component}/${r.size}`,
        (r) => {
          const off = r.heights.find(
            (height) => Math.abs(height - r.expectedHeight) > HEIGHT_TOLERANCE,
          );
          return off === undefined ? null : `a row is ${off}px, the token is ${r.expectedHeight}px`;
        },
      ),
    );
  });

  test("a check and a dot sit at the start of their row, in the middle of its height, a gap before the text", () => {
    const marked = rows.filter((r) => r.component === "menu");
    // Every size of a Menu, in two languages and four modes, shows a check and a dot: only a checked
    // row draws its mark.
    expect(marked).toHaveLength(3 * 2 * 4);
    const faults: string[] = [];
    for (const r of marked) {
      expect(r.marks, `${r.size} ${r.lang} ${r.mode}`).toHaveLength(2);
      for (const mark of r.marks) {
        const where = `menu/${r.size} (${r.mode}, ${r.lang})`;
        if (mark.offCenter > BASELINE_TOLERANCE)
          faults.push(`${where}: ${mark.offCenter}px off the middle`);
        if (Math.abs(mark.edge - r.expectedEdge) > HEIGHT_TOLERANCE) {
          faults.push(`${where}: ${mark.edge}px from the start, the token is ${r.expectedEdge}px`);
        }
        if (Math.abs(mark.gap - r.expectedGap) > HEIGHT_TOLERANCE) {
          faults.push(`${where}: ${mark.gap}px before the text, the token is ${r.expectedGap}px`);
        }
        if (![mark.box.width, mark.box.height, mark.box.top].every(whole)) {
          faults.push(
            `${where}: a mark of ${mark.box.width}x${mark.box.height}px at ${mark.box.top}px`,
          );
        }
      }
    }
    expect(faults).toEqual([]);
  });

  test("a chip is as high as its token and sits in the middle of its field", () => {
    const held = samples.filter((s) => s.chip !== null);
    expect([...new Set(held.map((s) => s.component))].sort()).toEqual([...CHIPS].sort());
    expectKnown(
      "chip",
      failures(
        held,
        (s) => `${s.component}/${s.size}`,
        (s) => {
          const chip = s.chip!;
          if (Math.abs(chip.height - chip.expectedHeight) > HEIGHT_TOLERANCE) {
            return `the chip is ${chip.height}px, the token is ${chip.expectedHeight}px`;
          }
          return Math.abs(chip.above - chip.below) > HEIGHT_TOLERANCE
            ? `${chip.above}px above the chip and ${chip.below}px below it`
            : null;
        },
      ),
    );
  });

  test("every known failure names a component and size the page draws", () => {
    const drawn = new Set([
      ...scripts.map((s) => `${s.component}/${s.size}`),
      ...samples.map((s) => `${s.component}/${s.size}`),
      ...rows.map((r) => `${r.component}/${r.size}`),
    ]);
    for (const [check, known] of Object.entries(KNOWN_FAILURES)) {
      for (const [component, sizes] of Object.entries(known)) {
        for (const size of sizes) {
          expect(
            drawn.has(`${component}/${size}`),
            `${check}: ${component}/${size} is not drawn`,
          ).toBe(true);
        }
      }
    }
  });
});

// Where the words sit in the box: the middle of the band of their script against the middle of the
// box (see "Where text is centered" in docs/design-system.md). The band is read from the font the page
// really draws (canvas metrics of "H", of the figures and of the dotless beh), the baseline from the
// layout and rounded to the pixel the browser paints it on. It reads no pixels, so it costs no
// screenshot: the pass that took one picture of each of 332 boxes twice, in four views at a scale of 4,
// needed about nine minutes, more than the 420 s it was given. `centered ink` below keeps a few
// pictures, to hold the geometry to what is drawn.
const worst = (runs: RunCenter[]) =>
  runs.reduce<{ run: RunCenter; offset: number } | null>(
    (found, run) =>
      Math.abs(run.offset) > Math.abs(found?.offset ?? -1) ? { run, offset: run.offset } : found,
    null,
  );
const sayOffset = (run: RunCenter, offset: number) =>
  `the ${run.script} words "${run.text}" are ${Math.abs(offset).toFixed(2)}px ${offset < 0 ? "above" : "below"} the middle`;

/** Scripts Estedad draws, and the lines of one script inside another's. They are held to the band. */
const ASSERTED = [
  "latin",
  "latin-ext",
  "figures",
  "arabic",
  "arabic-short",
  "persian",
  "urdu",
  "arabic-figures",
  "persian-figures",
  "latin-in-arabic",
  "arabic-in-latin",
];
// A placeholder is as big as what it stands for. Each pair on the page is the real thing and its
// Skeleton: a Button of a rung and a Skeleton of that control size, an Avatar and a Skeleton of its
// size, and three lines of text of a step of the type scale and a SkeletonText of that step. The two
// are the same height (and, for an avatar, the same width), in both scripts and in all four views.
// (A Skeleton of a control size is also held to `--ok-control-<size>` with the rest of the controls.)
type PairMeasure = {
  name: string;
  lang: string;
  real: [number, number];
  skeleton: [number, number];
};

test.describe("a placeholder is the size of what it stands for", () => {
  test.describe.configure({ mode: "serial" });
  const pairs: Array<PairMeasure & { mode: string }> = [];

  test.beforeAll(async ({ browser }) => {
    test.setTimeout(240_000);
    const page = await browser.newPage();
    for (const { theme, dir } of MODES) {
      await openPage(page, GEOMETRY_PATH, theme, dir);
      const read = await page.evaluate(() =>
        [...document.querySelectorAll<HTMLElement>("[data-skeleton-pair]")].map((pair) => {
          const [real, skeleton] = [...pair.children].map((child) => {
            const box = child.getBoundingClientRect();
            return [box.width, box.height] as [number, number];
          });
          return {
            name: pair.dataset.skeletonPair!,
            lang: pair.dataset.lang!,
            real: real!,
            skeleton: skeleton!,
          };
        }),
      );
      pairs.push(...read.map((pair) => ({ ...pair, mode: `${theme}/${dir}` })));
    }
    await page.close();
  });

  test("the page draws every pair, in two languages and four views", () => {
    // Six control rungs, four avatar sizes and three text steps.
    expect(pairs).toHaveLength((SIZES.length + 4 + 3) * 2 * 4);
    expect(new Set(pairs.map((pair) => pair.name)).size).toBe(SIZES.length + 4 + 3);
  });

  test("a Skeleton is as high as the control, the avatar or the lines of text it stands for", () => {
    const off = pairs
      .filter((pair) => Math.abs(pair.real[1] - pair.skeleton[1]) > HEIGHT_TOLERANCE)
      .map(
        (pair) =>
          `${pair.name} (${pair.mode}, ${pair.lang}): the placeholder is ${pair.skeleton[1]}px, the real one ${pair.real[1]}px`,
      );
    expect(off).toEqual([]);
  });

  test("an avatar placeholder is as wide as the avatar", () => {
    const off = pairs
      .filter((pair) => pair.name.startsWith("avatar/"))
      .filter((pair) => Math.abs(pair.real[0] - pair.skeleton[0]) > HEIGHT_TOLERANCE)
      .map((pair) => `${pair.name} (${pair.mode}, ${pair.lang})`);
    expect(off).toEqual([]);
  });
});

// A resizable handle is a line, and its grip sits on the middle of it: the center of the grip is the
// center of the handle, along the line and across it, in both scripts and in all four views.
test.describe("a resizable grip is centered on its line", () => {
  test.describe.configure({ mode: "serial" });
  const grips: Array<{ name: string; lang: string; mode: string; dx: number; dy: number }> = [];

  test.beforeAll(async ({ browser }) => {
    test.setTimeout(240_000);
    const page = await browser.newPage();
    for (const { theme, dir } of MODES) {
      await openPage(page, GEOMETRY_PATH, theme, dir);
      const read = await page.evaluate(() =>
        [...document.querySelectorAll<HTMLElement>("[data-resizable-pair]")].map((pair) => {
          const handle = pair
            .querySelector("[data-slot=resizable-handle]")!
            .getBoundingClientRect();
          const grip = pair.querySelector("[data-slot=resizable-grip]")!.getBoundingClientRect();
          return {
            name: pair.dataset.resizablePair!,
            lang: pair.dataset.lang!,
            dx: grip.x + grip.width / 2 - (handle.x + handle.width / 2),
            dy: grip.y + grip.height / 2 - (handle.y + handle.height / 2),
          };
        }),
      );
      grips.push(...read.map((grip) => ({ ...grip, mode: `${theme}/${dir}` })));
    }
    await page.close();
  });

  test("the page draws both orientations, in two languages and four views", () => {
    expect(grips).toHaveLength(2 * 2 * 4);
  });

  test("the grip is on the middle of the line, with a pixel to spare", () => {
    const off = grips
      .filter((grip) => Math.abs(grip.dx) > 0.5 || Math.abs(grip.dy) > 0.5)
      .map(
        (grip) =>
          `${grip.name} (${grip.mode}, ${grip.lang}): ${grip.dx}px across, ${grip.dy}px along`,
      );
    expect(off).toEqual([]);
  });
});

// The chart frame, on the same lab page: a line chart on its panel, with axes, a legend and the tooltip
// open under the pointer. A tick, an axis label and a legend label are the 2xs step (11px) and the
// tooltip's value is 12px. The panel is the raised surface (`--ok-surface-raised`) set off by exactly
// `shadow-md`, the tooltip is the float surface under exactly `shadow-lg`, and nothing else in the panel
// casts a shadow: the stack has one.
type FrameMeasure = {
  view: string;
  ticks: string[];
  legend: string[];
  value: string;
  panelShadow: string;
  panelFill: string;
  panelEdge: string;
  panelPadding: string;
  tooltipShadow: string;
  tooltipFill: string;
  shadows: string[];
  md: string;
  lg: string;
  raised: string;
  float: string;
  legendHeights: number[];
};

async function measureFrame(page: Page, theme: string, dir: string): Promise<FrameMeasure> {
  await openPage(page, GEOMETRY_PATH, theme, dir);
  const frame = page.locator("[data-chart-frame]");
  await frame.scrollIntoViewIfNeeded();
  const plot = frame.locator("[data-slot=chart-plot]");
  await expect(plot).toBeVisible();
  const box = (await plot.boundingBox())!;
  await page.mouse.move(box.x + box.width / 2, box.y + box.height / 2);
  const card = frame.locator("[data-slot=chart-tooltip] > span").first();
  await expect(card).toBeVisible();
  // The card eases to its size; read it settled.
  await page.waitForTimeout(500);
  return frame.evaluate((root, label): FrameMeasure => {
    const style = (node: Element) => getComputedStyle(node);
    // What the scale says `shadow-md`, `shadow-lg` and the surfaces are, read from probes.
    const probe = (init: (node: HTMLElement) => void) => {
      const node = document.createElement("div");
      init(node);
      document.body.append(node);
      const read = style(node);
      const out = { shadow: read.boxShadow, fill: read.backgroundColor };
      node.remove();
      return out;
    };
    const md = probe((node) => node.classList.add("shadow-md")).shadow;
    const lg = probe((node) => node.classList.add("shadow-lg")).shadow;
    const raised = probe((node) => (node.style.backgroundColor = "var(--ok-surface-raised)")).fill;
    const float = probe((node) => (node.style.backgroundColor = "var(--ok-surface-float)")).fill;
    const panel = root.querySelector("[data-slot=chart]")!;
    const tooltip = root.querySelector("[data-slot=chart-tooltip]")!;
    const card = tooltip.querySelector(":scope > span")!;
    const value = card.querySelector("[data-slot=chart-roll]")!;
    const shadows = [...panel.querySelectorAll("*")]
      .filter((node) => !tooltip.contains(node) && style(node).boxShadow !== "none")
      .map((node) => `${node.tagName.toLowerCase()}[${node.getAttribute("data-slot") ?? ""}]`);
    const legend = [...root.querySelectorAll("[data-slot=chart-legend] button")];
    return {
      view: label,
      ticks: [
        ...root.querySelectorAll("[data-slot=chart-x-axis] bdi, [data-slot=chart-y-axis] bdi"),
      ].map((node) => style(node).fontSize),
      legend: legend.map((node) => style(node).fontSize),
      value: style(value).fontSize,
      panelShadow: style(panel).boxShadow,
      panelFill: style(panel).backgroundColor,
      panelEdge: style(panel).borderTopWidth,
      panelPadding: style(panel).paddingTop,
      tooltipShadow: style(card).boxShadow,
      tooltipFill: style(card).backgroundColor,
      shadows,
      md,
      lg,
      raised,
      float,
      legendHeights: legend.map((node) => node.getBoundingClientRect().height),
    };
  }, `${theme}/${dir}`);
}

test.describe("the chart frame", () => {
  test.describe.configure({ mode: "serial" });
  let frames: FrameMeasure[];

  test.beforeAll(async ({ browser }) => {
    test.setTimeout(240_000);
    const page = await browser.newPage();
    frames = [];
    for (const { theme, dir } of MODES) frames.push(await measureFrame(page, theme, dir));
    await page.close();
    // The numbers are the review: they are printed with the run.
    console.log(`chart frame ${JSON.stringify(frames[0], null, 1)}`);
  });

  test("a tick, an axis label and a legend label are 11px, and the tooltip's value 12px", () => {
    for (const frame of frames) {
      expect(frame.ticks.length, frame.view).toBeGreaterThan(4);
      expect(new Set(frame.ticks), frame.view).toEqual(new Set(["11px"]));
      expect(frame.legend.length, frame.view).toBe(2);
      expect(new Set(frame.legend), frame.view).toEqual(new Set(["11px"]));
      expect(frame.value, frame.view).toBe("12px");
    }
  });

  test("the panel is the raised surface under exactly shadow-md, with no edge", () => {
    for (const frame of frames) {
      expect(frame.panelShadow, frame.view).toBe(frame.md);
      expect(frame.md, frame.view).not.toBe("none");
      expect(frame.panelFill, frame.view).toBe(frame.raised);
      expect(frame.panelEdge, frame.view).toBe("0px");
      expect(frame.panelPadding, frame.view).toBe("16px");
    }
  });

  test("the tooltip is the float surface under exactly shadow-lg", () => {
    for (const frame of frames) {
      expect(frame.tooltipShadow, frame.view).toBe(frame.lg);
      expect(frame.lg, frame.view).not.toBe(frame.md);
      expect(frame.tooltipFill, frame.view).toBe(frame.float);
    }
  });

  test("nothing inside the panel casts a shadow of its own", () => {
    for (const frame of frames) expect(frame.shadows, frame.view).toEqual([]);
  });

  test("a legend toggle is as high as the xs control", () => {
    for (const frame of frames) {
      expect(new Set(frame.legendHeights), frame.view).toEqual(new Set([24]));
    }
  });
});

// The conversation: what the lab draws for a prompt input and a message pair, read as computed
// styles. A prompt input is measured by its send button above; here its box is read (soft is a fill,
// bare has none), and so are the turns: the person's is one step of fill, the model's has no box, and
// no message or question casts a shadow.
test.describe("the conversation", () => {
  for (const { theme, dir } of MODES) {
    test(`${theme}, ${dir}`, async ({ page }) => {
      await openPage(page, GEOMETRY_PATH, theme, dir);
      const read = await page.evaluate(() => {
        const style = (node: Element) => getComputedStyle(node);
        const probe = document.createElement("div");
        probe.style.backgroundColor = "var(--ok-fill-2)";
        document.body.append(probe);
        const fill2 = style(probe).backgroundColor;
        probe.remove();
        const clear = "rgba(0, 0, 0, 0)";
        // A ring that is not showing is still a list of transparent, zero-size shadows.
        const casts = (value: string) =>
          value !== "none" && !/^(rgba\(0, 0, 0, 0\) 0px 0px 0px 0px(, )?)+$/.test(value);
        const shadows = (root: Element) =>
          [root, ...root.querySelectorAll("*")]
            .filter((node) => casts(style(node).boxShadow))
            .map(
              (node) => `${node.tagName.toLowerCase()}[${node.getAttribute("data-slot") ?? ""}]`,
            );
        const fields = [...document.querySelectorAll("[data-geo^=prompt-input]")].map((sample) => {
          const box = sample.querySelector("[data-slot=input-group]")!;
          const textarea = box.querySelector("textarea")!;
          return {
            key: `${sample.getAttribute("data-geo")}/${sample.getAttribute("data-size")}/${sample.getAttribute("data-lang")}`,
            bare: sample.getAttribute("data-geo") === "prompt-input-bare",
            fill: style(box).backgroundColor,
            shadow: casts(style(box).boxShadow),
            textareaFill: style(textarea).backgroundColor,
            textareaShadow: casts(style(textarea).boxShadow),
          };
        });
        const turns = [...document.querySelectorAll("[data-conversation]")].map((root) => {
          const pair = root.querySelector("[data-conversation-pair]")!;
          const user = pair.querySelector("[data-from=user] [data-slot=message-content]")!;
          const model = pair.querySelector("[data-from=assistant] [data-slot=message-content]")!;
          return {
            lang: root.getAttribute("data-conversation"),
            userFill: style(user).backgroundColor,
            modelFill: style(model).backgroundColor,
            pairShadows: shadows(pair),
            questionShadows: shadows(root.querySelector("[data-conversation-question]")!),
          };
        });
        return { fill2, clear, fields, turns };
      });
      expect(read.fields.length, "prompt inputs drawn").toBe(2 * SIZES.length * 2);
      for (const field of read.fields) {
        expect(field.shadow, `${field.key}: the box casts a shadow`).toBe(false);
        expect(field.textareaFill, field.key).toBe(read.clear);
        expect(field.textareaShadow, `${field.key}: the textarea casts a shadow`).toBe(false);
        if (field.bare) expect(field.fill, field.key).toBe(read.clear);
        else expect(field.fill, field.key).not.toBe(read.clear);
      }
      expect(read.turns.map((turn) => turn.lang)).toEqual(["en", "ar"]);
      for (const turn of read.turns) {
        expect(turn.userFill, turn.lang!).toBe(read.fill2);
        expect(turn.modelFill, turn.lang!).toBe(read.clear);
        expect(turn.pairShadows, turn.lang!).toEqual([]);
        expect(turn.questionShadows, turn.lang!).toEqual([]);
      }
    });
  }
});

// The blocks of an AI reply: a code block, a question that asks for a person's say and a table, as the
// lab draws them in English and in Arabic. What is read is where they sit on the system, not a size of
// their own: the code block is one fill step (`--ok-fill-1`, never sunken) with a header one rung of
// the control ladder high and its buttons in the middle of it, its text on the type scale; the
// question is one panel of a fill step with buttons of the `sm` rung; the table's header and body rows
// are a step of the row ladder (32px, or 28px at `sm`) with their text in the middle, and every other
// row a fill step. None casts a shadow, and inside a card (where they are `bare`) no element is
// painted inside two painted ancestors: the card and one more.
test.describe("the AI blocks", () => {
  for (const { theme, dir } of MODES) {
    test(`${theme}, ${dir}`, async ({ page }) => {
      await openPage(page, GEOMETRY_PATH, theme, dir);
      const read = await page.evaluate(() => {
        const style = (node: Element) => getComputedStyle(node);
        const clear = "rgba(0, 0, 0, 0)";
        const fillOf = (token: string) => {
          const probe = document.createElement("div");
          probe.style.backgroundColor = `var(${token})`;
          document.body.append(probe);
          const value = style(probe).backgroundColor;
          probe.remove();
          return value;
        };
        const lengthOf = (token: string) => {
          const probe = document.createElement("div");
          probe.style.cssText = `position:absolute;visibility:hidden;height:var(${token})`;
          document.body.append(probe);
          const value = probe.getBoundingClientRect().height;
          probe.remove();
          return value;
        };
        const casts = (value: string) =>
          value !== "none" && !/^(rgba\(0, 0, 0, 0\) 0px 0px 0px 0px(, )?)+$/.test(value);
        // What the reader sees: a tooltip that has not opened, or a button that appears on hover, is not.
        const visible = (node: Element) => {
          const box = node.getBoundingClientRect();
          return (
            box.width > 0 &&
            box.height > 0 &&
            style(node).visibility !== "hidden" &&
            style(node).opacity !== "0"
          );
        };
        const painted = (node: Element) =>
          style(node).backgroundColor !== clear ||
          style(node).backgroundImage !== "none" ||
          casts(style(node).boxShadow);
        // How many painted ancestors the deepest painted element of a block has, up to its root.
        const depth = (root: Element) => {
          let deepest = 0;
          for (const node of root.querySelectorAll("*")) {
            if (node instanceof SVGElement || !visible(node) || !painted(node)) continue;
            let count = 0;
            for (
              let at = node.parentElement;
              at && at !== root.parentElement;
              at = at.parentElement
            ) {
              if (painted(at)) count++;
            }
            deepest = Math.max(deepest, count);
          }
          return deepest;
        };
        const shadows = (root: Element) =>
          [root, ...root.querySelectorAll("*")].filter(
            (node) => visible(node) && casts(style(node).boxShadow),
          ).length;
        const middle = (box: Element, inner: Element) => {
          const a = box.getBoundingClientRect();
          const b = inner.getBoundingClientRect();
          return Math.abs(a.top + a.height / 2 - (b.top + b.height / 2));
        };
        const textMiddle = (cell: Element) => {
          const range = document.createRange();
          range.selectNodeContents(cell);
          return middle(cell, {
            getBoundingClientRect: () => range.getBoundingClientRect(),
          } as Element);
        };
        const rect = (node: Element) => node.getBoundingClientRect();
        const tokens = {
          fill1: fillOf("--ok-fill-1"),
          controlLg: lengthOf("--ok-control-lg"),
          controlSm: lengthOf("--ok-control-sm"),
          rowSm: lengthOf("--ok-row-sm"),
          rowMd: lengthOf("--ok-row-md"),
          sunken: fillOf("--ok-surface-sunken"),
        };
        const blocks = [...document.querySelectorAll("[data-blocks]")].map((root) => {
          const at = (name: string) => root.querySelector(`[data-block=${name}]`)!;
          const code = at("code").querySelector("[data-slot=code]")!;
          const header = code.querySelector("[data-slot=code-header]")!;
          const source = code.querySelector("[data-slot=code-source]")!;
          const small = at("code-sm").querySelector("[data-slot=code-source]")!;
          const ask = at("confirmation").querySelector("[data-slot=confirmation]")!;
          const card = at("confirmation-card");
          const table = (name: string) => {
            const cells = [...at(name).querySelectorAll("th, td")];
            const rows = [...at(name).querySelectorAll("tr")];
            return {
              heights: rows.map((row) => rect(row).height),
              text: Math.max(...cells.map(textMiddle)),
              fills: rows.map((row) => style(row).backgroundColor),
            };
          };
          return {
            lang: root.getAttribute("data-blocks"),
            code: {
              fill: style(code).backgroundColor,
              shadows: shadows(at("code")),
              header: rect(header).height,
              buttons: [...header.querySelectorAll("button")].map((button) =>
                middle(header, button),
              ),
              size: style(source).fontSize,
              line: parseFloat(style(source).lineHeight),
              smallSize: style(small).fontSize,
              smallLine: parseFloat(style(small).lineHeight),
              depth: depth(at("code")),
            },
            ask: {
              fill: style(ask).backgroundColor,
              shadows: shadows(at("confirmation")),
              buttons: [...ask.querySelectorAll("button")].map((button) => rect(button).height),
              depth: depth(at("confirmation")),
            },
            card: {
              shadowsBelowCard: shadows(card),
              depth: depth(card.closest("[data-slot=card]")!),
              panel: style(card.querySelector("[data-slot=confirmation]")!).backgroundColor,
              code: style(card.querySelector("[data-slot=code]")!).backgroundColor,
            },
            table: table("markdown"),
            tableSm: table("markdown-sm"),
          };
        });
        return { tokens, blocks };
      });
      const { tokens } = read;
      expect(read.blocks.map((block) => block.lang)).toEqual(["en", "ar"]);
      for (const block of read.blocks) {
        const view = `${theme}/${dir}/${block.lang}`;
        // A code block is one fill step, not sunken, with no shadow and one box deep.
        expect(block.code.fill, view).toBe(tokens.fill1);
        expect(block.code.fill, view).not.toBe(tokens.sunken);
        expect(block.code.shadows, `${view}: the code block casts a shadow`).toBe(0);
        expect(block.code.depth, `${view}: a box in a box in the code block`).toBeLessThanOrEqual(
          1,
        );
        // The header is a rung of the control ladder and its buttons are in the middle of it.
        expect(block.code.header, view).toBeCloseTo(tokens.controlLg, 1);
        expect(block.code.buttons.length, view).toBeGreaterThan(0);
        for (const off of block.code.buttons)
          expect(off, `${view}: a header button is off the middle`).toBeLessThan(0.5);
        // The text is on the type scale: sm is 14px on 20px, and the small block 12px on 16px.
        expect(block.code.size, view).toBe("14px");
        expect(block.code.line, view).toBeCloseTo(20, 1);
        expect(block.code.smallSize, view).toBe("12px");
        expect(block.code.smallLine, view).toBeCloseTo(16, 1);
        // The question on the page is one fill step; its buttons are `sm`.
        expect(block.ask.fill, view).toBe(tokens.fill1);
        expect(block.ask.shadows, `${view}: the question casts a shadow`).toBe(0);
        expect(block.ask.depth, `${view}: a box in a box in the question`).toBeLessThanOrEqual(1);
        expect(block.ask.buttons.length, view).toBeGreaterThan(0);
        for (const height of block.ask.buttons)
          expect(height, view).toBeCloseTo(tokens.controlSm, 1);
        // Inside a card they are bare, and nothing is painted inside more than the card and one box.
        expect(block.card.panel, view).toBe("rgba(0, 0, 0, 0)");
        expect(block.card.code, view).toBe("rgba(0, 0, 0, 0)");
        expect(block.card.shadowsBelowCard, `${view}: a shadow inside the card`).toBe(0);
        expect(
          block.card.depth,
          `${view}: a box in a box in a box in the card`,
        ).toBeLessThanOrEqual(1);
        // A table: every row is a step of the row ladder, its text in the middle, every other row a fill.
        for (const [name, table, row] of [
          ["table", block.table, tokens.rowMd],
          ["small table", block.tableSm, tokens.rowSm],
        ] as const) {
          expect(table.heights.length, `${view}: ${name}`).toBe(5);
          for (const height of table.heights)
            expect(height, `${view}: ${name} row`).toBeCloseTo(row, 1);
          expect(table.text, `${view}: ${name} text is off the middle`).toBeLessThan(1);
          // Header, then the rows: the header and every second body row carry the fill.
          expect(
            table.fills.map((fill) => fill === tokens.fill1),
            `${view}: ${name} fills`,
          ).toEqual([true, false, true, false, true]);
        }
      }
    });
  }
});

// The checks above are only as good as what reads the page. This puts a fault in front of the reader
// and expects to see it.
test("the readers see a fault when there is one", async ({ page }) => {
  await open(page, GEOMETRY_PATH);
  await page.evaluate(() => {
    const host = document.createElement("div");
    host.id = "faults";
    host.style.cssText =
      "position:fixed;top:0;inset-inline-start:0;display:flex;align-items:flex-start";
    const sample = (size: string, html: string, extra = "") =>
      `<div data-geo="fault" data-size="${size}" data-lang="en" data-token="--ok-control-xs"
        ${extra} class="flex"><div style="font:16px/24px sans-serif;overflow:hidden;box-sizing:border-box;${html}</div></div>`;
    host.innerHTML =
      // Too high for its token, cuts its text, and has an icon on half a pixel.
      sample(
        "bad",
        `height:20px;width:80px;padding-top:0">Big text<svg width="12.5" height="12" style="display:block"></svg>`,
      ) +
      // Two boxes whose words sit 3px apart.
      sample("a", `height:24px;width:80px;padding-top:0">Same`, `data-baseline data-geo-row="x"`) +
      sample("b", `height:24px;width:80px;padding-top:3px">Same`, `data-baseline data-geo-row="x"`);
    document.body.append(host);
    host.querySelector<HTMLElement>("[data-size=bad] > div")!.style.fontSize = "40px";
  });
  const read = (await page.evaluate(readSamples, "test")).filter((s) => s.component === "fault");
  const [bad, a, b] = read;
  expect(Math.abs(bad!.height - bad!.expectedHeight)).toBeGreaterThan(HEIGHT_TOLERANCE);
  expect(bad!.clipped.length).toBeGreaterThan(0);
  expect(bad!.icons.some((icon) => !whole(icon.width))).toBe(true);
  expect(Math.abs((b!.baseline ?? 0) - (a!.baseline ?? 0) - 3)).toBeLessThan(0.1);
  // And it reads the text of a box that has none cut off as whole.
  expect(a!.clipped).toEqual([]);
});

// The reader of the middle, checked the same way: two boxes of one height with the same words, the
// second with 8px of padding above them, so its words sit 4px lower than the first's.
test.describe("the reader of the middle", () => {
  test.use({ deviceScaleFactor: 4 });

  test("sees words that sit low", async ({ page }) => {
    await open(page, GEOMETRY_PATH);
    await page.evaluate(() => {
      const host = document.createElement("div");
      host.style.cssText = "position:fixed;top:0;inset-inline-start:0;display:flex;gap:8px";
      const box = (id: string, extra: string) =>
        `<div id="${id}" style="box-sizing:border-box;width:80px;height:32px;display:flex;align-items:center;
          justify-content:center;background:#fff;color:#000;font:14px/20px sans-serif;${extra}">Save
          <svg width="12" height="12" style="margin-inline-start:4px"><rect width="12" height="12"/></svg></div>`;
      host.innerHTML = box("level", "") + box("low", "padding-top:8px");
      document.body.append(host);
    });
    const [level, low] = await textInkOffsets(page, [page.locator("#level"), page.locator("#low")]);
    // The icon is in both pictures and is not read.
    expect(Math.abs(level!)).toBeLessThan(1.5);
    expect(low! - level!).toBeGreaterThan(3.5);
    expect(low! - level!).toBeLessThan(4.5);
  });
});

// ---- Layers ---------------------------------------------------------------------------------------
//
// The layer rules of docs/design-system.md ("Layers"), read from the docs examples. Each example is
// drawn in a frame on /lab/geometry/layers/<locale>/<item> (the frame is the page level), and the
// reader walks its DOM:
//
//   nesting  an element with its own background or shadow inside two ancestors that have their own
//            (a box in a box in a box: layer rules 4 and 5). The box of a check, a radio, a switch or
//            a slider is a mark of its control and is not counted (`MARKS`).
//   shadow   an element with a shadow inside a surface that has `shadow-md`, `-lg` or `-xl` (layer
//            rule 2: one shadow per stack).
//
// What fails today is listed by example (`<item>/<example>`, `.ar` for the Arabic twin). The spec is
// green with the list, and a PR that fixes an example removes its entry: an entry that passes fails
// the spec until it is removed, so a list only ever shrinks. Light mode, English and Arabic.

const KNOWN_LAYER_FAILURES: Record<LayerRule, readonly string[]> = {
  // Why they stay: each example draws an element with its own fill or shadow inside two ancestors that
  // have their own (layer rules 4 and 5). Fixing one is a change to the example's composition, which
  // belongs to that component's showcase pass and not to a token cleanup.
  nesting: [
    "avatar/context-comments",
    "avatar/context-comments.ar",
    "avatar/context-share",
    "avatar/context-share.ar",
    "badge/context-team",
    "badge/context-team.ar",
    "badge/dot",
    "badge/dot.ar",
    "button/use-destructive",
    "button/use-destructive.ar",
    "calendar/context-schedule",
    "calendar/context-schedule.ar",
    "calendar/context-time-off",
    "calendar/context-time-off.ar",
    "card/profile",
    "card/profile.ar",
    "field/context-profile",
    "field/context-profile.ar",
    "gantt-chart/in-card",
    "gantt-chart/in-card.ar",
    "hold-button/duration",
    "hold-button/duration.ar",
    "hold-button/icon",
    "hold-button/icon.ar",
    "hold-button/overview",
    "hold-button/overview.ar",
    "hold-button/pending",
    "hold-button/pending.ar",
    "hold-button/variants",
    "hold-button/variants.ar",
    "input/context-profile",
    "input/context-profile.ar",
    "meter/context-usage",
    "meter/context-usage.ar",
    "segmented/context-pricing",
    "segmented/context-pricing.ar",
    "select/context-invite",
    "select/context-invite.ar",
    "swap-button/overview",
    "swap-button/overview.ar",
    "toolbar/vertical",
    "toolbar/vertical.ar",
  ],
  // Why they stay: each example draws an element with a shadow inside a raised, overlay or modal
  // surface (layer rule 2). Fixing one means the example or the component gives up one of the two
  // shadows, which belongs to that component's pass.
  shadow: [
    "avatar/context-comments",
    "avatar/context-comments.ar",
    "avatar/context-share",
    "avatar/context-share.ar",
    "button/group-vertical",
    "button/group-vertical.ar",
    "calendar/context-booking",
    "calendar/context-booking.ar",
    "calendar/context-schedule",
    "calendar/context-schedule.ar",
    "calendar/context-time-off",
    "calendar/context-time-off.ar",
    "card/profile",
    "card/profile.ar",
    "field/context-checkout",
    "field/context-checkout.ar",
    "radio/context-plan",
    "radio/context-plan.ar",
    "radio/context-shipping",
    "radio/context-shipping.ar",
    "slide-button/variants",
    "slide-button/variants.ar",
  ],
};

const LAYER_PAGES = LAYER_LOCALES.flatMap((locale) =>
  layerItems()
    .filter((item) => layerExamples(item, locale).length > 0)
    .map((item) => ({ locale, item })),
);

const exampleKey = (item: string, name: string, locale: LayerLocale) =>
  `${item}/${name}${locale === "ar" ? ".ar" : ""}`;

test.describe("layers", () => {
  // The page of every item is a test of its own, so the workers share them.
  test.use({ reducedMotion: "reduce" });

  for (const { locale, item } of LAYER_PAGES) {
    test(`${locale}: ${item}`, async ({ page }) => {
      await open(page, `${LAYERS_PATH}/${locale}/${item}`);
      await page.evaluate(() => document.fonts.ready);
      // A frame with nothing in it is an example that did not load, which proves nothing.
      const names = layerExamples(item, locale);
      await expect(page.locator("[data-layers-frame]")).toHaveCount(names.length);
      for (const name of names) {
        const frame = page.locator(`[data-layers-frame="${exampleKey(item, name, locale)}"]`);
        await expect(frame.locator("> *").first()).toBeAttached();
      }
      await page.waitForTimeout(150);
      const found = await page.evaluate(readLayers, SELECTORS);

      const mine = (key: string) => key.startsWith(`${item}/`);
      for (const rule of ["nesting", "shadow"] as const) {
        const known = new Set(
          KNOWN_LAYER_FAILURES[rule].filter(
            (key) => mine(key) && key.endsWith(".ar") === (locale === "ar"),
          ),
        );
        const failing = new Map<string, LayerFinding>();
        for (const finding of found) {
          if (finding.rule === rule && !failing.has(finding.example)) {
            failing.set(finding.example, finding);
          }
        }
        const unexpected = [...failing]
          .filter(([key]) => !known.has(key))
          .map(([key, f]) => `${key}: ${f.path} ${f.detail}`);
        const passing = [...known].filter((key) => !failing.has(key));
        expect(unexpected, `${rule}: fails and is not in the known failures`).toEqual([]);
        expect(passing, `${rule}: passes now, remove it from the known failures`).toEqual([]);
      }
    });
  }

  test("every known layer failure names an example the lab draws", () => {
    const drawn = new Set(
      LAYER_PAGES.flatMap(({ locale, item }) =>
        layerExamples(item, locale).map((name) => exampleKey(item, name, locale)),
      ),
    );
    for (const [rule, known] of Object.entries(KNOWN_LAYER_FAILURES)) {
      for (const key of known) expect(drawn.has(key), `${rule}: ${key} is not drawn`).toBe(true);
      expect(new Set(known).size, `${rule}: an example is listed twice`).toBe(known.length);
    }
  });

  test("the reader sees a box in a box in a box and a shadow in a surface", async ({ page }) => {
    await open(page, GEOMETRY_PATH);
    await page.evaluate(() => {
      const host = document.createElement("div");
      host.setAttribute("data-layers-frame", "fault/example");
      // A card (`shadow-md`), a panel in it, a row in the panel, and a tile in the row with a shadow.
      host.innerHTML = `
        <div class="shadow-md" style="background:#fff;padding:8px">
          <div style="background:#eee;padding:8px">
            <div id="row" style="background:#ddd;padding:8px">
              <div id="tile" class="shadow-sm" style="background:#ccc;width:20px;height:20px"></div>
            </div>
          </div>
        </div>
        <div id="ok" style="background:#fff;padding:8px"><div style="background:#eee;padding:8px">x</div></div>
        <div id="mark" style="background:#fff;padding:8px"><div style="background:#eee;padding:8px"><button data-slot="radio" style="background:#999;width:16px;height:16px"></button></div></div>`;
      host.style.cssText = "position:fixed;top:0;inset-inline-start:0";
      document.body.append(host);
    });
    const found = await page.evaluate(readLayers, SELECTORS);
    const nesting = found.filter((f) => f.rule === "nesting");
    // The tile is inside the row and the panel and the card; the row is inside the panel and the card.
    expect(nesting.length).toBeGreaterThanOrEqual(2);
    expect(found.some((f) => f.rule === "shadow")).toBe(true);
    // Two boxes are fine, and the box of a radio is a mark, not a third one.
    expect(nesting.every((f) => !f.path.includes("radio"))).toBe(true);
    expect(nesting).toHaveLength(2);
  });
});

// The popup surfaces, on `/lab/geometry/popups`. The overlay level (a popover and a tooltip) is the
// float surface under exactly `shadow-lg`, with the overlay edge in dark and `--ok-z-popup` as its layer.
// The modal level (a dialog and a drawer) is the modal surface under exactly `shadow-xl` on
// `--ok-z-overlay`. Nothing inside any of them casts a shadow, the main action of a footer is last in
// reading order, and a popover or a tooltip opened from the dialog sits above it.
const POPUPS_PATH = "/lab/geometry/popups";

type PopupMeasure = {
  shadow: string;
  fill: string;
  zIndex: string;
  height: number;
  width: number;
  padding: string;
  inner: string[];
};

// The element is what is drawn at its own middle and, where it overlaps the one it opened from, at the
// middle of the overlap: nothing of its parent is over it.
const onTop = (locator: Locator) =>
  locator.evaluate((node) => {
    const hit = (x: number, y: number) => node.contains(document.elementFromPoint(x, y));
    const rect = node.getBoundingClientRect();
    const parent = node.parentElement?.closest("[data-slot=menu-content]");
    const inside = hit(rect.left + rect.width / 2, rect.top + rect.height / 2);
    if (!parent) return inside;
    const over = parent.getBoundingClientRect();
    const left = Math.max(rect.left, over.left);
    const right = Math.min(rect.right, over.right);
    const top = Math.max(rect.top, over.top);
    const bottom = Math.min(rect.bottom, over.bottom);
    return (
      inside && (right <= left || bottom <= top || hit((left + right) / 2, (top + bottom) / 2))
    );
  });

// What a probe says `shadow-lg`, `shadow-xl` and the surfaces are, then one surface read against them.
async function readPopups(page: Page) {
  return page.evaluate(() => {
    const probe = (init: (node: HTMLElement) => void) => {
      const node = document.createElement("div");
      init(node);
      document.body.append(node);
      const read = getComputedStyle(node);
      const out = { shadow: read.boxShadow, fill: read.backgroundColor, z: read.zIndex };
      node.remove();
      return out;
    };
    return {
      lg: probe((node) => node.classList.add("shadow-lg")).shadow,
      xl: probe((node) => node.classList.add("shadow-xl")).shadow,
      float: probe((node) => (node.style.backgroundColor = "var(--ok-surface-float)")).fill,
      modal: probe((node) => (node.style.backgroundColor = "var(--ok-surface-modal)")).fill,
      z: Object.fromEntries(
        ["popup", "overlay", "float"].map((name) => [
          name,
          probe((node) => (node.style.zIndex = `var(--ok-z-${name})`)).z,
        ]),
      ),
    };
  });
}

const surface = (locator: Locator): Promise<PopupMeasure> =>
  locator.evaluate((node): PopupMeasure => {
    const style = getComputedStyle(node);
    const rect = node.getBoundingClientRect();
    return {
      shadow: style.boxShadow,
      fill: style.backgroundColor,
      zIndex: style.zIndex,
      height: rect.height,
      width: rect.width,
      padding: `${style.paddingTop}/${style.paddingLeft}`,
      inner: [...node.querySelectorAll("*")]
        .filter((child) => child.checkVisibility() && getComputedStyle(child).boxShadow !== "none")
        .map((child) => `${child.tagName.toLowerCase()}[${child.getAttribute("data-slot") ?? ""}]`),
    };
  });

test.describe("the popup surfaces", () => {
  for (const { theme, dir } of MODES) {
    test(`${theme}, ${dir}`, async ({ page }) => {
      test.setTimeout(120_000);
      await openPage(page, POPUPS_PATH, theme, dir);
      const scale = await readPopups(page);

      // Overlay level: a popover and a tooltip.
      const popover = page.locator("[popover]:has([data-slot=popover-title])").first();
      await expect(popover).toBeVisible();
      const tooltip = page.getByRole("tooltip");
      await expect(tooltip).toBeVisible();
      await page.waitForTimeout(300);
      const pop = await surface(popover);
      const tip = await surface(tooltip);
      for (const [name, one] of [
        ["popover", pop],
        ["tooltip", tip],
      ] as const) {
        expect(one.shadow, `${name} shadow`).toBe(scale.lg);
        expect(one.fill, `${name} fill`).toBe(scale.float);
        expect(one.zIndex, `${name} layer`).toBe(scale.z.popup);
        expect(one.inner, `${name} inner shadows`).toEqual([]);
      }
      expect(scale.lg).not.toBe("none");

      const tipText = await tooltip.evaluate((node) => {
        const style = getComputedStyle(node);
        return { size: style.fontSize, padding: `${style.paddingTop}/${style.paddingLeft}` };
      });
      expect(tipText.size).toBe("12px");
      expect(tipText.padding).toBe("8px/12px");

      // A menu is the overlay level too, and its submenu opens on the same layer, above it.
      const menu = page.locator("[data-slot=menu-content]:not([data-nested])").first();
      await expect(menu).toBeVisible();
      const men = await surface(menu);
      expect(men.shadow, "menu shadow").toBe(scale.lg);
      expect(men.fill, "menu fill").toBe(scale.float);
      expect(men.zIndex, "menu layer").toBe(scale.z.popup);
      expect(men.inner, "menu inner shadows").toEqual([]);
      await page.getByTestId("open-submenu").click();
      const submenu = page.locator("[data-slot=menu-content][data-nested]").first();
      await expect(submenu).toBeVisible();
      await page.waitForTimeout(300);
      const sub = await surface(submenu);
      expect(sub.shadow, "submenu shadow").toBe(scale.lg);
      expect(sub.fill, "submenu fill").toBe(scale.float);
      expect(sub.zIndex, "submenu layer").toBe(scale.z.popup);
      expect(sub.inner, "submenu inner shadows").toEqual([]);
      expect(await onTop(submenu), "a submenu sits above its parent").toBe(true);
      await page.keyboard.press("Escape");
      await expect(submenu).toBeHidden();
      await page.keyboard.press("Escape");
      await expect(menu).toBeHidden();
      console.log(
        `popups ${theme}/${dir} popover ${pop.width}x${pop.height} pad ${pop.padding}; tooltip ${tip.width}x${tip.height} pad ${tipText.padding}`,
      );

      // Modal level: the dialog, with a popover and a tooltip opened inside it.
      await page.getByTestId("open-dialog").click();
      const dialog = page.getByRole("dialog", { name: "Edit profile" });
      await expect(dialog).toBeVisible();
      await page.waitForTimeout(400);
      const dlg = await surface(dialog);
      expect(dlg.shadow, "dialog shadow").toBe(scale.xl);
      expect(scale.xl).not.toBe(scale.lg);
      expect(dlg.fill, "dialog fill").toBe(scale.modal);
      expect(dlg.zIndex, "dialog layer").toBe(scale.z.overlay);
      expect(dlg.inner, "dialog inner shadows").toEqual([]);
      console.log(`popups ${theme}/${dir} dialog ${dlg.width}x${dlg.height} pad ${dlg.padding}`);

      const footer = await dialog.locator("[data-slot=dialog-footer] button").evaluateAll((nodes) =>
        nodes.map((node) => {
          const rect = node.getBoundingClientRect();
          return { text: node.textContent?.trim(), height: rect.height, left: rect.left };
        }),
      );
      expect(footer).toHaveLength(2);
      expect(new Set(footer.map((b) => b.height))).toEqual(new Set([32]));
      // Reading order: the main action is last, so it is at the end of the row (right in LTR).
      const ordered = [...footer].sort((a, b) =>
        dir === "rtl" ? b.left - a.left : a.left - b.left,
      );
      expect(ordered.at(-1)!.text, "main action is last").toBe("Save changes");

      // A popover opened from the dialog is above it, and so is a tooltip.
      await page.getByTestId("open-nested-popover").click();
      const nested = page.locator("[popover]:has([data-slot=popover-title])").last();
      await expect(nested).toBeVisible();
      await page.waitForTimeout(300);
      const above = await nested.evaluate((node) => {
        const rect = node.getBoundingClientRect();
        const hit = document.elementFromPoint(
          rect.left + rect.width / 2,
          rect.top + rect.height / 2,
        );
        return node.contains(hit);
      });
      expect(above, "a popover from a dialog sits above it").toBe(true);
      await page.keyboard.press("Escape");
      await expect(nested).toBeHidden();

      // A menu from the dialog is above it, and so is its submenu.
      await page.getByTestId("open-nested-menu").click();
      const nestedMenu = page.locator("[data-slot=menu-content]:not([data-nested])").last();
      await expect(nestedMenu).toBeVisible();
      await page.waitForTimeout(300);
      expect(await onTop(nestedMenu), "a menu from a dialog sits above it").toBe(true);
      await page.getByTestId("open-nested-submenu").click();
      const nestedSub = page.locator("[data-slot=menu-content][data-nested]").last();
      await expect(nestedSub).toBeVisible();
      await page.waitForTimeout(300);
      expect(await onTop(nestedSub), "a submenu from a dialog sits above it").toBe(true);
      await page.keyboard.press("Escape");
      await expect(nestedSub).toBeHidden();
      await page.keyboard.press("Escape");
      await expect(nestedMenu).toBeHidden();

      await page.getByTestId("open-nested-tooltip").hover();
      const nestedTip = page.getByRole("tooltip").filter({ hasText: "Shown above the dialog" });
      await expect(nestedTip).toBeVisible();
      await page.waitForTimeout(300);
      const tipAbove = await nestedTip.evaluate((node) => {
        const rect = node.getBoundingClientRect();
        const hit = document.elementFromPoint(
          rect.left + rect.width / 2,
          rect.top + rect.height / 2,
        );
        return node.contains(hit);
      });
      expect(tipAbove, "a tooltip from a dialog sits above it").toBe(true);
      await page.keyboard.press("Escape");
      await page.keyboard.press("Escape");
      await expect(dialog).toBeHidden();

      // The drawer.
      await page.getByTestId("open-drawer").click();
      const drawer = page.getByRole("dialog", { name: "Filters" });
      await expect(drawer).toBeVisible();
      await page.waitForTimeout(500);
      const dr = await surface(drawer);
      expect(dr.shadow, "drawer shadow").toBe(scale.xl);
      expect(dr.fill, "drawer fill").toBe(scale.modal);
      expect(dr.inner, "drawer inner shadows").toEqual([]);
      console.log(`popups ${theme}/${dir} drawer ${dr.width}x${dr.height} pad ${dr.padding}`);
      const drFooter = await drawer
        .locator("[data-slot=drawer-footer] button")
        .evaluateAll((nodes) =>
          nodes.map((node) => ({
            text: node.textContent?.trim(),
            height: node.getBoundingClientRect().height,
            left: node.getBoundingClientRect().left,
          })),
        );
      expect(new Set(drFooter.map((b) => b.height))).toEqual(new Set([32]));
      const drOrdered = [...drFooter].sort((a, b) =>
        dir === "rtl" ? b.left - a.left : a.left - b.left,
      );
      expect(drOrdered.at(-1)!.text, "drawer main action is last").toBe("Apply");
    });
  }
});

// The toasts, on `/lab/geometry/toasts`. A toast is the overlay level: the float surface under exactly
// `shadow-lg`, with the overlay hairline (`--ok-edge-overlay`, a visible one only in dark) and no shadow
// inside it. Each toast in a stack is on the toast layer less its place (`--ok-z-toast` - index), and one
// behind the newest steps back by a fill, so it is not the front's fill. The row is centered: the icon,
// the words and the buttons share the middle of the toast, a button is `--ok-control-sm` high, and the
// main action is last in reading order whatever the direction. The undo toast is the same toast, with the
// countdown drawn in the colors of a Meter.
const TOASTS_PATH = "/lab/geometry/toasts";

type ToastMeasure = {
  text: string;
  shadow: string;
  fill: string;
  edge: string;
  edgeWidth: string;
  zIndex: string;
  height: number;
  layoutHeight: number;
  middle: number;
  pad: string;
  scale: string;
  step: string;
  inner: string[];
  parts: { name: string; middle: number; height: number; width: number; left: number }[];
};

// What a probe says `shadow-lg`, the surfaces, the overlay edge, the layers and the fill steps are.
async function readToastScale(page: Page) {
  return page.evaluate(() => {
    const probe = (
      init: (node: HTMLElement) => void,
      read: (style: CSSStyleDeclaration) => string,
    ) => {
      const node = document.createElement("div");
      init(node);
      document.body.append(node);
      const value = read(getComputedStyle(node));
      node.remove();
      return value;
    };
    const color = (token: string) =>
      probe(
        (node) => (node.style.color = `var(${token})`),
        (style) => style.color,
      );
    return {
      lg: probe(
        (node) => node.classList.add("shadow-lg"),
        (style) => style.boxShadow,
      ),
      float: probe(
        (node) => (node.style.backgroundColor = "var(--ok-surface-float)"),
        (style) => style.backgroundColor,
      ),
      edge: color("--ok-edge-overlay"),
      fill2: color("--ok-fill-2"),
      primary: color("--primary"),
      z: Number(
        probe(
          (node) => (node.style.zIndex = "var(--ok-z-toast)"),
          (style) => style.zIndex,
        ),
      ),
      control: probe(
        (node) => (node.style.height = "var(--ok-control-sm)"),
        (style) => style.height,
      ),
    };
  });
}

const toastOf = (page: Page, text: string) =>
  page.locator("[data-slot=toast]", { hasText: text }).first();

const toastMeasure = (locator: Locator): Promise<ToastMeasure> =>
  locator.evaluate((node): ToastMeasure => {
    const style = getComputedStyle(node);
    const rect = node.getBoundingClientRect();
    const after = getComputedStyle(node, "::after").backgroundColor;
    const part = (child: Element, name: string) => {
      const box = child.getBoundingClientRect();
      return {
        name,
        middle: box.top + box.height / 2,
        height: box.height,
        width: box.width,
        left: box.left,
      };
    };
    const parts: ToastMeasure["parts"] = [];
    const icon = node.querySelector("[data-slot=toast-icon]");
    if (icon) parts.push(part(icon, "icon"));
    const words = node.querySelector("[data-slot=toast-title]")?.parentElement;
    if (words) parts.push(part(words, "words"));
    for (const button of node.querySelectorAll("button, a[href]")) {
      parts.push(
        part(button, `button:${button.getAttribute("aria-label") ?? button.textContent?.trim()}`),
      );
    }
    return {
      text: node.textContent?.trim() ?? "",
      shadow: style.boxShadow,
      fill: style.backgroundColor,
      edge: style.borderTopColor,
      edgeWidth: style.borderTopWidth,
      zIndex: style.zIndex,
      height: rect.height,
      layoutHeight: (node as HTMLElement).offsetHeight,
      middle: rect.top + rect.height / 2,
      pad: `${style.paddingTop}/${style.paddingLeft}`,
      scale: style.scale,
      step: after,
      inner: [...node.querySelectorAll("*")]
        .filter((child) => child.checkVisibility() && getComputedStyle(child).boxShadow !== "none")
        .map((child) => `${child.tagName.toLowerCase()}[${child.getAttribute("data-slot") ?? ""}]`),
      parts,
    };
  });

const LANGS = [
  { lang: "en", query: "", copy: COPY.en },
  { lang: "ar", query: "?lang=ar", copy: COPY.ar },
] as const;

test.describe("the toasts", () => {
  for (const { theme, dir } of MODES) {
    for (const { lang, query, copy } of LANGS) {
      // The Arabic page is right to left by itself: it is read in both themes, once.
      if (lang === "ar" && dir === "ltr") continue;
      test(`${theme}, ${dir}, ${lang}`, async ({ page }) => {
        test.setTimeout(120_000);
        await openPage(page, `${TOASTS_PATH}${query}`, theme, dir);
        const scale = await readToastScale(page);
        await expect(page.locator("[data-slot=toast]")).toHaveCount(8);
        // The stack finishes sliding in.
        await page.waitForTimeout(600);
        expect(scale.lg).not.toBe("none");
        expect(scale.z).toBe(60);

        // The open stack: four toasts, front first, each in full.
        const open = [
          { text: copy.action, buttons: [copy.undo, copy.close], index: 0 },
          { text: copy.two, buttons: [copy.dismiss, copy.view, copy.close], index: 1 },
          { text: copy.error, buttons: [copy.close], index: 2 },
          { text: copy.title, buttons: [], index: 3 },
        ];
        const measured: Record<string, ToastMeasure> = {};
        for (const { text, buttons, index } of open) {
          const one = await toastMeasure(toastOf(page, text));
          measured[text] = one;
          // The surface of the overlay level, and nothing inside it casts a shadow.
          expect(one.shadow, `${text}: shadow`).toBe(scale.lg);
          expect(one.fill, `${text}: fill`).toBe(scale.float);
          expect(one.edge, `${text}: edge`).toBe(scale.edge);
          expect(one.edgeWidth, `${text}: edge width`).toBe("1px");
          expect(one.inner, `${text}: inner shadows`).toEqual([]);
          expect(one.zIndex, `${text}: layer`).toBe(String(scale.z - index));
          expect(one.step, `${text}: no step back in front`).toBe("rgba(0, 0, 0, 0)");
          expect(one.pad, `${text}: padding`).toBe("12px/12px");

          // The row is centered: the icon, the words and every button share the middle of the toast.
          for (const part of one.parts) {
            expect(
              Math.abs(part.middle - one.middle),
              `${text}: ${part.name} is centered`,
            ).toBeLessThan(0.5);
          }
          // The buttons are `sm` on the control ladder: the text ones and the close one alike.
          const rows = one.parts.filter((part) => part.name.startsWith("button:"));
          expect(
            rows.map((part) => part.name.slice(7)),
            `${text}: buttons`,
          ).toEqual(buttons);
          for (const row of rows) {
            expect(`${row.height}px`, `${text}: ${row.name} height`).toBe(scale.control);
          }
          const close = rows.find((row) => row.name === `button:${copy.close}`);
          if (close) expect(close.width, `${text}: close is square`).toBe(close.height);
          // The toast is as high as its tallest part and its padding and edge.
          const tallest = Math.max(...one.parts.map((part) => part.height));
          expect(one.height, `${text}: height`).toBeCloseTo(tallest + 24 + 2, 0);
        }

        // The main action is last in reading order, so it is the nearer to the end of the row in both
        // directions, and the close button, which is not an action, follows it.
        const two = measured[copy.two]!.parts.filter((part) => part.name.startsWith("button:"));
        const reading = [...two].sort((a, b) =>
          dir === "rtl" ? b.left - a.left : a.left - b.left,
        );
        expect(reading.map((part) => part.name.slice(7))).toEqual([
          copy.dismiss,
          copy.view,
          copy.close,
        ]);
        // The icon is at the start of the row and the buttons at the end.
        const icon = measured[copy.two]!.parts.find((part) => part.name === "icon")!;
        expect(dir === "rtl" ? icon.left > two[0]!.left : icon.left < two[0]!.left).toBe(true);

        // The text is the `sm` step.
        const title = await toastOf(page, copy.action)
          .locator("[data-slot=toast-title]")
          .evaluate((node) => {
            const style = getComputedStyle(node);
            return { size: style.fontSize, weight: style.fontWeight, leading: style.lineHeight };
          });
        expect(title.size).toBe("14px");
        expect(title.weight).toBe("500");
        // The line height is the step's, and the taller Arabic one in Arabic.
        expect(title.leading).toBe(lang === "ar" ? "24.5px" : "20px");

        // The closed stack: the newest in front and two behind it, one layer apart.
        const stack = [
          await toastMeasure(toastOf(page, copy.third)),
          await toastMeasure(toastOf(page, copy.second)),
          await toastMeasure(toastOf(page, copy.first)),
        ];
        stack.forEach((one, index) => {
          expect(one.shadow, `stack ${index}: shadow`).toBe(scale.lg);
          expect(one.fill, `stack ${index}: fill`).toBe(scale.float);
          expect(one.zIndex, `stack ${index}: layer`).toBe(String(scale.z - index));
          expect(one.layoutHeight, `stack ${index}: height`).toBe(stack[0]!.layoutHeight);
          expect(one.scale, `stack ${index}: scale`).toBe(String(1 - index * 0.05));
        });
        // A toast behind steps back by a fill step; the one in front has none.
        expect(stack[0]!.step).toBe("rgba(0, 0, 0, 0)");
        expect(stack[1]!.step).not.toBe("rgba(0, 0, 0, 0)");
        expect(stack[2]!.step).toBe(stack[1]!.step);

        // Where the regions sit: `start` and `end` are the logical edges, 16px (`--ok-space-inset-md`)
        // from the page, and a centered one is in the middle, whichever way the page reads.
        const wide = await page.evaluate(() => document.documentElement.clientWidth);
        const edges = async (locator: Locator) => {
          const box = (await locator.boundingBox())!;
          return {
            start: dir === "rtl" ? wide - (box.x + box.width) : box.x,
            end: dir === "rtl" ? box.x : wide - (box.x + box.width),
            center: box.x + box.width / 2,
          };
        };
        expect((await edges(toastOf(page, copy.action))).start, "a start region").toBeCloseTo(
          16,
          0,
        );
        expect((await edges(toastOf(page, copy.third))).end, "an end region").toBeCloseTo(16, 0);
        expect(
          (await edges(page.locator("[data-slot=toast]:has([data-slot=undo-toast])"))).center,
          "a centered region is in the middle",
        ).toBeCloseTo(wide / 2, 0);

        // The undo toast: the same toast, with the countdown ring in the colors of a Meter.
        const undo = page.locator("[data-slot=toast]:has([data-slot=undo-toast])");
        await expect(undo.locator("[data-slot=undo-toast-ring]")).toBeVisible();
        const one = await toastMeasure(undo);
        expect(one.shadow, "undo toast: shadow").toBe(scale.lg);
        expect(one.fill, "undo toast: fill").toBe(scale.float);
        expect(one.edge, "undo toast: edge").toBe(scale.edge);
        expect(one.zIndex, "undo toast: layer").toBe(String(scale.z));
        expect(one.inner, "undo toast: inner shadows").toEqual([]);
        for (const part of one.parts) {
          expect(
            Math.abs(part.middle - one.middle),
            `undo toast: ${part.name} is centered`,
          ).toBeLessThan(0.5);
        }
        const ring = one.parts.find((part) => part.name === "icon")!;
        expect(`${ring.height}px`, "the ring is as high as a button").toBe(scale.control);
        expect(ring.width).toBe(ring.height);
        const undoButton = one.parts.find((part) => part.name.startsWith("button:"))!;
        expect(`${undoButton.height}px`).toBe(scale.control);
        const strokes = await undo
          .locator("[data-slot=undo-toast-ring] circle")
          .evaluateAll((nodes) => nodes.map((node) => getComputedStyle(node).stroke));
        expect(strokes, "the ring's track and fill are a Meter's").toEqual([
          scale.fill2,
          scale.primary,
        ]);
        console.log(
          `toasts ${theme}/${dir}/${lang} title-only ${measured[copy.title]!.height} action ${measured[copy.action]!.height} description ${measured[copy.error]!.height} description+buttons ${measured[copy.two]!.height} stack ${stack[0]!.height} undo ${one.height}`,
        );
      });
    }
  }
});
