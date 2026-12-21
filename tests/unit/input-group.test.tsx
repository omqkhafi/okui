// SPDX-License-Identifier: Apache-2.0
import { describe, expect, test } from "bun:test";
import { renderToStaticMarkup } from "react-dom/server";

import { EmailInput } from "../../registry/okui/components/email-input";
import { Input, InputGroup, InputGroupInput } from "../../registry/okui/components/input";
import { PasswordField } from "../../registry/okui/components/password-field";
import { SearchInput } from "../../registry/okui/components/search-input";
import { UrlInput } from "../../registry/okui/components/url-input";

const fields = [
  ["Input", () => <Input aria-label="x" />],
  ["EmailInput", () => <EmailInput aria-label="x" />],
  ["SearchInput", () => <SearchInput aria-label="x" />],
  ["UrlInput", () => <UrlInput aria-label="x" />],
  ["PasswordField", () => <PasswordField aria-label="x" />],
  ["InputGroupInput", () => <InputGroupInput aria-label="x" />],
] as const;

describe("fields inside InputGroup", () => {
  for (const [name, field] of fields) {
    test(`${name} has no nested box, self-focus or nested input-group`, () => {
      const html = renderToStaticMarkup(<InputGroup>{field()}</InputGroup>);
      expect(html.match(/data-slot="input-group"/g)?.length).toBe(1);
      const inner = /<input[^>]*class="([^"]*)"/.exec(html)![1]!;
      expect(inner).toContain("focus-visible:outline-none");
      expect(inner).not.toContain("ok-focus-ring");
      expect(html).toContain("focus-visible)]:outline-(--ok-mark)");
    });
  }
});
