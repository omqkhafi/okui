// SPDX-License-Identifier: Apache-2.0
import { describe, expect, test } from "bun:test";
import { renderToString } from "react-dom/server";

import { MessagesProvider, useMessages } from "../../registry/okui/hooks/use-messages";
import { ar, en, resolveLocale, resolveMessages } from "../../registry/okui/lib/messages";

describe("messages", () => {
  test("ar and en have identical keys", () => {
    expect(Object.keys(ar).sort()).toEqual(Object.keys(en).sort());
  });

  test("seed strings", () => {
    expect(en.loading).toBe("Loading");
    expect(en.done).toBe("Done");
    expect(en.tryAgain).toBe("Try again");
    expect(ar.loading).toBe("جارٍ التحميل");
    expect(ar.done).toBe("تم");
    expect(ar.tryAgain).toBe("حاول مرة أخرى");
  });

  test("every string is non-empty", () => {
    const strings = (value: unknown): string[] =>
      typeof value === "string"
        ? [value]
        : typeof value === "object" && value !== null
          ? Object.values(value).flatMap(strings)
          : [];
    for (const messages of [ar, en]) {
      expect(strings(messages).length).toBeGreaterThan(20);
      for (const value of strings(messages)) expect(value.length).toBeGreaterThan(0);
    }
  });

  describe("resolver", () => {
    test("any lang starting with ar gives ar", () => {
      for (const lang of ["ar", "ar-SA", "ar-EG", "AR", "ar_AE"])
        expect(resolveMessages(lang)).toBe(ar);
    });

    test("everything else gives en", () => {
      for (const lang of ["en", "en-US", "fr", "de-AT", "", "xx", undefined, null]) {
        expect(resolveMessages(lang)).toBe(en);
      }
    });

    test("resolveLocale agrees", () => {
      expect(resolveLocale("ar-SA")).toBe("ar");
      expect(resolveLocale("en")).toBe("en");
      expect(resolveLocale(undefined)).toBe("en");
    });
  });

  describe("useMessages (server render)", () => {
    function Probe({ lang }: { lang?: string }) {
      return <p>{useMessages(lang).loading}</p>;
    }

    test("falls back to en with no lang and no provider, so hydration matches", () => {
      expect(renderToString(<Probe />)).toContain("Loading");
    });

    test("explicit lang wins", () => {
      expect(renderToString(<Probe lang="ar" />)).toContain("جارٍ التحميل");
    });

    test("provider is used when there is no explicit lang", () => {
      expect(
        renderToString(
          <MessagesProvider lang="ar">
            <Probe />
          </MessagesProvider>,
        ),
      ).toContain("جارٍ التحميل");
    });

    test("explicit lang wins over the provider", () => {
      expect(
        renderToString(
          <MessagesProvider lang="ar">
            <Probe lang="en" />
          </MessagesProvider>,
        ),
      ).toContain("Loading");
    });
  });
});
