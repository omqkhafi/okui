// SPDX-License-Identifier: Apache-2.0
import { expect, test } from "@playwright/test";

import {
  GEOMETRY_PATH,
  measureGeometry,
  readSamples,
  type RowGeometry,
  type SampleGeometry,
} from "../../scripts/looks/geometry";
import { open } from "./helpers";

// The size ladders, measured on /lab/geometry before components move to them: control heights against
// `--ok-control-*`, where the text sits, the icon boxes, text that is cut off, and the rows of a list
// against `--ok-row-*`. The page is read in light and dark, LTR and RTL, English and Arabic.
//
// Each check has a list of what fails today, by component and size. The spec is green with them, and a
// component PR that fixes a size removes its entry: an entry that passes fails the spec until it is
// removed, so a list only ever shrinks. A sample fails if it fails in any of the eight views.

type Check = "height" | "baseline" | "icons" | "clipped" | "rows";
type Known = Record<string, readonly string[]>;

const KNOWN_FAILURES: Record<Check, Known> = {
  // A control is as high as `--ok-control-<size>`, a badge as `--ok-badge-<size>`.
  height: {},
  // The text of an Input and of a Select sits on the baseline of the Button's at the same size.
  // The Estedad metrics change (#55) moved the baseline: `md`, `lg` and the Select's `sm` now agree with the
  // Button's, `xl` was added, and an Input's `xs`, `xl` and `2xl` stay 1px off.
  baseline: { input: ["xs", "xl", "2xl"] },
  // Every icon is a whole number of pixels wide, high and from the edge it sits against.
  icons: {},
  // No text is cut off by the box that holds it.
  clipped: {},
  // The rows of an open list are as high as `--ok-row-<size>`.
  rows: { select: ["sm"] },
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
  "scrub-input",
  "pagination",
  "expanding-search",
];
/** Within this a height or a position is the same one. */
const HEIGHT_TOLERANCE = 0.01;
/** Half a pixel: text is drawn on whole-pixel baselines, so less than this does not move a line. */
const BASELINE_TOLERANCE = 0.5;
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
  let rows: RowGeometry[];

  test.beforeAll(async ({ browser }) => {
    test.setTimeout(240_000);
    const page = await browser.newPage();
    ({ samples, rows } = await measureGeometry(page));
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
    // Three row sizes, in two languages, in four modes.
    expect(rows).toHaveLength(3 * 2 * 4);
    // A reader that finds no words proves nothing about them.
    expect(
      samples
        .filter((s) => !["button-icon", "expanding-search"].includes(s.component) && s.texts === 0)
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
    expectKnown(
      "baseline",
      failures(
        samples.filter((s) => s.baseline !== null && s.component !== "button"),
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
        (r) => `select/${r.size}`,
        (r) => {
          const off = r.heights.find(
            (height) => Math.abs(height - r.expectedHeight) > HEIGHT_TOLERANCE,
          );
          return off === undefined ? null : `a row is ${off}px, the token is ${r.expectedHeight}px`;
        },
      ),
    );
  });

  test("every known failure names a component and size the page draws", () => {
    const drawn = new Set(samples.map((s) => `${s.component}/${s.size}`));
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
