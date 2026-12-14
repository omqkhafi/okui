// SPDX-License-Identifier: Apache-2.0
import {
  DEFAULT_LOOK_NAMES,
  FIELD_VARIANTS,
  HEX_COLOR,
  PREVIEW_KEY,
  RADIUS_REM,
  SHAPES,
  TINT_MAX,
} from "./preview-options";
import { PREVIEW_ACCENTS, PREVIEW_BASES } from "./preview-colors";
import { DEFAULT_LOOK_CODE, LOOK_COOKIE, type LookCode } from "./look-cookie";

// The stored Preview settings, applied before the first paint. The pages are static: the server HTML
// wears the default look, or, for a reader whose cookie names a field variant and focus ring, the
// look-keyed copy of the page (look-cookie.ts), and React learns the rest of the stored look only
// when it hydrates, which can be seconds later. Two tiny blocking scripts close that gap, the same
// string on every page:
//
//  - `PREVIEW_HEAD_SCRIPT` (in <head>) reads the stored settings, validates them like
//    `sanitizeSettings`, and writes the result on <html> as `data-pv-*` attributes, with
//    `data-pv-stale` when the look is not the default. It also puts back the theme stylesheet the
//    last session generated for the stored colors (`PREVIEW_THEME_CSS_KEY`), because the generator
//    loads lazily and would otherwise be the slow part.
//  - `PREVIEW_BODY_SCRIPT` (at the end of <body>, before React) copies those values onto the
//    elements that wear the look, the ones marked `data-pv="shape radius ..."`, the same
//    attributes React sets once it has hydrated, so React's own render lands on what is there.
//
// Both are plain functions turned into text with `toString`, so the code that runs in the page is
// the code the unit test runs. They must stay self-contained: no imports, no helpers.

export const PREVIEW_THEME_CSS_KEY = "ok-preview-theme-css";
export const PREVIEW_THEME_STYLE_ID = "ok-pv-theme";

type InitArgs = {
  key: string;
  themeKey: string;
  styleId: string;
  shapes: string[];
  radii: Record<string, number>;
  variants: string[];
  bases: string[];
  accents: string[];
  hex: string;
  tint: { hue: number; chroma: number };
  defaults: { shape: string; radius: string; variant: string; base: string };
  cookie: string;
  defaultCode: string;
};

function initLook(a: InitArgs) {
  try {
    const root = document.documentElement;
    let s: Record<string, unknown> = {};
    try {
      const parsed: unknown = JSON.parse(localStorage.getItem(a.key) || "{}");
      if (parsed && typeof parsed === "object") s = parsed as Record<string, unknown>;
    } catch {
      s = {};
    }
    const shape = a.shapes.indexOf(s.shape as string) >= 0 ? (s.shape as string) : a.defaults.shape;
    // There was a `pill` shape; a stored one is the largest radius (`sanitizeSettings` agrees).
    const radius =
      s.shape === "pill"
        ? "max"
        : typeof s.radius === "string" && Object.prototype.hasOwnProperty.call(a.radii, s.radius)
          ? s.radius
          : a.defaults.radius;
    const variant =
      a.variants.indexOf(s.variant as string) >= 0 ? (s.variant as string) : a.defaults.variant;
    const ring = s.ring === true;
    const depth = typeof s.depth === "boolean" ? s.depth : false;
    const flipped = depth;
    let base = a.bases.indexOf(s.base as string) >= 0 ? (s.base as string) : a.defaults.base;
    const accent = a.accents.indexOf(s.accent as string) >= 0 ? (s.accent as string) : "";
    let tint = "";
    const t = s.tint as { hue?: unknown; chroma?: unknown } | null | undefined;
    if (
      t &&
      typeof t === "object" &&
      typeof t.hue === "number" &&
      typeof t.chroma === "number" &&
      isFinite(t.hue) &&
      isFinite(t.chroma)
    ) {
      const hue = Math.min(Math.max(Math.round(t.hue), 0), a.tint.hue);
      const chroma = Math.min(Math.max(Number(t.chroma.toFixed(3)), 0), a.tint.chroma);
      tint = hue + "/" + chroma;
    }
    const color =
      typeof s.color === "string" && new RegExp(a.hex).test(s.color.toLowerCase())
        ? s.color.toLowerCase()
        : "";
    const mode = s.theme === "light" || s.theme === "dark" ? (s.theme as string) : "";
    const dir =
      (s.dir === "ltr" || s.dir === "rtl") && s.dirLocale === root.lang ? (s.dir as string) : "";
    if (tint) base = "";
    const colors = base !== a.defaults.base || accent !== "" || tint !== "" || color !== "";
    const stale =
      shape !== a.defaults.shape ||
      radius !== a.defaults.radius ||
      variant !== a.defaults.variant ||
      ring ||
      flipped ||
      colors;

    const d = root.dataset;
    d.pvShape = shape;
    d.pvRadius = radius === a.defaults.radius ? "" : String(a.radii[radius]);
    d.pvVariant = variant;
    d.pvRing = ring ? "" : "off";
    d.pvDepth = depth && variant !== "bare" ? "" : "off";
    if (colors) d.pvColors = "";
    if (mode) d.pvMode = mode;
    if (dir) d.pvDir = dir;
    if (stale || mode || dir) d.pvApply = "";
    // What the server has to draw: the field variant, the focus ring and the depth. `want` is the stored look's
    // code, `data-pv-stale` says the page was drawn in another one (see `resolveServed`). The
    // look-keyed pages (look-cookie.ts) are drawn from the cookie, so keep it in step with the
    // storage for a reader whose cookie is missing or old.
    const want = variant + "." + (ring ? 1 : 0) + (flipped ? "." + (depth ? 1 : 0) : "");
    d.pvWant = want;
    if (want !== a.defaultCode) d.pvStale = "";
    const cm = document.cookie.match(new RegExp("(?:^|; )" + a.cookie + "=([^;]*)"));
    const have = cm ? cm[1] : "";
    const code = want === a.defaultCode ? "" : want;
    if (have !== code)
      document.cookie =
        a.cookie + "=" + code + "; path=/; samesite=lax; max-age=" + (code ? 31536000 : 0);
    // The look in words, for the line the stage shows while it waits.
    const words = [shape, variant];
    if (radius !== a.defaults.radius) words.push(radius);
    if (ring) words.push("ring");
    if (flipped) words.push(depth ? "depth" : "flat");
    const hue = accent || (tint || color ? "custom" : base !== a.defaults.base ? base : "");
    if (hue) words.push(hue);
    d.pvLook = words.join(", ");

    if (colors) {
      const choice = (tint || base) + ":" + (color || accent);
      const cached = JSON.parse(localStorage.getItem(a.themeKey) || "null") as {
        key?: string;
        css?: string;
      } | null;
      if (cached && cached.key === choice && typeof cached.css === "string") {
        const style = document.createElement("style");
        style.id = a.styleId;
        style.textContent = cached.css;
        document.head.appendChild(style);
      } else {
        // The sheet is generated by the page's own code, which is not here yet.
        d.pvSheet = "";
        d.pvStale = "";
      }
    }
  } catch {
    // Anything unreadable leaves the page as the server drew it.
  }
}

function patchLook() {
  try {
    const d = document.documentElement.dataset;
    if (d.pvApply === undefined) return;
    performance.mark("ok-look-applied");
    const nodes = document.querySelectorAll<HTMLElement>("[data-pv]");
    for (let i = 0; i < nodes.length; i++) {
      const el = nodes[i]!;
      const roles = (el.getAttribute("data-pv") || "").split(" ");
      for (let j = 0; j < roles.length; j++) {
        const role = roles[j];
        if (role === "shape" && d.pvShape) el.setAttribute("data-ok-shape", d.pvShape);
        else if (role === "variant" && d.pvVariant) {
          el.setAttribute("data-look-variant", d.pvVariant);
          if (d.pvDepth === "") el.setAttribute("data-look-depth", "");
          else el.removeAttribute("data-look-depth");
        } else if (role === "radius" && d.pvRadius) {
          el.style.setProperty("--ok-radius", d.pvRadius + "rem");
        } else if (role === "colors" && d.pvColors !== undefined)
          el.setAttribute("data-ok-colors", "");
        else if (role === "scope" && d.pvColors !== undefined) el.setAttribute("data-ok-scope", "");
        else if (role === "dir" && d.pvDir) el.setAttribute("dir", d.pvDir);
        else if (role === "mode" && d.pvMode) el.classList.add(d.pvMode);
        else if (role === "busy") el.setAttribute("aria-busy", "true");
        else if (role === "look" && d.pvLook) el.setAttribute("data-look", d.pvLook);
      }
    }
  } catch {
    // The page stays as drawn; React applies the look when it hydrates.
  }
}

// Runs at the top of a look-keyed page (`ServerLook`), which the server drew in `served`: the page is
// out of step with the stored look only when the two differ, or while the theme sheet is missing.
function resolveServed(served: string) {
  try {
    const d = document.documentElement.dataset;
    if (d.pvWant === undefined) return;
    if (d.pvWant === served && d.pvSheet === undefined) delete d.pvStale;
    else d.pvStale = "";
  } catch {
    // The page stays as it is.
  }
}

const args: InitArgs = {
  key: PREVIEW_KEY,
  themeKey: PREVIEW_THEME_CSS_KEY,
  styleId: PREVIEW_THEME_STYLE_ID,
  shapes: [...SHAPES],
  radii: RADIUS_REM,
  variants: [...FIELD_VARIANTS],
  bases: [...PREVIEW_BASES],
  accents: [...PREVIEW_ACCENTS],
  hex: HEX_COLOR.source,
  tint: { hue: TINT_MAX.hue, chroma: TINT_MAX.chroma },
  defaults: { ...DEFAULT_LOOK_NAMES },
  cookie: LOOK_COOKIE,
  defaultCode: DEFAULT_LOOK_CODE,
};

export const PREVIEW_HEAD_SCRIPT = `(${initLook.toString()})(${JSON.stringify(args)})`;
export const PREVIEW_BODY_SCRIPT = `(${patchLook.toString()})()`;

/** The script a look-keyed page starts with. */
export const servedScript = (look: LookCode) =>
  `(${resolveServed.toString()})(${JSON.stringify(look)})`;
