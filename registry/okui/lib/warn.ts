// SPDX-License-Identifier: Apache-2.0
import { resolveMessages, type MessageKey } from "@/lib/okui/messages";

const warned = new Set<MessageKey>();

/** Warns once per message, in development builds only, in the language of the page. */
export function warnOnce(key: MessageKey) {
  if (process.env.NODE_ENV === "production" || warned.has(key)) return;
  warned.add(key);
  console.warn(`[okui] ${resolveMessages(document.documentElement.lang)[key]}`);
}

/**
 * A ref callback for a text control: warns in development when the control has no accessible
 * name, that is no aria-label, no aria-labelledby and no label pointing at it. A Field supplies a
 * label, so inside one this stays quiet. Refs attach after the whole tree is committed, so a
 * label that renders next to the control counts.
 */
export function warnWhenUnnamed(control: HTMLInputElement | HTMLTextAreaElement | null) {
  if (!control) return;
  const named =
    control.hasAttribute("aria-label") ||
    control.hasAttribute("aria-labelledby") ||
    (control.labels?.length ?? 0) > 0;
  if (!named) warnOnce("controlNeedsLabel");
}
