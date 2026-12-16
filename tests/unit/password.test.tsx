// SPDX-License-Identifier: Apache-2.0
import { describe, expect, test } from "bun:test";
import { renderToStaticMarkup } from "react-dom/server";

import { PasswordInput } from "../../registry/okui/components/password-input";
import { ar, en } from "../../registry/okui/lib/messages";
import {
  classesOf,
  followsRule,
  randomPassword,
  strengthOf,
} from "../../registry/okui/lib/password";

describe("strength", () => {
  test("none is 0, and a short one is weak", () => {
    expect(strengthOf("")).toBe(0);
    expect(strengthOf("abc")).toBe(1);
    expect(strengthOf("abcdefg")).toBe(1);
  });

  test("it grows with length and with the kinds of character", () => {
    expect(strengthOf("abcdefgh")).toBe(1);
    expect(strengthOf("abcdefghijkl")).toBe(2);
    expect(strengthOf("Abcdefghij1")).toBe(3);
    expect(strengthOf("Abcdefghijk1!")).toBe(4);
  });

  test("one repeated character is never above weak", () => {
    expect(strengthOf("aaaaaaaaaaaaaaaaaaaa")).toBe(1);
  });

  test("kinds of character count letters of other alphabets as letters, not symbols", () => {
    expect(classesOf("abc")).toBe(1);
    expect(classesOf("aB3!")).toBe(4);
    expect(classesOf("كلمة")).toBe(0);
    expect(classesOf("a b")).toBe(2);
  });
});

describe("rules", () => {
  test("the common rules", () => {
    expect(followsRule("length", "12345678", 8)).toBe(true);
    expect(followsRule("length", "1234567", 8)).toBe(false);
    expect(followsRule("lower", "ABC", 8)).toBe(false);
    expect(followsRule("lower", "ABc", 8)).toBe(true);
    expect(followsRule("upper", "abc", 8)).toBe(false);
    expect(followsRule("number", "abc1", 8)).toBe(true);
    expect(followsRule("symbol", "abc1", 8)).toBe(false);
    expect(followsRule("symbol", "abc!", 8)).toBe(true);
  });

  test("your own rule", () => {
    const noSpaces = { label: "No spaces", test: (value: string) => !/\s/.test(value) };
    expect(followsRule(noSpaces, "a b", 8)).toBe(false);
    expect(followsRule(noSpaces, "ab", 8)).toBe(true);
  });
});

describe("generating", () => {
  test("the length, and a character of each kind", () => {
    for (let run = 0; run < 50; run++) {
      const password = randomPassword();
      expect(password).toHaveLength(16);
      expect(classesOf(password)).toBe(4);
    }
  });

  test("symbols can be left out, and the length held to what the kinds need", () => {
    for (let run = 0; run < 20; run++) {
      const password = randomPassword({ length: 24, symbols: false });
      expect(password).toHaveLength(24);
      expect(/[^A-Za-z0-9]/.test(password)).toBe(false);
      expect(classesOf(password)).toBe(3);
    }
    expect(randomPassword({ length: 1 })).toHaveLength(4);
    expect(randomPassword({ length: 1000 })).toHaveLength(128);
  });

  test("it leaves out the letters that look alike, and two are not the same", () => {
    const sample = Array.from({ length: 40 }, () => randomPassword({ length: 64 })).join("");
    expect(/[lIO01]/.test(sample)).toBe(false);
    expect(randomPassword()).not.toBe(randomPassword());
  });
});

describe("PasswordInput markup", () => {
  const html = (props: Parameters<typeof PasswordInput>[0]) =>
    renderToStaticMarkup(<PasswordInput aria-label="Password" {...props} />);

  test("a password field with a button that shows it, named, and not pressed", () => {
    const out = html({});
    expect(out).toContain('type="password"');
    expect(out).toContain(`aria-label="${en.showPassword}"`);
    expect(out).toContain('aria-pressed="false"');
    expect(out).toContain('autoComplete="current-password"');
    expect(out).toContain('spellCheck="false"');
  });

  test("the button can be left out", () => {
    expect(html({ revealable: false })).not.toContain(en.showPassword);
  });

  test("a field with strength, rules, matches or generate is for signing up", () => {
    for (const props of [
      { strength: true },
      { rules: ["length" as const] },
      { matches: "x" },
      { minStrength: 2 as const },
      { generate: true },
    ])
      expect(html(props)).toContain('autoComplete="new-password"');
    expect(html({ strength: true, purpose: "login" })).toContain('autoComplete="current-password"');
    expect(html({ purpose: "signup" })).toContain('autoComplete="new-password"');
    expect(html({ purpose: "signup", autoComplete: "off" })).toContain('autoComplete="off"');
  });

  test("the meter has a name, a value and the word for it", () => {
    const out = html({ strength: true, defaultValue: "Abcdefghij1" });
    expect(out).toContain('role="meter"');
    expect(out).toContain(`aria-label="${en.passwordStrength}"`);
    expect(out).toContain('aria-valuenow="3"');
    expect(out).toContain(`aria-valuetext="${en.strengthLevels[2]}"`);
  });

  test("the rules are a named list tied to the field, each saying whether it is met", () => {
    const out = html({ rules: ["length", "number"], defaultValue: "abcdefgh" });
    expect(out).toContain(`aria-label="${en.passwordRequirements}"`);
    expect(out).toContain("aria-describedby=");
    expect(out).toContain(en.ruleLength(8));
    expect(out).toContain(en.ruleNumber);
    expect(out).toContain(en.ruleMet);
    expect(out).toContain(en.ruleUnmet);
  });

  test("the peek puts the field in a box of its own, and goes with the button or by itself", () => {
    const boxes = (out: string) => out.match(/relative inline-flex max-w-full/g)?.length ?? 0;
    // The group around a field with buttons is one box; the peek adds the one around it.
    expect(boxes(html({}))).toBe(2);
    expect(boxes(html({ peek: false }))).toBe(1);
    expect(boxes(html({ revealable: false }))).toBe(0);
  });

  test("generate and copy are named buttons", () => {
    const out = html({ generate: true, copyable: true });
    expect(out).toContain(`aria-label="${en.generatePassword}"`);
    expect(out).toContain(`aria-label="${en.copyPassword}"`);
  });

  test("it reads left to right in every language", () => {
    expect(html({})).toContain("data-ok-ltr");
  });
});

describe("messages", () => {
  test("both languages say it", () => {
    for (const messages of [en, ar]) {
      expect(messages.strengthLevels).toHaveLength(4);
      for (const word of messages.strengthLevels) expect(word).toBeTruthy();
      expect(messages.ruleLength(8)).toContain("8");
      for (const text of [
        messages.showPassword,
        messages.capsLockOn,
        messages.passwordMismatch,
        messages.passwordWeak,
        messages.passwordRules,
        messages.ruleMet,
        messages.ruleUnmet,
      ])
        expect(text).toBeTruthy();
    }
  });
});
