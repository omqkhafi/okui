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
function one(layers, attrs = "") {
  if (layers.length === 0) return "";
  return `<path d="${layers.map((l) => l.d).join("")}"${attrs ? " " + attrs : ""}/>`;
}

function renderPart(part, style, w, id) {
  const all = part.layers.filter((l) => l.role !== "dot");
  const dots = one(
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
  let out;

  if (style === "stroke") {
    out = one(vis);
  } else if (style === "twotone" || (style === "duotone" && part.lineOnly)) {
    const src = tt ?? vis;
    out =
      one(
        src.filter((l) => l.sec),
        SEC,
      ) + one(src.filter((l) => !l.sec));
  } else if (style === "duotone") {
    out =
      one(vis.filter(is("shape")), `${FILL} stroke="none" opacity="${TONE.duotoneFill}"`) +
      one(vis);
  } else if (part.lineOnly) {
    out =
      style === "solid"
        ? one(vis, heavy)
        : one(
            vis.filter((l) => l.sec),
            `${heavy} ${SEC}`,
          ) +
          one(
            vis.filter((l) => !l.sec),
            heavy,
          );
  } else if (style === "solid") {
    const inSolid = (l) => !l.only || l.only === "solid";
    const ins = all.filter((l) => l.role === "in" && inSolid(l));
    const holes = all.filter((l) => l.role === "hole" && inSolid(l));
    const cross = vis.filter(is("cross"));
    const shapes = one(vis.filter(is("shape")), FILL);
    const outs = one(vis.filter(is("out", "cross")));
    if (ins.length + holes.length + cross.length === 0) {
      out = shapes + outs;
    } else {
      const mask =
        `<mask id="${id}" maskUnits="userSpaceOnUse" x="0" y="0" width="24" height="24">` +
        '<rect width="24" height="24" fill="#fff" stroke="none"/>' +
        one(ins, 'stroke="#000"') +
        one(cross, `stroke="#000" stroke-width="${num(w * WIDTH.crossCut)}"`) +
        one(holes, 'fill="#000" stroke="none"') +
        "</mask>";
      out = `${mask}<g mask="url(#${id})">${shapes}</g>${outs}`;
    }
  } else {
    // bulk
    const strong = (l) => (l.role === "shape" && l.b1) || l.role === "hole";
    out =
      one(
        vis.filter((l) => l.role === "shape" && !l.b1),
        `${FILL} ${SEC}`,
      ) + one(vis.filter(strong), FILL);
    let strokes = vis.filter(is("in", "out", "cross"));
    if (tt) strokes = strokes.concat(tt.filter((l) => !l.sec));
    if (!vis.some(strong) && strokes.length === 0) strokes = vis.filter(is("shape"));
    out += one(strokes);
  }
  out += dots;

  if (part.cut) {
    // The gap around a badge stays the same when the stroke changes.
    const [cx, cy, r] = part.cut;
    const cid = `${id}c`;
    out =
      `<mask id="${cid}" maskUnits="userSpaceOnUse" x="0" y="0" width="24" height="24">` +
      '<rect width="24" height="24" fill="#fff" stroke="none"/>' +
      `<circle cx="${num(cx)}" cy="${num(cy)}" r="${num(r + (w - DEFAULT_STROKE) / 2)}" fill="#000" stroke="none"/>` +
      `</mask><g mask="url(#${cid})">${out}</g>`;
  }
  return out;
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
