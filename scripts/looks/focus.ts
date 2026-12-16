// SPDX-License-Identifier: Apache-2.0
// What changes on screen when a text field takes the keyboard focus, read from the page: every
// element of the sample is snapshotted before and after, and each visible property that moved (an
// edge, an outline, an inset line, a fill) is scored by the contrast of its new color against what
// it replaced. Used by the audit, which prints it, and by the looks spec, which asserts it.
import type { Locator, Page } from "@playwright/test";

import { MODES, openPage } from "./measure";

/** The element inside a sample of /lab/looks that takes the keyboard focus, by component. */
export const FOCUS_TARGETS: Record<string, string> = {
  input: "input",
  textarea: "textarea",
  "input-group": "input",
  select: "[data-slot=select-trigger], input",
  "date-input": "[data-type]",
  "time-input": "[data-type]",
  "date-picker": "[data-type]",
  "code-input": "input",
  "phone-input": "input[type=tel]",
  "tag-input": "input",
  "mention-input": "[data-slot=token-input-editor]",
  "expanding-search": "input[type=search]",
  // The controls that are not text fields draw the same mark per look (always on).
  button: "button",
  toggle: "button",
  segmented: "[role=radio]",
  toolbar: "button",
  checkbox: "[role=checkbox]",
  radio: "[role=radio]",
  switch: "[role=switch]",
};

/**
 * The text fields whose `bare` look draws no mark: while a bare field has the keyboard focus it shows
 * the caret and nothing else, and `focusLine` or `focusRing` bring a mark back (`docs/design-system.md`,
 * "Bare text fields"). The page draws them with neither, so no mark is measured in that column. The
 * controls beside the fields keep a mark in every look.
 */
export const BARE_HAS_NO_MARK: ReadonlySet<string> = new Set([
  "input",
  "textarea",
  "input-group",
  "select",
  "phone-input",
  "tag-input",
  "mention-input",
  "expanding-search",
  // A bare code shows its caret in the active box; the line under it is `focusLine`'s, off here.
  "code-input",
  // Their active segment is filled a step, like selected text: a highlight of the part, not a mark.
  "date-input",
  "time-input",
  "date-picker",
]);

/** WCAG 1.4.11: a user interface component's state must differ by this much. */
export const MARK_CONTRAST = 3;

export type FocusChange = { element: string; property: string; contrast: number };
export type FocusResult = {
  /** The best contrast of a visible change; 0 when nothing visible changed. */
  contrast: number;
  changes: FocusChange[];
};

/** Runs in the page: snapshots the sample, focuses the target with the keyboard, snapshots again. */
async function measureInPage([sampleSelector, targetSelector]: [string, string]) {
  const sample = document.querySelector(sampleSelector) as HTMLElement;
  const target = sample.querySelector(targetSelector) as HTMLElement | null;
  if (!target) return { missing: true as const };

  const toRgba = (value: string): [number, number, number, number] => {
    const canvas = document.createElement("canvas");
    canvas.width = canvas.height = 1;
    const context = canvas.getContext("2d", { willReadFrequently: true })!;
    context.fillStyle = "#000";
    context.fillStyle = value;
    context.clearRect(0, 0, 1, 1);
    context.fillRect(0, 0, 1, 1);
    return [...context.getImageData(0, 0, 1, 1).data] as [number, number, number, number];
  };
  const over = (top: number[], bottom: number[]) => {
    const a = top[3]! / 255;
    return [0, 1, 2].map((i) => top[i]! * a + bottom[i]! * (1 - a));
  };
  const lum = ([r, g, b]: number[]) => {
    const lin = (c: number) => ((c /= 255) <= 0.04045 ? c / 12.92 : ((c + 0.055) / 1.055) ** 2.4);
    return 0.2126 * lin(r!) + 0.7152 * lin(g!) + 0.0722 * lin(b!);
  };
  const contrast = (a: number[], b: number[]) => {
    const [hi, lo] = [lum(a), lum(b)].sort((x, y) => y - x);
    return (hi! + 0.05) / (lo! + 0.05);
  };
  // The color behind an element's own fill: the ancestors' fills composited down to the page.
  const behind = (node: Element): number[] => {
    const chain: number[][] = [];
    for (let el = node.parentElement; el; el = el.parentElement) {
      const fill = toRgba(getComputedStyle(el).backgroundColor);
      if (fill[3]) chain.push(fill);
      if (fill[3] === 255) break;
    }
    return chain.reduceRight((below, fill) => over(fill, below), [255, 255, 255]);
  };
  const own = (el: Element) => over(toRgba(getComputedStyle(el).backgroundColor), behind(el));

  // The colors of the layers of a box-shadow, with whether each is inset and how big it is.
  const layers = (value: string) => {
    if (!value || value === "none") return [];
    const parts: string[] = [];
    let depth = 0;
    let start = 0;
    for (let i = 0; i < value.length; i++) {
      if (value[i] === "(") depth++;
      else if (value[i] === ")") depth--;
      else if (value[i] === "," && depth === 0) {
        parts.push(value.slice(start, i));
        start = i + 1;
      }
    }
    parts.push(value.slice(start));
    return parts.map((part) => {
      const color = part.match(/(?:oklab|oklch|color|rgba?|lab|lch|hsla?)\([^)]*\)/)?.[0] ?? "#000";
      const rest = part.replace(color, "");
      const lengths = [...rest.matchAll(/(-?[\d.]+)px/g)].map((m) => parseFloat(m[1]!));
      return {
        key: part.trim(),
        color,
        inset: /\binset\b/.test(rest),
        size: lengths.some((n) => n !== 0),
      };
    });
  };

  type Seen = { border: string; outline: string; shadow: string; fill: string };
  type Snapshot = Map<Element, Seen>;
  const all = [sample, ...sample.querySelectorAll("*")];
  const read = (): Snapshot =>
    new Map(
      all.map((el) => {
        const style = getComputedStyle(el);
        const sides = (["Top", "Right", "Bottom", "Left"] as const).map((side) => ({
          color: style[`border${side}Color`],
          width: parseFloat(style[`border${side}Width`]),
        }));
        return [
          el,
          {
            // An element that is not shown (a ring waiting for focus) has no edge.
            border: sides
              .map((s) => (s.width && parseFloat(style.opacity) > 0.1 ? s.color : "none"))
              .join("|"),
            // The same for an outline: a ring waiting for focus is not shown.
            outline:
              style.outlineStyle !== "none" &&
              parseFloat(style.outlineWidth) > 0 &&
              parseFloat(style.opacity) > 0.1
                ? `${style.outlineWidth} ${style.outlineColor}`
                : "none",
            shadow: style.boxShadow,
            fill: style.backgroundColor,
          },
        ];
      }),
    );
  const name = (el: Element) =>
    el.getAttribute("data-slot") ??
    `${el.tagName.toLowerCase()}${el.getAttribute("type") ? `[${el.getAttribute("type")}]` : ""}`;

  (document.activeElement as HTMLElement | null)?.blur();
  const before = read();
  const beforeFill = new Map(all.map((el) => [el, own(el)]));
  target.focus();
  const focused = target.matches(":focus-visible");
  // The edge and the fill glide to their new colors: read them settled.
  await new Promise((resolve) => setTimeout(resolve, 350));
  const after = read();

  const changes: { element: string; property: string; contrast: number }[] = [];
  for (const el of all) {
    const a = before.get(el)!;
    const b = after.get(el)!;
    const surface = beforeFill.get(el)!;
    // The edge: a side whose color changed is scored against its old color.
    if (a.border !== b.border) {
      const was = a.border.split("|");
      const now = b.border.split("|");
      let best = 0;
      now.forEach((color, i) => {
        if (color === "none" || color === was[i]) return;
        const old = was[i] === "none" ? surface : over(toRgba(was[i]!), surface);
        best = Math.max(best, contrast(over(toRgba(color), surface), old));
      });
      if (best) changes.push({ element: name(el), property: "edge", contrast: best });
    }
    // An outline that appeared or changed color is scored against the page behind it.
    if (a.outline !== b.outline && b.outline !== "none") {
      const color = b.outline.slice(b.outline.indexOf(" ") + 1);
      const rgba = toRgba(color);
      changes.push({
        element: name(el),
        property: "outline",
        contrast: contrast(over(rgba, behind(el)), behind(el)),
      });
    }
    // A shadow layer that was not there: an inset one is drawn on the field's own fill.
    if (a.shadow !== b.shadow) {
      const old = new Set(layers(a.shadow).map((layer) => layer.key));
      for (const layer of layers(b.shadow)) {
        if (old.has(layer.key) || !layer.size) continue;
        const base = layer.inset ? surface : behind(el);
        changes.push({
          element: name(el),
          property: layer.inset ? "inset line" : "shadow",
          contrast: contrast(over(toRgba(layer.color), base), base),
        });
      }
    }
    // A fill that changed is scored against the fill it replaced.
    if (a.fill !== b.fill) {
      const was = over(toRgba(a.fill), behind(el));
      const now = over(toRgba(b.fill), behind(el));
      changes.push({ element: name(el), property: "fill", contrast: contrast(now, was) });
    }
  }
  return { missing: false as const, focused, changes };
}

/**
 * Focuses the keyboard target of a sample the way a person does (a key was pressed, so focus-visible
 * applies) and reports what changed on screen and how strongly.
 */
export async function measureFocus(
  page: Page,
  sample: Locator,
  component: string,
): Promise<FocusResult & { focused: boolean }> {
  const target = FOCUS_TARGETS[component];
  if (!target) throw new Error(`no focus target for ${component}`);
  const testId = await sample.getAttribute("data-testid");
  // A key press first, so the browser is in keyboard modality and script focus shows focus-visible.
  await page.keyboard.press("Shift");
  const result = await page.evaluate(measureInPage, [`[data-testid="${testId}"]`, target] as [
    string,
    string,
  ]);
  if (result.missing) throw new Error(`${component}: nothing matches ${target}`);
  const changes = result.changes;
  return {
    focused: result.focused,
    changes,
    contrast: changes.reduce((best, change) => Math.max(best, change.contrast), 0),
  };
}

/**
 * The rows of /lab/looks that take the keyboard focus, at their default size: one sample per look
 * each. The text fields, and the controls beside them (action and selection).
 */
export async function focusRows(page: Page) {
  const rows = await page
    .locator("[data-row]:is([data-group=field], [data-group=action], [data-group=selection])")
    .evaluateAll((nodes) =>
      nodes.map((node) => ({
        row: (node as HTMLElement).dataset.row!,
        component: (node as HTMLElement).dataset.component!,
        variant: (node as HTMLElement).dataset.variant,
        size: (node as HTMLElement).dataset.size,
      })),
    );
  // The closed Expanding search is a button, and its key cap is not a field.
  return rows.filter(
    (row) =>
      row.component in FOCUS_TARGETS &&
      (row.size === undefined || row.size === "default") &&
      row.variant !== "closed" &&
      row.variant !== "shortcut-chip",
  );
}

export const LOOK_NAMES = ["outline", "soft", "bare"] as const;

export type FocusMeasure = {
  mode: string;
  row: string;
  component: string;
  look: string;
  focused: boolean;
  contrast: number;
};

/** Every text field of the page in every look, light and dark, left to right and right to left. */
export async function measureFocusLab(page: Page, base: string): Promise<FocusMeasure[]> {
  const out: FocusMeasure[] = [];
  for (const { theme, dir } of MODES) {
    await openPage(page, `${base}/lab/looks`, theme, dir);
    for (const { row, component } of await focusRows(page)) {
      for (const look of LOOK_NAMES) {
        const sample = page.getByTestId(`looks-${row}-${look}`);
        await sample.locator(":scope > *").first().scrollIntoViewIfNeeded();
        const result = await measureFocus(page, sample, component);
        out.push({
          mode: `${theme}/${dir}`,
          row,
          component,
          look,
          focused: result.focused,
          contrast: result.contrast,
        });
      }
    }
  }
  return out;
}
