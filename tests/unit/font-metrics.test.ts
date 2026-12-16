// SPDX-License-Identifier: Apache-2.0
import { expect, test } from "bun:test";
import { readFileSync } from "node:fs";

// The metrics overrides of Estedad in app/globals.css decide where the baseline of every line sits, so
// their numbers are held here with the reason they are what they are. The browser rounds the ascent
// and the descent to whole pixels (`floor(x + 0.5)`) and puts the baseline `ascent - descent` / 2 below
// the middle of a line box, less half a pixel for a flex box when the leading is odd, whereas a native
// input rounds that half the other way. With an odd leading, then, an input's text sits a pixel lower
// than a Button's, which each field used to hide with `pb-0.5`. With ascent + descent even at a size
// the two coincide, and no field needs padding to match another control. A box takes the baseline from
// the Latin faces, even for Arabic words, and an input from the face of the text it shows. The 2xl size
// (18px) is left odd for Latin on purpose: moving it moves the Arabic words of every Button, whose
// line there is 31.5px. (tests/e2e/geometry.e2e.ts checks the result in the browser.)

const css = readFileSync("app/globals.css", "utf8");
const faces = [...css.matchAll(/@font-face\s*{([^}]*)}/g)]
  .map((match) => match[1]!)
  .filter((body) => /font-family:\s*"Estedad"/.test(body));
const percent = (body: string, name: string) =>
  Number(new RegExp(`${name}-override:\\s*([\\d.]+)%`).exec(body)?.[1]);

// The text sizes a control has, in px (`--ok-control-*-text`): xs, sm, md and lg, xl, then 2xl.
const SIZES = [12, 12.8, 14, 16, 18];
// Where the baseline of a flex box sits below the middle of its line at each size, which is what puts
// Latin and Arabic words within about a pixel of the middle (the `centered` check of the geometry spec).
const BASELINE = [3, 3, 3, 4, 4];
// Whether ascent + descent is odd at the size: only the 2xl size is.
const ODD = [0, 0, 0, 0, 1];
// The pair the Arabic face rounds to: the ones for which an input shows Arabic where a Button does, at
// every size (found by sweeping the pairs in the browser; the geometry spec's baseline check holds it).
const ARABIC = [
  [11, 6],
  [12, 6],
  [13, 7],
  [15, 8],
  [17, 9],
];
const round = (value: number) => Math.floor(value + 0.5);
const pair = (face: string, size: number) => [
  round((percent(face, "ascent") / 100) * size),
  round((percent(face, "descent") / 100) * size),
];
const arabic = faces.filter((face) => face.includes("estedad-arabic"));
const latin = faces.filter((face) => !face.includes("estedad-arabic"));

test("the Latin faces carry one override, and the Arabic face one of its own", () => {
  expect(latin.length).toBe(2);
  expect(arabic.length).toBe(1);
  for (const face of latin) {
    expect(percent(face, "ascent")).toBe(percent(latin[0]!, "ascent"));
    expect(percent(face, "descent")).toBe(percent(latin[0]!, "descent"));
  }
  for (const face of [...latin, ...arabic]) {
    expect(Number.isFinite(percent(face, "ascent"))).toBe(true);
    expect(Number.isFinite(percent(face, "descent"))).toBe(true);
  }
});

test("the Latin sum is even where an input and a Button must agree, and the baseline is where it was tuned", () => {
  const rows = SIZES.map((size) => {
    const [up, down] = pair(latin[0]!, size);
    // A flex box floors an odd half-line, so its baseline is half a pixel higher then.
    return { odd: (up! + down!) % 2, baseline: (up! - down! - ((up! + down!) % 2)) / 2 };
  });
  expect(rows.map((row) => row.odd)).toEqual(ODD);
  expect(rows.map((row) => row.baseline)).toEqual(BASELINE);
});

test("the Arabic face rounds to the pair that puts an input's Arabic where a Button's is", () => {
  expect(SIZES.map((size) => pair(arabic[0]!, size))).toEqual(ARABIC);
});
