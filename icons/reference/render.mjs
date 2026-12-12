// SPDX-License-Identifier: Apache-2.0
// OKUI icons: reference renderer.
// One drawing per icon and family (layers with roles) -> five styles, with every width relative to the stroke.
// No dependencies. The output of this file at strokeWidth 1.5 is the visual reference for any other implementation.

export const FAMILIES = ["rounded", "standard", "sharp"];
export const STYLES = ["stroke", "twotone", "duotone", "solid", "bulk"];
export const DEFAULT_STROKE = 1.5;

// Opacity of the secondary tone, and of the Duotone fill.
export const TONE = { secondary: 0.4, duotoneFill: 0.28 };
// Line-only icons are drawn heavier in Solid and Bulk; the stroke that cuts a shape under an "off" slash is wider still.
export const WIDTH = { lineOnlyHeavy: 1.5, crossCut: 3 };

const ROOT = {
  rounded: 'stroke-linecap="round" stroke-linejoin="round"',
  standard: 'stroke-linecap="round" stroke-linejoin="round"',
  sharp: 'stroke-linecap="square" stroke-linejoin="miter"',
};

const num = (v) => String(+v.toFixed(3));
const SEC = `opacity="${TONE.secondary}"`;
const FILL = 'fill="currentColor"';

// One tone layer is one compound path, so overlaps inside a layer never darken.
// A filled layer uses `d`. A layer drawn only as a line uses `line` when it has one:
// the same path, shortened so it ends with a real cap before a badge.
function path(d, attrs) {
  return d ? `<path d="${d}"${attrs ? " " + attrs : ""}/>` : "";
}
const fill = (layers, attrs = "") => path(layers.map((l) => l.d).join(""), attrs);
const line = (layers, attrs = "") => path(layers.map((l) => l.line ?? l.d).join(""), attrs);

function renderPart(part, style, w, id) {
  const all = part.layers.filter((l) => l.role !== "dot");
  const dots = fill(
    part.layers.filter((l) => l.role === "dot"),
    FILL,
  );
  const vis = all.filter((l) => !l.only || (l.only === "nosolid" && style !== "solid"));
  const tt = part.twotone;
  const heavy = `stroke-width="${num(w * WIDTH.lineOnlyHeavy)}"`;
  const is =
    (...roles) =>
    (l) =>
      roles.includes(l.role);
  let fills = ""; // everything that is filled: the badge circle cuts it
  let lines = ""; // everything that is only stroked: already shortened in the source

  if (style === "stroke") {
    lines = line(vis);
  } else if (style === "twotone" || (style === "duotone" && part.lineOnly)) {
    const src = tt ?? vis;
    lines =
      line(
        src.filter((l) => l.sec),
        SEC,
      ) + line(src.filter((l) => !l.sec));
  } else if (style === "duotone") {
    fills = fill(vis.filter(is("shape")), `${FILL} stroke="none" opacity="${TONE.duotoneFill}"`);
    lines = line(vis);
  } else if (part.lineOnly) {
    lines =
      style === "solid"
        ? line(vis, heavy)
        : line(
            vis.filter((l) => l.sec),
            `${heavy} ${SEC}`,
          ) +
          line(
            vis.filter((l) => !l.sec),
            heavy,
          );
  } else if (style === "solid") {
    const inSolid = (l) => !l.only || l.only === "solid";
    const ins = all.filter((l) => l.role === "in" && inSolid(l));
    const holes = all.filter((l) => l.role === "hole" && inSolid(l));
    const cross = vis.filter(is("cross"));
    const shapes = fill(vis.filter(is("shape")), FILL);
    lines = line(vis.filter(is("out", "cross")));
    if (ins.length + holes.length + cross.length === 0) {
      fills = shapes;
    } else {
      const mask =
        `<mask id="${id}" maskUnits="userSpaceOnUse" x="0" y="0" width="24" height="24">` +
        '<rect width="24" height="24" fill="#fff" stroke="none"/>' +
        fill(ins, 'stroke="#000"') +
        fill(cross, `stroke="#000" stroke-width="${num(w * WIDTH.crossCut)}"`) +
        fill(holes, 'fill="#000" stroke="none"') +
        "</mask>";
      fills = `${mask}<g mask="url(#${id})">${shapes}</g>`;
    }
  } else {
    // bulk
    const strong = (l) => (l.role === "shape" && l.b1) || l.role === "hole";
    fills =
      fill(
        vis.filter((l) => l.role === "shape" && !l.b1),
        `${FILL} ${SEC}`,
      ) + fill(vis.filter(strong), FILL);
    let strokes = vis.filter(is("in", "out", "cross"));
    if (tt) strokes = strokes.concat(tt.filter((l) => !l.sec));
    if (!vis.some(strong) && strokes.length === 0) strokes = vis.filter(is("shape"));
    lines = line(strokes);
  }

  if (part.cut && fills) {
    // The gap around a badge stays the same when the stroke changes.
    const [cx, cy, r] = part.cut;
    const cid = `${id}c`;
    fills =
      `<mask id="${cid}" maskUnits="userSpaceOnUse" x="0" y="0" width="24" height="24">` +
      '<rect width="24" height="24" fill="#fff" stroke="none"/>' +
      `<circle cx="${num(cx)}" cy="${num(cy)}" r="${num(r + (w - DEFAULT_STROKE) / 2)}" fill="#000" stroke="none"/>` +
      `</mask><g mask="url(#${cid})">${fills}</g>`;
  }
  return fills + lines + dots;
}

/** Inner markup of one icon. `id` must be unique in the document: it prefixes the mask ids. */
export function renderIcon(icon, family, style, { strokeWidth = DEFAULT_STROKE, id = "ok" } = {}) {
  const hand = icon.override?.[family]?.[style];
  if (hand) return `<path d="${hand}" ${FILL} stroke="none"/>`;
  return icon.families[family]
    .map((part, i) => renderPart(part, style, strokeWidth, `${id}-${i}`))
    .join("");
}

/** A complete SVG document. */
export function toSvg(icon, family, style, { strokeWidth = DEFAULT_STROKE, size = 24, id } = {}) {
  const uid = id ?? `ok-${family[0]}-${style}-${icon.name}`;
  return (
    `<svg xmlns="http://www.w3.org/2000/svg" width="${size}" height="${size}" viewBox="0 0 24 24" fill="none" ` +
    `stroke="currentColor" stroke-width="${num(strokeWidth)}" ${ROOT[family]}>` +
    renderIcon(icon, family, style, { strokeWidth, id: uid }) +
    "</svg>\n"
  );
}
