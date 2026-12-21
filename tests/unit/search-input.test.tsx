// SPDX-License-Identifier: Apache-2.0
import { describe, expect, test } from "bun:test";
import * as React from "react";
import { renderToStaticMarkup } from "react-dom/server";

import { SearchInput } from "../../registry/okui/components/search-input";

describe("SearchInput", () => {
  test("has a magnifier, a search enter key, and no specialized props on the DOM", () => {
    const out = renderToStaticMarkup(
      <SearchInput aria-label="Search" onSearch={() => {}} debounce={200} />,
    );
    expect(out).toContain('type="search"');
    expect(out).toContain("data-ok-icon");
    expect(out).toContain('enterKeyHint="search"');
    expect(out.toLowerCase()).not.toContain("onsearch");
    expect(out.toLowerCase()).not.toContain("debounce");
  });

  test("suggestions make it a combobox", () => {
    const out = renderToStaticMarkup(
      <SearchInput aria-label="Search" suggestions={["riyadh", "jeddah"]} />,
    );
    expect(out).toContain('role="combobox"');
  });

  test("StrictMode SSR keeps one search field", () => {
    const out = renderToStaticMarkup(
      <React.StrictMode>
        <SearchInput aria-label="Search" />
      </React.StrictMode>,
    );
    expect(out.match(/type="search"/g)?.length).toBe(1);
  });
});
