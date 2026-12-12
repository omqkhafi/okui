// SPDX-License-Identifier: Apache-2.0
// The rules that turn one family drawing (layers with roles) into five styles, with every width
// relative to the stroke. `Icon` and `toSvg` draw through this file and nothing else, so an exported
// file and a component show the same thing. The rules are written out in icons/GUIDELINES.md.

export const ICON_FAMILIES = ["rounded", "standard", "sharp"] as const;
export const ICON_VARIANTS = ["stroke", "twotone", "duotone", "solid", "bulk"] as const;

export type IconFamily = (typeof ICON_FAMILIES)[number];
export type IconVariant = (typeof ICON_VARIANTS)[number];

export type IconLayer = {
  d: string;
  role: "shape" | "in" | "hole" | "out" | "cross" | "dot";
  /** The part of the icon that takes the secondary tone. */
  sec?: boolean;
  /** A body that stays solid in Bulk. */
  b1?: boolean;
  only?: "solid" | "nosolid";
};

export type IconPart = {
  layers: readonly IconLayer[];
  /** A different split for Twotone. */
  twotone?: readonly { d: string; sec?: boolean }[];
  /** There is no body to fill: Solid and Bulk draw the lines heavier. */
  lineOnly?: boolean;
  /** A circle cut out of this part for a badge on top: cx, cy and the radius at stroke 1.5. */
  cut?: readonly number[];
};

/** One icon as the drawing functions take it. Each module in `lib/okui/icons/` exports one. */
export type IconData = {
  name: string;
  families: Record<IconFamily, readonly IconPart[]>;
  /** The icon points along the reading direction, so it flips in RTL. */
  rtl?: "mirror";
  /** A style drawn by hand in place of the derived one. */
  override?: Partial<Record<IconFamily, Partial<Record<IconVariant, string>>>>;
};

export const DEFAULT_STROKE = 1.5;
/** Opacity of the secondary tone, and of the Duotone fill. */
export const TONE = { secondary: 0.4, duotoneFill: 0.28 } as const;
/** Line-only icons are heavier in Solid and Bulk; the cut under an "off" slash is wider still. */
export const WIDTH = { lineOnlyHeavy: 1.5, crossCut: 3 } as const;

export const ICON_LINES: Record<
  IconFamily,
  { linecap: "round" | "square"; linejoin: "round" | "miter" }
> = {
  rounded: { linecap: "round", linejoin: "round" },
  standard: { linecap: "round", linejoin: "round" },
  sharp: { linecap: "square", linejoin: "miter" },
};

/** An SVG attribute, or a CSS declaration that goes into the element's `style`. */
export type IconMark = { attr: string } | { style: string };

/** How a width and a tone are written: numbers in a file, custom properties in a page. */
export type IconPaint = {
  /** A line `factor` times the stroke. */
  width: (factor: number) => IconMark;
  /** The secondary tone, at this opacity. */
  tone: (opacity: number) => IconMark;
};

export const formatNumber = (value: number) => String(+value.toFixed(3));

const numericPaint = (strokeWidth: number): IconPaint => ({
  width: (factor) => ({ attr: `stroke-width="${formatNumber(strokeWidth * factor)}"` }),
  tone: (opacity) => ({ attr: `opacity="${opacity}"` }),
});

const FILL = { attr: 'fill="currentColor"' };
const NO_STROKE = { attr: 'stroke="none"' };
const MASK_KEEP = '<rect width="24" height="24" fill="#fff" stroke="none"/>';

function attributes(marks: readonly IconMark[]): string {
  let out = "";
  const style: string[] = [];
  for (const mark of marks) {
    if ("attr" in mark) out += ` ${mark.attr}`;
    else style.push(mark.style);
  }
  return style.length ? `${out} style="${style.join(";")}"` : out;
}

// One tone layer is one compound path, so overlaps inside a layer never darken.
function one(layers: readonly { d: string }[], ...marks: IconMark[]): string {
  if (layers.length === 0) return "";
  return `<path d="${layers.map((layer) => layer.d).join("")}"${attributes(marks)}/>`;
}

const mask = (id: string, content: string) =>
  `<mask id="${id}" maskUnits="userSpaceOnUse" x="0" y="0" width="24" height="24">${MASK_KEEP}${content}</mask>`;

function renderPart(
  part: IconPart,
  variant: IconVariant,
  strokeWidth: number,
  paint: IconPaint,
  id: string,
): string {
  const all = part.layers.filter((layer) => layer.role !== "dot");
  const dots = one(
    part.layers.filter((layer) => layer.role === "dot"),
    FILL,
  );
  const visible = all.filter(
    (layer) => !layer.only || (layer.only === "nosolid" && variant !== "solid"),
  );
  const split = part.twotone;
  const secondary = paint.tone(TONE.secondary);
  const is =
    (...roles: IconLayer["role"][]) =>
    (layer: IconLayer) =>
      roles.includes(layer.role);
  let out: string;

  if (variant === "stroke") {
    out = one(visible);
  } else if (variant === "twotone" || (variant === "duotone" && part.lineOnly)) {
    const source = split ?? visible;
    out =
      one(
        source.filter((layer) => layer.sec),
        secondary,
      ) + one(source.filter((layer) => !layer.sec));
  } else if (variant === "duotone") {
    out =
      one(visible.filter(is("shape")), FILL, NO_STROKE, paint.tone(TONE.duotoneFill)) +
      one(visible);
  } else if (part.lineOnly) {
    const heavy = paint.width(WIDTH.lineOnlyHeavy);
    out =
      variant === "solid"
        ? one(visible, heavy)
        : one(
            visible.filter((layer) => layer.sec),
            heavy,
            secondary,
          ) +
          one(
            visible.filter((layer) => !layer.sec),
            heavy,
          );
  } else if (variant === "solid") {
    const inSolid = (layer: IconLayer) => !layer.only || layer.only === "solid";
    const lines = all.filter((layer) => layer.role === "in" && inSolid(layer));
    const holes = all.filter((layer) => layer.role === "hole" && inSolid(layer));
    const cross = visible.filter(is("cross"));
    const shapes = one(visible.filter(is("shape")), FILL);
    const outs = one(visible.filter(is("out", "cross")));
    if (lines.length + holes.length + cross.length === 0) {
      out = shapes + outs;
    } else {
      const cuts =
        one(lines, { attr: 'stroke="#000"' }) +
        one(cross, { attr: 'stroke="#000"' }, paint.width(WIDTH.crossCut)) +
        one(holes, { attr: 'fill="#000"' }, NO_STROKE);
      out = `${mask(id, cuts)}<g mask="url(#${id})">${shapes}</g>${outs}`;
    }
  } else {
    // bulk
    const strong = (layer: IconLayer) =>
      (layer.role === "shape" && layer.b1 === true) || layer.role === "hole";
    out =
      one(
        visible.filter((layer) => layer.role === "shape" && !layer.b1),
        FILL,
        secondary,
      ) + one(visible.filter(strong), FILL);
    let strokes: readonly { d: string }[] = visible.filter(is("in", "out", "cross"));
    if (split) strokes = strokes.concat(split.filter((layer) => !layer.sec));
    if (!visible.some(strong) && strokes.length === 0) strokes = visible.filter(is("shape"));
    out += one(strokes);
  }
  out += dots;

  if (part.cut) {
    // The gap around a badge stays the same when the stroke changes.
    const [cx = 0, cy = 0, r = 0] = part.cut;
    const radius = r + (strokeWidth - DEFAULT_STROKE) / 2;
    const hole = `<circle cx="${formatNumber(cx)}" cy="${formatNumber(cy)}" r="${formatNumber(radius)}" fill="#000" stroke="none"/>`;
    out = `${mask(`${id}c`, hole)}<g mask="url(#${id}c)">${out}</g>`;
  }
  return out;
}

export type RenderIconOptions = {
  /** The stroke in grid units: it sizes the cut around a badge, and every width without `paint`. */
  strokeWidth?: number;
  /** Prefixes the mask ids, so it must be unique in the document. */
  id?: string;
  paint?: IconPaint;
};

/** The markup inside the `<svg>` of one icon. */
export function renderIcon(
  icon: IconData,
  family: IconFamily,
  variant: IconVariant,
  { strokeWidth = DEFAULT_STROKE, id = "ok", paint }: RenderIconOptions = {},
): string {
  const hand = icon.override?.[family]?.[variant];
  if (hand) return `<path d="${hand}" fill="currentColor" stroke="none"/>`;
  const marks = paint ?? numericPaint(strokeWidth);
  return icon.families[family]
    .map((part, index) => renderPart(part, variant, strokeWidth, marks, `${id}-${index}`))
    .join("");
}

export type ToSvgOptions = { strokeWidth?: number; size?: number; id?: string };

/** A complete SVG document. */
export function toSvg(
  icon: IconData,
  family: IconFamily,
  variant: IconVariant,
  { strokeWidth = DEFAULT_STROKE, size = 24, id }: ToSvgOptions = {},
): string {
  const { linecap, linejoin } = ICON_LINES[family];
  const uid = id ?? `ok-${family[0]}-${variant}-${icon.name}`;
  return (
    `<svg xmlns="http://www.w3.org/2000/svg" width="${size}" height="${size}" viewBox="0 0 24 24" fill="none" ` +
    `stroke="currentColor" stroke-width="${formatNumber(strokeWidth)}" stroke-linecap="${linecap}" stroke-linejoin="${linejoin}">` +
    renderIcon(icon, family, variant, { strokeWidth, id: uid }) +
    "</svg>\n"
  );
}
