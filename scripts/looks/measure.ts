// SPDX-License-Identifier: Apache-2.0
// The measuring side of the looks audit: what is read from a box in the page, and the pass that reads
// every sample of /lab/looks in light and dark, LTR and RTL.
import type { Locator, Page } from "@playwright/test";

import type { Measure, Meta, Rgba, Sample } from "./shared";

export function measureBox(el: HTMLElement, meta: Record<string, string | undefined>) {
  const toRgba = (value: string): [number, number, number, number] => {
    const canvas = document.createElement("canvas");
    canvas.width = canvas.height = 1;
    const context = canvas.getContext("2d", { willReadFrequently: true })!;
    context.clearRect(0, 0, 1, 1);
    context.fillStyle = "#000";
    context.fillStyle = value;
    context.fillRect(0, 0, 1, 1);
    return [...context.getImageData(0, 0, 1, 1).data] as [number, number, number, number];
  };
  const over = (top: number[], bottom: number[]): [number, number, number, number] => {
    const a = top[3]! / 255;
    return [0, 1, 2].map((i) => top[i]! * a + bottom[i]! * (1 - a)).concat(255) as [
      number,
      number,
      number,
      number,
    ];
  };
  const lum = ([r, g, b]: number[]) => {
    const lin = (c: number) => ((c /= 255) <= 0.04045 ? c / 12.92 : ((c + 0.055) / 1.055) ** 2.4);
    return 0.2126 * lin(r!) + 0.7152 * lin(g!) + 0.0722 * lin(b!);
  };
  const contrast = (a: number[], b: number[]) => {
    const [hi, lo] = [lum(a), lum(b)].sort((x, y) => y - x);
    return (hi! + 0.05) / (lo! + 0.05);
  };
  const near = (a: number[], b: number[], tolerance = 1.5) =>
    [0, 1, 2].every((i) => Math.abs(a[i]! - b[i]!) <= tolerance);

  // The page color behind the element: the nearest opaque ancestors, composited down.
  const behind = (node: HTMLElement): [number, number, number, number] => {
    const layers: Rgba[] = [];
    for (let at = node.parentElement; at; at = at.parentElement) {
      const color = toRgba(getComputedStyle(at).backgroundColor);
      if (color[3]) layers.push(color);
      if (color[3] === 255) break;
    }
    let result: Rgba = [255, 255, 255, 255];
    for (const layer of layers.reverse()) result = over(layer, result);
    return result;
  };

  const probe = document.createElement("div");
  probe.style.cssText = "position:absolute;visibility:hidden;pointer-events:none";
  (el.parentElement ?? document.body).append(probe);
  const colorOf = (token: string) => {
    probe.style.color = "";
    probe.style.color = `var(${token})`;
    return toRgba(getComputedStyle(probe).color);
  };

  const style = getComputedStyle(el);
  const rect = el.getBoundingClientRect();
  const surface = behind(el);

  // The box shadow, as layers: a ring is an inset shadow with no blur, which draws a line.
  const layers: string[] = [];
  let depth = 0;
  let current = "";
  for (const char of style.boxShadow) {
    if (char === "(") depth++;
    if (char === ")") depth--;
    if (char === "," && depth === 0) {
      layers.push(current.trim());
      current = "";
    } else current += char;
  }
  if (current.trim() && current.trim() !== "none") layers.push(current.trim());
  const parsed = layers.map((layer) => {
    const lengths = (layer.match(/-?[\d.]+px/g) ?? []).map(parseFloat);
    const color = layer
      .replace(/-?[\d.]+px/g, "")
      .replace("inset", "")
      .trim();
    const [x = 0, y = 0, blur = 0, spread = 0] = lengths;
    return { text: layer, inset: layer.includes("inset"), x, y, blur, spread, rgba: toRgba(color) };
  });
  const ring = parsed.find(
    (layer) =>
      layer.inset && layer.x === 0 && layer.y === 0 && layer.blur === 0 && layer.spread > 0,
  );
  const shadows = parsed.filter((layer) => layer !== ring && layer.rgba[3] > 0);

  // The rest edge: the border if it has width, else a ring.
  const widths = [
    style.borderTopWidth,
    style.borderRightWidth,
    style.borderBottomWidth,
    style.borderLeftWidth,
  ].map(parseFloat);
  const edgeWidth = Math.max(...widths);
  const hasBorder = edgeWidth > 0 && style.borderTopStyle !== "none";
  const edgeRgba = hasBorder
    ? toRgba(style.borderTopColor)
    : (ring?.rgba ?? ([0, 0, 0, 0] as Rgba));
  const edgeOver = over(edgeRgba, surface);
  const text = toRgba(style.color);
  let edge: string;
  if (!hasBorder && !ring) edge = "none";
  else if (edgeRgba[3] === 0) edge = "transparent";
  else if (hasBorder && edgeRgba.every((v, i) => v === text[i])) edge = "text-color";
  else if (near(edgeOver, over(colorOf("--border-strong"), surface), 1)) edge = "strong";
  else if (near(edgeOver, over(colorOf("--border"), surface), 1)) edge = "hairline";
  else edge = "other";

  // The fill: the token (or a share of one) over the surface that matches best.
  const background = toRgba(style.backgroundColor);
  const fillOver = over(background, surface);
  let fill = "transparent";
  if (background[3] > 0) {
    fill = "other";
    const names = (meta.softFill ?? "").split("|").filter(Boolean);
    names.push(
      "--input",
      "--muted",
      "--card",
      "--popover",
      "--secondary",
      "--accent",
      "--background",
      "--primary",
      "--foreground",
    );
    let best = 1.5;
    names.forEach((name, order) => {
      const token = colorOf(name);
      for (const share of [100, 90, 80, 70, 60, 50, 40, 30, 20, 10, 5]) {
        const shared: Rgba = [token[0], token[1], token[2], Math.round((token[3] * share) / 100)];
        const mixed = over(shared, surface);
        const error = Math.max(...[0, 1, 2].map((i) => Math.abs(mixed[i]! - fillOver[i]!)));
        // A closer color wins; of equal ones the expected token, then the larger share.
        const score = error + order * 0.001 - share * 0.00001;
        if (score < best) {
          best = score;
          fill = share === 100 ? name : `${name}/${share}`;
        }
      }
    });
  }

  probe.remove();
  return {
    height: rect.height,
    radius: parseFloat(style.borderTopLeftRadius),
    radiusEnd: parseFloat(style.borderTopRightRadius),
    edge,
    edgeWidth: hasBorder ? edgeWidth : (ring?.spread ?? 0),
    edgeVia: hasBorder ? "border" : ring ? "ring" : "-",
    fill,
    shadow: shadows.length > 0,
    shadowText: [
      shadows.some((layer) => !layer.inset) ? "drop shadow" : "",
      shadows.some((layer) => layer.inset) ? "lit edge" : "",
    ]
      .filter(Boolean)
      .join(" + "),
    edgeContrast: edge === "none" || edge === "transparent" ? null : contrast(edgeOver, surface),
    fillContrast: background[3] ? contrast(fillOver, surface) : null,
  };
}

// The tokens of a row, read with the same probe in the same page.
const tokenSizes = (el: HTMLElement, height?: string, radius?: string) => {
  const probe = document.createElement("div");
  probe.style.cssText = "position:absolute;visibility:hidden";
  (el.parentElement ?? document.body).append(probe);
  const read = (token: string | undefined, property: "height" | "borderTopLeftRadius") => {
    if (!token) return null;
    probe.style.height = probe.style.borderTopLeftRadius = "";
    probe.style[property] = `var(${token})`;
    const value = parseFloat(getComputedStyle(probe)[property]);
    return Number.isFinite(value) ? value : null;
  };
  const result = {
    expectedHeight: read(height, "height"),
    expectedRadius: read(radius, "borderTopLeftRadius"),
  };
  probe.remove();
  return result;
};

/** Measures one box in the page. */
async function measureLocator(locator: Locator, meta: Meta): Promise<Measure | null> {
  if (!(await locator.count())) return null;
  return locator.first().evaluate(
    (el, [measureSource, tokensSource, rowMeta]) => {
      const measure = new Function(`return ${measureSource}`)() as typeof measureBox;
      const tokens = new Function(`return ${tokensSource}`)() as typeof tokenSizes;
      return {
        ...measure(el as HTMLElement, rowMeta as Meta),
        ...tokens(el as HTMLElement, (rowMeta as Meta).height, (rowMeta as Meta).radius),
      };
    },
    [measureBox.toString(), tokenSizes.toString(), meta] as const,
  );
}

export const MODES = [
  { theme: "light", dir: "ltr" },
  { theme: "light", dir: "rtl" },
  { theme: "dark", dir: "ltr" },
  { theme: "dark", dir: "rtl" },
] as const;

export async function openPage(page: Page, url: string, theme: string, dir: string) {
  await page.addInitScript((value) => localStorage.setItem("ok-theme", value), theme);
  await page.goto(url);
  await page.locator("html[data-hydrated]").waitFor({ state: "attached" });
  await page.evaluate((value) => (document.documentElement.dir = value), dir);
  // Fonts and the first layout, so the heights are the settled ones.
  await page.evaluate(() => document.fonts.ready);
  await page.waitForTimeout(300);
}

export async function measureLab(page: Page, base: string) {
  const samples: Sample[] = [];
  const metas = new Map<string, Meta>();
  const missing: string[] = [];
  for (const { theme, dir } of MODES) {
    await openPage(page, `${base}/lab/looks`, theme, dir);
    const rows = await page.locator("[data-row]").evaluateAll((nodes) =>
      nodes.map((node) => {
        const meta: Record<string, string> = { row: (node as HTMLElement).dataset.row! };
        for (const [key, value] of Object.entries((node as HTMLElement).dataset)) {
          if (key !== "row" && key !== "testid") meta[key] = value ?? "";
        }
        return meta;
      }),
    );
    const mode = `${theme}/${dir}`;
    for (const meta of rows) {
      metas.set(meta.row!, meta);
      for (const look of ["outline", "soft", "bare"]) {
        const sample = page.getByTestId(`looks-${meta.row}-${look}`);
        let box: Locator;
        if (meta.opens) {
          const trigger = sample.locator(meta.opens).first();
          await trigger.scrollIntoViewIfNeeded();
          if (meta.hover !== undefined) await trigger.hover();
          else await trigger.click();
          box = page.locator(meta.popup!).filter({ visible: true }).last();
          await box.waitFor({ state: "visible", timeout: 5000 }).catch(() => {});
          // The popup grows into place; measure it settled.
          await page.waitForTimeout(350);
        } else {
          box = meta.box ? sample.locator(meta.box) : sample.locator(":scope > *");
        }
        const measured = await measureLocator(box, meta);
        if (meta.opens) {
          await page.keyboard.press("Escape");
          await box.waitFor({ state: "hidden", timeout: 3000 }).catch(() => {});
          await page.mouse.move(0, 0);
        }
        if (measured) samples.push({ ...measured, row: meta.row!, look, mode });
        else missing.push(`${meta.row} ${look} ${mode}`);
      }
    }
  }
  return { samples, metas, missing };
}
