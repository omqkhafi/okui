// SPDX-License-Identifier: Apache-2.0
import { describe, expect, test } from "bun:test";

import { controlSize, type ControlSize } from "../../registry/okui/lib/control";
import { declarations, findRule } from "../../scripts/css";
import { readStyle } from "./helpers/files";

const SIZES: ControlSize[] = ["xs", "sm", "md", "lg", "xl", "2xl"];
const tokens = declarations(
  findRule(findRule(await readStyle("foundation.css"), "@layer ok"), ":where(:root)"),
);

describe("controlSize", () => {
  test("returns height, padding, gap, icon and text for every size", () => {
    for (const size of SIZES) {
      expect(Object.keys(controlSize(size)).sort()).toEqual([
        "gap",
        "height",
        "icon",
        "px",
        "text",
      ]);
    }
  });

  test("every class reads a token that exists, of its own size", () => {
    for (const size of SIZES) {
      for (const classes of Object.values(controlSize(size))) {
        for (const match of classes.matchAll(/\(([a-z]+:)?(--ok-[a-z0-9-]+)\)/g)) {
          const name = match[2]!;
          expect(tokens[name]).toBeDefined();
          expect(name.startsWith(`--ok-control-${size}`)).toBe(true);
        }
      }
    }
  });

  test("classes are written in full, so Tailwind can find them", () => {
    for (const size of SIZES) {
      const { height, px, gap, icon, text } = controlSize(size);
      expect(height).toBe(`h-(--ok-control-${size})`);
      expect(px).toBe(`px-(--ok-control-${size}-px)`);
      expect(gap).toBe(`gap-(--ok-control-${size}-gap)`);
      expect(icon).toContain(`size-(--ok-control-${size}-icon)`);
      expect(text).toBe(
        `text-(length:--ok-control-${size}-text) leading-(--ok-control-${size}-leading)`,
      );
    }
  });

  test("heights step up with the size", () => {
    const heights = SIZES.map((size) => Number.parseFloat(tokens[`--ok-control-${size}`] ?? ""));
    expect(heights).toEqual([...heights].sort((a, b) => a - b));
  });
});
