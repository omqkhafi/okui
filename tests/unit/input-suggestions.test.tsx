// SPDX-License-Identifier: Apache-2.0
import { describe, expect, test } from "bun:test";
import { renderToStaticMarkup } from "react-dom/server";

import { Input, matchSuggestions } from "../../registry/okui/components/input";
import { MessagesProvider } from "../../registry/okui/hooks/use-messages";

const cities = ["Riyadh", "Jeddah", "Mecca", "Medina", "Dammam", "Abha", "Tabuk"];

describe("matching suggestions", () => {
  test("those that start with the text come first, then those that hold it, in the order given", () => {
    expect(matchSuggestions("m", cities, 8, false)).toEqual(["Mecca", "Medina", "Dammam"]);
    // Jeddah comes before Dammam in the list, but only Dammam starts with it.
    expect(matchSuggestions("da", cities, 8, false)).toEqual(["Dammam", "Jeddah"]);
  });

  test("case does not matter, and the text is trimmed", () => {
    expect(matchSuggestions("  RIY ", cities, 8, false)).toEqual(["Riyadh"]);
  });

  test("a word that is already the text is not offered again", () => {
    expect(matchSuggestions("abha", cities, 8, false)).toEqual([]);
  });

  test("an empty text offers none, unless all are asked for", () => {
    expect(matchSuggestions("", cities, 8, false)).toEqual([]);
    expect(matchSuggestions("", cities, 3, true)).toEqual(["Riyadh", "Jeddah", "Mecca"]);
  });

  test("no more than the limit are offered, and each word once", () => {
    expect(matchSuggestions("a", [...cities, "Riyadh"], 3, false)).toHaveLength(3);
    expect(matchSuggestions("riy", ["Riyadh", "Riyadh"], 8, false)).toEqual(["Riyadh"]);
  });

  test("Arabic is compared without marks, and with alef and ya forms taken as one", () => {
    const words = ["أبها", "إبراهيم", "المدينة", "الرِّياض", "على"];
    expect(matchSuggestions("ابها", words, 8, false)).toEqual([]); // the same word, already the text
    expect(matchSuggestions("اب", words, 8, false)).toEqual(["أبها", "إبراهيم"]);
    expect(matchSuggestions("رياض", words, 8, false)).toEqual(["الرِّياض"]);
    expect(matchSuggestions("علي", words, 8, false)).toEqual([]);
    expect(matchSuggestions("المدينه", words, 8, false)).toEqual([]);
  });
});

describe("an Input with suggestions", () => {
  const html = (props: Record<string, unknown> = {}) =>
    renderToStaticMarkup(<Input aria-label="City" suggestions={cities} {...props} />);

  test("is a combobox for the list, and the text stays free", () => {
    const out = html({ defaultValue: "Qatif" });
    expect(out).toContain('role="combobox"');
    expect(out).toContain('value="Qatif"');
  });

  test("keeps its name for a form, and the type it was given", () => {
    const out = html({ name: "city", type: "search", icon: false });
    expect(out).toContain('name="city"');
    expect(out).toContain('type="search"');
  });

  test("a search field with suggestions keeps a magnifier when an icon is given", () => {
    expect(html({ type: "search", icon: <svg /> })).toContain("<svg");
    expect(html({ type: "search", icon: false })).not.toContain("<svg");
    expect(html()).not.toContain("<svg");
  });

  test("an empty list, or a field that is not text, is a plain Input", () => {
    expect(html({ suggestions: [] })).not.toContain('role="combobox"');
    expect(html({ type: "number" })).not.toContain('role="combobox"');
    expect(html({ type: "password" })).not.toContain('role="combobox"');
  });

  test("an email type with suggestions stays a text suggestion field, not an email list", () => {
    expect(html({ type: "email" })).not.toContain('role="combobox"');
  });

  test("follows what is typed, and asks the browser for no autofill of its own", () => {
    const out = html();
    expect(out).toContain('autoComplete="off"');
    expect(out).not.toContain('dir="ltr"');
  });

  test("takes the look of every field", () => {
    expect(html({ variant: "soft" })).toContain('data-variant="soft"');
    expect(html({ fullWidth: true })).toContain("w-full");
  });

  test("renders in Arabic", () => {
    const out = renderToStaticMarkup(
      <MessagesProvider lang="ar">
        <Input aria-label="المدينة" suggestions={["الرياض"]} />
      </MessagesProvider>,
    );
    expect(out).toContain('role="combobox"');
  });

  test("predict keeps a mirror of the text for the prediction, and without it there is none", () => {
    const on = html({ predict: true, defaultValue: "ri" });
    expect(on).toContain('aria-hidden="true"');
    expect(on).toContain("whitespace-pre");
    expect(html({ defaultValue: "ri" })).not.toContain("whitespace-pre");
  });

  test("predict without suggestions is a plain Input", () => {
    const out = renderToStaticMarkup(<Input aria-label="x" predict />);
    expect(out).not.toContain('role="combobox"');
    expect(out).not.toContain("whitespace-pre");
  });
});
