// SPDX-License-Identifier: Apache-2.0
import { describe, expect, test } from "bun:test";

import { declarations, findRule } from "../../scripts/css";
import { contrast, parseOklch } from "./helpers/color";
import { readStyle } from "./helpers/files";

const nodes = await readStyle("theme-neutral.css");
const modes = {
  light: declarations(findRule(nodes, ":root")),
  dark: declarations(findRule(nodes, ".dark")),
};

const STATUS = ["success", "warning", "info", "danger", "destructive"];

const SHADCN_TOKENS = [
  "background",
  "foreground",
  "card",
  "card-foreground",
  "popover",
  "popover-foreground",
  "primary",
  "primary-foreground",
  "secondary",
  "secondary-foreground",
  "muted",
  "muted-foreground",
  "accent",
  "accent-foreground",
  "destructive",
  "border",
  "input",
  "ring",
  "chart-1",
  "chart-2",
  "chart-3",
  "chart-4",
  "chart-5",
  "sidebar",
  "sidebar-foreground",
  "sidebar-primary",
  "sidebar-primary-foreground",
  "sidebar-accent",
  "sidebar-accent-foreground",
  "sidebar-border",
  "sidebar-ring",
];

const ADDED_TOKENS = [
  "border-strong",
  "success",
  "success-foreground",
  "warning",
  "warning-foreground",
  "info",
  "info-foreground",
  "danger",
  "danger-foreground",
];

describe("theme-neutral tokens", () => {
  test("light and dark define exactly the same tokens", () => {
    expect(Object.keys(modes.dark).sort()).toEqual(Object.keys(modes.light).sort());
  });

  test("every shadcn semantic token and every addition is defined in both modes", () => {
    for (const mode of Object.values(modes)) {
      for (const token of [...SHADCN_TOKENS, ...ADDED_TOKENS])
        expect(mode[`--${token}`]).toBeDefined();
    }
  });

  test("every value is an opaque oklch() color", () => {
    for (const mode of Object.values(modes)) {
      for (const value of Object.values(mode)) expect(() => parseOklch(value)).not.toThrow();
    }
  });

  test("neutral tokens have zero chroma; only status colors carry any", () => {
    for (const mode of Object.values(modes)) {
      for (const [name, value] of Object.entries(mode)) {
        const isStatus = STATUS.some((status) => name === `--${status}`);
        const { c } = parseOklch(value);
        if (isStatus) expect(c).toBeLessThanOrEqual(0.2);
        else expect(c).toBe(0);
      }
    }
  });

  test("destructive and danger resolve to the same color", () => {
    for (const mode of Object.values(modes)) expect(mode["--danger"]).toBe(mode["--destructive"]);
  });

  test("the theme adds no accent hue: accent stays neutral", () => {
    for (const mode of Object.values(modes)) expect(parseOklch(mode["--accent"] ?? "").c).toBe(0);
  });
});

// [foreground, background]
const TEXT_PAIRS: [string, string][] = [
  ["foreground", "background"],
  ["card-foreground", "card"],
  ["popover-foreground", "popover"],
  ["primary-foreground", "primary"],
  ["secondary-foreground", "secondary"],
  ["muted-foreground", "background"],
  ["muted-foreground", "card"],
  ["muted-foreground", "muted"],
  ["accent-foreground", "accent"],
  ["sidebar-foreground", "sidebar"],
  ["sidebar-primary-foreground", "sidebar-primary"],
  ["sidebar-accent-foreground", "sidebar-accent"],
  ["success-foreground", "success"],
  ["warning-foreground", "warning"],
  ["info-foreground", "info"],
  ["danger-foreground", "danger"],
  ["success", "background"],
  ["warning", "background"],
  ["info", "background"],
  ["danger", "background"],
  ["destructive", "background"],
  ["success", "card"],
  ["warning", "card"],
  ["info", "card"],
  ["danger", "card"],
];

const UI_PAIRS: [string, string][] = [
  ["ring", "background"],
  ["ring", "card"],
  ["ring", "muted"],
  ["sidebar-ring", "sidebar"],
  ["border-strong", "background"],
  ["border-strong", "card"],
  ["border-strong", "muted"],
];

describe("theme-neutral contrast", () => {
  for (const [mode, tokens] of Object.entries(modes)) {
    for (const [foreground, background] of TEXT_PAIRS) {
      test(`${mode}: ${foreground} on ${background} is at least 4.5:1`, () => {
        expect(
          contrast(tokens[`--${foreground}`] ?? "", tokens[`--${background}`] ?? ""),
        ).toBeGreaterThanOrEqual(4.5);
      });
    }
    for (const [foreground, background] of UI_PAIRS) {
      test(`${mode}: ${foreground} against ${background} is at least 3:1`, () => {
        expect(
          contrast(tokens[`--${foreground}`] ?? "", tokens[`--${background}`] ?? ""),
        ).toBeGreaterThanOrEqual(3);
      });
    }
  }
});
