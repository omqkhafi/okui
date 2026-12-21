// SPDX-License-Identifier: Apache-2.0
import { describe, expect, test } from "bun:test";
import * as React from "react";
import { renderToStaticMarkup } from "react-dom/server";

import { InputGroup, InputGroupAddon } from "../../registry/okui/components/input";
import {
  PasswordField,
  PasswordFieldCopy,
  PasswordFieldGenerate,
  PasswordFieldInput,
  PasswordFieldRules,
  PasswordFieldStrength,
  PasswordFieldToggle,
} from "../../registry/okui/components/password-field";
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

describe("PasswordField markup", () => {
  const html = (node: React.ReactElement) => renderToStaticMarkup(node);

  test("default mode puts className on the root and inputClassName on the input", () => {
    const out = html(
      <PasswordField
        aria-label="Password"
        className="password-root"
        inputClassName="password-input"
        name="password"
        id="pw"
      />,
    );
    expect(out).toContain('data-slot="password-field"');
    expect(out).toMatch(/data-slot="password-field"[^>]*password-root/);
    expect(out).toContain("password-input");
    expect(out).toContain('name="password"');
    expect(out).toContain('id="pw"');
    expect(out).toContain('type="password"');
    expect(out).toContain(`aria-label="${en.showPassword}"`);
    expect(out).toContain('aria-pressed="false"');
    expect(out).toContain('autoComplete="current-password"');
    expect(out).toContain('spellCheck="false"');
    const root = /<div[^>]*data-slot="password-field"[^>]*>/.exec(out)![0]!;
    expect(root).not.toContain('name="password"');
    expect(root).not.toContain('id="pw"');
  });

  test("compound mode puts className on the root and PasswordFieldInput.className on the input", () => {
    const out = html(
      <PasswordField className="password-root">
        <PasswordFieldInput aria-label="Password" className="password-input" name="password" />
        <PasswordFieldToggle />
      </PasswordField>,
    );
    expect(out).toMatch(/data-slot="password-field"[^>]*password-root/);
    expect(out).toContain("password-input");
    expect(out).toContain('name="password"');
  });

  test("the toggle can be left out", () => {
    const out = html(
      <PasswordField>
        <PasswordFieldInput aria-label="Password" />
      </PasswordField>,
    );
    expect(out).not.toContain(en.showPassword);
  });

  test("a field with strength, rules, matches or generate is for signing up", () => {
    expect(
      html(
        <PasswordField>
          <PasswordFieldInput aria-label="Password" />
          <PasswordFieldStrength />
        </PasswordField>,
      ),
    ).toContain('autoComplete="new-password"');
    expect(
      html(
        <PasswordField>
          <PasswordFieldInput aria-label="Password" />
          <PasswordFieldRules rules={["length"]} />
        </PasswordField>,
      ),
    ).toContain('autoComplete="new-password"');
    expect(html(<PasswordField aria-label="Password" matches="x" />)).toContain(
      'autoComplete="new-password"',
    );
    expect(html(<PasswordField aria-label="Password" minStrength={2} />)).toContain(
      'autoComplete="new-password"',
    );
    expect(
      html(
        <PasswordField>
          <PasswordFieldInput aria-label="Password" />
          <PasswordFieldGenerate />
        </PasswordField>,
      ),
    ).toContain('autoComplete="new-password"');
    expect(
      html(
        <PasswordField purpose="login">
          <PasswordFieldInput aria-label="Password" />
          <PasswordFieldStrength />
        </PasswordField>,
      ),
    ).toContain('autoComplete="current-password"');
    expect(html(<PasswordField aria-label="Password" purpose="signup" />)).toContain(
      'autoComplete="new-password"',
    );
    expect(
      html(<PasswordField aria-label="Password" purpose="signup" autoComplete="off" />),
    ).toContain('autoComplete="off"');
  });

  test("the meter has a name, a value and the word for it", () => {
    const out = html(
      <PasswordField defaultValue="Abcdefghij1">
        <PasswordFieldInput aria-label="Password" />
        <PasswordFieldStrength />
      </PasswordField>,
    );
    expect(out).toContain('role="meter"');
    expect(out).toContain(`aria-label="${en.passwordStrength}"`);
    expect(out).toContain('aria-valuenow="3"');
    expect(out).toContain(`aria-valuetext="${en.strengthLevels[2]}"`);
  });

  test("the rules are a named list tied to the field, each saying whether it is met", () => {
    const out = html(
      <PasswordField defaultValue="abcdefgh">
        <PasswordFieldInput aria-label="Password" />
        <PasswordFieldRules rules={["length", "number"]} />
      </PasswordField>,
    );
    expect(out).toContain(`aria-label="${en.passwordRequirements}"`);
    expect(out).toContain("aria-describedby=");
    expect(out).toContain(en.ruleLength(8));
    expect(out).toContain(en.ruleNumber);
    expect(out).toContain(en.ruleMet);
    expect(out).toContain(en.ruleUnmet);
  });

  test("SSR describedby includes meter and rules ids only for direct parts", () => {
    const withParts = html(
      <PasswordField>
        <PasswordFieldInput aria-label="Password" />
        <PasswordFieldStrength />
        <PasswordFieldRules rules={["length"]} />
      </PasswordField>,
    );
    const described = /aria-describedby="([^"]+)"/.exec(withParts)?.[1] ?? "";
    expect(described.split(" ").length).toBeGreaterThanOrEqual(2);
    const plain = html(<PasswordField aria-label="Password" />);
    expect(plain).not.toContain("aria-describedby=");
  });

  test("generate and copy are named buttons", () => {
    const out = html(
      <PasswordField>
        <PasswordFieldInput aria-label="Password" />
        <PasswordFieldGenerate />
        <PasswordFieldCopy />
        <PasswordFieldToggle />
      </PasswordField>,
    );
    expect(out).toContain(`aria-label="${en.generatePassword}"`);
    expect(out).toContain(`aria-label="${en.copyPassword}"`);
  });

  test("it reads left to right in every language", () => {
    expect(html(<PasswordField aria-label="Password" />)).toContain("data-ok-ltr");
  });

  test("a Fragment around direct parts still counts as direct", () => {
    const out = html(
      <PasswordField>
        <>
          <PasswordFieldInput aria-label="Password" />
          <PasswordFieldToggle />
          <PasswordFieldStrength />
        </>
      </PasswordField>,
    );
    expect(out).toContain('role="meter"');
    expect(out).toContain("aria-describedby=");
  });

  test("parts throw outside the root", () => {
    expect(() => html(<PasswordFieldInput aria-label="Password" />)).toThrow(
      /inside PasswordField/,
    );
    expect(() => html(<PasswordFieldToggle />)).toThrow(/inside PasswordField/);
  });

  test("duplicate direct inputs throw", () => {
    expect(() =>
      html(
        <PasswordField>
          <PasswordFieldInput aria-label="One" />
          <PasswordFieldInput aria-label="Two" />
        </PasswordField>,
      ),
    ).toThrow(/single PasswordFieldInput/);
  });

  test("nested Strength and Rules throw", () => {
    expect(() =>
      html(
        <PasswordField>
          <PasswordFieldInput aria-label="Password" />
          <div>
            <PasswordFieldStrength />
          </div>
        </PasswordField>,
      ),
    ).toThrow(/direct child/);
    expect(() =>
      html(
        <PasswordField>
          <PasswordFieldInput aria-label="Password" />
          <div>
            <PasswordFieldRules rules={["length"]} />
          </div>
        </PasswordField>,
      ),
    ).toThrow(/direct child/);
  });

  test("grouped compound PasswordField keeps one group box and describedby ids", () => {
    const out = html(
      <PasswordField>
        <InputGroup>
          <PasswordFieldInput aria-label="Password" />
          <InputGroupAddon align="inline-end">
            <PasswordFieldGenerate />
            <PasswordFieldToggle />
          </InputGroupAddon>
        </InputGroup>
        <PasswordFieldStrength />
        <PasswordFieldRules rules={["length"]} />
      </PasswordField>,
    );
    expect(out.match(/data-slot="input-group"/g)?.length).toBe(1);
    expect(out).toContain('role="meter"');
    expect(out).toContain("aria-describedby=");
    expect(out).toContain(`aria-label="${en.generatePassword}"`);
    expect(out).toContain(`aria-label="${en.showPassword}"`);
  });

  test("StrictMode SSR of default, compound and grouped fields stays single-input", () => {
    const cases = [
      html(
        <React.StrictMode>
          <PasswordField aria-label="Password" />
        </React.StrictMode>,
      ),
      html(
        <React.StrictMode>
          <PasswordField>
            <PasswordFieldInput aria-label="Password" />
            <PasswordFieldToggle />
            <PasswordFieldStrength />
            <PasswordFieldRules rules={["length"]} />
          </PasswordField>
        </React.StrictMode>,
      ),
      html(
        <React.StrictMode>
          <PasswordField>
            <InputGroup>
              <PasswordFieldInput aria-label="Password" />
              <InputGroupAddon align="inline-end">
                <PasswordFieldGenerate />
                <PasswordFieldToggle />
              </InputGroupAddon>
            </InputGroup>
            <PasswordFieldStrength />
            <PasswordFieldRules rules={["length"]} />
          </PasswordField>
        </React.StrictMode>,
      ),
    ];
    for (const out of cases) {
      expect(out.match(/<input[^>]*type="password"/g)?.length).toBe(1);
    }
    expect(cases[1]).toContain("aria-describedby=");
    expect(cases[2]).toContain("aria-describedby=");
  });

  test("nested actions render in place", () => {
    const out = html(
      <PasswordField>
        <div data-wrap="">
          <PasswordFieldInput aria-label="Password" />
          <PasswordFieldToggle />
        </div>
      </PasswordField>,
    );
    expect(out).toContain("data-wrap");
    expect(out).toContain(`aria-label="${en.showPassword}"`);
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
