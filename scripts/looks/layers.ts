// SPDX-License-Identifier: Apache-2.0
// What the layer rules of docs/design-system.md measure, read from the docs examples drawn by
// /lab/geometry/layers/<locale>/<item>: a box in a box in a box (layer rules 4 and 5) and a shadow
// inside a surface that has one (layer rule 2). Used by the geometry spec, which asserts it.

export const LAYERS_PATH = "/lab/geometry/layers";

/** `nesting`: painted inside two painted ancestors. `shadow`: a shadow inside a raised, overlay or modal surface. */
export type LayerRule = "nesting" | "shadow";

export type LayerFinding = {
  /** `<item>/<example>`, with `.ar` for the Arabic twin. */
  example: string;
  rule: LayerRule;
  /** Where it is, as the chain of parts from the frame down. */
  path: string;
  detail: string;
};

/**
 * What is a mark of a control and not a surface of its own: the box of a check or a radio, the track
 * and thumb of a switch or a slider, the bar of a progress, and the cap of a Kbd. They have a fill by
 * design (`--ok-fill-strong`, or the wash of a cap) and nothing is drawn on them but their own glyph,
 * so they do not make a box in a box: a cap in the highlighted row of a menu or a command is a glyph
 * on the row, not a third surface.
 */
export const MARKS =
  "[data-slot=kbd],[data-slot=checkbox],[data-slot=radio],[data-slot=switch],[data-slot=switch-thumb],[data-slot=slider-track],[data-slot=slider-range],[data-slot=slider-thumb],[data-slot=progress-track],[data-slot=progress-indicator],[data-slot=attachment-progress],[data-slot=attachment-progress-bar]";

/**
 * What is a band of its surface and not a box of its own: a card's footer and a command's are a step
 * off the surface's fill (AGENTS.md), one region of the surface, so a button in it sits in the card and not in a box in
 * the card. A band is not counted as an ancestor, and it may itself sit in the surface.
 */
export const BANDS =
  "[data-slot=card-footer],[data-slot=command-footer],[data-slot=rich-text-editor-toolbar],[data-slot=rich-text-editor-footer]";

/** The selectors the reader skips: what the spec passes in, so the page function uses nothing outside itself. */
export type LayerSelectors = { marks: string; bands: string };
export const SELECTORS: LayerSelectors = { marks: MARKS, bands: BANDS };

/** Runs in the page: reads every example frame. It uses nothing outside itself. */
export function readLayers({ marks, bands }: LayerSelectors): LayerFinding[] {
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = 1;
  const context = canvas.getContext("2d", { willReadFrequently: true })!;
  const alphas = new Map<string, number>();
  // The alpha of any computed color, by painting one pixel (it reads `oklab()` and `color()` too).
  const alphaOf = (color: string) => {
    if (color === "transparent" || color === "rgba(0, 0, 0, 0)") return 0;
    let alpha = alphas.get(color);
    if (alpha === undefined) {
      context.clearRect(0, 0, 1, 1);
      context.fillStyle = "#000";
      context.fillStyle = color;
      context.fillRect(0, 0, 1, 1);
      alpha = context.getImageData(0, 0, 1, 1).data[3]! / 255;
      alphas.set(color, alpha);
    }
    return alpha;
  };

  // The layers of a computed box-shadow that draw something: a color with alpha and a size.
  const layersOf = (value: string): string[] => {
    if (value === "none") return [];
    const parts: string[] = [];
    let depth = 0;
    let start = 0;
    for (let i = 0; i < value.length; i++) {
      if (value[i] === "(") depth++;
      else if (value[i] === ")") depth--;
      else if (value[i] === "," && depth === 0) {
        parts.push(value.slice(start, i).trim());
        start = i + 1;
      }
    }
    parts.push(value.slice(start).trim());
    return parts.filter((layer) => {
      // Chromium writes the color first (`rgba(…) 0px 1px 3px 0px`, `color(srgb …) …`, `oklab(…) …`).
      const close = layer.indexOf(")") + 1;
      const color = close > 0 ? layer.slice(0, close) : layer.slice(0, layer.indexOf(" "));
      const sizes = layer
        .slice(color.length)
        .replace("inset", "")
        .trim()
        .split(/\s+/)
        .map(parseFloat);
      return alphaOf(color) > 0.003 && sizes.some((size) => size !== 0);
    });
  };

  const probe = (name: string) => {
    const el = document.createElement("div");
    el.style.cssText = `position:absolute;visibility:hidden;box-shadow:var(${name})`;
    document.body.append(el);
    const layers = layersOf(getComputedStyle(el).boxShadow);
    el.remove();
    return layers;
  };
  // The three rungs a surface uses (raised, overlay, modal), as the page resolves them now.
  const SURFACES = ["--ok-shadow-md", "--ok-shadow-lg", "--ok-shadow-xl"].map(probe);

  const painted = new Map<Element, { box: boolean; shadows: string[] }>();
  const paint = (el: Element) => {
    let found = painted.get(el);
    if (!found) {
      const style = getComputedStyle(el);
      const shadows = layersOf(style.boxShadow);
      const box =
        alphaOf(style.backgroundColor) > 0.003 ||
        style.backgroundImage !== "none" ||
        shadows.length > 0;
      found = { box, shadows };
      painted.set(el, found);
    }
    return found;
  };
  const visible = (el: Element) => {
    const rect = el.getBoundingClientRect();
    const style = getComputedStyle(el);
    return (
      rect.width > 0 &&
      rect.height > 0 &&
      style.visibility !== "hidden" &&
      style.display !== "none" &&
      style.opacity !== "0"
    );
  };
  const isSurface = (el: Element) => {
    const { shadows } = paint(el);
    return SURFACES.some(
      (rung) => rung.length > 0 && rung.every((layer) => shadows.includes(layer)),
    );
  };
  const name = (el: Element) => el.getAttribute("data-slot") ?? el.tagName.toLowerCase();

  const found: LayerFinding[] = [];
  for (const frame of document.querySelectorAll<HTMLElement>("[data-layers-frame]")) {
    const example = frame.dataset.layersFrame!;
    const seen = new Set<string>();
    const add = (rule: LayerRule, el: Element, detail: string) => {
      const chain: string[] = [];
      for (let at: Element | null = el; at && at !== frame; at = at.parentElement) {
        chain.unshift(name(at));
      }
      const path = chain.join(" > ");
      const key = `${rule}:${path}`;
      if (seen.has(key)) return;
      seen.add(key);
      found.push({ example, rule, path, detail });
    };
    for (const el of frame.querySelectorAll("*")) {
      // A drawing is not a box, and a mark of a control (with its inner parts) is its glyph.
      if (el instanceof SVGElement || !visible(el)) continue;
      const own = paint(el);
      if (!own.box) continue;
      // Every painted ancestor, for the shadow rule; the nesting rule counts the boxes among them.
      const above: Element[] = [];
      for (let at = el.parentElement; at && at !== frame; at = at.parentElement) {
        if (paint(at).box) above.push(at);
      }
      const boxes = above.filter((at) => !at.matches(marks) && !at.matches(bands));
      if (boxes.length >= 2 && !el.closest(marks)) {
        add(
          "nesting",
          el,
          `inside ${boxes.length} painted ancestors: ${boxes.map(name).reverse().join(" > ")}`,
        );
      }
      if (own.shadows.length > 0) {
        const surface = above.find(isSurface);
        if (surface) add("shadow", el, `has a shadow inside the ${name(surface)} surface`);
      }
    }
  }
  return found;
}
