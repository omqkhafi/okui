// SPDX-License-Identifier: Apache-2.0
"use client";

import { DIRECTION, type Locale } from "../../_lib/locale";
import { usePreviewSettings } from "../../_lib/preview-settings";
import type { SceneLang } from "./wall/scene";

/** The language and direction the home page draws: the preview direction, or the page's own. */
export function useHomeLang(locale: Locale): { lang: SceneLang; dir: "ltr" | "rtl" } {
  const settings = usePreviewSettings();
  const lang: SceneLang = (settings.dir ?? DIRECTION[locale]) === "rtl" ? "ar" : "en";
  return { lang, dir: lang === "ar" ? "rtl" : "ltr" };
}
