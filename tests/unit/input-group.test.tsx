// SPDX-License-Identifier: Apache-2.0
import { describe, expect, test } from "bun:test";
import { renderToStaticMarkup } from "react-dom/server";

import { EmailInput } from "../../registry/okui/components/email-input";
import {
  Input,
  InputGroup,
  InputGroupAddon,
  InputGroupInput,
} from "../../registry/okui/components/input";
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

  test("aligns inner buttons to --ok-chip-room with concentric rounded-inner and avoids doubled x padding", () => {
    const clearSearch = renderToStaticMarkup(
      <InputGroup fullWidth>
        <SearchInput aria-label="Search people" clearable defaultValue="Omar" />
      </InputGroup>,
    );
    expect(clearSearch).toContain("[--ok-input-clear:var(--ok-chip-md)]");
    expect(clearSearch).toContain(
      "--ok-input-ps:calc(var(--ok-input-px) + var(--ok-input-icon) + var(--ok-input-gap))",
    );
    expect(clearSearch).toContain(
      "--ok-input-pe:calc(var(--ok-chip-room) + var(--ok-input-clear) + var(--ok-input-gap))",
    );
    expect(clearSearch).toContain("end-(--ok-chip-room)");

    const buttonAddon = renderToStaticMarkup(
      <InputGroup fullWidth>
        <InputGroupInput aria-label="Link" />
        <InputGroupAddon align="inline-end">
          <button type="button">Copy</button>
        </InputGroupAddon>
      </InputGroup>,
    );
    expect(buttonAddon).toContain("[--ok-radius-outer:var(--ok-radius-control)]");
    expect(buttonAddon).toContain("[--ok-inset:var(--ok-chip-room)]");
    expect(buttonAddon).toContain("has-[&gt;button,&gt;a]:pe-(--ok-chip-room)");
    expect(buttonAddon).toContain("[&amp;&gt;button]:rounded-inner");
  });
});
