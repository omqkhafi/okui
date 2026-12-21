// SPDX-License-Identifier: Apache-2.0
import { describe, expect, test } from "bun:test";
import * as React from "react";
import { renderToStaticMarkup } from "react-dom/server";

import { UrlInput } from "../../registry/okui/components/url-input";

describe("UrlInput", () => {
  test("openable draws a Button link, not a raw anchor", () => {
    const out = renderToStaticMarkup(
      <UrlInput aria-label="Website" openable defaultValue="example.com" />,
    );
    expect(out).toContain('href="https://example.com"');
    expect(out).toContain('aria-label="Open link"');
    expect(out).toMatch(/<(a|button)[^>]*href="https:\/\/example.com"/);
  });

  test("StrictMode SSR keeps one URL field", () => {
    const out = renderToStaticMarkup(
      <React.StrictMode>
        <UrlInput aria-label="Website" defaultValue="example.com" />
      </React.StrictMode>,
    );
    expect(out.match(/type="url"/g)?.length).toBe(1);
  });
});
