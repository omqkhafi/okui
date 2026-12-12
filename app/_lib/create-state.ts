// SPDX-License-Identifier: Apache-2.0
// The look the Create page builds, as one short code and as the address of the page. The code is
// what `shadcn init` takes as `--preset`, so it holds only the choices about how OKUI looks:
// variant, shape, radius, focus ring, depth, base and accent (a list color or one of your own). The color
// mode and the direction only change how the preview is shown, so they are not in it: they are
// view state, with the width, and live in the address beside the code (`?mode=dark&dir=rtl`). A
// code made before that split may still carry them; the preset module ignores them. Nothing here
// touches the browser, so the tests run it as it is.
import {
  INIT_COMMAND,
  decodePreset,
  encodePreset,
  extractCode,
  presetCommand,
  type PresetChoice,
} from "./preset-code";
import { PREVIEW_ACCENTS, PREVIEW_BASES } from "./preview-colors";
import { shuffled } from "./preview-presets";
import {
  DEFAULT_SETTINGS,
  HEX_COLOR,
  sanitizeSettings,
  type Dir,
  type PreviewSettings,
  type Shape,
} from "./preview-settings";

export type CreateLook = Pick<
  PreviewSettings,
  "variant" | "shape" | "radius" | "ring" | "depth" | "base" | "accent" | "tint" | "color"
>;

export const SHAPES: readonly Shape[] = ["sharp", "rounded", "pill"];

export function lookOf(settings: PreviewSettings): CreateLook {
  const { variant, shape, radius, ring, depth, base, accent, tint, color } = settings;
  return { variant, shape, radius, ring, depth, base, accent, tint, color };
}

export const DEFAULT_LOOK: CreateLook = lookOf(DEFAULT_SETTINGS);

// ---- The code -------------------------------------------------------------------------------

// The code is the preset module's (preset-code.ts): the same string the Preview settings sheet
// saves and `shadcn init` takes. This page only converts between its settings and that module's
// choice, so there is one format.

/** The look as a preset choice. The color mode and the direction are never in a code made here. */
export function toChoice(look: CreateLook): PresetChoice {
  return { ...look, theme: null, dir: null };
}

export const encodeLook = (look: CreateLook): string => encodePreset(toChoice(look));

/**
 * A code as the look it stands for, or `null` when it is not a valid code. A code made before the
 * split may carry a color mode or a direction: the preset module ignores them, so they are not in
 * the look, and a link that wants them says so in `?mode=` and `?dir=`.
 */
export function decodeLook(code: string): CreateLook | null {
  const result = decodePreset(code);
  if (!result.ok) return null;
  const { theme: _mode, dir: _dir, ...rest } = result.choice;
  return cleanLook({ ...rest } as Partial<PreviewSettings>);
}

export const DEFAULT_CODE = encodeLook(DEFAULT_LOOK);

/** The command that starts a project with the look. */
export const initCommand = (code: string, run?: string) =>
  run ? presetCommand(code).replace(INIT_COMMAND, `${run} init`) : presetCommand(code);

// ---- The address ----------------------------------------------------------------------------

export const DEVICES = ["desktop", "tablet", "mobile"] as const;
export type Device = (typeof DEVICES)[number];

/** The screens the preview can show. The first is the one it opens on. */
export const SCENES = ["dashboard", "settings", "signin", "inbox", "billing"] as const;
export type Scene = (typeof SCENES)[number];
export const DEFAULT_SCENE: Scene = "dashboard";

/** The color mode of the preview: `null` follows the page. */
export type Mode = "light" | "dark";

/** How the preview is shown, which is not part of the preset. `dir: null` is the page's own. */
export type PreviewView = {
  mode: Mode | null;
  dir: Dir | null;
  device: Device;
  /** Left out, it is the first scene. */
  scene?: Scene;
};

export type CreateView = PreviewView & { look: CreateLook };

/** The query of the page: the preset code, then the view. A default is left out. */
export function viewToQuery({ look, mode, dir, device, scene }: CreateView): string {
  const params = new URLSearchParams();
  const code = encodeLook(look);
  if (code !== DEFAULT_CODE) params.set("preset", code);
  if (scene && scene !== DEFAULT_SCENE) params.set("scene", scene);
  if (mode) params.set("mode", mode);
  if (dir) params.set("dir", dir);
  if (device !== "desktop") params.set("device", device);
  const text = params.toString();
  return text ? `?${text}` : "";
}

// The theme generator's own query (`?base=zinc&accent=custom&color=e11d48`), so a link made before
// Create existed still opens the look it was made for. The rest of the look is as it is stored.
function legacyLook(params: URLSearchParams): Partial<CreateLook> | null {
  const base = params.get("base");
  const accent = params.get("accent");
  if (!base && !accent) return null;
  const look: Partial<CreateLook> = {
    base: DEFAULT_SETTINGS.base,
    tint: null,
    accent: null,
    color: null,
  };
  if (base === "custom") {
    const tint = sanitizeSettings({
      tint: { hue: Number(params.get("hue")), chroma: Number(params.get("tint")) },
    }).tint;
    if (tint) look.tint = tint;
  } else if (PREVIEW_BASES.includes(base as never)) look.base = base as CreateLook["base"];
  if (accent === "custom") {
    let hex = (params.get("color") ?? "").toLowerCase();
    if (hex.length === 3) hex = [...hex].map((ch) => ch + ch).join("");
    const color = `#${hex}`;
    if (HEX_COLOR.test(color)) look.color = color;
  } else if (PREVIEW_ACCENTS.includes(accent as never))
    look.accent = accent as CreateLook["accent"];
  return look;
}

/** What a query holds. Anything missing or not valid is left out, so a broken link still opens the page. */
export function queryToView(search: string): {
  look?: Partial<CreateLook>;
  /** Present when the query decided it: `null` follows the page. */
  mode?: Mode | null;
  /** Present when the query decided it: `null` is the page's own direction. */
  dir?: Dir | null;
  device?: Device;
  scene?: Scene;
} {
  const params = new URLSearchParams(search);
  const view: ReturnType<typeof queryToView> = {};
  const raw = params.get("preset");
  const decoded = raw ? decodeLook(extractCode(raw) ?? raw) : null;
  if (decoded) {
    view.look = decoded;
  } else {
    const legacy = legacyLook(params);
    if (legacy) view.look = legacy;
  }
  const mode = params.get("mode");
  if (mode === "light" || mode === "dark") view.mode = mode;
  const dir = params.get("dir");
  if (dir === "ltr" || dir === "rtl") view.dir = dir;
  const device = params.get("device");
  if (DEVICES.includes(device as Device)) view.device = device as Device;
  const scene = params.get("scene");
  if (SCENES.includes(scene as Scene)) view.scene = scene as Scene;
  return view;
}

// ---- Shuffle --------------------------------------------------------------------------------

/**
 * A random look: the color mode and the direction are not part of it. Under Sharp the stored radius stays too, so
 * nothing changes that cannot be seen; it comes back with the shape chosen next.
 */
export function shuffleLook(random: () => number = Math.random): Partial<CreateLook> {
  const look = shuffled(random);
  if (look.shape !== "sharp") return look;
  const { radius: _kept, ...rest } = look;
  return rest;
}

/** A look as it was stored: every field checked, so what the page shows is always valid. */
export const cleanLook = (value: Partial<PreviewSettings>): CreateLook =>
  lookOf(sanitizeSettings(value));
