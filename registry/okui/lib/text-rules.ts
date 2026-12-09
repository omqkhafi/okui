// SPDX-License-Identifier: Apache-2.0
"use client";

import { useMemo } from "react";

import { toNumerals, type Numerals } from "@/lib/okui/digits";

/** The writing systems `script` can limit letters to. */
export type Script = "arabic" | "latin" | "cyrillic" | "greek" | "hebrew" | "han";
/** Which kinds of character a field takes. `any` takes all of them. */
export type Characters = "any" | "letters" | "digits" | "alphanumeric";

export type TextRules = {
  characters?: Characters;
  /** `true` takes every symbol, punctuation mark and space; a string takes only those characters. */
  symbols?: boolean | string;
  /** Limits letters to one writing system or to several. Digits and symbols are not letters. */
  script?: Script | Script[];
  /** Writes every digit typed or pasted in this numeral system. */
  numerals?: Numerals;
};

const NAME: Record<Script, string> = {
  arabic: "Arabic",
  latin: "Latin",
  cyrillic: "Cyrillic",
  greek: "Greek",
  hebrew: "Hebrew",
  han: "Han",
};

const DIGIT = /\p{Nd}/u;
const MARK = /\p{M}/u;
// Marks and joiners (a diacritic, the zero-width non-joiner of Persian) belong to the letters.
const LETTER = /[\p{L}\p{M}\p{Cf}]/u;
const FORMAT = /\p{Cf}/u;
const INHERITED = /\p{scx=Inherited}/u;

type Resolved = {
  letters: boolean;
  digits: boolean;
  symbols: boolean | string;
  scripts?: RegExp[];
};

function resolve({ characters = "any", symbols, script }: TextRules): Resolved {
  const scripts = script === undefined ? [] : Array.isArray(script) ? script : [script];
  return {
    letters: characters !== "digits",
    digits: characters !== "letters",
    symbols: symbols ?? characters === "any",
    scripts: scripts.length
      ? scripts.map((name) => new RegExp(`\\p{scx=${NAME[name]}}`, "u"))
      : undefined,
  };
}

const takes = (rules: Resolved, char: string): boolean => {
  if (DIGIT.test(char)) return rules.digits;
  if (LETTER.test(char)) {
    if (!rules.letters) return false;
    if (!rules.scripts || FORMAT.test(char)) return true;
    // A combining mark with no script of its own goes with the letter it follows.
    return rules.scripts.some((own) => own.test(char)) || (MARK.test(char) && INHERITED.test(char));
  }
  return (
    rules.symbols === true || (typeof rules.symbols === "string" && rules.symbols.includes(char))
  );
};

/** Whether the rules can change a text at all. */
export function hasTextRules(rules: TextRules): boolean {
  const resolved = resolve(rules);
  const open =
    resolved.letters && resolved.digits && resolved.symbols === true && !resolved.scripts;
  return !open || rules.numerals !== undefined;
}

/** The text as the rules take it: digits written in the numeral system, then every character the
 * rules do not take removed. */
export function applyTextRules(text: string, rules: TextRules): string {
  const written = rules.numerals ? toNumerals(text, rules.numerals) : text;
  const resolved = resolve(rules);
  const open =
    resolved.letters && resolved.digits && resolved.symbols === true && !resolved.scripts;
  return open
    ? written
    : Array.from(written)
        .filter((char) => takes(resolved, char))
        .join("");
}

const TYPING = new Set(["insertText", "insertFromPaste", "insertReplacementText"]);

// Typing and pasting are changed before they reach the field, as the browser's own insertion, so
// undo, the caret and the input event are the ordinary ones. Whatever comes in another way (a
// drop, an input method, autofill) is fixed after the fact, with the selection put back.
function attach(control: HTMLInputElement, rules: TextRules) {
  const onBeforeInput = (event: InputEvent) => {
    if (event.isComposing || !TYPING.has(event.inputType)) return;
    const text = event.data ?? event.dataTransfer?.getData("text/plain") ?? "";
    const next = applyTextRules(text, rules);
    if (next === text) return;
    event.preventDefault();
    if (next) document.execCommand("insertText", false, next);
  };
  const fix = () => {
    const value = control.value;
    if (applyTextRules(value, rules) === value) return;
    const { selectionStart, selectionEnd, selectionDirection } = control;
    // The native setter, so the framework sees a real change and the input event reports it.
    Object.getOwnPropertyDescriptor(HTMLInputElement.prototype, "value")?.set?.call(
      control,
      applyTextRules(value, rules),
    );
    if (selectionStart !== null && selectionEnd !== null) {
      control.setSelectionRange(
        applyTextRules(value.slice(0, selectionStart), rules).length,
        applyTextRules(value.slice(0, selectionEnd), rules).length,
        selectionDirection ?? undefined,
      );
    }
    control.dispatchEvent(new Event("input", { bubbles: true }));
  };
  const onInput = (event: Event) => {
    if (!(event as InputEvent).isComposing) fix();
  };
  control.addEventListener("beforeinput", onBeforeInput);
  control.addEventListener("input", onInput);
  control.addEventListener("compositionend", fix);
  return () => {
    control.removeEventListener("beforeinput", onBeforeInput);
    control.removeEventListener("input", onInput);
    control.removeEventListener("compositionend", fix);
  };
}

/** A ref callback that holds a text field to the rules. It is the same callback for the same
 * rules, so it does not attach again on every render. `null` when the rules change nothing. */
export function useTextRules(rules: TextRules, enabled = true) {
  const { characters, symbols, numerals } = rules;
  const script = Array.isArray(rules.script) ? rules.script.join() : rules.script;
  return useMemo(() => {
    const own: TextRules = {
      characters,
      symbols,
      numerals,
      script: script === undefined ? undefined : (script.split(",") as Script[]),
    };
    if (!enabled || !hasTextRules(own)) return null;
    return (control: HTMLInputElement | null) => (control ? attach(control, own) : undefined);
  }, [enabled, characters, symbols, numerals, script]);
}
