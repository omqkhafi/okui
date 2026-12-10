// SPDX-License-Identifier: Apache-2.0
import { describe, expect, test } from "bun:test";
import { renderToStaticMarkup } from "react-dom/server";

import { PhoneInput } from "../../registry/okui/components/phone-input";
import {
  COUNTRIES,
  GULF_COUNTRIES,
  countriesByDial,
  countryName,
  countryOf,
} from "../../registry/okui/lib/countries";
import { en, ar } from "../../registry/okui/lib/messages";
import {
  caretAfter,
  digitsOf,
  formatNational,
  phoneProblem,
  readNumber,
  telHref,
  toE164,
  whatsappHref,
} from "../../registry/okui/lib/phone";

const sa = countryOf("SA")!;
const ae = countryOf("AE")!;
const us = countryOf("US")!;
const eg = countryOf("EG")!;
const among = COUNTRIES;

const html = (props: Record<string, unknown> = {}) =>
  renderToStaticMarkup(<PhoneInput aria-label="Phone" {...props} />);

describe("the table of countries", () => {
  test("every country has a unique ISO code and a calling code of one to three digits", () => {
    const codes = COUNTRIES.map((country) => country.code);
    expect(new Set(codes).size).toBe(codes.length);
    for (const country of COUNTRIES) {
      expect(country.code).toMatch(/^[A-Z]{2}$/);
      expect(country.dial).toMatch(/^\d{1,3}$/);
    }
    expect(COUNTRIES.length).toBeGreaterThan(220);
  });

  test("no calling code is the start of another, so a code is read by its digits alone", () => {
    const dials = [...new Set(COUNTRIES.map((country) => country.dial))];
    for (const one of dials) {
      for (const other of dials) {
        if (one !== other) expect(other.startsWith(one)).toBe(false);
      }
    }
  });

  test("the lengths hold between the shortest and the longest number there can be", () => {
    for (const { dial, lengths } of COUNTRIES) {
      expect(lengths[0]).toBeGreaterThanOrEqual(4);
      expect(lengths[0]).toBeLessThanOrEqual(lengths[1]);
      expect(lengths[1] + dial.length).toBeLessThanOrEqual(15);
    }
  });

  test("the Gulf is six countries, all in the table", () => {
    expect(GULF_COUNTRIES).toHaveLength(6);
    for (const code of GULF_COUNTRIES) expect(countryOf(code)).toBeDefined();
  });

  test("a code is found by its longest match, and the first country of a shared code comes first", () => {
    expect(countriesByDial("966501234567", among)[0]?.code).toBe("SA");
    expect(countriesByDial("1555", among)[0]?.code).toBe("US");
    expect(countriesByDial("7999", among)[0]?.code).toBe("RU");
    expect(countriesByDial("9", among)).toEqual([]);
  });

  test("names come from the browser, in the language asked", () => {
    expect(countryName("SA", "en")).toBe("Saudi Arabia");
    expect(countryName("SA", "ar")).toBe("المملكة العربية السعودية");
  });
});

describe("readNumber", () => {
  test("reads national digits and drops the trunk prefix once a digit follows it", () => {
    expect(readNumber("0501234567", sa, among)).toMatchObject({ digits: "501234567", lead: 1 });
    expect(readNumber("0", sa, among).digits).toBe("0");
    expect(readNumber("05", sa, among).digits).toBe("5");
    expect(readNumber("15551234567", us, among).digits).toBe("5551234567");
  });

  test("keeps a zero where the country has no trunk prefix", () => {
    expect(readNumber("0501", countryOf("KW")!, among).digits).toBe("0501");
  });

  test("a plus or double zero in front is read for the calling code", () => {
    const plus = readNumber("+966 50 123 4567", ae, among);
    expect(plus.country.code).toBe("SA");
    expect(plus.digits).toBe("501234567");
    expect(readNumber("00966501234567", ae, among)).toMatchObject({
      digits: "501234567",
      lead: 5,
    });
    expect(readNumber("+971501234567", ae, among).country).toBe(ae);
  });

  test("a calling code still being typed is kept as typed", () => {
    expect(readNumber("+", sa, among)).toMatchObject({ pending: "+", digits: "" });
    expect(readNumber("+97", sa, among)).toMatchObject({ pending: "+97", digits: "" });
    expect(readNumber("+971", sa, among).country.code).toBe("AE");
  });

  test("a calling code that is not among the countries is not one", () => {
    const gulf = GULF_COUNTRIES.map((code) => countryOf(code)!);
    const read = readNumber("+201001234567", sa, gulf);
    expect(read.country).toBe(sa);
    expect(read.pending).toBe("");
  });

  test("digits of other numeral systems are written as Western ones, and the rest is dropped", () => {
    expect(readNumber("٠٥٠ ١٢٣-٤٥٦٧", sa, among).digits).toBe("501234567");
    expect(digitsOf("(50) 123-4567 ext")).toBe("501234567");
  });

  test("the number is held to the most digits of the country", () => {
    expect(readNumber("5012345678999", sa, among).digits).toBe("501234567");
  });
});

describe("formatNational", () => {
  test("writes the digits in the groups of a template and no space is left hanging", () => {
    expect(formatNational("501234567", "## ### ####")).toBe("50 123 4567");
    expect(formatNational("50", "## ### ####")).toBe("50");
    expect(formatNational("501", "## ### ####")).toBe("50 1");
    expect(formatNational("5551234567", "(###) ###-####")).toBe("(555) 123-4567");
  });

  test("digits beyond the template follow, and no template leaves the digits", () => {
    expect(formatNational("12345", "##")).toBe("12345");
    expect(formatNational("12345", undefined)).toBe("12345");
    expect(formatNational("12345", false)).toBe("12345");
  });

  test("the caret goes after the digit it was after", () => {
    expect(caretAfter("50 123 4567", 0)).toBe(0);
    expect(caretAfter("50 123 4567", 2)).toBe(2);
    expect(caretAfter("50 123 4567", 3)).toBe(4);
    expect(caretAfter("50 123 4567", 99)).toBe(11);
  });
});

describe("the number as a whole", () => {
  test("e164, tel and WhatsApp links", () => {
    expect(toE164(sa, "501234567")).toBe("+966501234567");
    expect(toE164(sa, "")).toBe("");
    expect(telHref(sa, "501234567")).toBe("tel:+966501234567");
    expect(whatsappHref(sa, "501234567")).toBe("https://wa.me/966501234567");
  });

  test("a number is whole at the lengths of its country", () => {
    expect(phoneProblem(sa, "501234567")).toBeNull();
    expect(phoneProblem(sa, "50123")).toBe("length");
    expect(phoneProblem(ae, "50123456")).toBeNull();
    expect(phoneProblem(ae, "501234567")).toBeNull();
    expect(phoneProblem(ae, "5012345678")).toBe("length");
    expect(phoneProblem(eg, "1001234567")).toBeNull();
    expect(phoneProblem(sa, "")).toBeNull();
    expect(phoneProblem(sa, "", "+9")).toBe("length");
  });
});

describe("PhoneInput markup", () => {
  test("shows the calling code of the default country as a button that names the country", () => {
    const out = html();
    expect(out).toContain('type="tel"');
    expect(out).toContain('role="combobox"');
    expect(out).toContain('aria-label="Country code: Saudi Arabia +966"');
    expect(out).toContain("966");
    expect(out).toContain('dir="ltr"');
  });

  test("takes a default country, and the first of the preferred ones when it has none", () => {
    expect(html({ defaultCountry: "EG" })).toContain("Egypt +20");
    expect(html({ preferredCountries: ["QA", "KW"] })).toContain("Qatar +974");
    expect(html({ country: "ae" })).toContain("United Arab Emirates +971");
  });

  test("one country is fixed: its code shows and there is no list", () => {
    const out = html({ countries: ["AE"] });
    expect(out).not.toContain('role="combobox"');
    expect(out).toContain("971");
  });

  test("an unknown country falls back to the first one allowed", () => {
    expect(html({ defaultCountry: "ZZ", countries: ["KW", "QA"] })).toContain("Kuwait +965");
    expect(html({ countries: ["ZZ"] })).toContain('role="combobox"');
  });

  test("a default value is written in groups, and a whole number is read for its country", () => {
    expect(html({ defaultValue: "501234567" })).toContain('value="50 123 4567"');
    const e164 = html({ defaultValue: "+971501234567", valueFormat: "e164" });
    expect(e164).toContain("United Arab Emirates +971");
    expect(e164).toContain('value="50 123 4567"');
    expect(html({ defaultValue: "501234567", format: false })).toContain('value="501234567"');
    expect(
      html({ defaultCountry: "US", defaultValue: "5551234567", format: "(###) ###-####" }),
    ).toContain('value="(555) 123-4567"');
  });

  test("the form gets the number under the name, once", () => {
    const national = html({ name: "phone", defaultValue: "501234567" });
    expect(national).toContain('<input type="hidden" name="phone" value="501234567"/>');
    expect(national.match(/name="phone"/g)).toHaveLength(1);
    const whole = html({ name: "phone", defaultValue: "501234567", valueFormat: "e164" });
    // `withCountryCode` is the short way to say the same, and `valueFormat` wins when both are set.
    expect(html({ name: "phone", defaultValue: "501234567", withCountryCode: true })).toBe(whole);
    expect(
      html({
        name: "phone",
        defaultValue: "501234567",
        withCountryCode: true,
        valueFormat: "national",
      }),
    ).toBe(html({ name: "phone", defaultValue: "501234567" }));
    expect(whole).toContain('name="phone" value="+966501234567"');
    expect(html({ defaultValue: "501234567" })).not.toContain('type="hidden"');
  });

  test("the call and WhatsApp buttons show only once the number is whole", () => {
    expect(html({ openable: true })).not.toContain("tel:");
    expect(html({ openable: true, defaultValue: "5012" })).not.toContain("tel:");
    const call = html({ openable: true, defaultValue: "501234567" });
    expect(call).toContain('href="tel:+966501234567"');
    expect(call).toContain('aria-label="Call this number"');
    const chat = html({ openable: "whatsapp", defaultValue: "501234567" });
    expect(chat).toContain('href="https://wa.me/966501234567"');
    expect(chat).toContain('rel="noopener noreferrer"');
    expect(chat).not.toContain("tel:");
    const both = html({ openable: ["tel", "whatsapp"], defaultValue: "501234567" });
    expect(both).toContain("tel:+966501234567");
    expect(both).toContain("wa.me");
  });

  test("the list is not in the page until it is opened", () => {
    expect(html()).not.toContain('role="listbox"');
  });
});

describe("the messages of a phone field", () => {
  test("every one is written in both languages", () => {
    for (const key of [
      "countryCode",
      "searchCountries",
      "noCountries",
      "commonCountries",
      "otherCountries",
      "callNumber",
      "whatsappChat",
      "invalidPhone",
    ] as const) {
      expect(en[key].length).toBeGreaterThan(0);
      expect(ar[key].length).toBeGreaterThan(0);
      expect(ar[key]).not.toBe(en[key]);
    }
  });
});
