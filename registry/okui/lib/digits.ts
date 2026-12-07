// SPDX-License-Identifier: Apache-2.0

const EASTERN = /[٠-٩۰-۹]/g;
const TYPING = new Set(["insertText", "insertFromPaste", "insertReplacementText"]);

/** Arabic-Indic (٠-٩) and Persian (۰-۹) digits as Western digits. Every digit is one code unit,
 * so the text keeps its length and a caret keeps its place. */
export function toWesternDigits(text: string): string {
  return text.replace(EASTERN, (digit) => {
    const code = digit.charCodeAt(0);
    return String(code - (code >= 0x06f0 ? 0x06f0 : 0x0660));
  });
}

const hasEastern = (text: string) => toWesternDigits(text) !== text;

// Typing and pasting are changed before they reach the field, as the browser's own insertion, so
// undo, the caret and the input event are the ordinary ones. Whatever comes in another way (a
// drop, an input method, autofill) is converted after the fact, with the selection put back.
function onBeforeInput(event: InputEvent) {
  if (event.isComposing || !TYPING.has(event.inputType)) return;
  const text = event.data ?? event.dataTransfer?.getData("text/plain") ?? "";
  if (!hasEastern(text)) return;
  event.preventDefault();
  document.execCommand("insertText", false, toWesternDigits(text));
}

function onInput(event: Event) {
  const control = event.currentTarget as HTMLInputElement;
  if ((event as InputEvent).isComposing || !hasEastern(control.value)) return;
  const { selectionStart, selectionEnd, selectionDirection } = control;
  // The native setter, so the framework sees a real change and the input event reports it.
  Object.getOwnPropertyDescriptor(HTMLInputElement.prototype, "value")?.set?.call(
    control,
    toWesternDigits(control.value),
  );
  if (selectionStart !== null && selectionEnd !== null) {
    control.setSelectionRange(selectionStart, selectionEnd, selectionDirection ?? undefined);
  }
  control.dispatchEvent(new Event("input", { bubbles: true }));
}

/** A ref callback that makes a text field keep Western digits. */
export function normalizeDigitsRef(control: HTMLInputElement | null) {
  if (!control) return;
  control.addEventListener("beforeinput", onBeforeInput);
  control.addEventListener("input", onInput);
  return () => {
    control.removeEventListener("beforeinput", onBeforeInput);
    control.removeEventListener("input", onInput);
  };
}
