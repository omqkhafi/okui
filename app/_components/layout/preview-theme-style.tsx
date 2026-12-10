// SPDX-License-Identifier: Apache-2.0
"use client";

import { hasCustomColors, usePreviewSettings } from "../../_lib/preview-settings";
import { usePreviewThemeCss } from "../../_lib/preview-theme";

// Writes the theme the settings sheet chose as one stylesheet. Every canvas that carries
// `data-ok-colors` reads it, so the examples change and the page around them does not.
export function PreviewThemeStyle() {
  const settings = usePreviewSettings();
  const css = usePreviewThemeCss(settings.base, settings.accent);
  if (!hasCustomColors(settings) || !css) return null;
  return <style>{css}</style>;
}
