// SPDX-License-Identifier: Apache-2.0
// The OKUI preset code: the look chosen in the Preview settings sheet (variant, shape, radius, focus
// ring, depth, base color, accent color) as a short, versioned string that can be saved, shared and applied
// to a project with `shadcn init`. The color mode and the direction are controls of the sheet, not
// part of a look: a new code never carries them, and the first version's digits for them stay in
// the format, read and ignored, so every code made before still decodes.
//
// The shadcn CLI cannot take it bare: `--preset` accepts a named shadcn preset, a shadcn code (its own
// encoding, resolved at ui.shadcn.com) or a URL. So the code travels in the path of a registry item,
// `/r/preset/<code>.json` (app/r/preset/[code]/route.ts), and the command passes that URL.
//
// Format, version 1: `1` and then, in base 36, the choices as one number in a mixed radix (the order
// and the options of V1 below), then the two optional parts a custom color adds, then one check
// character. A preset of the library's own palettes is six characters: `10003k` is the default. The
// tables are frozen: an option added later is a new version, so a code made today decodes the same
// for good. tests/unit/preset-code.test.ts holds them equal to what the sheet offers today.
//
// There was a `pill` shape, third in the shape table. Its digit now means the rounded shape at the
// `max` radius: what it asked for. So a new look needs no new version, and an old pill code still
// decodes. Under sharp, which draws no radius, `max` is written as `xlarge`.
//
// Version 2 adds depth. It is version 1 with `2` in front, and says that the depth is the opposite of
// the variant's own as it was when the version was made: only soft had depth, so a v2 soft code is
// depth off and a v2 bare code is depth on. That rule is frozen (V2_OWN_DEPTH below) and no longer
// written: the flat style gave no variant a depth of its own, so `hasOwnDepth` cannot say what a v2
// code meant. Version 3 says the depth is on. A look without depth is version 1, so no earlier code
// changes.
import { DEFAULT_LOOK } from "../../registry/okui/lib/look";
import { hasOwnDepth } from "../../registry/okui/lib/look-maps";
import { SITE_URL } from "./site";

export const PRESET_VERSION = 1;
/** Frozen: the codes of this version flip the depth the variants had before the flat style. */
export const OPPOSITE_DEPTH_VERSION = 2;
/** The version of a code whose depth is on. */
export const DEPTH_VERSION = 3;

/** What version 2 meant by a variant's own depth, when only soft had one. Never changes. */
const V2_OWN_DEPTH = (variant: string): boolean => variant === "soft";

export type PresetShape = "rounded" | "sharp";
export type PresetRadius = "small" | "medium" | "large" | "xlarge" | "max";
export type PresetVariant = "soft" | "bare";

/**
 * One look. Every key is also a key of the Preview settings, so a settings object is a look. The
 * color mode and the direction are controls of the Preview settings and not part of a look.
 */
export type PresetLook = {
  shape: PresetShape;
  radius: PresetRadius;
  variant: PresetVariant;
  ring: boolean;
  /** `null` takes the variant's own: only soft has depth. */
  depth: boolean | null;
  base: string;
  /** `null` takes the base's own accent. */
  accent: string | null;
  /** A tint of your own for the grays. It replaces `base`. */
  tint: { hue: number; chroma: number } | null;
  /** An accent of your own, `#rrggbb`. It replaces `accent`. */
  color: string | null;
};

/**
 * What a code decodes to: a look, and the two keys the first version also held. They are always
 * `null` now (an older code that carries a color mode or a direction has them ignored), and stay so
 * that code written against the first shape still compiles.
 */
export type PresetChoice = PresetLook & { theme: null; dir: null };

// The frozen tables of version 1. Order is the code, so none may be reordered or removed.
export const V1 = {
  shape: ["rounded", "sharp", "pill"],
  radius: ["small", "medium", "large", "xlarge"],
  variant: ["outline", "soft", "bare"],
  ring: [false, true],
  // Kept for the mixed radix: a code of the first version holds a digit for each, which is read and
  // ignored. A code made now always has 0 in both places.
  theme: [null, "light", "dark"],
  dir: [null, "ltr", "rtl"],
  base: ["neutral", "stone", "zinc", "slate", "gray", "mauve", "olive", "mist", "taupe"],
  accent: [
    null,
    "red",
    "orange",
    "amber",
    "yellow",
    "lime",
    "green",
    "emerald",
    "teal",
    "cyan",
    "sky",
    "blue",
    "indigo",
    "violet",
    "purple",
    "fuchsia",
    "pink",
    "rose",
  ],
} as const;

const RADIX = { alphabet: "0123456789abcdefghijklmnopqrstuvwxyz", base: 36 } as const;
// A custom base is one option past the palettes, a custom accent one past the accents.
const CUSTOM_BASE = V1.base.length;
// The shape digit that once said `pill`.
const MAX_SHAPE = V1.shape.indexOf("pill");
const CUSTOM_ACCENT = V1.accent.length;
// The variant digit that once said `outline`, a style that is gone: it reads as `soft`.
const variantOf = (digit: number): PresetVariant => {
  const name = V1.variant[digit]!;
  return name === "outline" ? "soft" : name;
};
const HUE_STEPS = 361;
const CHROMA_STEPS = 41; // 0 to 0.04 in thousandths
const TINT_STEPS = HUE_STEPS * CHROMA_STEPS;
const CORE_LENGTH = 4;
const TINT_LENGTH = 3;
const COLOR_LENGTH = 5;
const COLOR_MAX = 0xffffff;

// Least significant first.
const CORE_RADICES = [
  V1.shape.length,
  V1.radius.length,
  V1.variant.length,
  V1.ring.length,
  V1.theme.length,
  V1.dir.length,
  V1.base.length + 1,
  V1.accent.length + 1,
] as const;
const CORE_TOTAL = CORE_RADICES.reduce((total, radix) => total * radix, 1);

export const DEFAULT_PRESET: PresetChoice = {
  shape: "rounded",
  radius: "medium",
  variant: DEFAULT_LOOK.variant as PresetVariant,
  ring: DEFAULT_LOOK.focusRing,
  depth: null,
  theme: null,
  dir: null,
  base: "neutral",
  accent: null,
  tint: null,
  color: null,
};

// Each weight shares no factor with 36, so a changed character always changes the check: any single
// wrong character is caught.
const WEIGHTS = [5, 7, 11, 13, 17, 19, 23, 25, 29, 31, 35, 41, 43, 47, 49] as const;

const toDigits = (value: number, length: number) =>
  value.toString(RADIX.base).padStart(length, "0");

/** The check character of a code without it. Exported for the tests that make codes by hand. */
export function checkChar(body: string): string {
  let sum = 0;
  for (let i = 0; i < body.length; i++) sum += RADIX.alphabet.indexOf(body[i]!) * WEIGHTS[i]!;
  return RADIX.alphabet[sum % RADIX.base]!;
}

const index = (table: readonly unknown[], value: unknown) => {
  const at = table.indexOf(value);
  return at === -1 ? 0 : at;
};

/** The code of a look. Anything out of range falls back to the default of that choice. */
export function encodePreset(choice: PresetLook): string {
  const baseIndex = choice.tint ? CUSTOM_BASE : index(V1.base, choice.base);
  const accentIndex = choice.color ? CUSTOM_ACCENT : index(V1.accent, choice.accent);
  const max = choice.radius === "max";
  const digits = [
    max && choice.shape !== "sharp" ? MAX_SHAPE : index(V1.shape, choice.shape),
    index(V1.radius, max ? (choice.shape === "sharp" ? "xlarge" : "medium") : choice.radius),
    index(V1.variant, choice.variant),
    index(V1.ring, choice.ring),
    0, // color mode: not part of a preset
    0, // direction: not part of a preset
    baseIndex,
    accentIndex,
  ];
  let core = 0;
  for (let i = digits.length - 1; i >= 0; i--) core = core * CORE_RADICES[i]! + digits[i]!;
  const own = hasOwnDepth(V1.variant[index(V1.variant, choice.variant)]!);
  const version = choice.depth === true && !own ? DEPTH_VERSION : PRESET_VERSION;
  let body = `${version}${toDigits(core, CORE_LENGTH)}`;
  if (choice.tint) {
    const hue = Math.min(Math.max(Math.round(choice.tint.hue), 0), 360);
    const chroma = Math.min(Math.max(Math.round(choice.tint.chroma * 1000), 0), 40);
    body += toDigits(hue * CHROMA_STEPS + chroma, TINT_LENGTH);
  }
  if (choice.color) {
    body += toDigits(Number.parseInt(choice.color.replace("#", ""), 16) || 0, COLOR_LENGTH);
  }
  return body + checkChar(body);
}

export type DecodeResult = { ok: true; choice: PresetChoice } | { ok: false; error: string };

const fail = (error: string): DecodeResult => ({ ok: false, error });
const MAX_CODE_LENGTH = CORE_LENGTH + TINT_LENGTH + COLOR_LENGTH + 2;

/** A code back into a look, or the reason it is not one. Nothing is guessed. */
export function decodePreset(input: string): DecodeResult {
  const code = input.trim().toLowerCase();
  if (code.length < 1 + CORE_LENGTH + 1 || code.length > MAX_CODE_LENGTH) {
    return fail("not an OKUI preset code");
  }
  if (!/^[0-9a-z]+$/.test(code)) return fail("not an OKUI preset code");
  const version = Number(code[0]);
  if (![PRESET_VERSION, OPPOSITE_DEPTH_VERSION, DEPTH_VERSION].includes(version)) {
    return fail(`unsupported preset version "${code[0]}"`);
  }
  const body = code.slice(0, -1);
  if (checkChar(body) !== code.at(-1)) return fail("the check character does not match");

  const value = (text: string) => Number.parseInt(text, RADIX.base);
  let at = 1;
  let core = value(body.slice(at, at + CORE_LENGTH));
  at += CORE_LENGTH;
  if (core >= CORE_TOTAL) return fail("the choices are out of range");
  const digits: number[] = [];
  for (const radix of CORE_RADICES) {
    digits.push(core % radix);
    core = Math.floor(core / radix);
  }
  // The color mode and the direction digits of an older code are read past and ignored.
  const [shape, radius, variant, ring, , , baseIndex, accentIndex] = digits as [
    number,
    number,
    number,
    number,
    number,
    number,
    number,
    number,
  ];

  let tint: PresetChoice["tint"] = null;
  if (baseIndex === CUSTOM_BASE) {
    const packed = value(body.slice(at, at + TINT_LENGTH));
    at += TINT_LENGTH;
    if (!(packed < TINT_STEPS)) return fail("the tint is out of range");
    tint = { hue: Math.floor(packed / CHROMA_STEPS), chroma: (packed % CHROMA_STEPS) / 1000 };
  }
  let color: string | null = null;
  if (accentIndex === CUSTOM_ACCENT) {
    const packed = value(body.slice(at, at + COLOR_LENGTH));
    at += COLOR_LENGTH;
    if (!(packed <= COLOR_MAX)) return fail("the color is out of range");
    color = `#${packed.toString(16).padStart(6, "0")}`;
  }
  if (at !== body.length) return fail("not an OKUI preset code");

  return {
    ok: true,
    choice: {
      shape: shape === MAX_SHAPE ? "rounded" : (V1.shape[shape] as PresetShape),
      radius: shape === MAX_SHAPE ? "max" : V1.radius[radius]!,
      variant: variantOf(variant),
      ring: V1.ring[ring]!,
      depth:
        version === DEPTH_VERSION
          ? true
          : version === OPPOSITE_DEPTH_VERSION
            ? !V2_OWN_DEPTH(variantOf(variant))
            : null,
      theme: null,
      dir: null,
      base: tint ? DEFAULT_PRESET.base : V1.base[baseIndex]!,
      accent: color ? null : V1.accent[accentIndex]!,
      tint,
      color,
    },
  };
}

/** Whether two looks are the same look. */
export function samePreset(a: PresetLook, b: PresetLook): boolean {
  return encodePreset(a) === encodePreset(b);
}

// The command ---------------------------------------------------------------------------------

/** Where the item of a code is served. `base` is the site, unless a test serves it elsewhere. */
export function presetUrl(code: string, base: string = SITE_URL): string {
  return `${base}/r/preset/${code}.json`;
}

/** The static item of the default preset, for a project that wants no choices of its own. */
export const INIT_URL = `${SITE_URL}/r/init.json`;

export const INIT_COMMAND = "bunx --bun shadcn@latest init";

/** The command that applies a look to a project: `init` with the URL of the code as its preset. */
export function presetCommand(code: string): string {
  return `${INIT_COMMAND} --preset ${presetUrl(code)}`;
}

/**
 * The code in whatever a reader pastes: the code itself, the item URL, or the whole command. Returns
 * the lowercase code if there is one, else `null`; whether it is valid is `decodePreset`'s answer.
 */
export function extractCode(text: string): string | null {
  const trimmed = text.trim();
  const fromUrl = /\/r\/preset\/([0-9a-z]+)(?:\.json)?(?:[?#]\S*)?(?:\s|$)/i.exec(trimmed);
  if (fromUrl) return fromUrl[1]!.toLowerCase();
  return /^[0-9a-z]+$/i.test(trimmed) ? trimmed.toLowerCase() : null;
}
