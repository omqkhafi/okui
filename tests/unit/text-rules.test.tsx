// SPDX-License-Identifier: Apache-2.0
import { describe, expect, test } from "bun:test";
import { renderToStaticMarkup } from "react-dom/server";

import {
  EMAIL_DOMAINS,
  EmailInput,
  resolveEmailDomains,
} from "../../registry/okui/components/email-input";
import { Input } from "../../registry/okui/components/input";
import { toNumerals } from "../../registry/okui/lib/digits";
import { applyTextRules, hasTextRules } from "../../registry/okui/lib/text-rules";

const mixed = "Ali علي 123 ١٢٣ -_. ! @";

describe("characters", () => {
  test("any takes everything, and has no rules", () => {
    expect(hasTextRules({})).toBe(false);
    expect(applyTextRules(mixed, {})).toBe(mixed);
  });

  test("letters only keeps letters of every language", () => {
    expect(applyTextRules(mixed, { characters: "letters" })).toBe("Aliعلي");
  });

  test("digits only keeps digits of every numeral system", () => {
    expect(applyTextRules(mixed, { characters: "digits" })).toBe("123١٢٣");
  });

  test("letters and digits", () => {
    expect(applyTextRules(mixed, { characters: "alphanumeric" })).toBe("Aliعلي123١٢٣");
  });

  test("symbols true takes every symbol and space", () => {
    expect(applyTextRules(mixed, { characters: "alphanumeric", symbols: true })).toBe(mixed);
  });

  test("a string of symbols takes only those, and a space is one of them", () => {
    expect(applyTextRules(mixed, { characters: "alphanumeric", symbols: "-_." })).toBe(
      "Aliعلي123١٢٣-_.",
    );
    expect(applyTextRules("a b-c", { characters: "letters", symbols: " " })).toBe("a bc");
  });

  test("symbols false takes none, even where characters is any", () => {
    expect(applyTextRules(mixed, { symbols: false })).toBe("Aliعلي123١٢٣");
  });
});

describe("script", () => {
  test("limits letters to one writing system and leaves digits and symbols alone", () => {
    expect(applyTextRules("Ali علي 12 !", { script: "arabic" })).toBe(" علي 12 !");
    expect(applyTextRules("Ali علي 12 !", { script: "latin", characters: "letters" })).toBe("Ali");
  });

  test("Arabic diacritics and the tatweel stay with Arabic letters", () => {
    expect(applyTextRules("مُحَمَّد ـ", { characters: "letters", script: "arabic" })).toBe(
      "مُحَمَّد ـ".replace(" ", ""),
    );
  });

  test("several scripts at once", () => {
    expect(
      applyTextRules("Ali علي Иван", { characters: "letters", script: ["arabic", "cyrillic"] }),
    ).toBe("عليИван");
  });

  test("an accent written as a separate mark stays with a Latin letter", () => {
    expect(applyTextRules("é", { characters: "letters", script: "latin" })).toBe("é");
  });
});

describe("numerals", () => {
  test("every system to every other, one code unit each", () => {
    expect(toNumerals("0123456789", "arabic")).toBe("٠١٢٣٤٥٦٧٨٩");
    expect(toNumerals("٠١٢٣٤٥٦٧٨٩", "persian")).toBe("۰۱۲۳۴۵۶۷۸۹");
    expect(toNumerals("۰۱۲۳۴۵۶۷۸۹", "latin")).toBe("0123456789");
    expect(toNumerals("०१२", "bengali")).toBe("০১২");
    expect(toNumerals("رقم 5 ok", "arabic")).toBe("رقم ٥ ok");
    expect(toNumerals("٠١٢ abc ٣", "latin")).toHaveLength("٠١٢ abc ٣".length);
  });

  test("are written before characters are filtered", () => {
    expect(applyTextRules("12 ٣٤", { characters: "digits", numerals: "arabic" })).toBe("١٢٣٤");
    expect(hasTextRules({ numerals: "latin" })).toBe(true);
  });
});

describe("on the Input", () => {
  const html = (props: Record<string, unknown>) =>
    renderToStaticMarkup(<Input aria-label="x" {...props} />);

  test("digits only asks for a number pad and reads left to right", () => {
    expect(html({ characters: "digits" })).toContain('inputMode="numeric"');
    expect(html({ characters: "digits" })).toContain('dir="ltr"');
    expect(html({ characters: "digits", inputMode: "decimal" })).toContain('inputMode="decimal"');
  });

  test("letters only leaves the direction to what is typed", () => {
    expect(html({ characters: "letters" })).toContain('dir="auto"');
  });

  test("the rule props are not passed to the element", () => {
    const out = html({ characters: "letters", symbols: "-", script: "arabic", numerals: "arabic" });
    for (const name of ["characters", "symbols", "script", "numerals"]) {
      expect(out.toLowerCase()).not.toContain(`${name}=`);
    }
  });
});

describe("clearable", () => {
  const html = (props: Record<string, unknown>) =>
    renderToStaticMarkup(<Input aria-label="x" type="search" icon={false} {...props} />);

  test("is a plain input until asked, with no wrapper", () => {
    expect(html({})).toMatch(/^<input /);
  });

  test("the native clear button of a search field is hidden unless asked for with clearable", () => {
    expect(html({})).toContain("[&amp;::-webkit-search-cancel-button]:appearance-none");
    expect(html({})).not.toContain("--ok-input-clear");
  });

  test("a clearable field is wrapped with room for the button, and hides the native one", () => {
    const out = html({ clearable: true });
    expect(out).toMatch(/^<div [^>]*relative inline-flex/);
    expect(out).toContain(
      "--ok-input-pe:calc(var(--ok-chip-room) + var(--ok-input-clear) + var(--ok-input-gap))",
    );
    expect(out).toContain("[&amp;::-webkit-search-cancel-button]:appearance-none");
    expect(out).not.toContain("clearable=");
  });

  test("the wrapper fills the width when the field does", () => {
    expect(html({ clearable: true, fullWidth: true })).toMatch(/^<div [^>]*max-w-full w-full/);
    expect(html({ clearable: true })).not.toMatch(/^<div [^>]*max-w-full w-full/);
  });
});

describe("email domains", () => {
  const html = (props: Record<string, unknown>) =>
    renderToStaticMarkup(<EmailInput aria-label="Email" {...props} />);

  test("the common ones by default, added ones first, excluded ones out", () => {
    expect(resolveEmailDomains()).toEqual([...EMAIL_DOMAINS]);
    expect(resolveEmailDomains(undefined, ["company.com"])[0]).toBe("company.com");
    expect(resolveEmailDomains(undefined, [], ["Hotmail.com", "@yahoo.com"])).toEqual([
      "gmail.com",
      "outlook.com",
      "icloud.com",
      "proton.me",
    ]);
  });

  test("a list of your own replaces them, and add and exclude still apply", () => {
    expect(resolveEmailDomains(["a.com", "b.com"])).toEqual(["a.com", "b.com"]);
    expect(resolveEmailDomains(["a.com", "b.com"], ["c.com"], ["a.com"])).toEqual([
      "c.com",
      "b.com",
    ]);
  });

  test("each provider once, cleaned", () => {
    expect(resolveEmailDomains(["a.com", " @A.com "], ["a.com"])).toEqual(["a.com"]);
  });

  test("leaving every provider out makes a plain field", () => {
    expect(html({ excludeDomains: [...EMAIL_DOMAINS] })).not.toContain('role="combobox"');
    expect(html({ excludeDomains: ["yahoo.com"] })).toContain('role="combobox"');
    expect(html({ addDomains: ["company.com"], domains: [] })).toContain('role="combobox"');
  });

  test("the props are not passed to the element", () => {
    const out = html({ addDomains: ["a.com"], excludeDomains: ["b.com"] }).toLowerCase();
    expect(out).not.toContain("adddomains");
    expect(out).not.toContain("excludedomains");
  });
});

describe("a fixed ending on an email Input", () => {
  const html = (props: Record<string, unknown>) =>
    renderToStaticMarkup(
      <EmailInput aria-label="Email" suffix="@sac.com.sa" name="email" {...props} />,
    );

  test("shows the name and the ending, and the form gets the whole address", () => {
    const out = html({ defaultValue: "ali@sac.com.sa" });
    expect(out).toContain('value="ali"');
    expect(out).toContain('<input type="hidden" name="email" value="ali@sac.com.sa"');
    expect(out).toContain(">@sac.com.sa<");
  });

  test("the typed part is a name, so the browser does not check it as an address", () => {
    expect(html({ defaultValue: "ali@sac.com.sa" })).toContain('type="text"');
    expect(html({ defaultValue: "ali@sac.com.sa" })).not.toContain('type="email"');
  });

  test("an address with an @ of its own keeps it and loses the ending", () => {
    const out = html({ defaultValue: "ali@gmail.com" });
    expect(out).toContain('value="ali@gmail.com"');
    expect(out).toContain('value="ali@gmail.com"');
    expect(out).not.toContain('aria-hidden="true" dir="ltr"');
  });

  test("an ending is written with its @, however it was given", () => {
    expect(html({ suffix: "sac.com.sa", defaultValue: "ali@sac.com.sa" })).toContain('value="ali"');
  });

  test("without an ending, the field is as before", () => {
    const out = renderToStaticMarkup(<EmailInput aria-label="Email" name="email" />);
    expect(out).toContain('type="email"');
    expect(out).not.toContain('type="hidden"');
  });
});
