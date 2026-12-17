// SPDX-License-Identifier: Apache-2.0
// What the size ladders measure on /lab/geometry, read from the page in light and dark, LTR and RTL:
// the height of every control and badge against its token, where the text sits, the icon boxes, text
// that is cut off, and the rows of a list. Used by the geometry spec, which asserts it.
import type { Locator, Page } from "@playwright/test";

import { MODES, openPage } from "./measure";

export const GEOMETRY_PATH = "/lab/geometry";

/**
 * The row token each field size reads: the row ladder has three rungs, so `xs` and `sm` read the first
 * and `lg` and above the last (`rowSize` in lib/control.ts).
 */
export const ROW_TOKENS: Record<string, string> = {
  xs: "--ok-row-sm",
  sm: "--ok-row-sm",
  md: "--ok-row-md",
  lg: "--ok-row-lg",
  xl: "--ok-row-lg",
  "2xl": "--ok-row-lg",
};

export type Icon = { width: number; height: number; top: number; edge: number };
/**
 * Where the words of one run sit against the middle of their box, by the optical band of their script
 * (see "Where text is centered" in docs/design-system.md): positive when the band is low.
 */
export type RunCenter = {
  text: string;
  /** `cap` (Latin, Cyrillic, Greek), `arabic`, `figure`, or `other` (read from the ink, not asserted). */
  script: Script;
  /** The font size of the run, in px. */
  fontSize: number;
  /** The band above the baseline, in px: where it starts and where it ends (the cap height, say). */
  band: [number, number];
  /** The distance from the middle of the band to the middle of the box, in px, positive when low. */
  offset: number;
  /** A run of two scripts: the offset of the one that is not the run's own (a Latin word in Arabic). */
  also: { script: Script; offset: number } | null;
};
export type Script = "cap" | "arabic" | "figure" | "other";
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
  /** Where each run of words sits in the box, in the band of its script. */
  runs: RunCenter[];
  /** What is cut off, in words; empty when nothing is. */
  clipped: string[];
  /** The chip in the box, for a sample that holds one: its height, and the space above and below it. */
  chip: { height: number; expectedHeight: number; above: number; below: number } | null;
};
export type MarkGeometry = {
  /** How far the middle of the check or the dot is from the middle of its row, in px. */
  offCenter: number;
  /** The distance from the row's start edge to the mark, and what it is meant to be. */
  edge: number;
  /** The space between the mark and the row's text, and what the row's gap is. */
  gap: number;
  /** The mark's box: it is a whole number of pixels, on a whole pixel. */
  box: { width: number; height: number; top: number };
};
export type RowGeometry = {
  mode: string;
  lang: string;
  /** The component whose list is open, as the page names it. */
  component: string;
  size: string;
  heights: number[];
  expectedHeight: number;
  /** What the rows of a Menu with checks and dots say about them; empty for every other list. */
  marks: MarkGeometry[];
  expectedEdge: number;
  expectedGap: number;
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
  // The optical band of a run, per script, measured in the font the page draws it in: Latin, Cyrillic
  // and Greek from baseline to cap height; figures (Western and Arabic-Indic) from baseline to figure
  // height; Arabic script (Arabic, Persian, Urdu) from baseline to the top of its teeth, the body of
  // the letters without the tall strokes above and the tails and bowls below the line. Any other
  // script has no band OKUI could name, so its own ink is taken (read and reported, not asserted).
  const countLetters = (text: string) => {
    const found = { arabic: 0, cap: 0, other: 0 };
    for (const letter of text.match(/\p{L}/gu) ?? []) {
      if (/\p{Script=Arabic}/u.test(letter)) found.arabic++;
      else if (/[\p{Script=Latin}\p{Script=Greek}\p{Script=Cyrillic}]/u.test(letter)) found.cap++;
      else found.other++;
    }
    return found;
  };
  const bandOf = (el: Element, text: string) => {
    const style = getComputedStyle(el);
    const size = parseFloat(style.fontSize);
    // The browser rounds the box of a drawn glyph out to whole pixels, so the letters are measured at
    // 1000px, where that is a thousandth of an em, and scaled to the size of the run.
    context.font = `${style.fontStyle} ${style.fontWeight} 1000px ${style.fontFamily}`;
    const scale = size / 1000;
    const up = (sample: string) => context.measureText(sample).actualBoundingBoxAscent * scale;
    const band = (script: Script): [number, number] => {
      if (script === "arabic") return [0, up("\u066E")];
      if (script === "cap") {
        const capital = /[\u0400-\u04FF]/.test(text)
          ? "\u041D"
          : /[\u0370-\u03FF]/.test(text)
            ? "\u0397"
            : "H";
        return [0, up(capital)];
      }
      if (script === "figure") {
        return [0, up(/[\u0660-\u0669\u06F0-\u06F9]/.test(text) ? "١٢٣٤٥٦٧٨٩" : "0123456789")];
      }
      const ink = context.measureText(text);
      return [-ink.actualBoundingBoxDescent * scale, ink.actualBoundingBoxAscent * scale];
    };
    const found = (Object.entries(countLetters(text)) as [Script, number][])
      .filter(([, n]) => n > 0)
      .sort((a, b) => b[1] - a[1]);
    if (!found.length) return { script: "figure" as Script, band: band("figure"), also: null };
    const [[script], second] = found as [[Script, number], [Script, number] | undefined];
    return {
      script,
      band: band(script),
      also: second ? { script: second[0], band: band(second[0]) } : null,
    };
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
    const inputs = [
      ...(box.matches("input") ? [box] : []),
      ...box.querySelectorAll("input"),
    ].filter(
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

    const middle = rect.top + rect.height / 2;
    const runs: RunCenter[] = texts.map((run) => {
      const { script, band, also } = bandOf(run.clip, run.text);
      const at = (b: [number, number]) => run.baseline - (b[0] + b[1]) / 2 - middle;
      return {
        text: run.text,
        script,
        fontSize: parseFloat(getComputedStyle(run.clip).fontSize),
        band,
        offset: at(band),
        also: also ? { script: also.script, offset: at(also.band) } : null,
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

    // A chip is as high as `--ok-chip-<size>` and sits in the middle of its field.
    const chipEl = sample.dataset.chip ? box.querySelector(sample.dataset.chip) : null;
    const chipRect = chipEl?.getBoundingClientRect();
    const chip = chipRect
      ? {
          height: chipRect.height,
          expectedHeight: tokenPx(sample.dataset.chipToken!),
          above: chipRect.top - rect.top,
          below: rect.bottom - chipRect.bottom,
        }
      : null;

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
      runs,
      clipped,
      chip,
    });
  }
  return results;
}

/**
 * Which rows a list draws, as the page sees them once it is open. A popup is in the top layer, so a
 * Menu's items and a Trigger menu's are found there, and a Command, which is in the page, by its own
 * list: its rows are not the options of the others, though they carry the same role. A field not named
 * here draws options.
 */
const ROW_SELECTORS: Record<string, string> = {
  menu: "[data-slot=menu-content] [role^=menuitem]",
  command: "[data-slot=command-item]",
  "trigger-menu": "[popover] [data-slot=trigger-menu-item]",
};

/**
 * Opens the list of one field and returns its rows. A Command is always open. Most fields open with
 * a press on their button; a field you type in opens by a key: a tag field with ArrowDown, a mention
 * or Trigger menu field with its trigger character.
 */
async function openList(page: Page, list: Locator, component: string) {
  const own = ROW_SELECTORS[component];
  const rowsOf = (component === "command" ? list : page)
    .locator(own ?? "[role=option]:not([data-slot=command-item])")
    .filter({ visible: true });
  if (component === "command") {
    // Open from the start.
  } else if (component === "mention-input") {
    await list.locator("[data-slot=token-input-editor]").click();
    await page.keyboard.type("@");
  } else if (component === "trigger-menu") {
    await list.locator("textarea, input").first().click();
    await page.keyboard.type("@");
  } else if (component === "tag-input" || component === "select-combobox") {
    await list.locator("input").first().click();
    await page.keyboard.press("ArrowDown");
  } else {
    await list.locator("[data-slot=select-trigger], button").first().click();
  }
  await rowsOf.first().waitFor({ state: "visible", timeout: 5000 });
  return rowsOf;
}

/** Opens each list of rows and reads the height of its rows. */
async function readRows(page: Page, mode: string): Promise<RowGeometry[]> {
  const rows: RowGeometry[] = [];
  const lists = page.locator("[data-rows]");
  for (let index = 0; index < (await lists.count()); index++) {
    const list = lists.nth(index);
    const size = (await list.getAttribute("data-rows"))!;
    const lang = (await list.getAttribute("data-lang"))!;
    const component = (await list.getAttribute("data-rows-of")) ?? "select";
    const token = ROW_TOKENS[size];
    if (!token) continue;
    const rowsOf = await openList(page, list, component);
    // The popup grows into place; measure it settled.
    await page.waitForTimeout(350);
    const measured = await rowsOf.evaluateAll((nodes, rowToken) => {
      const probe = (property: "height", value: string) => {
        const node = document.createElement("div");
        node.style.cssText = "position:absolute;visibility:hidden";
        node.style[property] = value;
        document.body.append(node);
        const result = node.getBoundingClientRect().height;
        node.remove();
        return result;
      };
      // A check or a dot: its place in its row, from the row's start edge.
      const marks = nodes.flatMap((row) => {
        const mark = row.querySelector("[data-slot=menu-item-indicator]");
        if (!mark) return [];
        const at = mark.getBoundingClientRect();
        const box = row.getBoundingClientRect();
        const rtl = getComputedStyle(row).direction === "rtl";
        const walker = document.createTreeWalker(row, NodeFilter.SHOW_TEXT);
        let textEdge: number | null = null;
        for (let text = walker.nextNode(); text; text = walker.nextNode()) {
          if (
            !text.textContent?.trim() ||
            text.parentElement?.closest("[data-slot=menu-item-indicator]")
          )
            continue;
          const range = document.createRange();
          range.selectNodeContents(text);
          const rect = range.getBoundingClientRect();
          textEdge = rtl ? rect.right : rect.left;
          break;
        }
        return [
          {
            offCenter: Math.abs(at.top + at.height / 2 - (box.top + box.height / 2)),
            edge: rtl ? box.right - at.right : at.left - box.left,
            gap: textEdge === null ? NaN : rtl ? at.left - textEdge : textEdge - at.right,
            box: { width: at.width, height: at.height, top: at.top - box.top },
          },
        ];
      });
      return {
        heights: nodes.map((node) => node.getBoundingClientRect().height),
        expectedHeight: probe("height", `var(${rowToken})`),
        marks,
        expectedEdge: probe("height", "var(--ok-space-inset-xs)"),
        expectedGap: probe("height", "var(--ok-space-stack-sm)"),
      };
    }, token);
    rows.push({ mode, lang, component, size, ...measured });
    // A Command stays on the page: there is no popup to wait for.
    if (component !== "command") {
      await page.keyboard.press("Escape");
      await rowsOf
        .first()
        .waitFor({ state: "hidden", timeout: 3000 })
        .catch(() => {});
    }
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
