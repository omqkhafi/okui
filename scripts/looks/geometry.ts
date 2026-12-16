// SPDX-License-Identifier: Apache-2.0
// What the size ladders measure on /lab/geometry, read from the page in light and dark, LTR and RTL:
// the height of every control and badge against its token, where the text sits, the icon boxes, text
// that is cut off, and the rows of a list. Used by the geometry spec, which asserts it.
import type { Page } from "@playwright/test";

import { MODES, openPage } from "./measure";

export const GEOMETRY_PATH = "/lab/geometry";

/** The row token each size of a list reads: only these three sizes have a row. */
export const ROW_TOKENS: Record<string, string> = {
  sm: "--ok-row-sm",
  md: "--ok-row-md",
  lg: "--ok-row-lg",
};

export type Icon = { width: number; height: number; top: number; edge: number };
export type SampleGeometry = {
  mode: string;
  lang: string;
  component: string;
  size: string;
  /** Rows that are drawn together: the baselines are compared inside one. */
  row: string | null;
  height: number;
  expectedHeight: number;
  /** Distance from the top of the page to the baseline of the text, null where there is none. */
  baseline: number | null;
  icons: Icon[];
  /** How many runs of words were read: a reader that finds none proves nothing. */
  texts: number;
  /** What is cut off, in words; empty when nothing is. */
  clipped: string[];
};
export type RowGeometry = {
  mode: string;
  lang: string;
  size: string;
  heights: number[];
  expectedHeight: number;
};

/** Runs in the page: reads every sample. It uses nothing outside itself. */
export function readSamples(mode: string): SampleGeometry[] {
  const tokenPx = (token: string) => {
    const probe = document.createElement("div");
    probe.style.cssText = "position:absolute;visibility:hidden";
    probe.style.height = `var(${token})`;
    document.body.append(probe);
    const value = probe.getBoundingClientRect().height;
    probe.remove();
    return value;
  };
  const context = document.createElement("canvas").getContext("2d")!;
  // The ascent and descent of the font an element draws, for the text it holds.
  const fontBox = (el: Element, text: string) => {
    const style = getComputedStyle(el);
    context.font = `${style.fontStyle} ${style.fontWeight} ${style.fontSize} ${style.fontFamily}`;
    const metrics = context.measureText(text);
    return { ascent: metrics.fontBoundingBoxAscent, descent: metrics.fontBoundingBoxDescent };
  };
  const visible = (el: Element) => {
    const rect = el.getBoundingClientRect();
    return rect.width > 0 && rect.height > 0 && getComputedStyle(el).visibility !== "hidden";
  };
  // Where the baseline of a run of words is: a box of no size is put in line with it, and it sits on
  // the baseline. A parent that lays out its children (a flex container) gets the words wrapped for
  // the moment, so the probe is in the same line as the words; everything is put back.
  const baselineOf = (node: Node) => {
    const parent = node.parentElement!;
    const probe = document.createElement("span");
    probe.style.cssText = "display:inline-block;width:0;height:0";
    const lays = /flex|grid/.test(getComputedStyle(parent).display);
    const wrap = lays ? document.createElement("span") : null;
    if (wrap) {
      parent.insertBefore(wrap, node);
      wrap.append(node, probe);
    } else parent.append(probe);
    const baseline = probe.getBoundingClientRect().bottom;
    if (wrap) {
      parent.insertBefore(node, wrap);
      wrap.remove();
    } else probe.remove();
    return baseline;
  };
  // Where the text of a box is: its field if it holds one, else each run of words in it.
  type Run = { rect: DOMRect; baseline: number; clip: Element; text: string };
  const textsOf = (box: Element): Run[] => {
    const found: Run[] = [];
    const inputs = [...box.querySelectorAll("input")].filter(
      (input) =>
        !["hidden", "radio", "checkbox"].includes(input.type) &&
        visible(input) &&
        (input.value || input.placeholder),
    );
    for (const input of inputs) {
      const rect = input.getBoundingClientRect();
      const style = getComputedStyle(input);
      const text = input.value || input.placeholder;
      // The browser lays a line out on whole pixels of ascent and descent.
      const { ascent, descent } = fontBox(input, text);
      const [up, down] = [Math.round(ascent), Math.round(descent)];
      // The editor of a field sits in the middle of its content box, whatever the line height is, and
      // the line puts the text in the middle of itself. (Checked against the pixels drawn.)
      const top = rect.top + parseFloat(style.borderTopWidth) + parseFloat(style.paddingTop);
      const bottom =
        rect.bottom - parseFloat(style.borderBottomWidth) - parseFloat(style.paddingBottom);
      const baseline = (top + bottom) / 2 + (up - down) / 2;
      found.push({
        rect: new DOMRect(rect.left, baseline - up, rect.width, up + down),
        baseline,
        clip: input,
        text,
      });
    }
    const walker = document.createTreeWalker(box, NodeFilter.SHOW_TEXT);
    for (let node = walker.nextNode(); node; node = walker.nextNode()) {
      const text = node.textContent?.trim() ?? "";
      const parent = node.parentElement;
      if (!text || !parent || parent.closest("svg, [aria-hidden=true], script, style")) continue;
      if (!visible(parent)) continue;
      const range = document.createRange();
      range.selectNodeContents(node);
      const rect = range.getBoundingClientRect();
      if (!rect.width) continue;
      found.push({ rect, baseline: baselineOf(node), clip: parent, text });
    }
    return found;
  };
  // The nearest box that cuts what overflows it, from the text up to and including the control.
  const clipperOf = (el: Element, box: Element) => {
    for (let at: Element | null = el; at; at = at.parentElement) {
      // A field cuts its text at its own edge whatever its overflow says.
      if (at.tagName === "INPUT" || /hidden|clip|auto|scroll/.test(getComputedStyle(at).overflow)) {
        return at;
      }
      if (at === box) return box;
    }
    return box;
  };

  const boxKey = (data: DOMStringMap) => `${data.geo}/${data.size}/${data.lang}`;

  const results: SampleGeometry[] = [];
  for (const sample of document.querySelectorAll<HTMLElement>("[data-geo]")) {
    const selector = sample.dataset.box;
    const box = selector ? sample.querySelector(selector) : sample.firstElementChild;
    if (!box) continue;
    const rect = box.getBoundingClientRect();
    const texts = textsOf(box);
    // The spec finds the box again by this, to read its pixels (the `centered` check).
    box.setAttribute("data-geo-box", boxKey(sample.dataset));

    // An icon sits level in its control, so its top is read from the control. Across, it is read from
    // the button it is in (a chip's remove button, the half of a split button) or else from the
    // control, on the near side: the far side carries the width of the words, which is not whole.
    const icons = [...box.querySelectorAll("svg")].filter(visible).map((svg) => {
      const at = svg.getBoundingClientRect();
      const holder = (svg.closest("button") ?? box).getBoundingClientRect();
      return {
        width: at.width,
        height: at.height,
        top: at.top - rect.top,
        edge: Math.min(at.left - holder.left, holder.right - at.right),
      };
    });

    const clipped: string[] = [];
    for (const run of texts) {
      const clip = clipperOf(run.clip, box);
      const area = clip.getBoundingClientRect();
      const over = (a: number, b: number) => (a > b + 0.5 ? a - b : 0);
      const cut =
        over(area.top, run.rect.top) +
        over(run.rect.bottom, area.bottom) +
        over(area.left, run.rect.left) +
        over(run.rect.right, area.right);
      if (cut) clipped.push(`"${run.text}" is ${cut.toFixed(1)}px outside its box`);
      if (clip.scrollWidth > clip.clientWidth + 1 && clip.tagName !== "INPUT") {
        clipped.push(`"${run.text}" is wider than its box`);
      }
    }

    results.push({
      mode,
      lang: sample.dataset.lang!,
      component: sample.dataset.geo!,
      size: sample.dataset.size!,
      row: sample.hasAttribute("data-baseline")
        ? (sample.closest<HTMLElement>("[data-geo-row]")?.dataset.geoRow ?? null)
        : null,
      height: rect.height,
      expectedHeight: tokenPx(sample.dataset.token!),
      baseline: sample.hasAttribute("data-baseline") ? (texts[0]?.baseline ?? null) : null,
      icons,
      texts: texts.length,
      clipped,
    });
  }
  return results;
}

/** Opens each list of rows and reads the height of its rows. */
async function readRows(page: Page, mode: string): Promise<RowGeometry[]> {
  const rows: RowGeometry[] = [];
  const lists = page.locator("[data-rows]");
  for (let index = 0; index < (await lists.count()); index++) {
    const list = lists.nth(index);
    const size = (await list.getAttribute("data-rows"))!;
    const lang = (await list.getAttribute("data-lang"))!;
    const token = ROW_TOKENS[size];
    if (!token) continue;
    await list.locator("[data-slot=select-trigger], button").first().click();
    const options = page.getByRole("option").filter({ visible: true });
    await options.first().waitFor({ state: "visible", timeout: 5000 });
    // The popup grows into place; measure it settled.
    await page.waitForTimeout(350);
    const measured = await options.evaluateAll((nodes, rowToken) => {
      const probe = document.createElement("div");
      probe.style.cssText = "position:absolute;visibility:hidden";
      probe.style.height = `var(${rowToken})`;
      document.body.append(probe);
      const expectedHeight = probe.getBoundingClientRect().height;
      probe.remove();
      return { heights: nodes.map((node) => node.getBoundingClientRect().height), expectedHeight };
    }, token);
    rows.push({ mode, lang, size, ...measured });
    await page.keyboard.press("Escape");
    await options
      .first()
      .waitFor({ state: "hidden", timeout: 3000 })
      .catch(() => {});
    await page.mouse.move(0, 0);
  }
  return rows;
}

/** Reads the whole page in the four modes. */
export async function measureGeometry(page: Page) {
  const samples: SampleGeometry[] = [];
  const rows: RowGeometry[] = [];
  for (const { theme, dir } of MODES) {
    const mode = `${theme}/${dir}`;
    await openPage(page, GEOMETRY_PATH, theme, dir);
    samples.push(...(await page.evaluate(readSamples, mode)));
    rows.push(...(await readRows(page, mode)));
  }
  return { samples, rows };
}
