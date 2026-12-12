// SPDX-License-Identifier: Apache-2.0
import type { Locale } from "./locale";
import { siteMessages } from "./messages";

/** The look placeholder inside a step; the stage replaces it with the stored look's words. */
export const LOOK_TOKEN = "{look}";

/** The sentences the stage rolls through while a stored look waits for hydration. */
export function loadingSteps(locale: Locale, name: string): string[] {
  return siteMessages[locale].loadingSteps.map((step) => step.replace("{name}", name));
}
