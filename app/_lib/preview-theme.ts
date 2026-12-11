// SPDX-License-Identifier: Apache-2.0
import { useEffect, useSyncExternalStore } from "react";

import type { PreviewAccent, PreviewBase } from "./preview-settings";

// The theme the live examples wear, as CSS scoped to a canvas that carries `data-ok-colors`. The
// generator and Tailwind's color table are large, so they load on the first choice of a color and
// not with the page; the result is cached per choice.
const cache = new Map<string, string>();
const pending = new Set<string>();
const listeners = new Set<() => void>();

function keyOf(base: PreviewBase, accent: PreviewAccent | null) {
  return `${base}:${accent ?? ""}`;
}

async function build(base: PreviewBase, accent: PreviewAccent | null) {
  const { generateTheme, THEME_TOKENS } = await import("./theme-gen");
  const theme = generateTheme({
    base: { kind: "palette", name: base },
    accent: accent ? { kind: "palette", name: accent } : { kind: "base" },
  });
  const block = (tokens: Record<string, string>) =>
    [
      "--ok-ring-color:var(--ring);",
      ...THEME_TOKENS.filter((name) => tokens[name] !== undefined).map(
        (name) => `--${name}:${tokens[name]};`,
      ),
    ].join("");
  // A canvas, or the box the home page puts around itself to wear the theme as a whole.
  const at = ":is(.stage-canvas, .site-look)[data-ok-colors]";
  // Light by default, dark under a dark page or a canvas forced dark, and light again where the
  // canvas is forced light inside a dark page: the last rule wins on equal specificity.
  return [
    `${at}{${block(theme.light)}}`,
    `.dark ${at},${at}.dark{${block(theme.dark)}}`,
    `${at}.light{${block(theme.light)}}`,
  ].join("\n");
}

/** The CSS for a choice, or `undefined` while it loads. */
export function usePreviewThemeCss(base: PreviewBase, accent: PreviewAccent | null) {
  const key = keyOf(base, accent);
  useEffect(() => {
    if (cache.has(key) || pending.has(key)) return;
    pending.add(key);
    void build(base, accent).then((css) => {
      cache.set(key, css);
      pending.delete(key);
      for (const listener of listeners) listener();
    });
  }, [key, base, accent]);
  return useSyncExternalStore(
    (listener) => {
      listeners.add(listener);
      return () => listeners.delete(listener);
    },
    () => cache.get(key),
    () => undefined,
  );
}
