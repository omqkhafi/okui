// SPDX-License-Identifier: Apache-2.0
import { hasOwnDepth } from "../../registry/okui/lib/look-maps";
import { DEFAULT_LOOK_NAMES, FIELD_VARIANTS } from "./preview-options";

// The part of the stored look that changes what the server renders. Shape, radius and colors are CSS
// (a variable or an attribute on an ancestor), but the field variant, the focus ring and the depth
// reach every component as a class string chosen in JavaScript, so the HTML has to be drawn with them. They are
// kept in a first-party cookie next to localStorage, and `proxy.ts` answers a page request that
// carries one with the same page prerendered in that look (`/en/~soft-1/docs/...`, see
// `splitLookSlug`). No cookie, or the default look, is the canonical page exactly as it is.

export const LOOK_COOKIE = "ok-look";
type Flag = "0" | "1";
type Ringed = `${(typeof FIELD_VARIANTS)[number]}.${Flag}`;
/** `variant.ring`, and `.depth` only when the depth is not the variant's own. */
export type LookCode = Ringed | `${Ringed}.${Flag}`;
export const DEFAULT_LOOK_CODE = `${DEFAULT_LOOK_NAMES.variant}.0` as const;

const CODE = new RegExp(`^(${FIELD_VARIANTS.join("|")})\\.[01](?:\\.([01]))?$`);
// The depth a variant has by itself, as a code writes it.
const ownDepth = (variant: string) => (hasOwnDepth(variant) ? "1" : "0");

/** A cookie value as a look code, or `null` for anything else, including the default look. */
export function parseLookCode(value: string | null | undefined): LookCode | null {
  const match = value && value !== DEFAULT_LOOK_CODE ? CODE.exec(value) : null;
  // One look, one code: a depth that is the variant's own is not written.
  if (!match || match[2] === ownDepth(match[1]!)) return null;
  return value as LookCode;
}

/** The path segment a look-keyed page lives under: `soft.1` is `~soft-1`. */
export const lookSegment = (code: LookCode) => `~${code.replaceAll(".", "-")}`;

/** The look a path segment names and the path without it. */
export function splitLookSlug(slug: string[]): { look: LookCode | null; slug: string[] } {
  const first = slug[0];
  if (first?.startsWith("~")) {
    const look = parseLookCode(first.slice(1).replaceAll("-", "."));
    if (look) return { look, slug: slug.slice(1) };
  }
  return { look: null, slug };
}

/** The look in a Cookie request header. */
export function lookFromCookieHeader(header: string | null): LookCode | null {
  for (const part of (header ?? "").split(";")) {
    const [name, ...rest] = part.trim().split("=");
    if (name === LOOK_COOKIE) return parseLookCode(rest.join("="));
  }
  return null;
}

/** The cookie for a look, in `document.cookie` form: a year, or removed for the default look. */
export function lookCookie(variant: string, ring: boolean, depth: boolean | null = null): string {
  const flag = depth === null ? ownDepth(variant) : depth ? "1" : "0";
  const code = `${variant}.${ring ? 1 : 0}${flag === ownDepth(variant) ? "" : `.${flag}`}`;
  const base = `${LOOK_COOKIE}=${code}; path=/; samesite=lax`;
  return code === DEFAULT_LOOK_CODE
    ? `${LOOK_COOKIE}=; path=/; samesite=lax; max-age=0`
    : `${base}; max-age=31536000`;
}
