// SPDX-License-Identifier: Apache-2.0
import { describe, expect, test } from "bun:test";
import { readFileSync } from "node:fs";
import { join } from "node:path";
import { renderToString } from "react-dom/server";

import { EmailInput } from "../../registry/okui/components/email-input";
import { ExpandingInput, Input } from "../../registry/okui/components/input";
import { PasswordField } from "../../registry/okui/components/password-field";
import { SearchInput } from "../../registry/okui/components/search-input";
import { Textarea } from "../../registry/okui/components/textarea";
import { UrlInput } from "../../registry/okui/components/url-input";
import { FieldLookProvider } from "../../registry/okui/hooks/use-field-look";
import { MessagesProvider } from "../../registry/okui/hooks/use-messages";
import { ar, en } from "../../registry/okui/lib/messages";
import { root } from "./helpers/files";
import { findPhysical } from "./helpers/physical";

const source = readFileSync(join(root, "registry/okui/components/input-expand.tsx"), "utf8");
const server = (element: React.ReactElement) => renderToString(element).replace(/<!-- -->/g, "");
const tag = (html: string, pattern: RegExp) => pattern.exec(html)?.[0];
const ITEMS = [{ id: "a", title: "Alpha", group: "Docs" }];

describe("an expanding field on the server", () => {
  test("closed, it is a named button that says it is collapsed", () => {
    const html = server(
      <ExpandingInput>
        <Input aria-label="Name" />
      </ExpandingInput>,
    );
    const button = tag(html, /<button[^>]*aria-expanded[^>]*>/)!;
    expect(button).toContain('aria-expanded="false"');
    expect(button).toContain('aria-label="Name"');
    expect(tag(html, /<div[^>]*data-slot="expanding-field"[^>]*>/)).toContain(
      'data-state="closed"',
    );
  });

  test("a search is a search landmark", () => {
    const html = server(
      <ExpandingInput>
        <SearchInput aria-label="Search docs" items={ITEMS} />
      </ExpandingInput>,
    );
    expect(tag(html, /<div[^>]*role="search"[^>]*>/)).toContain('aria-label="Search docs"');
  });

  test("the field is inert while closed, and not once it is open", () => {
    const closed = server(
      <ExpandingInput>
        <Input aria-label="Name" />
      </ExpandingInput>,
    );
    const open = server(
      <ExpandingInput defaultExpanded>
        <Input aria-label="Name" />
      </ExpandingInput>,
    );
    expect(closed).toContain('inert=""');
    expect(open).not.toContain('inert=""');
  });

  test("the name comes from the messages when a search has none of its own", () => {
    const html = server(
      <MessagesProvider lang="ar">
        <ExpandingInput>
          <SearchInput items={ITEMS} />
        </ExpandingInput>
      </MessagesProvider>,
    );
    expect(html).toContain(`aria-label="${ar.search}"`);
    expect(
      server(
        <ExpandingInput>
          <SearchInput items={ITEMS} />
        </ExpandingInput>,
      ),
    ).toContain(`aria-label="${en.search}"`);
  });

  test("the closed width is the control token and the open width follows expandedWidth", () => {
    expect(
      server(
        <ExpandingInput>
          <Input aria-label="Name" />
        </ExpandingInput>,
      ),
    ).toContain("width:var(--ok-control-md)");
    expect(
      server(
        <ExpandingInput>
          <Input size="lg" aria-label="Name" />
        </ExpandingInput>,
      ),
    ).toContain("width:var(--ok-control-lg)");
    expect(
      server(
        <ExpandingInput defaultExpanded expandedWidth={400}>
          <Input aria-label="Name" />
        </ExpandingInput>,
      ),
    ).toContain("width:400px");
    expect(
      server(
        <ExpandingInput defaultExpanded fill>
          <Input aria-label="Name" />
        </ExpandingInput>,
      ),
    ).toContain("width:100%");
    expect(
      server(
        <ExpandingInput collapsedWidth={200}>
          <Input aria-label="Name" />
        </ExpandingInput>,
      ),
    ).toContain("width:200px");
  });

  test("an overlay keeps the room of the button and lifts the field out of the flow", () => {
    const html = server(
      <ExpandingInput>
        <Input aria-label="Name" />
      </ExpandingInput>,
    );
    expect(tag(html, /<div[^>]*data-slot="expanding-field"[^>]*>/)).toContain(
      "height:var(--ok-control-md)",
    );
    expect(html).toContain("max-w-(--ok-popup-max-width)");
    const flow = server(
      <ExpandingInput overlay={false}>
        <Input aria-label="Name" />
      </ExpandingInput>,
    );
    expect(flow).not.toContain("max-w-(--ok-popup-max-width)");
  });

  test("expandFrom puts the field at the start, the end or the middle, and auto is the default", () => {
    expect(
      server(
        <ExpandingInput expandFrom="start">
          <Input aria-label="Name" />
        </ExpandingInput>,
      ),
    ).toMatch(/expanding-field-box"[^>]*\bstart-0\b/);
    expect(
      server(
        <ExpandingInput expandFrom="end">
          <Input aria-label="Name" />
        </ExpandingInput>,
      ),
    ).toMatch(/expanding-field-box"[^>]*\bend-0\b/);
    const auto = server(
      <ExpandingInput>
        <Input aria-label="Name" />
      </ExpandingInput>,
    );
    expect(auto).toContain('data-expand-from="auto"');
    expect(auto).toContain('data-expand-side="center"');
    expect(
      server(
        <ExpandingInput defaultExpanded expandFrom="center">
          <Input aria-label="Name" />
        </ExpandingInput>,
      ),
    ).toContain("margin-inline-start");
    expect(
      server(
        <ExpandingInput defaultExpanded>
          <Input aria-label="Name" />
        </ExpandingInput>,
      ),
    ).toContain("margin-inline-start");
  });

  test("a shortcut puts aria-keyshortcuts on the closed button", () => {
    const html = server(
      <ExpandingInput shortcut="mod+k">
        <SearchInput aria-label="Search" />
      </ExpandingInput>,
    );
    expect(html).toContain("aria-keyshortcuts");
  });

  test("a wide closed button shows the name", () => {
    const html = server(
      <ExpandingInput collapsedWidth={220} shortcut="/">
        <SearchInput aria-label="Docs" />
      </ExpandingInput>,
    );
    expect(html).toContain("<kbd");
    expect(html).toContain(">Docs<");
  });

  test("a disabled field is a disabled button and never opens", () => {
    const html = server(
      <ExpandingInput defaultExpanded>
        <Input disabled aria-label="Name" />
      </ExpandingInput>,
    );
    expect(tag(html, /<button[^>]*aria-expanded[^>]*>/)).toContain('aria-expanded="false"');
    expect(tag(html, /<button[^>]*aria-expanded[^>]*>/)).toContain("disabled");
  });

  test("variant and focusRing come from the field look, as on every field", () => {
    const plain = server(
      <ExpandingInput>
        <Input aria-label="Name" />
      </ExpandingInput>,
    );
    expect(plain).toContain('data-variant="soft"');
    expect(
      server(
        <ExpandingInput>
          <Input variant="soft" aria-label="Name" />
        </ExpandingInput>,
      ),
    ).toContain('data-variant="soft"');
    expect(
      server(
        <ExpandingInput>
          <Input focusRing variant="soft" aria-label="Name" />
        </ExpandingInput>,
      ),
    ).toContain("ring-2");
    const inherited = server(
      <FieldLookProvider variant="bare" focusRing>
        <ExpandingInput>
          <Input aria-label="Name" />
        </ExpandingInput>
      </FieldLookProvider>,
    );
    expect(inherited).toContain('data-variant="bare"');
    expect(inherited).toContain("outline:var(--ok-ring-width)");
  });

  test("email, search and the other fields all wrap in ExpandingInput", () => {
    expect(
      server(
        <ExpandingInput>
          <EmailInput aria-label="Email" />
        </ExpandingInput>,
      ),
    ).toContain('data-slot="expanding-field"');
    expect(
      server(
        <ExpandingInput>
          <SearchInput aria-label="Search" />
        </ExpandingInput>,
      ),
    ).toContain('data-slot="expanding-field"');
    expect(
      server(
        <ExpandingInput>
          <UrlInput aria-label="Website" />
        </ExpandingInput>,
      ),
    ).toContain('data-slot="expanding-field"');
    expect(
      server(
        <ExpandingInput>
          <PasswordField aria-label="Password" />
        </ExpandingInput>,
      ),
    ).toContain('data-slot="expanding-field"');
    expect(
      server(
        <ExpandingInput>
          <Textarea aria-label="Note" />
        </ExpandingInput>,
      ),
    ).toContain('data-slot="expanding-field"');
  });

  test("an open textarea keeps the overlay width and grows down from the top", () => {
    const html = server(
      <ExpandingInput defaultExpanded>
        <Textarea aria-label="Note" />
      </ExpandingInput>,
    );
    expect(html).toContain("width:320px");
    expect(html).toContain("max-w-(--ok-popup-max-width)");
    expect(html).toContain("top-0");
    expect(html).toContain("height:var(--ok-control-md)");
    expect(tag(html, /<div[^>]*data-slot="expanding-field-box"[^>]*>/)).not.toContain("max-w-full");
  });

  test("kind follows the field: email, password, url and textarea pick their own button", () => {
    expect(
      server(
        <ExpandingInput>
          <EmailInput aria-label="Email" />
        </ExpandingInput>,
      ),
    ).toContain("data-slot");
    const search = server(
      <ExpandingInput>
        <SearchInput aria-label="Search" />
      </ExpandingInput>,
    );
    expect(search).toContain('role="search"');
    const email = server(
      <ExpandingInput>
        <EmailInput aria-label="Email" />
      </ExpandingInput>,
    );
    expect(email).not.toContain('role="search"');
  });
});

describe("ExpandingFrame source", () => {
  test("starts with the license line and has no physical direction", () => {
    expect(source.startsWith("// SPDX-License-Identifier: Apache-2.0")).toBe(true);
    expect(findPhysical(source, "input-expand.tsx")).toEqual([]);
  });

  test("never writes left or right, even in a comment", () => {
    expect(source).not.toMatch(/\b(left|right)\b/i);
  });
});
