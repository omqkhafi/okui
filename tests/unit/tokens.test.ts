// SPDX-License-Identifier: Apache-2.0
import { describe, expect, test } from "bun:test";

import { declarations, findRule, walkRules } from "../../scripts/css";
import {
  DURATION,
  DURATION_BASE_MS,
  DURATION_MS,
  EASE_DRAWER,
  EASE_IN_OUT,
  EASE_OUT,
  PRESS_SCALE,
  PRESS_SCALE_CHOICE,
  PRESS_SCALE_SURFACE,
  SPRING_PRESS,
  SPRING_SWAP,
  STAGGER_STEP_MS,
} from "../../registry/okui/lib/motion";
import { readStyle } from "./helpers/files";
import { pointsAt, resolveMs } from "./helpers/motion";

const nodes = await readStyle("foundation.css");
const layer = findRule(nodes, "@layer ok");
const tokens = declarations(findRule(layer, ":where(:root)"));

function bezier(value: string | undefined): number[] {
  const match = /^cubic-bezier\(([^)]+)\)$/.exec(value ?? "");
  if (!match?.[1]) throw new Error(`not a cubic-bezier: ${value}`);
  return match[1].split(",").map(Number);
}

const ms = (name: string) => resolveMs(tokens, `--ok-dur-${name}`);

describe("motion parity: CSS tokens equal motion.ts", () => {
  test("easings", () => {
    expect(bezier(tokens["--ok-ease-out"])).toEqual([...EASE_OUT]);
    expect(bezier(tokens["--ok-ease-in-out"])).toEqual([...EASE_IN_OUT]);
    expect(bezier(tokens["--ok-ease-drawer"])).toEqual([...EASE_DRAWER]);
  });

  test("durations", () => {
    expect(ms("press")).toBe(DURATION_MS.press);
    expect(ms("hover")).toBe(DURATION_MS.hover);
    expect(ms("popover")).toBe(DURATION_MS.popover);
    expect(ms("menu")).toBe(DURATION_MS.menu);
    expect(ms("modal")).toBe(DURATION_MS.modal);
    expect(ms("ripple")).toBe(DURATION_MS.ripple);
    expect(ms("swap-in")).toBe(DURATION_MS.swapIn);
    expect(ms("swap-out")).toBe(DURATION_MS.swapOut);
    expect(ms("shake")).toBe(DURATION_MS.shake);
    expect(ms("draw")).toBe(DURATION_MS.draw);
    expect(ms("nudge")).toBe(DURATION_MS.nudge);
    expect(ms("switch")).toBe(DURATION_MS.switch);
    expect(ms("check")).toBe(DURATION_MS.check);
    expect(ms("flash")).toBe(DURATION_MS.flash);
    expect(ms("morph")).toBe(DURATION_MS.morph);
    expect(ms("morph-out")).toBe(DURATION_MS.morphOut);
    expect(ms("morph-delay")).toBe(DURATION_MS.morphDelay);
  });

  test("the named exceptions are the only use-names with a length of their own", () => {
    const own = Object.keys(tokens)
      .filter((name) => name.startsWith("--ok-dur-") && pointsAt(tokens, name) === undefined)
      .sort();
    expect(own).toEqual(
      [
        ...Object.keys(DURATION_BASE_MS).map((name) => `--ok-dur-${name}`),
        "--ok-dur-ripple",
        "--ok-dur-shake",
        "--ok-dur-draw",
      ].sort(),
    );
  });

  test("a use-name points at a base, and the morph beat at the stagger step", () => {
    const bases = Object.keys(DURATION_BASE_MS).map((name) => `--ok-dur-${name}`);
    for (const name of Object.keys(tokens).filter((key) => key.startsWith("--ok-dur-"))) {
      const target = pointsAt(tokens, name);
      if (target === undefined) continue;
      if (name === "--ok-dur-morph-delay") expect(target).toBe("--ok-stagger-step");
      else expect(bases, name).toContain(target);
    }
    expect(ms("morph-delay")).toBe(STAGGER_STEP_MS);
  });

  test("an exit is never longer than its enter", () => {
    expect(ms("swap-out")).toBeLessThan(ms("swap-in"));
    expect(ms("morph-out")).toBeLessThan(ms("morph"));
    expect(ms("press")).toBeLessThanOrEqual(ms("hover"));
  });

  test("every duration is exported in both milliseconds and seconds", () => {
    expect(Object.keys(DURATION).sort()).toEqual(Object.keys(DURATION_MS).sort());
    for (const key of Object.keys(DURATION_MS) as (keyof typeof DURATION_MS)[]) {
      expect(DURATION[key]).toBeCloseTo(DURATION_MS[key] / 1000, 10);
    }
  });

  test("every duration token is covered by a motion.ts export", () => {
    const names = Object.keys(tokens).filter((name) => name.startsWith("--ok-dur-"));
    expect(names).toHaveLength(
      Object.keys(DURATION_MS).length + Object.keys(DURATION_BASE_MS).length,
    );
  });

  test("base durations", () => {
    for (const [name, value] of Object.entries(DURATION_BASE_MS)) expect(ms(name)).toBe(value);
    const order = Object.keys(DURATION_BASE_MS).map(ms);
    expect(order).toEqual([...order].sort((a, b) => a - b));
  });

  test("press scales", () => {
    expect(Number(tokens["--ok-press-scale"])).toBe(PRESS_SCALE);
    expect(Number(tokens["--ok-press-scale-surface"])).toBe(PRESS_SCALE_SURFACE);
    expect(Number(tokens["--ok-press-scale-choice"])).toBe(PRESS_SCALE_CHOICE);
  });

  test("spring presets are spring transitions with positive physics", () => {
    for (const spring of [SPRING_PRESS, SPRING_SWAP]) {
      expect(spring.type).toBe("spring");
      expect(spring.stiffness).toBeGreaterThan(0);
      expect(spring.damping).toBeGreaterThan(0);
      expect(spring.mass).toBeGreaterThan(0);
    }
  });
});

describe("foundation tokens", () => {
  test("geometry", () => {
    expect(tokens["--ok-control-xs"]).toBe("1.5rem");
    expect(tokens["--ok-control-sm"]).toBe("1.75rem");
    expect(tokens["--ok-control-md"]).toBe("2rem");
    expect(tokens["--ok-control-lg"]).toBe("2.25rem");
    expect(tokens["--ok-control-xl"]).toBe("2.5rem");
    expect(tokens["--ok-control-2xl"]).toBe("3rem");
    expect(tokens["--ok-choice-size-sm"]).toBe("14px");
    expect(tokens["--ok-choice-size-md"]).toBe("16px");
    expect(tokens["--ok-choice-size-lg"]).toBe("20px");
    for (const [size, width, height, thumb] of [
      ["sm", "24px", "14px", "12px"],
      ["md", "32px", "18px", "16px"],
      ["lg", "48px", "28px", "20px"],
    ]) {
      expect(tokens[`--ok-switch-width-${size}`]).toBe(width);
      expect(tokens[`--ok-switch-height-${size}`]).toBe(height);
      expect(tokens[`--ok-switch-thumb-${size}`]).toBe(thumb);
    }
    expect(tokens["--ok-avatar-sm"]).toBe("24px");
    expect(tokens["--ok-avatar-md"]).toBe("32px");
    expect(tokens["--ok-avatar-lg"]).toBe("40px");
    expect(tokens["--ok-avatar-xl"]).toBe("56px");
    expect(tokens["--ok-hit-min"]).toBe("44px");
    expect(tokens["--ok-ring-width"]).toBe("3px");
    expect(tokens["--ok-icon-stroke"]).toBeDefined();
  });

  test("every control size has its bundle, built from the type scale where it can be", () => {
    for (const size of ["xs", "sm", "md", "lg", "xl", "2xl"]) {
      for (const part of ["px", "gap", "icon", "text", "leading"])
        expect(tokens[`--ok-control-${size}-${part}`]).toBeDefined();
    }
    // Button's sizes today.
    expect(tokens["--ok-control-md-px"]).toBe("0.625rem");
    expect(tokens["--ok-control-xl-icon"]).toBe("1.125rem");
    expect(tokens["--ok-control-sm-text"]).toBe("0.8rem");
  });

  test("rows, badges, spacing and layers", () => {
    expect(["sm", "md", "lg"].map((n) => tokens[`--ok-row-${n}`])).toEqual([
      "1.75rem",
      "2rem",
      "2.25rem",
    ]);
    expect(["sm", "md", "lg", "xl"].map((n) => tokens[`--ok-badge-${n}`])).toEqual([
      "1rem",
      "1.25rem",
      "1.5rem",
      "1.75rem",
    ]);
    const px = (name: string) => Number.parseFloat(tokens[name] ?? "NaN");
    for (const kind of ["inset", "stack"]) {
      const sizes = ["xs", "sm", "md", "lg", "xl"].map((n) => px(`--ok-space-${kind}-${n}`));
      expect(sizes).toEqual([...sizes].sort((a, b) => a - b));
      expect(new Set(sizes).size).toBe(5);
    }
    const layers = ["raised", "sticky", "float", "overlay", "popup", "toast"].map((n) =>
      Number(tokens[`--ok-z-${n}`]),
    );
    expect(layers.every(Number.isInteger)).toBe(true);
    expect(layers).toEqual([...layers].sort((a, b) => a - b));
    expect(tokens["--ok-disabled-opacity"]).toBe("0.5");
  });

  test("the type scale has a size, a line and an Arabic line for every step", () => {
    const px = { "2xs": 11, xs: 12, sm: 14, base: 16, lg: 18, xl: 20, "2xl": 24, "3xl": 30 };
    for (const [step, size] of Object.entries(px)) {
      expect(Number.parseFloat(tokens[`--ok-text-${step}`] ?? "NaN") * 16).toBeCloseTo(size, 5);
      expect(tokens[`--ok-leading-${step}`]).toBeDefined();
      expect(tokens[`--ok-leading-${step}-ar`]).toBeDefined();
    }
    expect(tokens["--ok-leading-ar"]).toBeUndefined();
  });

  test("direction is 1, and -1 under [dir=rtl]", () => {
    expect(tokens["--ok-dir"]).toBe("1");
    expect(declarations(findRule(layer, '[dir="rtl"]'))["--ok-dir"]).toBe("-1");
    expect(declarations(findRule(layer, '[dir="ltr"]'))["--ok-dir"]).toBe("1");
  });

  test("font role tokens carry a system-ui fallback", () => {
    expect(tokens["--ok-font-fallback"]).toContain("system-ui");
    expect(tokens["--ok-font-latin"]).toBe('"Estedad", var(--ok-font-fallback)');
    expect(tokens["--ok-font-sans"]).toBe("var(--ok-font-latin)");
    expect(tokens["--ok-font-heading"]).toBeDefined();
  });

  test("reduced motion neutralizes every duration and press scale, once, in the tokens", () => {
    const reduced = declarations(
      findRule(findRule(layer, "@media (prefers-reduced-motion: reduce)"), ":where(:root)"),
    );
    for (const name of Object.keys(tokens).filter((key) => key.startsWith("--ok-dur-"))) {
      expect(reduced[name]).toBe("1ms !important");
    }
    expect(reduced["--ok-press-scale"]).toBe("1 !important");
    expect(reduced["--ok-switch-squish"]).toBe("1 !important");
    expect(reduced["--ok-press-scale-surface"]).toBe("1 !important");
  });
});

describe("radius family and shape presets", () => {
  const family = [
    "control",
    "surface",
    "badge",
    "avatar",
    "check",
    "control-xs",
    "control-sm",
    "control-lg",
    "control-xl",
    "control-2xl",
    "surface-lg",
  ].map((name) => `--ok-radius-${name}`);

  test("defaults define the whole family", () => {
    for (const name of family) expect(tokens[name]).toBeDefined();
    // One base token sets how round a project is; the family derives from it.
    expect(tokens["--ok-radius"]).toStartWith("var(--radius-lg");
    expect(tokens["--ok-radius-control"]).toBe("var(--ok-radius)");
    expect(tokens["--ok-radius-surface"]).toBe("min(var(--ok-radius), 1rem)");
    expect(tokens["--ok-radius-badge"]).toBe("var(--ok-radius-full)");
    expect(tokens["--ok-radius-avatar"]).toBe("var(--ok-radius-full)");
  });

  test("rounded derives from --ok-radius, so one token rescales every component", () => {
    for (const shape of ["rounded"]) {
      const preset = declarations(findRule(layer, `[data-ok-shape="${shape}"]`));
      const derived = Object.values(preset).filter((value) => value.includes("var(--ok-radius)"));
      expect(derived.length).toBeGreaterThan(0);
      // No fixed scale step is left to ignore the base.
      for (const value of Object.values(preset)) expect(value).not.toContain("--radius-");
    }
  });

  for (const shape of ["sharp", "rounded"]) {
    test(`${shape} sets the whole family at once`, () => {
      const preset = declarations(findRule(layer, `[data-ok-shape="${shape}"]`));
      // A shape also picks the icon family.
      expect(Object.keys(preset).sort()).toEqual(
        [...family, "--ok-icon-rounded", "--ok-icon-sharp"].sort(),
      );
    });
  }

  test("the family is only ever set inside the low-priority layer, so a project token always wins", () => {
    const outside = nodes.filter(
      (node) => node.kind === "decl" && node.prop.startsWith("--ok-radius"),
    );
    expect(outside).toHaveLength(0);
    for (const node of nodes) {
      if (node.kind !== "rule" || node.prelude === "@layer ok") continue;
      walkRules([node], (_prelude, children) => {
        expect(
          Object.keys(declarations(children)).some((prop) => prop.startsWith("--ok-radius")),
        ).toBe(false);
      });
    }
  });

  test("the ui-sdk layer is declared before ok and before any other layer", () => {
    const first = nodes[0];
    expect(first).toEqual({ kind: "statement", text: "@layer ui-sdk, ok" });
  });
});
