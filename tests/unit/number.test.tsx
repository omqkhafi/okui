// SPDX-License-Identifier: Apache-2.0
import { describe, expect, test } from "bun:test";
import { renderToStaticMarkup } from "react-dom/server";

import { NumberInput } from "../../registry/okui/components/number-input";
import {
  endButtonsMargin,
  squareButtonStyle,
  startButtonStyle,
} from "../../registry/okui/lib/inset";
import { ar, en } from "../../registry/okui/lib/messages";
import {
  caretFromEnd,
  clampNumber,
  currencyOf,
  formatNumber,
  partsOf,
  significantAfter,
  stepNumber,
  textOf,
  valueOfText,
} from "../../registry/okui/lib/number";

const open = { negative: true } as const;
const text = (raw: string, rules: { decimals?: number; negative: boolean } = open, group = true) =>
  textOf(partsOf(raw, rules), group);

describe("reading a number from text", () => {
  test("digits are written Western, separators dropped, thousands grouped", () => {
    expect(text("1234567")).toBe("1,234,567");
    expect(text("١٬٢٣٤٫٥")).toBe("1,234.5");
    expect(text("1,234.50")).toBe("1,234.50");
  });

  test("a comma is never a point, and only one point is taken", () => {
    expect(text("1,5")).toBe("15");
    expect(text("1.2.3")).toBe("1.23");
  });

  test("a lone point is 0. and a lone minus is kept while typing", () => {
    expect(text(".")).toBe("0.");
    expect(text("-")).toBe("-");
    expect(valueOfText("-", open)).toBeNull();
    expect(valueOfText(".", open)).toBeNull();
    expect(valueOfText("", open)).toBeNull();
  });

  test("leading zeros go, but not the zero before a point", () => {
    expect(text("007")).toBe("7");
    expect(text("0.5")).toBe("0.5");
  });

  test("the minus is taken only where it is allowed, and only at the front", () => {
    expect(text("-5")).toBe("-5");
    expect(text("−5")).toBe("-5");
    expect(text("5-")).toBe("5");
    expect(text("-5", { negative: false })).toBe("5");
  });

  test("decimals hold the digits after the point, and zero takes no point", () => {
    expect(text("1.2345", { decimals: 2, negative: true })).toBe("1.23");
    expect(text("12.5", { decimals: 0, negative: true })).toBe("125");
  });

  test("a currency or unit that was pasted along is dropped", () => {
    expect(valueOfText("SAR 1,250.50", open)).toBe(1250.5);
    expect(valueOfText("72.5 kg", open)).toBe(72.5);
    expect(valueOfText("15%", open)).toBe(15);
  });

  test("a number is held to fifteen digits before the point", () => {
    expect(partsOf("1".repeat(20), open).whole).toHaveLength(15);
  });

  test("grouping can be off", () => {
    expect(text("1234567", open, false)).toBe("1234567");
  });
});

describe("writing a number", () => {
  test("formatNumber groups, rounds to the decimals and pads when fixed", () => {
    expect(formatNumber(1234567.891, { decimals: 2, grouping: true })).toBe("1,234,567.89");
    expect(formatNumber(1250, { decimals: 2, fixed: true, grouping: true })).toBe("1,250.00");
    expect(formatNumber(1250, { decimals: 2, grouping: true })).toBe("1,250");
    expect(formatNumber(-1234, { grouping: true })).toBe("-1,234");
    expect(formatNumber(1234, { grouping: false })).toBe("1234");
    expect(formatNumber(null, { grouping: true })).toBe("");
  });

  test("a number is held to its limits", () => {
    expect(clampNumber(15, 1, 10)).toBe(10);
    expect(clampNumber(-3, 1, 10)).toBe(1);
    expect(clampNumber(5)).toBe(5);
  });
});

describe("stepping", () => {
  test("a step adds or takes away and keeps the digits the numbers have", () => {
    expect(stepNumber(0.1, 1, 0.2, {})).toBe(0.3);
    expect(stepNumber(1, -1, 0.5, {})).toBe(0.5);
    expect(stepNumber(5, 1, 1, { times: 10 })).toBe(15);
  });

  test("a field with nothing in it steps from zero", () => {
    expect(stepNumber(null, 1, 1, {})).toBe(1);
    expect(stepNumber(null, -1, 1, { min: 0 })).toBe(0);
  });

  test("the limits stop a step", () => {
    expect(stepNumber(10, 1, 1, { max: 10 })).toBe(10);
    expect(stepNumber(0, -1, 1, { min: 0 })).toBe(0);
    expect(stepNumber(8, 1, 1, { max: 10, times: 10 })).toBe(10);
  });
});

describe("the caret", () => {
  test("it is counted from the end, so separators added in front do not move it", () => {
    expect(significantAfter("1234", 2)).toBe(2);
    expect(caretFromEnd("1,234", 2)).toBe(3);
    expect(caretFromEnd("1,234", 0)).toBe(5);
    expect(caretFromEnd("1,234", 4)).toBe(0);
  });
});

describe("currency", () => {
  test("the symbol, its side and its decimals follow the language", () => {
    const usd = currencyOf("USD", "en");
    expect(usd.symbol).toBe("$");
    expect(usd.before).toBe(true);
    expect(usd.decimals).toBe(2);
    expect(currencyOf("JPY", "en").decimals).toBe(0);
    expect(currencyOf("KWD", "en").decimals).toBe(3);
    expect(currencyOf("NOT-A-CODE", "en").symbol).toBe("NOT-A-CODE");
  });
});

describe("the fit of a button inside a field", () => {
  test("it keeps the same space on every side and a radius that shares the field's center", () => {
    const start = startButtonStyle("default");
    expect(start.height).toBe("calc(var(--ok-control-md) - 8px)");
    expect(start.borderRadius).toBe("max(2px, calc(var(--ok-radius-control) - 4px))");
    expect(squareButtonStyle("xs").width).toBe("calc(var(--ok-control-xs) - 6px)");
    expect(endButtonsMargin("default").marginInlineEnd).toBe("-6px");
  });
});

describe("NumberInput markup", () => {
  const html = (props: Parameters<typeof NumberInput>[0]) =>
    renderToStaticMarkup(<NumberInput aria-label="Quantity" {...props} />);

  test("a text field that is a spin button with the number as its value", () => {
    const out = html({ defaultValue: 1234, min: 0, max: 5000 });
    expect(out).toContain('role="spinbutton"');
    expect(out).toContain('inputMode="decimal"');
    expect(out).toContain('aria-valuenow="1234"');
    expect(out).toContain('aria-valuemin="0"');
    expect(out).toContain('aria-valuemax="5000"');
    expect(out).toContain('value="1,234"');
  });

  test("whole numbers ask for the number pad without a point", () => {
    expect(html({ integer: true })).toContain('inputMode="numeric"');
  });

  test("the form gets the number alone from a hidden field", () => {
    const out = html({ defaultValue: 1234.5, name: "price" });
    expect(out).toContain('type="hidden"');
    expect(out).toContain('name="price"');
    expect(out).toContain('value="1234.5"');
    expect(out.match(/name="price"/g)).toHaveLength(1);
  });

  test("the stepper has two named buttons, off at the limits", () => {
    const out = html({ stepper: true, defaultValue: 10, max: 10 });
    expect(out).toContain(`aria-label="${en.decrease}"`);
    expect(out).toContain(`aria-label="${en.increase}"`);
    expect(out).toMatch(
      new RegExp(
        `disabled=""[^>]*aria-label="${en.increase}"|aria-label="${en.increase}"[^>]*disabled=""`,
      ),
    );
  });

  test("currency, percent and a unit are written beside the number", () => {
    // The server writes the code: its symbols may not be the browser's. The symbol replaces it
    // once the page is live.
    expect(html({ format: "currency", currency: "USD", defaultValue: 1250 })).toContain("USD");
    expect(html({ format: "currency", currency: "USD", defaultValue: 1250 })).toContain(
      'value="1,250.00"',
    );
    expect(html({ format: "percent", defaultValue: 15 })).toContain("%");
    expect(html({ unit: "kg", defaultValue: 72.5 })).toContain("kg");
  });

  test("it reads left to right in every language", () => {
    expect(html({})).toContain("data-ok-ltr");
  });
});

describe("messages", () => {
  test("both languages say it", () => {
    for (const messages of [en, ar]) {
      expect(messages.increase).toBeTruthy();
      expect(messages.decrease).toBeTruthy();
      expect(messages.invalidNumber).toBeTruthy();
      expect(messages.numberRange("1", "10")).toContain("10");
      expect(messages.numberRange("1", undefined)).toContain("1");
      expect(messages.numberRange(undefined, "10")).toContain("10");
    }
  });
});
