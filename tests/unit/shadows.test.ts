// SPDX-License-Identifier: Apache-2.0
// The shadow scale: seven rungs of four layers that only grow, cast in a color that is never black,
// read by Tailwind's shadow-* classes, followed by the components, and kept readable in dark, in more
// contrast and in forced colors. The Shadows page says all of this, so the claims are held here.
import { describe, expect, test } from "bun:test";
import { readdirSync, readFileSync } from "node:fs";

import { BASE_NAMES } from "../../app/_lib/palettes";
import { parseOklchString } from "../../app/_lib/color";
import {
  SHADOW_LEVELS,
  SHADOW_RUNGS,
  parseLayer,
  shadowLayers,
  shadowValue,
  type ShadowLayer,
} from "../../app/_lib/shadows";
import { DEFAULT_CHOICE, baseItem, generateTheme } from "../../app/_lib/theme-gen";
import { SURFACE_LOOK } from "../../registry/okui/hooks/use-field-look";
import { declarations, findRule } from "../../scripts/css";
import { foundationTheme } from "../../scripts/registry-sync";
import { readStyle } from "./helpers/files";

const css = readFileSync("registry/okui/styles/foundation.css", "utf8");
const nodes = await readStyle("foundation.css");
const layer = findRule(nodes, "@layer ok");

const OUTER = [0, 1, 2] as const;

/** Splits at the commas outside parentheses. */
function splitTop(value: string): string[] {
  const parts: string[] = [];
  let depth = 0;
  let current = "";
  for (const char of value) {
    if (char === "(") depth++;
    if (char === ")") depth--;
    if (char === "," && depth === 0) {
      parts.push(current);
      current = "";
    } else current += char;
  }
  return [...parts, current];
}
const rungLayers = (name: string) => shadowLayers(name, css);

describe("the scale", () => {
  test("has seven rungs, then a well and a pressed state, in the css", () => {
    for (const name of [...SHADOW_RUNGS, "inset", "pressed"]) {
      expect(css).toContain(`--ok-shadow-${name}:`);
    }
    expect([...SHADOW_RUNGS]).toEqual(["2xs", "xs", "sm", "md", "lg", "xl", "2xl"]);
  });

  test("every rung is a contact, a body, a far layer and a lit edge, in that order", () => {
    for (const rung of SHADOW_RUNGS) {
      const layers = rungLayers(rung);
      expect(layers).toHaveLength(4);
      expect(layers.map((entry) => entry.inset)).toEqual([false, false, false, true]);
    }
  });

  test("a layer is straight down: no sideways offset, and a size that is a length", () => {
    for (const rung of SHADOW_RUNGS) {
      // The parser takes only `0 <y> <blur> <spread>`: a sideways offset would not parse.
      for (const entry of rungLayers(rung)) {
        expect(entry.y).toBeGreaterThanOrEqual(0);
        expect(entry.blur).toBeGreaterThanOrEqual(0);
      }
      expect(shadowValue(rung, css)).not.toMatch(/(^|,)\s*(inset\s+)?[1-9-]\d*px\s/);
    }
  });

  test("the offset is about half the blur, and the far layer is pulled in", () => {
    for (const rung of SHADOW_RUNGS) {
      const [contact, body, far] = rungLayers(rung);
      for (const entry of [contact, body, far] as ShadowLayer[]) {
        expect(entry.y).toBeLessThanOrEqual(entry.blur);
        expect(entry.y).toBeGreaterThanOrEqual(entry.blur / 4);
      }
      expect(contact!.spread).toBe(0);
      expect(body!.spread).toBeLessThanOrEqual(0);
      expect(far!.spread).toBeLessThan(0);
    }
  });

  test("every number grows or stays from one rung to the next", () => {
    for (const index of OUTER) {
      for (let i = 1; i < SHADOW_RUNGS.length; i++) {
        const before = rungLayers(SHADOW_RUNGS[i - 1]!)[index]!;
        const after = rungLayers(SHADOW_RUNGS[i]!)[index]!;
        const where = `${SHADOW_RUNGS[i - 1]} -> ${SHADOW_RUNGS[i]}, layer ${index + 1}`;
        expect({ where, ok: after.y >= before.y }).toEqual({ where, ok: true });
        expect({ where, ok: after.blur >= before.blur }).toEqual({ where, ok: true });
        expect({ where, ok: after.alpha >= before.alpha }).toEqual({ where, ok: true });
        // A far layer's spread only pulls in further.
        expect({ where, ok: after.spread <= before.spread }).toEqual({ where, ok: true });
      }
    }
    const rim = SHADOW_RUNGS.map((rung) => rungLayers(rung)[3]!.alpha);
    expect(rim).toEqual([...rim].sort((a, b) => a - b));
  });

  test("the total of each rung grows: offset, blur and strength", () => {
    const total = (rung: string, key: "y" | "blur" | "alpha") =>
      rungLayers(rung)
        .filter((entry) => !entry.inset)
        .reduce((sum, entry) => sum + entry[key], 0);
    for (const key of ["y", "blur", "alpha"] as const) {
      for (let i = 1; i < SHADOW_RUNGS.length; i++) {
        const before = total(SHADOW_RUNGS[i - 1]!, key);
        const after = total(SHADOW_RUNGS[i]!, key);
        // The blur and the strength each step up. The offset may hold for the first step, where the
        // hairline and the first rung differ in their softness and not in their height.
        if (key === "y") expect(after).toBeGreaterThanOrEqual(before);
        else expect(after).toBeGreaterThan(before);
      }
    }
  });

  test("a layer that is a percent of the ink never passes 100% in dark or in more contrast", () => {
    const tokens = declarations(findRule(layer, ":where(.dark)"));
    const darkest = Number.parseFloat(tokens["--ok-shadow-k"]!);
    for (const rung of SHADOW_RUNGS) {
      for (const entry of rungLayers(rung)) {
        expect(entry.alpha * Math.max(darkest, 3)).toBeLessThan(100);
      }
    }
  });
});

describe("the color", () => {
  test("is never pure black", () => {
    const tokens = [...SHADOW_RUNGS, "inset", "pressed"].map((name) => shadowValue(name, css));
    for (const value of tokens) {
      expect(value).not.toMatch(
        /#0{3,8}\b|rgba?\(\s*0[\s,]+0[\s,]+0|\bblack\b|hsl\(\s*[\d.]+\s*[\s,]\s*[\d.]+%\s*[\s,]\s*0%/,
      );
    }
    expect(css).not.toMatch(/#0{3,8}\b|rgba?\(\s*0[\s,]+0[\s,]+0/);
  });

  test("is the theme's --shadow-ink, mixed into transparent, so it takes the page's own tint", () => {
    for (const rung of SHADOW_RUNGS) {
      for (const entry of shadowValue(rung, css).split("color-mix").slice(1, 4)) {
        expect(entry).toContain("var(--ok-shadow-ink)");
        expect(entry).toContain("transparent)");
      }
    }
    const scope = declarations(
      findRule(layer, ":where(:root, .dark, .light, [data-ok-scope], .ok-lit)"),
    );
    expect(scope["--ok-shadow-ink"]).toBe("var(--shadow-ink, var(--ok-shadow-ink-fallback))");
  });

  test("every theme has a shadow-ink in light and dark, a dark and not black, with the hue of its base", () => {
    const neutral = generateTheme(DEFAULT_CHOICE);
    for (const mode of [neutral.light, neutral.dark]) {
      const ink = parseOklchString(mode["shadow-ink"]!)!;
      expect(ink.l).toBeGreaterThan(0.05);
      expect(ink.l).toBeLessThan(0.3);
    }
    expect(parseOklchString(neutral.light["shadow-ink"]!)!.l).toBeGreaterThan(
      parseOklchString(neutral.dark["shadow-ink"]!)!.l,
    );
    for (const name of BASE_NAMES) {
      const item = baseItem(name);
      for (const mode of [item.cssVars.light, item.cssVars.dark]) {
        const ink = parseOklchString(mode["shadow-ink"]!)!;
        expect(ink.l).toBeGreaterThan(0.05);
        expect(ink.l).toBeLessThan(0.3);
        // A tinted base casts a tinted shadow; the neutral base casts none.
        if (name !== "neutral") expect(ink.c).toBeGreaterThan(0);
      }
    }
  });

  test("the shipped neutral theme file carries it", () => {
    const file = readFileSync("registry/okui/styles/theme-neutral.css", "utf8");
    expect(file.match(/--shadow-ink: oklch\([^)]+\);/g)).toHaveLength(2);
  });
});

describe("the modes", () => {
  const root = declarations(findRule(layer, ":where(:root)"));
  const dark = declarations(findRule(layer, ":where(.dark)"));
  const light = declarations(findRule(layer, ":where(.light)"));

  test("dark casts a stronger shadow and lights the top edge; light does neither", () => {
    expect(root["--ok-shadow-k"]).toBe("1");
    expect(root["--ok-shadow-rim-k"]).toBe("0");
    expect(Number.parseFloat(dark["--ok-shadow-k"]!)).toBeGreaterThan(1);
    expect(Number.parseFloat(dark["--ok-shadow-rim-k"]!)).toBeGreaterThan(0);
    expect(parseOklchString(dark["--ok-shadow-ink-fallback"]!)!.l).toBeLessThan(
      parseOklchString(root["--ok-shadow-ink-fallback"]!)!.l,
    );
  });

  test("the lit edge is only on a surface that asks for it with ok-lit", () => {
    expect(root["--ok-shadow-lit"]).toBe("0");
    expect(declarations(findRule(layer, ".ok-lit"))["--ok-shadow-lit"]).toBe("1");
    for (const rung of SHADOW_RUNGS) {
      expect(shadowValue(rung, css)).toContain("var(--ok-shadow-rim-k) * var(--ok-shadow-lit)");
    }
  });

  test("a light scope inside a dark page puts the light numbers back", () => {
    expect(light["--ok-shadow-k"]).toBe(root["--ok-shadow-k"]);
    expect(light["--ok-shadow-rim-k"]).toBe(root["--ok-shadow-rim-k"]);
  });

  test("the scale is worked out again where the colors can change", () => {
    const scope = declarations(
      findRule(layer, ":where(:root, .dark, .light, [data-ok-scope], .ok-lit)"),
    );
    for (const name of [...SHADOW_RUNGS, "inset", "pressed"]) {
      expect(scope[`--ok-shadow-${name}`]).toBeDefined();
    }
  });

  test("more contrast makes every shadow stronger, and dark more than light", () => {
    const media = findRule(nodes, "@layer ok").find(
      (node) => node.kind === "rule" && node.prelude === "@media (prefers-contrast: more)",
    );
    expect(media).toBeDefined();
    const children = media!.kind === "rule" ? media!.children : [];
    const all = declarations(findRule(children, ":where(:root, .dark, .light)"));
    const darker = declarations(findRule(children, ":where(.dark)"));
    expect(Number.parseFloat(all["--ok-shadow-k"]!)).toBeGreaterThan(1);
    expect(Number.parseFloat(darker["--ok-shadow-k"]!)).toBeGreaterThan(
      Number.parseFloat(dark["--ok-shadow-k"]!),
    );
  });

  test("forced colors take every rung away, and the page's soft surfaces keep their border", () => {
    const media = findRule(nodes, "@layer ok").find(
      (node) => node.kind === "rule" && node.prelude === "@media (forced-colors: active)",
    );
    const children = media!.kind === "rule" ? media!.children : [];
    const scope = declarations(
      findRule(children, ":where(:root, .dark, .light, [data-ok-scope], .ok-lit)"),
    );
    for (const name of [...SHADOW_RUNGS, "inset", "pressed"]) {
      expect(scope[`--ok-shadow-${name}`]).toBe("0 0 transparent");
    }
    // The border of a soft surface is transparent, which forced colors draw in a system color.
    expect(SURFACE_LOOK.soft).toContain("border-transparent");
  });
});

describe("Tailwind", () => {
  test("shadow-2xs to shadow-2xl, shadow-inset and shadow-pressed read the scale", async () => {
    const theme = declarations(findRule(nodes, "@theme inline"));
    for (const name of [...SHADOW_RUNGS, "inset", "pressed"]) {
      expect(theme[`--shadow-${name}`]).toBe(`var(--ok-shadow-${name})`);
    }
    expect(Object.keys(theme)).toHaveLength(SHADOW_RUNGS.length + 2);
  });

  test("the registry's foundation item carries the same mapping as cssVars.theme, and not in css", async () => {
    const registry = JSON.parse(readFileSync("registry.json", "utf8")) as {
      items: { name: string; cssVars?: { theme?: Record<string, string> }; css?: object }[];
    };
    const foundation = registry.items.find((item) => item.name === "foundation")!;
    expect(foundation.cssVars?.theme).toEqual(await foundationTheme());
    expect(Object.keys(foundation.css ?? {})).not.toContain("@theme inline");
  });
});

describe("the components", () => {
  const root = "registry/okui";
  const files = ["components", "lib", "hooks"].flatMap((dir) =>
    readdirSync(`${root}/${dir}`)
      .filter((name) => /\.tsx?$/.test(name))
      .map((name) => `${root}/${dir}/${name}`),
  );
  const RUNG_NAMES = new Set(["none", ...SHADOW_RUNGS, "inset", "pressed"]);

  // A shadow with no blur is a line (a ring, an edge, a hairline), not a lift, so it is not on the
  // scale. The two that are not lines are a cut-out scrim over a picture and a swatch's own edge,
  // which has to show on any color a person picks.
  const EXCEPTIONS = [
    "shadow-[0_0_0_100vmax_color-mix(in_oklab,black_55%,transparent)]",
    "shadow-[0_0_0_1px_rgb(0_0_0/0.35),0_1px_3px_rgb(0_0_0/0.4)]",
  ];

  test("a shadow class is a rung of the scale", () => {
    const outside: string[] = [];
    for (const file of files) {
      const source = readFileSync(file, "utf8");
      for (const match of source.matchAll(/(?<![\w-])shadow-([a-z0-9]+)(?![\w-])/g)) {
        if (!RUNG_NAMES.has(match[1]!)) outside.push(`${file}: ${match[0]}`);
      }
    }
    expect(outside).toEqual([]);
  });

  test("an arbitrary shadow is a line without blur, or one of the two excepted", () => {
    const wrong: string[] = [];
    for (const file of files) {
      const source = readFileSync(file, "utf8");
      for (const match of source.matchAll(/(?<![\w-])shadow-\[[^\]]+\]/g)) {
        if (EXCEPTIONS.includes(match[0])) continue;
        const layers = splitTop(match[0].slice(8, -1));
        const hard = layers.every((entry) => {
          const parts = entry.replace(/^inset_/, "").split("_");
          // 0 <y> <blur> <spread?> <color>: a blur of 0, or the 0_y_0 hairline form
          return parts.length >= 3 && (parts[2] === "0" || /^0(px)?$/.test(parts[2]!));
        });
        if (!hard) wrong.push(`${file}: ${match[0]}`);
      }
    }
    expect(wrong).toEqual([]);
  });

  test("the pure black of the excepted swatch stays in color-picker and image-cropper alone", () => {
    const users = files.filter((file) =>
      EXCEPTIONS.some((entry) => readFileSync(file, "utf8").includes(entry)),
    );
    expect(users.map((file) => file.split("/").pop()).sort()).toEqual([
      "color-picker.tsx",
      "image-cropper.tsx",
    ]);
  });

  test("the page's table is true: each component carries the class it is listed with", () => {
    for (const level of SHADOW_LEVELS) {
      for (const use of level.uses) {
        const source = readFileSync(`${root}/components/${use.component}.tsx`, "utf8");
        expect({
          rung: level.rung,
          use: use.component,
          ok: source.includes(use.className),
        }).toEqual({
          rung: level.rung,
          use: use.component,
          ok: true,
        });
        // The class names the rung it is listed under.
        expect(use.className.endsWith(`shadow-${level.rung}`)).toBe(true);
      }
    }
  });

  test("dialog and drawer are a rung above toast, which is above a popup", () => {
    const rank = (component: string) => {
      const rungs = SHADOW_LEVELS.filter((level) =>
        level.uses.some(
          (use) => use.component === component && use.className === `shadow-${level.rung}`,
        ),
      ).map((level) => SHADOW_RUNGS.indexOf(level.rung));
      return Math.max(...rungs);
    };
    expect(rank("dialog")).toBeGreaterThan(rank("toast"));
    expect(rank("drawer")).toBeGreaterThan(rank("toast"));
    expect(rank("toast")).toBeGreaterThan(rank("popover"));
  });

  test("a soft surface takes a deeper shadow than an outline one, and bare takes none", () => {
    const rank = (classes: string) =>
      SHADOW_RUNGS.indexOf(/shadow-(\w+)/.exec(classes)![1] as (typeof SHADOW_RUNGS)[number]);
    expect(rank(SURFACE_LOOK.soft)).toBeGreaterThan(rank(SURFACE_LOOK.outline));
    expect(SURFACE_LOOK.bare).toContain("shadow-none");
    expect(SURFACE_LOOK.soft).toContain("border-transparent");
  });

  test("a popup that has no edge is a rung deeper than the one that has", () => {
    for (const name of ["menu", "select", "input", "phone-input", "command", "expanding-search"]) {
      const source = readFileSync(`${root}/components/${name}.tsx`, "utf8");
      const soft = /soft: "border-transparent bg-secondary (shadow-\w+)"/.exec(source);
      expect({ name, soft: soft?.[1] }).toEqual({ name, soft: "shadow-lg" });
    }
  });

  test("a card that answers to the pointer rises, and it does so over the hover duration", () => {
    const source = readFileSync(`${root}/components/card.tsx`, "utf8");
    expect(source).toContain("duration-(--ok-dur-hover)");
    expect(source).toContain(
      '{ variant: "default", interactive: true, className: "hover:shadow-md" }',
    );
    expect(source).toContain(
      '{ variant: "soft", interactive: true, className: "hover:shadow-lg" }',
    );
    expect(source).toContain("motion-reduce:transition-none");
  });
});

describe("parseLayer", () => {
  test("reads a layer and refuses what is not one", () => {
    expect(
      parseLayer(
        "0 8px 20px -6px color-mix(in oklab, var(--ok-shadow-ink) calc(8% * var(--ok-shadow-k)), transparent)",
      ),
    ).toEqual({ inset: false, y: 8, blur: 20, spread: -6, alpha: 8 });
    expect(() => parseLayer("2px 4px 8px red")).toThrow();
  });
});
