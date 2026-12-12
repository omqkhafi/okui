// SPDX-License-Identifier: Apache-2.0
import { useEffect, useSyncExternalStore } from "react";

import type { CustomTint, PreviewAccent, PreviewBase } from "./preview-settings";

/** The colors of a look: a list base or a tint of the reader's own, a list accent or a hex. */
export type LookColors = {
  base: PreviewBase;
  accent: PreviewAccent | null;
  tint?: CustomTint | null;
  color?: string | null;
};

// The theme the live examples wear, as CSS scoped to a canvas that carries `data-ok-colors`. The
// generator and Tailwind's color table are large, so they load on the first choice of a color and
// not with the page; the result is cached per choice.
const cache = new Map<string, { css: string; adjusted: boolean }>();
const pending = new Set<string>();
const listeners = new Set<() => void>();

/** The choice as a cache key. `preview-init.ts` builds the same text from the stored settings. */
export function lookKey({ base, accent, tint, color }: LookColors) {
  const own = tint ? `${tint.hue}/${tint.chroma}` : base;
  return `${own}:${color ?? accent ?? ""}`;
}

async function build({ base, accent, tint, color }: LookColors) {
  const { generateTheme, THEME_TOKENS } = await import("./theme-gen");
  const theme = generateTheme({
    base: tint ? { kind: "tint", ...tint } : { kind: "palette", name: base },
    accent: color
      ? { kind: "custom", color }
      : accent
        ? { kind: "palette", name: accent }
        : { kind: "base" },
  });
  const block = (tokens: Record<string, string>) =>
    [
      "--ok-ring-color:var(--ring);",
      ...THEME_TOKENS.filter((name) => tokens[name] !== undefined).map(
        (name) => `--${name}:${tokens[name]};`,
      ),
    ].join("");
  // A canvas, or the box the home page puts around itself to wear the theme as a whole.
  const at = ":is(.stage-canvas, .create-canvas, .site-look)[data-ok-colors]";
  // Light by default, dark under a dark page or a canvas forced dark, and light again where the
  // canvas is forced light inside a dark page: the last rule wins on equal specificity.
  const css = [
    `${at}{${block(theme.light)}}`,
    `.dark ${at},${at}.dark{${block(theme.dark)}}`,
    `${at}.light{${block(theme.light)}}`,
  ].join("\n");
  return { css, adjusted: theme.adjusted };
}

/** The CSS for a choice and whether the generator had to move a color to keep its contrast, or `undefined` while it loads. */
export function usePreviewTheme(colors: LookColors) {
  const key = lookKey(colors);
  const { base, accent, tint, color } = colors;
  useEffect(() => {
    if (cache.has(key) || pending.has(key)) return;
    pending.add(key);
    void build({ base, accent, tint, color }).then((built) => {
      cache.set(key, built);
      pending.delete(key);
      for (const listener of listeners) listener();
    });
  }, [key, base, accent, tint, color]);
  return useSyncExternalStore(
    (listener) => {
      listeners.add(listener);
      return () => listeners.delete(listener);
    },
    () => cache.get(key),
    () => undefined,
  );
}

/** The CSS for a choice, or `undefined` while it loads. */
export function usePreviewThemeCss(colors: LookColors) {
  return usePreviewTheme(colors)?.css;
}
