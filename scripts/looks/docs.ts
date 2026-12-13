// SPDX-License-Identifier: Apache-2.0
// The second pass: elements in the docs examples whose border follows their text color.
import type { BrowserContext } from "@playwright/test";
import { Glob } from "bun";
import { readFileSync } from "node:fs";
import { join } from "node:path";

import { arg, root } from "./shared";

export type Hit = {
  page: string;
  theme: string;
  selector: string;
  slot: string;
  classes: string[];
  /** The example file of the stage, when it can be told. */
  example: string;
};

export async function scanDocs(context: BrowserContext, base: string) {
  const pages = [...new Glob("content/en/docs/components/**/*.mdx").scanSync({ cwd: root })]
    .map((file) => file.replace(/^content\/en/, "/en").replace(/\.mdx$/, ""))
    .filter((path) => path.includes(arg("pages") ?? ""))
    .sort();
  const hits: Hit[] = [];
  for (const theme of ["light", "dark"]) {
    const page = await context.newPage();
    await page.addInitScript((value) => localStorage.setItem("ok-theme", value), theme);
    for (const path of pages) {
      await page.goto(`${base}${path}`);
      await page.locator("html[data-hydrated]").waitFor({ state: "attached" });
      await page.evaluate(() => document.fonts.ready);
      const found = await page.locator("[data-testid=preview]").evaluateAll((stages) => {
        const sides = ["Top", "Right", "Bottom", "Left"] as const;
        const result: { index: number; selector: string; slot: string; classes: string[] }[] = [];
        stages.forEach((stage, index) => {
          for (const el of stage.querySelectorAll<HTMLElement>("*")) {
            if (el instanceof SVGElement || !el.getClientRects().length) continue;
            // The Loader's spinner ring draws its edge with `currentColor` on purpose: the ring takes
            // the text color of the place it sits in, so it is not a finding.
            if (el.dataset.slot === "loader-shape") continue;
            const style = getComputedStyle(el);
            const drawn = sides.filter(
              (side) =>
                parseFloat(style[`border${side}Width`]) > 0 &&
                style[`border${side}Style`] !== "none",
            );
            // A border is in the text color when it follows it: change the text color and look again.
            const before = drawn.map((side) => style[`border${side}Color`]);
            if (!drawn.some((side, i) => before[i] === style.color)) continue;
            const inline = el.style.color;
            el.style.color = "rgb(1, 2, 3)";
            const follows = drawn.some(
              (side) => getComputedStyle(el)[`border${side}Color`] === "rgb(1, 2, 3)",
            );
            el.style.color = inline;
            if (!follows) continue;
            const classes = [...el.classList]
              .filter((name) => /^(border|rounded)/.test(name))
              .slice(0, 4);
            result.push({
              index,
              slot: el.dataset.slot ?? "",
              classes,
              selector: `${el.localName}${el.dataset.slot ? `[data-slot=${el.dataset.slot}]` : ""}${classes.map((name) => `.${name}`).join("")}`,
            });
          }
        });
        return result;
      });
      if (!found.length) continue;
      // The n-th stage of a page is the n-th example it names, after the one in its front matter.
      const source = readFileSync(
        join(root, "content", `${path.replace(/^\/en\//, "en/")}.mdx`),
        "utf8",
      );
      const names = [...source.matchAll(/<ComponentPreview name="([^"]+)"/g)].map((m) => m[1]!);
      const hero = /^example: (.+)$/m.exec(source)?.[1];
      const stageCount = await page.locator("[data-testid=preview]").count();
      const list = hero && stageCount === names.length + 1 ? [hero, ...names] : names;
      for (const one of found) {
        const name = list.length === stageCount ? list[one.index] : undefined;
        hits.push({
          page: path,
          theme,
          selector: one.selector,
          slot: one.slot,
          classes: one.classes,
          example: name ? `content/examples/${name}.tsx` : "",
        });
      }
    }
    await page.close();
  }
  return hits;
}

/**
 * The first line that has every class: in the example, and for two classes or more in the components
 * too. One class (`border`) is on too many lines to say anything.
 */
export function lineWith(example: string, classes: string[]) {
  if (!classes.length) return example;
  const files = [
    example,
    ...(classes.length > 1
      ? new Glob("registry/okui/components/*.tsx").scanSync({ cwd: root })
      : []),
  ];
  for (const file of files.filter(Boolean)) {
    const lines = readFileSync(join(root, file), "utf8").split("\n");
    const at = lines.findIndex((line) => {
      const tokens = line.split(/[\s"'`]+/);
      return classes.every((name) => tokens.includes(name));
    });
    if (at >= 0) return `${file}:${at + 1}`;
  }
  return example;
}

/** The registry file that draws a slot. */
export function fileOfSlot(slot: string) {
  if (!slot) return "";
  const needle = `data-slot="${slot}"`;
  for (const file of new Glob("registry/okui/components/*.tsx").scanSync({ cwd: root })) {
    const lines = readFileSync(join(root, file), "utf8").split("\n");
    const at = lines.findIndex((line) => line.includes(needle));
    if (at >= 0) return `${file}:${at + 1}`;
  }
  return "";
}
