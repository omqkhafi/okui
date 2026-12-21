// SPDX-License-Identifier: Apache-2.0
import { describe, expect, test } from "bun:test";
import * as React from "react";
import { renderToStaticMarkup } from "react-dom/server";

import {
  EMAIL_DOMAINS,
  EmailInput,
  resolveEmailDomains,
} from "../../registry/okui/components/email-input";

const html = (props: Record<string, unknown> = {}) =>
  renderToStaticMarkup(<EmailInput aria-label="Email" {...props} />);

describe("EmailInput", () => {
  test("offers the common providers and resolves add and exclude", () => {
    expect(EMAIL_DOMAINS[0]).toBe("gmail.com");
    expect(resolveEmailDomains(undefined, ["company.com"])[0]).toBe("company.com");
    expect(html({ domains: [] })).not.toContain('role="combobox"');
    expect(html()).toContain('role="combobox"');
    expect(html({ variant: "bare" })).toContain('data-variant="bare"');
    expect(html({ domains: [], variant: "soft" })).toContain('data-variant="soft"');
  });

  test("a semantic suffix is shown inline and submitted as the whole address", () => {
    const at = html({ suffix: "@company.sa", name: "email", defaultValue: "ali@company.sa" });
    expect(at).toContain('value="ali"');
    expect(at).toContain('<input type="hidden" name="email" value="ali@company.sa"');
    const bare = html({ suffix: "company.sa", name: "email", defaultValue: "ali@company.sa" });
    expect(bare).toContain('value="ali"');
  });

  test("icon, loading and clearable sit with the semantic suffix", () => {
    const out = html({
      icon: <svg data-test="mail" />,
      loading: true,
      clearable: true,
      suffix: "@company.sa",
      defaultValue: "ali@company.sa",
    });
    expect(out).toContain('aria-busy="true"');
    expect(out).toContain('data-slot="loader"');
    expect(out).toContain("autocomplete-clear");
    expect(out).toContain("@company.sa");
    expect(out).toContain("--ok-input-ps");
    expect(out).toContain("--ok-input-pe");
  });

  test("reads left to right with an email input mode", () => {
    const out = html();
    expect(out).toContain('dir="ltr"');
    expect(out).toContain('inputMode="email"');
  });

  test("controlled and uncontrolled values render", () => {
    expect(html({ defaultValue: "ada@example.com" })).toContain('value="ada@example.com"');
    expect(html({ value: "ada@example.com" })).toContain('value="ada@example.com"');
  });

  test("StrictMode SSR keeps one email field", () => {
    const out = renderToStaticMarkup(
      <React.StrictMode>
        <EmailInput aria-label="Email" defaultValue="ada@example.com" />
      </React.StrictMode>,
    );
    expect(out.match(/role="combobox"/g)?.length).toBe(1);
    expect(out).toContain('value="ada@example.com"');
  });
});
