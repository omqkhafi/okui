// SPDX-License-Identifier: Apache-2.0
"use client";

import { useEffect } from "react";

import { PREVIEW_THEME_CSS_KEY, PREVIEW_THEME_STYLE_ID } from "../../_lib/preview-init";
import { hasCustomColors, usePreviewSettings } from "../../_lib/preview-settings";
import { lookKey, usePreviewThemeCss } from "../../_lib/preview-theme";

// Writes the theme the settings sheet chose as one stylesheet. Every canvas that carries
// `data-ok-colors` reads it, so the examples change and the page around them does not.
export function PreviewThemeStyle() {
  const settings = usePreviewSettings();
  const css = usePreviewThemeCss(settings);
  const key = lookKey(settings);
  // The generated sheet is kept for the next visit: the head script puts it back before first
  // paint (preview-init.ts), so the generator does not have to load first. The copy the script
  // put in is dropped once this one is on the page.
  useEffect(() => {
    if (!css || !hasCustomColors(settings)) return;
    document.getElementById(PREVIEW_THEME_STYLE_ID)?.remove();
    try {
      localStorage.setItem(PREVIEW_THEME_CSS_KEY, JSON.stringify({ key, css }));
    } catch {
      // Storage can be blocked; the sheet is then generated again next time.
    }
  }, [css, key, settings]);
  if (!hasCustomColors(settings) || !css) return null;
  return <style>{css}</style>;
}
