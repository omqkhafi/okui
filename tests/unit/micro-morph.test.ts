// SPDX-License-Identifier: Apache-2.0
import { afterEach, describe, expect, test } from "bun:test";
import { readFileSync } from "node:fs";
import { join } from "node:path";

import { declarations, findRule } from "../../scripts/css";
import { playOnce } from "../../registry/okui/hooks/use-micro-interaction";
import {
  MICRO,
  MICRO_RANGE_MS,
  micro,
  staggerDelay,
  swapMotion,
  type MicroName,
} from "../../registry/okui/lib/micro";
import {
  MORPH,
  SPRING_MORPH_GROW,
  SPRING_MORPH_SHRINK,
  counterRadius,
  faceMotion,
  flipDelta,
  morphOrder,
  morphTransition,
  nextMorphSize,
  partMotion,
  settle,
} from "../../registry/okui/lib/morph";
import { DURATION_MS, STAGGER_MAX_MS, STAGGER_STEP_MS } from "../../registry/okui/lib/motion";
import { readStyle, root } from "./helpers/files";
import { resolveMs } from "./helpers/motion";

const nodes = await readStyle("foundation.css");
const layer = findRule(nodes, "@layer ok");
const tokens = declarations(findRule(layer, ":where(:root)"));
const reducedTokens = declarations(
  findRule(findRule(layer, "@media (prefers-reduced-motion: reduce)"), ":where(:root)"),
);
const read = (path: string) => readFileSync(join(root, path), "utf8");
// The code without its comments, which say what the code leaves out.
const strip = (text: string) => text.replace(/\/\*[\s\S]*?\*\//g, "").replace(/^\s*\/\/.*$/gm, "");

const NAMES: MicroName[] = [
  "hover",
  "press",
  "focus",
  "check",
  "toggle",
  "success",
  "error",
  "loading",
  "copy",
  "enter",
  "exit",
  "count",
  "ripple",
  "stagger",
];

describe("the micro interaction dictionary", () => {
  test("has every name once, and `micro` finds each", () => {
    expect(MICRO.map((entry) => entry.name).sort()).toEqual([...NAMES].sort());
    for (const name of NAMES) expect(micro(name).name).toBe(name);
    expect(() => micro("nope" as MicroName)).toThrow();
  });

  test("a response is between the instant and the slow base, 80 and 300 ms, and an effect that plays once may be longer", () => {
    for (const entry of MICRO) {
      if (entry.band === "response") {
        expect(entry.ms).toBeGreaterThanOrEqual(MICRO_RANGE_MS.min);
        expect(entry.ms).toBeLessThanOrEqual(MICRO_RANGE_MS.max);
      } else if (entry.band === "play") {
        expect(entry.ms).toBeGreaterThan(MICRO_RANGE_MS.max);
      } else if (entry.band === "instant") {
        expect(entry.ms).toBe(0);
      }
    }
    // The only effects allowed past the range are the shake and the ripple.
    expect(MICRO.filter((entry) => entry.band === "play").map((entry) => entry.name)).toEqual([
      "error",
      "ripple",
    ]);
  });

  test("every token it names exists in foundation.css with the same length", () => {
    for (const entry of MICRO) {
      if (entry.token === "none") continue;
      const value = tokens[entry.token];
      expect(value, `${entry.name}: ${entry.token}`).toBeDefined();
      expect(resolveMs(tokens, entry.token), entry.name).toBe(entry.ms);
    }
  });

  test("a duration token of an entry is neutralized under reduced motion", () => {
    for (const entry of MICRO) {
      if (entry.token === "none") continue;
      expect(reducedTokens[entry.token], entry.token).toMatch(/^(1|0)ms !important$/);
    }
  });

  test("the durations are ordered: a way out is quicker than a way in", () => {
    expect(micro("exit").ms).toBeLessThan(micro("enter").ms);
    expect(DURATION_MS.morphOut).toBeLessThan(DURATION_MS.swapIn);
    expect(DURATION_MS.press).toBeLessThanOrEqual(DURATION_MS.hover);
    expect(DURATION_MS.check).toBeLessThan(DURATION_MS.flash);
  });

  test("the stagger beat is one token, and a run is capped", () => {
    expect(tokens["--ok-stagger-step"]).toBe(`${STAGGER_STEP_MS}ms`);
    expect(reducedTokens["--ok-stagger-step"]).toBe("0ms !important");
    expect(staggerDelay(0)).toBe(0);
    expect(staggerDelay(1)).toBe(STAGGER_STEP_MS);
    expect(staggerDelay(4)).toBe(4 * STAGGER_STEP_MS);
    expect(staggerDelay(500)).toBe(STAGGER_MAX_MS);
    expect(staggerDelay(3, { reduced: true })).toBe(0);
    expect(staggerDelay(3, { step: 50 })).toBe(150);
  });

  test("a swap is a scale and a fade, and only a fade under reduced motion", () => {
    const normal = swapMotion({ reduced: false });
    expect(normal.initial).toEqual({ opacity: 0, scale: 0.5 });
    expect(normal.transition.duration).toBeCloseTo(DURATION_MS.swapIn / 1000, 5);
    expect(normal.exit.transition.duration).toBeCloseTo(DURATION_MS.swapOut / 1000, 5);
    const quiet = swapMotion({ reduced: true });
    expect(quiet.initial).toEqual({ opacity: 0, scale: 1 });
    expect(quiet.exit.scale).toBe(1);
    expect(quiet.transition.duration).toBe(0);
    expect(quiet.exit.transition.duration).toBe(0);
  });
});

describe("the new tokens", () => {
  test("the flash, the check and the morph are declared once, and reduced motion flattens them", () => {
    for (const name of ["check", "flash", "morph", "morph-out", "morph-delay"]) {
      expect(resolveMs(tokens, `--ok-dur-${name}`)).toBeGreaterThan(0);
      expect(reducedTokens[`--ok-dur-${name}`]).toBe("1ms !important");
    }
    expect(tokens["--ok-morph-blur"]).toBe(`${MORPH.blur}px`);
  });

  test("the flash and the morph are written along the line, with no side of the screen", () => {
    const css = read("registry/okui/styles/foundation.css");
    const start = css.indexOf("@utility ok-flash");
    const block = css.slice(start, css.indexOf("@utility ok-popup", start));
    expect(block).not.toMatch(/translateX|\bleft\b|\bright\b|margin-left|margin-right/);
    expect(block).toContain("inline-size");
  });
});

describe("playOnce", () => {
  const original = globalThis.window;
  afterEach(() => {
    globalThis.window = original;
  });

  function element() {
    const attributes = new Map<string, string>();
    const listeners: ((event: unknown) => void)[] = [];
    const node = {
      offsetWidth: 1,
      removeAttribute: (name: string) => void attributes.delete(name),
      setAttribute: (name: string, value: string) => void attributes.set(name, value),
      addEventListener: (_: string, listener: (event: unknown) => void) =>
        void listeners.push(listener),
      removeEventListener: () => {},
    };
    return { node: node as unknown as HTMLElement, attributes, listeners, raw: node };
  }

  test("sets the attribute, and clears it when its own animation ends", () => {
    globalThis.window = { matchMedia: () => ({ matches: false }) } as unknown as Window &
      typeof globalThis;
    const { node, attributes, listeners, raw } = element();
    playOnce(node, "data-flash", "success");
    expect(attributes.get("data-flash")).toBe("success");
    // The animation of a child is not the one that ended.
    listeners[0]?.({ target: {}, pseudoElement: "" });
    expect(attributes.has("data-flash")).toBe(true);
    // The animation of the wash (a pseudo-element of the control) is.
    listeners[0]?.({ target: raw, pseudoElement: "::before" });
    expect(attributes.has("data-flash")).toBe(false);
  });

  test("does nothing for a person who asks for less motion", () => {
    globalThis.window = { matchMedia: () => ({ matches: true }) } as unknown as Window &
      typeof globalThis;
    const { node, attributes } = element();
    playOnce(node, "data-flash", "success");
    expect(attributes.size).toBe(0);
  });
});

describe("the morph", () => {
  test("a spring written as a time is critically damped, and arrives without overshoot", () => {
    for (const seconds of [0.2, 0.28, 0.4]) {
      const spring = settle(seconds);
      expect(spring.type).toBe("spring");
      expect(spring.damping ** 2).toBeCloseTo(4 * spring.stiffness * spring.mass, 8);
    }
    // A faster spring is stiffer.
    expect(settle(0.2).stiffness).toBeGreaterThan(settle(0.4).stiffness);
  });

  test("growing takes the token's time, and shrinking is quicker", () => {
    expect(MORPH.grow).toBeCloseTo(DURATION_MS.morph / 1000, 5);
    expect(MORPH.shrink).toBeLessThan(MORPH.grow);
    expect(SPRING_MORPH_SHRINK.stiffness).toBeGreaterThan(SPRING_MORPH_GROW.stiffness);
    expect(MORPH.grow).toBeLessThanOrEqual(0.3);
  });

  test("the first reading grows, a narrower one shrinks, an equal one keeps its spring", () => {
    const first = nextMorphSize(undefined, { width: 120 });
    expect(first).toEqual({ width: 120, height: undefined, grow: true });
    expect(nextMorphSize(first, { width: 240 }).grow).toBe(true);
    expect(nextMorphSize(first, { width: 80 }).grow).toBe(false);
    expect(nextMorphSize(first, { width: 120 }).grow).toBe(true);
    const tall = nextMorphSize(undefined, { width: 100, height: 40 });
    expect(nextMorphSize(tall, { width: 100, height: 80 }).grow).toBe(true);
    expect(nextMorphSize(tall, { width: 100, height: 20 }).grow).toBe(false);
  });

  test("the transition is a spring, and none at all under reduced motion", () => {
    expect(morphTransition({ reduced: false, grow: true })).toBe(SPRING_MORPH_GROW);
    expect(morphTransition({ reduced: false, grow: false })).toBe(SPRING_MORPH_SHRINK);
    expect(morphTransition({ reduced: true, grow: true })).toEqual({ duration: 0 });
  });

  test("slowing a morph stretches every time of it by the same factor", () => {
    const base = morphTransition({ reduced: false, grow: true });
    const slow = morphTransition({ reduced: false, grow: true, slow: 4 });
    if (!("stiffness" in base) || !("stiffness" in slow)) throw new Error("not springs");
    // A spring four times slower is sixteen times softer.
    expect(base.stiffness / slow.stiffness).toBeCloseTo(16, 5);
    expect(faceMotion({ reduced: false, slow: 4 }).exit.transition.duration).toBeCloseTo(
      MORPH.out * 4,
      5,
    );
    expect(partMotion({ reduced: false, slow: 4 }).transition.delay).toBeCloseTo(
      MORPH.delay * 4,
      5,
    );
    expect(morphTransition({ reduced: true, grow: true, slow: 4 })).toEqual({ duration: 0 });
  });

  test("a face clears into a blur, and under reduced motion only fades", () => {
    const normal = faceMotion({ reduced: false });
    expect(normal.initial).toBe(false);
    expect(normal.exit.filter).toBe(`blur(${MORPH.blur}px)`);
    expect(normal.exit.transition.duration).toBe(MORPH.out);
    const quiet = faceMotion({ reduced: true });
    expect(quiet.initial).toEqual({ opacity: 0 });
    expect(quiet.exit.filter).toBe("blur(0px)");
    expect(quiet.exit.transition.duration).toBeLessThan(0.1);
  });

  test("a part waits a beat for its frame, one beat more for each after the first", () => {
    expect(partMotion({ reduced: false }).transition.delay).toBeCloseTo(MORPH.delay, 5);
    expect(partMotion({ reduced: false, index: 2 }).transition.delay).toBeCloseTo(
      MORPH.delay * 3,
      5,
    );
    expect(partMotion({ reduced: true, index: 2 }).transition.delay).toBe(0);
    expect(partMotion({ reduced: true }).initial).toBe(false);
  });

  test("opening moves the frame first, closing moves the content first", () => {
    const open = morphOrder("open");
    expect(open.frame).toBeLessThan(open.content);
    const close = morphOrder("close");
    expect(close.content).toBeLessThan(close.frame);
    expect(morphOrder("open", true)).toEqual({ frame: 0, content: 0 });
    expect(morphOrder("close", true)).toEqual({ frame: 0, content: 0 });
  });

  test("a FLIP is the inverse of the change, and the same box needs no move", () => {
    const box = { x: 10, y: 20, width: 100, height: 40 };
    expect(flipDelta(box, box)).toEqual({ x: 0, y: 0, scaleX: 1, scaleY: 1 });
    const grown = { x: 10, y: 20, width: 200, height: 80 };
    const delta = flipDelta(box, grown);
    expect(delta.scaleX).toBe(0.5);
    expect(delta.scaleY).toBe(0.5);
    expect(delta.x).toBe(-50);
    expect(delta.y).toBe(-20);
    // A box that has no size cannot be divided by.
    expect(flipDelta(box, { x: 0, y: 0, width: 0, height: 0 }).scaleX).toBe(1);
  });

  test("a FLIP in a mirrored page is the mirror of one in the first, so nothing is a side of the screen", () => {
    const page = 1000;
    const mirror = (box: { x: number; y: number; width: number; height: number }) => ({
      ...box,
      x: page - box.x - box.width,
    });
    const first = { x: 100, y: 0, width: 80, height: 40 };
    const last = { x: 300, y: 0, width: 160, height: 40 };
    const ltr = flipDelta(first, last);
    const rtl = flipDelta(mirror(first), mirror(last));
    expect(rtl.x).toBe(-ltr.x);
    expect(rtl.scaleX).toBe(ltr.scaleX);
    expect(rtl.y).toBe(ltr.y);
  });

  test("a corner stays round under a scale", () => {
    expect(counterRadius(8, 0.5)).toBe(16);
    expect(counterRadius(8, 1)).toBe(8);
    expect(counterRadius(8, 0)).toBe(8);
  });
});

describe("the shared tools carry no fixed direction", () => {
  const files = [
    "registry/okui/lib/micro.ts",
    "registry/okui/lib/morph.ts",
    "registry/okui/hooks/use-micro-interaction.ts",
    "registry/okui/hooks/use-morph.ts",
  ];
  for (const file of files) {
    test(file, () => {
      const code = strip(read(file));
      expect(code).not.toMatch(/translateX|translate-x|\bx:\s*-?\d|\bleft\b|\bright\b/);
      expect(read(file).startsWith("// SPDX-License-Identifier: Apache-2.0")).toBe(true);
    });
  }
});
