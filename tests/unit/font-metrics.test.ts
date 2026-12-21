// SPDX-License-Identifier: Apache-2.0
import { describe, expect, test } from "bun:test";
import { existsSync, readFileSync } from "node:fs";

// The metrics overrides of Estedad in registry/okui/styles/font-estedad.css (the one file: the docs site
// imports it, the registry item font-estedad ships it) decide where the baseline of every line sits, so
// their numbers are held here with the reason they are what they are.
//
// The rule they serve (written in the file and in docs/design-system.md, "Where text is centered"):
// text is centered in its box by the optical band of its script, not by its ink: baseline to cap
// height for Latin, Cyrillic and Greek (0.655em), baseline to figure height for figures (0.66em).
// The middle of the cap band is 0.3275em above the baseline. Centering the Arabic teeth lifts the
// letter bodies above the middle of a control, so both families use the pair that centers the cap
// band, and Arabic sits on the Latin baseline. There are two families of the same files, and the
// language of an element picks one: "Estedad" for everything but Arabic script, "Estedad AR" for
// Arabic, Persian, Urdu and the rest.
//
// The browser rounds the ascent and the descent to whole pixels (`floor(x + 0.5)`) and puts the
// baseline `ascent - descent` / 2 below the middle of the line. A flex box takes the baseline from the
// Latin faces even for Arabic words, a native input from the face of the text it shows, so each family
// gives its Arabic face the pair of its Latin faces: an input and a Button then share a baseline with
// no padding. (tests/e2e/geometry.e2e.ts measures the result in the browser: this file holds the
// numbers and what can be checked without one.)

const FILE = "registry/okui/styles/font-estedad.css";
const css = readFileSync(FILE, "utf8");
const percent = (body: string, name: string) =>
  Number(new RegExp(`${name}-override:\\s*([\\d.]+)%`).exec(body)?.[1]);
const facesOf = (family: string) =>
  [...css.matchAll(/@font-face\s*{([^}]*)}/g)]
    .map((match) => match[1]!)
    .filter((body) => body.includes(`font-family: "${family}";`));

// The text sizes a control and a badge have, in px: 11 (a small badge), 12, 12.8, 14, 16 and 18.
const SIZES = [11, 12, 12.8, 14, 16, 18];
const round = (value: number) => Math.floor(value + 0.5);
const pair = (face: string, size: number) => [
  round((percent(face, "ascent") / 100) * size),
  round((percent(face, "descent") / 100) * size),
];

// What was found by sweeping the pairs in the browser against the bands (the geometry spec holds the
// result): every Latin, Cyrillic, Greek and figure line within 0.5px of the middle, every Arabic line
// the same, and an input on the baseline of a Button at every size.
const FAMILIES = [
  {
    name: "Estedad",
    ascent: 96.5,
    descent: 30,
    rounded: [
      [11, 3],
      [12, 4],
      [12, 4],
      [14, 4],
      [15, 5],
      [17, 5],
    ],
  },
  {
    name: "Estedad AR",
    ascent: 96.5,
    descent: 30,
    rounded: [
      [11, 3],
      [12, 4],
      [12, 4],
      [14, 4],
      [15, 5],
      [17, 5],
    ],
  },
];

describe("the two families of Estedad", () => {
  for (const family of FAMILIES) {
    const faces = facesOf(family.name);

    test(`${family.name}: three faces (Arabic, Latin Extended, Latin), one pair for all of them`, () => {
      expect(faces.length).toBe(3);
      expect(faces.filter((face) => face.includes("estedad-arabic")).length).toBe(1);
      expect(faces.filter((face) => face.includes("estedad-latin-ext")).length).toBe(1);
      expect(faces.filter((face) => /estedad-latin\.woff2/.test(face)).length).toBe(1);
      for (const face of faces) {
        expect(percent(face, "ascent")).toBe(family.ascent);
        expect(percent(face, "descent")).toBe(family.descent);
      }
    });

    test(`${family.name}: rounds to the pixels it was tuned with`, () => {
      expect(SIZES.map((size) => pair(faces[0]!, size))).toEqual(family.rounded);
    });
  }

  test("each family has an even leading sum at every size, so an input does not sit a pixel off a Button", () => {
    // `ascent + descent` even makes a flex box and an input put the baseline on the same pixel.
    for (const family of ["Estedad", "Estedad AR"] as const) {
      for (const size of SIZES) {
        const [up, down] = pair(facesOf(family)[0]!, size);
        expect((up! - down!) % 2, `${family} ${size}px`).toBe(0);
      }
    }
  });

  test("each family puts the baseline where the middle of the cap band is, within half a pixel", () => {
    // baseline below the middle of the line = (ascent - descent) / 2; the middle of the cap band is
    // 0.3275em above the baseline. Arabic uses the same baseline, so its letter bodies sit with it.
    for (const family of ["Estedad", "Estedad AR"] as const) {
      for (const size of SIZES) {
        const [up, down] = pair(facesOf(family)[0]!, size);
        expect(
          Math.abs((up! - down!) / 2 - 0.3275 * size),
          `${family} ${size}px`,
        ).toBeLessThanOrEqual(0.5);
      }
    }
  });

  test("the Arabic family shares the Latin baseline", () => {
    for (const size of SIZES) {
      expect(pair(facesOf("Estedad AR")[0]!, size), `${size}px`).toEqual(
        pair(facesOf("Estedad")[0]!, size),
      );
    }
  });
});

describe("the language picks the family", () => {
  const LANGS = ["ar", "fa", "ur", "ps", "sd", "ug", "ckb"];
  const foundation = readFileSync("registry/okui/styles/foundation.css", "utf8");

  test("font-estedad.css names every Arabic-script language, and the Latin line restores itself in a subtree", () => {
    for (const lang of LANGS) expect(css).toContain(`[lang|="${lang}"]`);
    expect(css).toContain(":root:not([lang]):dir(rtl)");
    expect(css).toContain('--ok-font-sans: "Estedad AR"');
    expect(css).toContain('--ok-font-sans: "Estedad",');
    // The heading font follows the pick: both rules set it beside --ok-font-sans.
    const rules = css.slice(css.indexOf("@layer base"));
    expect(rules.match(/--ok-font-heading: var\(--ok-font-sans\);/g)?.length).toBe(2);
    expect(rules).toMatch(/"Estedad AR"[^;]*;\s*--ok-font-heading: var\(--ok-font-sans\);/);
    expect(rules).toMatch(/"Estedad",[^;]*;\s*--ok-font-heading: var\(--ok-font-sans\);/);
    // Code keeps its own font.
    expect(css).toContain(":not(code, pre, kbd, samp)");
  });

  test("the Arabic line height of ok-text is for the same languages", () => {
    const block = /@utility ok-text {[\s\S]*?\n}/.exec(foundation)?.[0] ?? "";
    expect([...new Set([...block.matchAll(/:lang\((\w+)\)/g)].map((match) => match[1]))]).toEqual(
      LANGS,
    );
    // The utility sets the line height, so it wins over `text-xs`. A leading class still wins
    // through `--tw-leading`, and a heading rule outside the utilities layer keeps its own.
    expect(block).toContain("--ok-leading-run: var(--ok-step-leading-ar);");
    expect(block).toContain(
      "line-height: var(--tw-leading, var(--ok-leading-run, var(--ok-step-leading-ar)));",
    );
    expect(block).not.toContain("--tw-leading:");
  });

  test("ok-figures is the Latin line, and the foundation names the fallback once", () => {
    expect(foundation).toMatch(
      /@utility ok-figures {\s*font-family: var\(--ok-font-latin\);\s*--ok-leading-run: initial;\s*}/,
    );
    expect(foundation).toContain('--ok-font-latin: "Estedad", var(--ok-font-fallback);');
    expect(foundation).toContain("--ok-font-sans: var(--ok-font-latin);");
  });

  test("a type step reads the leading ok-text offered, and a leading class still wins", () => {
    expect(foundation).toContain(
      "line-height: var(--tw-leading, var(--ok-leading-run, var(--ok-leading-sm)));",
    );
    // The Arabic line height stays inside the utility. A separate layer is dropped by the shadcn CLI.
    expect(foundation).not.toContain("@layer components");
  });
});

// One source of truth: the faces live in the shipped file, and nothing else declares them.
describe("the font file is the only place the faces are declared", () => {
  const registry = JSON.parse(readFileSync("registry.json", "utf8")) as {
    items: {
      name: string;
      files?: { path: string; target?: string }[];
      docs?: string;
      cssVars?: { theme?: Record<string, string> };
      css?: Record<string, Record<string, Record<string, string>>>;
    }[];
  };
  const item = registry.items.find((entry) => entry.name === "font-estedad");
  const urls = [...new Set([...css.matchAll(/url\("([^"]+)"\)/g)].map((match) => match[1]!))];

  test("the docs site imports it and declares no Estedad face of its own", () => {
    const globals = readFileSync("app/globals.css", "utf8");
    expect(globals).toContain('@import "../registry/okui/styles/font-estedad.css";');
    expect(globals).not.toContain("@font-face");
  });

  test("it has the SPDX line and names three woff2 files that the site serves, with the license", () => {
    expect(css.startsWith("/* SPDX-License-Identifier: Apache-2.0 */")).toBe(true);
    expect(urls.length).toBe(3);
    for (const url of urls) {
      expect(url.startsWith("/fonts/")).toBe(true);
      expect(existsSync(`public${url}`)).toBe(true);
    }
    expect(existsSync("public/fonts/OFL.txt")).toBe(true);
  });

  test("the registry item ships the CSS and the license as text, to the places the docs name", () => {
    expect(item?.files?.map((file) => [file.path, file.target])).toEqual([
      [FILE, "styles/okui/font-estedad.css"],
      ["public/fonts/OFL.txt", "~/public/fonts/OFL.txt"],
    ]);
    // A registry file is text: the woff2 files are not in it, so the item's docs say how to copy them.
    for (const url of urls)
      expect(item?.docs).toContain(url.slice("/fonts/".length, -".woff2".length));
  });

  test("the item points the theme and the page at --ok-font-sans, as the docs site does", () => {
    const globals = readFileSync("app/globals.css", "utf8");
    expect(item?.cssVars?.theme?.["font-sans"]).toBe("var(--ok-font-sans)");
    expect(globals).toContain("--font-sans: var(--ok-font-sans);");
    expect(item?.css?.["@layer base"]?.["html"]?.["font-family"]).toBe("var(--ok-font-sans)");
    expect(globals).toContain("font-family: var(--ok-font-sans);");
  });
});
