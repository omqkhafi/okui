// SPDX-License-Identifier: Apache-2.0
// The accessibility claims the Foundation page makes about itself, as checks. The page maps OKUI to
// WCAG 2.2 and to the WCAG 3.0 working draft; each statement that rests on Foundation's CSS or on
// the generated themes is held here, so the page cannot say more than the code does.
import { describe, expect, test } from "bun:test";

import { ACCENT_NAMES, BASE_NAMES } from "../../app/_lib/palettes";
import {
  TEXT_CONTRAST,
  TEXT_PAIRS,
  UI_CONTRAST,
  UI_PAIRS,
  generateTheme,
} from "../../app/_lib/theme-gen";
import { contrastRatio, parseOklchString } from "../../app/_lib/color";
import { declarations, findRule } from "../../scripts/css";
import { readStyle } from "./helpers/files";

const nodes = await readStyle("foundation.css");
const layer = findRule(nodes, "@layer ok");
const tokens = declarations(findRule(layer, ":where(:root)"));
const css = await Bun.file("registry/okui/styles/foundation.css").text();

describe("text can be enlarged", () => {
  test("control sizes are in rem, so they grow with the text and never clip it", () => {
    for (const size of ["xs", "sm", "md", "lg", "xl", "2xl"]) {
      expect(tokens[`--ok-control-${size}`]).toMatch(/^[\d.]+rem$/);
    }
  });

  test("the textarea limits are in rem too", () => {
    expect(tokens["--ok-textarea-min"]).toMatch(/rem$/);
    expect(tokens["--ok-textarea-max"]).toMatch(/rem$/);
  });
});

describe("targets and focus", () => {
  test("the touch target is 44px and the ring is 3px with an offset", () => {
    expect(tokens["--ok-hit-min"]).toBe("44px");
    expect(tokens["--ok-ring-width"]).toBe("3px");
    expect(tokens["--ok-ring-offset"]).toBe("2px");
  });

  test("ok-focus-ring draws on :focus-visible, with an outline the browser keeps", () => {
    expect(css).toMatch(
      /@utility ok-focus-ring \{\s*&:focus-visible \{\s*outline: var\(--ok-ring-width\) solid/,
    );
  });

  test("more contrast makes the ring thicker", () => {
    expect(css).toMatch(/@media \(prefers-contrast: more\)[\s\S]*--ok-ring-width: 4px/);
  });

  test("forced colors give the ring the system highlight", () => {
    expect(css).toMatch(/@media \(forced-colors: active\)[\s\S]*--ok-ring-color: Highlight/);
  });
});

describe("motion", () => {
  test("reduced motion shortens every duration and stops the press scale", () => {
    const block = css.slice(css.indexOf("@media (prefers-reduced-motion: reduce)"));
    for (const name of ["press", "hover", "popover", "menu", "modal", "switch"]) {
      expect(block).toContain(`--ok-dur-${name}: 1ms !important`);
    }
    expect(block).toContain("--ok-press-scale: 1 !important");
  });
});

describe("contrast, in every theme", () => {
  // The numbers WCAG 2.2 sets and the 3.0 draft's core requirements build on. The draft has not
  // chosen a contrast measure, so these are the ones to hold.
  test("text is at least 4.5:1 and marks at least 3:1, on every base with every accent", () => {
    expect(TEXT_CONTRAST).toBe(4.5);
    expect(UI_CONTRAST).toBe(3);
    for (const base of BASE_NAMES) {
      for (const accent of [undefined, ...ACCENT_NAMES]) {
        const theme = generateTheme({
          base: { kind: "palette", name: base },
          accent: accent ? { kind: "palette", name: accent } : { kind: "base" },
        });
        for (const mode of [theme.light, theme.dark]) {
          const ratio = (fg: string, bg: string) =>
            contrastRatio(parseOklchString(mode[fg]!)!, parseOklchString(mode[bg]!)!);
          for (const [fg, bg] of TEXT_PAIRS) expect(ratio(fg, bg)).toBeGreaterThanOrEqual(4.5);
          for (const [fg, bg] of UI_PAIRS) expect(ratio(fg, bg)).toBeGreaterThanOrEqual(3);
        }
      }
    }
  });
});
