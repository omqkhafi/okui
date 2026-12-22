// SPDX-License-Identifier: Apache-2.0
import { describe, expect, test } from "bun:test";

import { CREATE_CONTENT, fillText } from "../../app/_lib/create-content";
import { SCENES } from "../../app/_lib/create-state";
import { siteMessages } from "../../app/_lib/messages";

// The shape of a value, with every string reduced to "string": two languages have the same content
// when they have the same shape.
const shape = (value: unknown): unknown =>
  Array.isArray(value)
    ? value.map(shape)
    : value && typeof value === "object"
      ? Object.fromEntries(Object.entries(value).map(([key, child]) => [key, shape(child)]))
      : typeof value;

const strings = (value: unknown): string[] =>
  typeof value === "string"
    ? [value]
    : Array.isArray(value)
      ? value.flatMap(strings)
      : value && typeof value === "object"
        ? Object.values(value).flatMap(strings)
        : [];

const ARABIC = /[؀-ۿ]/;
const slots = (text: string) => [...text.matchAll(/\{(\w+)\}/g)].map((match) => match[1]).sort();

describe("the content of the scenes", () => {
  test("every scene has content in both languages, with the same shape", () => {
    for (const scene of SCENES) {
      expect(CREATE_CONTENT.en).toHaveProperty(scene);
      expect(shape(CREATE_CONTENT.ar[scene])).toEqual(shape(CREATE_CONTENT.en[scene]));
    }
    expect(Object.keys(CREATE_CONTENT.en).sort()).toEqual([...SCENES].sort());
  });

  test("every scene is named in both languages of the site", () => {
    for (const locale of ["en", "ar"] as const) {
      const names = siteMessages[locale].create.scenes;
      expect(Object.keys(names).sort()).toEqual([...SCENES].sort());
      for (const name of Object.values(names)) expect(name.length).toBeGreaterThan(1);
    }
  });

  test("the slots of a message are the same in both languages, so none is lost in translation", () => {
    const pairs = (en: unknown, ar: unknown): [string, string][] =>
      typeof en === "string"
        ? [[en, ar as string]]
        : Array.isArray(en)
          ? en.flatMap((child, index) => pairs(child, (ar as unknown[])[index]))
          : en && typeof en === "object"
            ? Object.entries(en).flatMap(([key, child]) => pairs(child, (ar as never)[key]))
            : [];
    for (const [en, ar] of pairs(CREATE_CONTENT.en, CREATE_CONTENT.ar)) {
      expect(slots(ar), en).toEqual(slots(en));
    }
  });

  test("the Arabic is Arabic and the English is English, apart from names of things that are not translated", () => {
    // Words that stay as they are in both: file names, emails, ids, codes, figures and brands.
    const keeps = /^[\s\d$%+−.,:/@#()\-–_a-z A-Z·•]*$/;
    for (const text of strings(CREATE_CONTENT.en)) {
      if (text === "العربية") continue;
      expect(ARABIC.test(text), text).toBe(false);
    }
    const english = strings(CREATE_CONTENT.ar).filter(
      (text) => !ARABIC.test(text) && !keeps.test(text),
    );
    expect(english).toEqual([]);
  });

  test("each scene's tables are not empty and use unique keys", () => {
    for (const lang of ["en", "ar"] as const) {
      const c = CREATE_CONTENT[lang];
      expect(c.analytics.rows.length).toBeGreaterThan(5);
      expect(new Set(c.analytics.rows.map((row) => row.id)).size).toBe(c.analytics.rows.length);
      expect(c.analytics.points).toHaveLength(12);
      for (const row of c.analytics.rows) {
        expect(Object.keys(c.analytics.statuses)).toContain(row.status);
      }
      expect(new Set(c.assistant.threads.map((t) => t.id)).size).toBe(c.assistant.threads.length);
      expect(new Set(c.finance.cards.map((card) => card.id)).size).toBe(c.finance.cards.length);
      expect(new Set(c.finance.transactions.map((tx) => tx.id)).size).toBe(
        c.finance.transactions.length,
      );
      expect(new Set(c.launch.gates.map((gate) => gate.id)).size).toBe(c.launch.gates.length);
    }
  });

  test("fillText fills the slots and leaves nothing behind", () => {
    expect(fillText("Pay {amount} for {plan}", { amount: "$9", plan: "Pro" })).toBe(
      "Pay $9 for Pro",
    );
    expect(fillText("{missing}!", {})).toBe("!");
  });
});
