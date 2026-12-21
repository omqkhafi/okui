// SPDX-License-Identifier: Apache-2.0
// The rules that turn one family drawing (layers with roles) into five styles, with every width
// relative to the stroke. `Icon` and `toSvg` draw through this file and nothing else, so an exported
// file and a component show the same thing. The rules are written out in icons/GUIDELINES.md.
//
// There are two kinds of family drawing while the set is redrawn batch by batch: parts (`IconPart[]`,
// sections 1 to 4 of the guidelines) and a sketch (`{ layers }`, section 8). A sketch has its own roles.

export const ICON_FAMILIES = ["rounded", "sharp"] as const;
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
  /** `d` shortened so it ends before a badge, for when the layer is only stroked. */
  line?: string;
};

export type IconPart = {
  layers: readonly IconLayer[];
  /** A different split for Twotone. */
  twotone?: readonly { d: string; sec?: boolean; line?: string }[];
  /** There is no body to fill: Solid and Bulk draw the lines heavier. */
  lineOnly?: boolean;
  /** A circle cut out of the fills of this part for a badge on top: cx, cy and the radius at stroke 1.5. */
  cut?: readonly number[];
};

/** One stroke of a sketch, with what it is in the filled styles. */
export type IconStroke = {
  d: string;
  role: "shape" | "out" | "in" | "hole" | "gap" | "region" | "mix";
  /** Faded in Twotone. */
  sec?: boolean;
  /** An `out` line that is faded in Bulk. */
  fade?: boolean;
  /** An outline whose second half is faded in Twotone; on an `out` line, in Bulk too. */
  halfsec?: boolean;
  /** Takes the fill of Duotone. */
  duo?: boolean;
  /** An area the Duotone fill leaves empty. */
  duoCut?: boolean;
  /** A body that stays solid in Bulk. */
  b1?: boolean;
  /** The area of a body that stays solid in Bulk. */
  b1clip?: string;
  /** Cuts a margin out of the bodies under it. */
  halo?: boolean;
  /** The "off" line: the bodies get a gap along its upper side. */
  slash?: boolean;
  /** An "off" line on the other diagonal, for a body that lies along the usual one. */
  anti?: boolean;
  /** A closed path for Solid and Bulk, when `d` is open. */
  solid?: string;
  /** Cuts the filled stroke to this path. */
  clip?: string;
  /** An `out` line that is not heavier in Solid and Bulk. */
  thin?: boolean;
  /** A `gap` as wide as a stripe. */
  wide?: boolean;
  /** Stays round in every family. */
  dot?: boolean;
  /** The area of a `region`, and the area of an open stroke in Duotone. */
  rd?: string;
  /** How far a region is set in; below zero it grows. */
  e?: number;
  /** A region that is not set in from the body. */
  free?: boolean;
  /** A region that stays empty in Bulk. */
  white?: boolean;
  /** Drawn only in the line styles, or only in the filled ones. */
  styles?: "line" | "fill";
  /** A closed part too small to keep an open inside: filled in the line styles. */
  ink?: boolean;
};

export type IconSketch = { layers: readonly IconStroke[] };
export type IconDrawing = readonly IconPart[] | IconSketch;

/** One icon as the drawing functions take it. Each module in `lib/okui/icons/` exports one. */
export type IconData = {
  name: string;
  families: Record<IconFamily, IconDrawing>;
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

type IconLines = { linecap: "round" | "square" | "butt"; linejoin: "round" | "miter" };

const ICON_LINES: Record<IconFamily, IconLines> = {
  rounded: { linecap: "round", linejoin: "round" },
  sharp: { linecap: "square", linejoin: "miter" },
};

const isSketch = (drawing: IconDrawing): drawing is IconSketch => !Array.isArray(drawing);

/** How the lines of one family of an icon end and join. */
export function iconLines(
  icon: IconData,
  family: IconFamily,
): IconLines & { miterlimit: number | undefined } {
  if (family === "sharp" && isSketch(icon.families.sharp))
    return { linecap: "butt", linejoin: "miter", miterlimit: 4 };
  return { ...ICON_LINES[family], miterlimit: undefined };
}

/** An SVG attribute, or a CSS declaration that goes into the element's `style`. */
export type IconMark = { attr: string } | { style: string };

/** How a width and a tone are written: numbers in a file, custom properties in a page. */
export type IconPaint = {
  /** A line `factor` times the stroke, plus `extra` grid units that do not follow it. */
  width: (factor: number, extra?: number) => IconMark;
  /** The secondary tone, at this opacity. */
  tone: (opacity: number) => IconMark;
};

export const formatNumber = (value: number) => String(+value.toFixed(3));

const numericPaint = (strokeWidth: number): IconPaint => ({
  width: (factor, extra = 0) => ({
    attr: `stroke-width="${formatNumber(strokeWidth * factor + extra)}"`,
  }),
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

type Drawing = { d: string; line?: string };

// One tone layer is one compound path, so overlaps inside a layer never darken.
function path(d: string, marks: readonly IconMark[]): string {
  return d ? `<path d="${d}"${attributes(marks)}/>` : "";
}

/** The layers as they are filled, or cut out of a fill: their whole path. */
const filled = (layers: readonly Drawing[], ...marks: IconMark[]) =>
  path(layers.map((layer) => layer.d).join(""), marks);

/** The layers as they are stroked: `line` where a layer has one, which ends before a badge. */
const stroked = (layers: readonly Drawing[], ...marks: IconMark[]) =>
  path(layers.map((layer) => layer.line ?? layer.d).join(""), marks);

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
  const dots = filled(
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
  let fills = ""; // everything that is filled: the badge circle cuts it
  let lines = ""; // everything that is only stroked: already shortened in the source

  if (variant === "stroke") {
    lines = stroked(visible);
  } else if (variant === "twotone" || (variant === "duotone" && part.lineOnly)) {
    const source = split ?? visible;
    lines =
      stroked(
        source.filter((layer) => layer.sec),
        secondary,
      ) + stroked(source.filter((layer) => !layer.sec));
  } else if (variant === "duotone") {
    fills = filled(visible.filter(is("shape")), FILL, NO_STROKE, paint.tone(TONE.duotoneFill));
    lines = stroked(visible);
  } else if (part.lineOnly) {
    const heavy = paint.width(WIDTH.lineOnlyHeavy);
    lines =
      variant === "solid"
        ? stroked(visible, heavy)
        : stroked(
            visible.filter((layer) => layer.sec),
            heavy,
            secondary,
          ) +
          stroked(
            visible.filter((layer) => !layer.sec),
            heavy,
          );
  } else if (variant === "solid") {
    const inSolid = (layer: IconLayer) => !layer.only || layer.only === "solid";
    const inner = all.filter((layer) => layer.role === "in" && inSolid(layer));
    const holes = all.filter((layer) => layer.role === "hole" && inSolid(layer));
    const cross = visible.filter(is("cross"));
    const shapes = filled(visible.filter(is("shape")), FILL);
    lines = stroked(visible.filter(is("out", "cross")));
    if (inner.length + holes.length + cross.length === 0) {
      fills = shapes;
    } else {
      const cuts =
        filled(inner, { attr: 'stroke="#000"' }) +
        filled(cross, { attr: 'stroke="#000"' }, paint.width(WIDTH.crossCut)) +
        filled(holes, { attr: 'fill="#000"' }, NO_STROKE);
      fills = `${mask(id, cuts)}<g mask="url(#${id})">${shapes}</g>`;
    }
  } else {
    // bulk
    const strong = (layer: IconLayer) =>
      (layer.role === "shape" && layer.b1 === true) || layer.role === "hole";
    fills =
      filled(
        visible.filter((layer) => layer.role === "shape" && !layer.b1),
        FILL,
        secondary,
      ) + filled(visible.filter(strong), FILL);
    let strokes: readonly Drawing[] = visible.filter(is("in", "out", "cross"));
    if (split) strokes = strokes.concat(split.filter((layer) => !layer.sec));
    if (!visible.some(strong) && strokes.length === 0) strokes = visible.filter(is("shape"));
    lines = stroked(strokes);
  }

  if (part.cut && fills) {
    // The gap around a badge stays the same when the stroke changes.
    const [cx = 0, cy = 0, r = 0] = part.cut;
    const radius = r + (strokeWidth - DEFAULT_STROKE) / 2;
    const hole = `<circle cx="${formatNumber(cx)}" cy="${formatNumber(cy)}" r="${formatNumber(radius)}" fill="#000" stroke="none"/>`;
    fills = `${mask(`${id}c`, hole)}<g mask="url(#${id}c)">${fills}</g>`;
  }
  return fills + lines + dots;
}

// A sketch. Its widths follow the stroke; its gaps and insets are geometry and stay.
const SKETCH = {
  tone: 0.4,
  heavy: 4 / 3,
  detail: 7 / 6,
  gap: 1.5,
  wideGap: 2,
  halo: 1.25,
  inset: 1.25,
} as const;

const BLACK = { attr: 'stroke="#000"' };
const KNOCK = { attr: 'fill="#000" stroke="none"' };
const ROUND_CAP = { attr: 'stroke-linecap="round"' };
const fixedWidth = (width: number): IconMark => ({ attr: `stroke-width="${width}"` });

const isCap = (mark: IconMark) => "attr" in mark && mark.attr.startsWith("stroke-linecap");

/** One compound path of the strokes, and one of the dots, which stay round. */
function draw(
  strokes: readonly IconStroke[],
  marks: readonly IconMark[],
  pick: (stroke: IconStroke) => string = (stroke) => stroke.d,
): string {
  const d = (dot: boolean) =>
    strokes
      .filter((stroke) => Boolean(stroke.dot) === dot)
      .map(pick)
      .join("");
  // A second `stroke-linecap` would make the SVG invalid, so the round one takes its place.
  const capped = marks.some(isCap)
    ? marks.map((mark) => (isCap(mark) ? ROUND_CAP : mark))
    : [...marks, ROUND_CAP];
  return path(d(false), marks) + path(d(true), capped);
}

const filledPath = (stroke: IconStroke) => stroke.solid ?? stroke.d;

function renderSketch(
  sketch: IconSketch,
  family: IconFamily,
  variant: IconVariant,
  strokeWidth: number,
  paint: IconPaint,
  id: string,
): string {
  const lineStyle = variant === "stroke" || variant === "twotone" || variant === "duotone";
  const layers = sketch.layers.filter(
    (layer) => !layer.styles || layer.styles === (lineStyle ? "line" : "fill"),
  );
  const of = (...roles: IconStroke["role"][]) =>
    layers.filter((layer) => roles.includes(layer.role));
  const tone = paint.tone(SKETCH.tone);
  const halos = layers.filter((layer) => layer.halo);

  // The lines of a line style: an `ink` part is filled as well as stroked.
  const inked = (strokes: readonly IconStroke[], marks: readonly IconMark[]) =>
    draw(
      strokes.filter((layer) => !layer.ink),
      marks,
    ) +
    path(
      strokes
        .filter((layer) => layer.ink)
        .map((layer) => layer.d)
        .join(""),
      [...marks, FILL],
    );

  if (variant === "stroke") return inked(layers, []);
  if (variant === "twotone") {
    const half = layers.filter((layer) => layer.halfsec);
    const rest = layers.filter((layer) => !layer.halfsec);
    const split = half.length
      ? `${inked(half, [tone])}<clipPath id="${id}c"><rect x="0" y="0" width="12" height="24"/></clipPath><g clip-path="url(#${id}c)">${inked(half, [])}</g>`
      : "";
    return (
      inked(
        rest.filter((layer) => layer.sec),
        [tone],
      ) +
      inked(
        rest.filter((layer) => !layer.sec),
        [],
      ) +
      split
    );
  }
  if (variant === "duotone") {
    const over = halos.filter((layer) => !layer.duo);
    const cuts =
      draw(
        over.filter((layer) => layer.role !== "shape"),
        [BLACK, paint.width(1, 2 * SKETCH.halo)],
      ) +
      draw(
        over.filter((layer) => layer.role === "shape" && layer.b1),
        [KNOCK],
      ) +
      draw(
        layers.filter((layer) => layer.duoCut),
        [KNOCK],
        (layer) => layer.rd ?? layer.d,
      ) +
      draw(of("hole"), [KNOCK]);
    const body = layers
      .filter((layer) => layer.duo)
      .map((layer) => layer.rd ?? filledPath(layer))
      .join("");
    return `${mask(`${id}h`, cuts)}<g mask="url(#${id}h)">${path(body, [FILL, NO_STROKE, tone])}</g>${inked(layers, [])}`;
  }

  const solid = variant === "solid";
  const heavy = paint.width(SKETCH.heavy);
  const detail = paint.width(SKETCH.detail);
  const shapes = of("shape");
  const body = shapes.filter((layer) => !layer.halo);
  const own = shapes.filter((layer) => layer.halo).map((layer) => ({ ...layer, b1: true }));
  const mix = of("mix");
  const regions = of("region");
  let defs = "";

  // The area a line encloses with the body, set in from the outlines.
  const region = (layer: IconStroke, key: string, black: boolean) => {
    const d = layer.rd ?? layer.d;
    const marks = black ? [{ attr: 'fill="#000"' }] : [FILL];
    const inset = layer.e ?? SKETCH.inset;
    if (inset < 0) return path(d, [...marks, ...(black ? [BLACK] : []), fixedWidth(-2 * inset)]);
    const edge = [BLACK, fixedWidth(2 * inset), { attr: 'fill="none"' }];
    const rim = layer.free
      ? ""
      : draw(body, [BLACK, fixedWidth(2 * SKETCH.inset), { attr: 'fill="none"' }], filledPath);
    defs += mask(`${id}r${key}`, rim + path(d, edge));
    if (!layer.free)
      defs += `<clipPath id="${id}rc${key}">${draw(body, [], filledPath)}</clipPath>`;
    const clip = layer.free ? "" : `clip-path="url(#${id}rc${key})"`;
    return `<g mask="url(#${id}r${key})"><g ${clip}>${path(d, [...marks, NO_STROKE])}</g></g>`;
  };

  const clipped = new Set<string>();
  const one = (layer: IconStroke, key: string, marks: readonly IconMark[]) => {
    const drawn = draw([layer], marks, filledPath);
    if (!layer.clip) return drawn;
    const clip = `${id}cl${key}`;
    if (!clipped.has(clip)) defs += `<clipPath id="${clip}"><path d="${layer.clip}"/></clipPath>`;
    clipped.add(clip);
    return `<g clip-path="url(#${clip})">${drawn}</g>`;
  };
  // Bulk fades the bodies, except `b1` bodies and the `b1clip` area of one.
  const fills = (strokes: readonly IconStroke[], from: number) => {
    const faded = solid
      ? ""
      : `<g${attributes([tone])}>${strokes
          .filter((layer) => !layer.b1 && !layer.b1clip)
          .map((layer, index) => one(layer, `g${from + index}`, [FILL]))
          .join("")}</g>`;
    const full = strokes.map((layer, index) => {
      const key = `${from + index}`;
      if (solid || layer.b1) return one(layer, key, [FILL]);
      if (!layer.b1clip) return "";
      const pale = one(layer, key, [FILL, tone]);
      defs += `<clipPath id="${id}b${key}"><path d="${layer.b1clip}"/></clipPath>`;
      const strong = one(layer, key, [FILL]);
      defs += mask(`${id}n${key}`, `<path d="${layer.b1clip}" fill="#000" stroke="none"/>`);
      return `<g mask="url(#${id}n${key})">${pale}</g><g clip-path="url(#${id}b${key})">${strong}</g>`;
    });
    return faded + full.join("");
  };

  const gaps = of("gap");
  const slash = layers.filter((layer) => layer.slash);
  // The gap sits beside the line, so it moves with the stroke, which a custom property cannot say.
  const shift = formatNumber((strokeWidth * SKETCH.heavy + SKETCH.gap) / 2 / Math.SQRT2);
  const cuts =
    (solid ? draw(of("in", "mix"), [BLACK, detail]) + draw(of("hole"), [KNOCK]) : "") +
    draw(
      gaps.filter((layer) => !layer.wide),
      [BLACK, fixedWidth(SKETCH.gap)],
    ) +
    draw(
      gaps.filter((layer) => layer.wide),
      [BLACK, fixedWidth(SKETCH.wideGap)],
    ) +
    regions.map((layer, index) => region(layer, `${index}`, true)).join("") +
    draw(
      halos.filter((layer) => layer.role === "shape"),
      [{ attr: 'fill="#000" stroke="#000"' }, paint.width(1, 2 * SKETCH.halo)],
      filledPath,
    ) +
    draw(
      halos.filter((layer) => layer.role !== "shape"),
      [
        BLACK,
        paint.width(SKETCH.heavy, 2 * SKETCH.halo),
        ...(family === "sharp" ? [{ attr: 'stroke-linecap="square"' }] : []),
      ],
    ) +
    (slash.length
      ? `<g transform="translate(${slash[0]!.anti ? "-" : ""}${shift} -${shift})">${draw(slash, [BLACK, fixedWidth(SKETCH.gap), { attr: 'stroke-linecap="butt"' }])}</g>`
      : "");

  let out = `<g mask="url(#${id}k)">${fills(body, 0)}</g>${fills(own, body.length)}`;
  if (!solid) {
    out +=
      draw(of("in"), [detail]) +
      draw(of("hole"), [FILL]) +
      regions
        .filter((layer) => !layer.white)
        .map((layer, index) => region(layer, `b${index}`, false))
        .join("");
  }
  if (mix.length) {
    out +=
      mask(`${id}x`, draw(body, [{ attr: 'fill="#000" stroke="#000"' }])) +
      `<g mask="url(#${id}x)">${draw(mix, [heavy])}</g>` +
      (solid ? "" : draw(mix, [detail]));
  }
  const line = (layer: IconStroke) => draw([layer], layer.thin ? [] : [heavy]);
  const lines = of("out");
  const pale = solid ? [] : lines.filter((layer) => layer.fade);
  // A line of its own fades its second half in Bulk as in Twotone, so a line icon has two tones.
  const halved = solid ? [] : lines.filter((layer) => layer.halfsec && !layer.fade);
  out += lines
    .filter((layer) => !pale.includes(layer) && !halved.includes(layer))
    .map(line)
    .join("");
  // The faded lines are one group at the tone, so two of them that cross do not add up.
  if (pale.length || halved.length)
    out += `<g${attributes([tone])}>${[...pale, ...halved].map(line).join("")}</g>`;
  if (halved.length)
    out += `<clipPath id="${id}hc"><rect x="0" y="0" width="12" height="24"/></clipPath><g clip-path="url(#${id}hc)">${halved.map(line).join("")}</g>`;
  return defs + mask(`${id}k`, cuts) + out;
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
  const drawing = icon.families[family];
  if (isSketch(drawing)) return renderSketch(drawing, family, variant, strokeWidth, marks, id);
  return drawing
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
  const { linecap, linejoin, miterlimit } = iconLines(icon, family);
  const miter = miterlimit ? ` stroke-miterlimit="${miterlimit}"` : "";
  const uid = id ?? `ok-${family[0]}-${variant}-${icon.name}`;
  return (
    `<svg xmlns="http://www.w3.org/2000/svg" width="${size}" height="${size}" viewBox="0 0 24 24" fill="none" ` +
    `stroke="currentColor" stroke-width="${formatNumber(strokeWidth)}" stroke-linecap="${linecap}" stroke-linejoin="${linejoin}"${miter}>` +
    renderIcon(icon, family, variant, { strokeWidth, id: uid }) +
    "</svg>\n"
  );
}
