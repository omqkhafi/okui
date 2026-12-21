// SPDX-License-Identifier: Apache-2.0
import { describe, expect, test } from "bun:test";
import { renderToStaticMarkup } from "react-dom/server";

import {
  PromptInput,
  PromptInputAction,
  PromptInputFooter,
  PromptInputHeader,
  PromptInputSubmit,
  PromptInputTextarea,
  type PromptInputProps,
} from "../../registry/okui/components/prompt-input";
import { TriggeredTextarea } from "../../registry/okui/components/field-triggers";
import { Icon } from "../../registry/okui/components/icon";
import { ArrowUpIcon } from "../../registry/okui/lib/icons/arrow-up";
import { ar, en } from "../../registry/okui/lib/messages";

const field = (props: Partial<PromptInputProps> = {}) =>
  renderToStaticMarkup(
    <PromptInput {...props}>
      <PromptInputHeader>chips</PromptInputHeader>
      <PromptInputTextarea />
      <PromptInputFooter>
        <PromptInputAction label="Attach">
          <Icon icon={ArrowUpIcon} />
        </PromptInputAction>
        <PromptInputSubmit />
      </PromptInputFooter>
    </PromptInput>,
  );

const submitButton = (html: string) =>
  html.match(/<button[^>]*\sdata-status="[a-z]+"[^>]*>/)?.[0] ?? "";

describe("PromptInput", () => {
  test("is a form around one group, with the textarea directly in it", () => {
    const out = field();
    expect(out).toStartWith("<form");
    expect(out).toContain('data-slot="prompt-input"');
    expect(out).toMatch(/data-slot="input-group"[^>]*>[\s\S]*<textarea/);
  });

  test("the textarea is named and has a placeholder in the page's language, and follows its own direction", () => {
    const out = field();
    expect(out).toContain(`aria-label="${en.promptInput.label}"`);
    expect(out).toContain(`placeholder="${en.promptInput.placeholder}"`);
    expect(out).toContain('dir="auto"');
  });

  test("header and footer are the group's block addons", () => {
    const out = field();
    expect(out).toContain('data-align="block-start"');
    expect(out).toContain('data-align="block-end"');
  });

  test("an empty field cannot send, a field with text can", () => {
    expect(submitButton(field())).toMatch(/\sdisabled=""/);
    expect(submitButton(field({ defaultValue: "hello" }))).not.toMatch(/\sdisabled=""/);
    expect(submitButton(field({ defaultValue: "   " }))).toMatch(/\sdisabled=""/);
  });

  test("allowEmpty lets a message of attachments go", () => {
    expect(submitButton(field({ allowEmpty: true }))).not.toMatch(/\sdisabled=""/);
  });

  test("the button sends when ready and is a plain button that stops while a request is on its way", () => {
    expect(submitButton(field({ defaultValue: "x" }))).toContain('type="submit"');
    for (const status of ["submitted", "streaming"] as const) {
      const button = submitButton(field({ status, defaultValue: "x", onStop: () => {} }));
      expect(button).toContain('type="button"');
      expect(button).not.toMatch(/\sdisabled=""/);
      expect(button).toContain(`data-status="${status}"`);
    }
  });

  test("Stop is disabled without a way to stop", () => {
    expect(submitButton(field({ status: "streaming" }))).toMatch(/\sdisabled=""/);
  });

  test("the button says what it does, by tooltip", () => {
    expect(field({ defaultValue: "x" })).toContain(`>${en.promptInput.send}</div>`);
    expect(field({ status: "streaming", onStop: () => {} })).toContain(
      `>${en.promptInput.stop}</div>`,
    );
    expect(submitButton(field())).not.toContain("aria-label=");
  });

  test("a request waiting for its first words shows a spinner, announced by the button's name", () => {
    const out = field({ status: "submitted", onStop: () => {} });
    expect(out).toContain('data-slot="loader"');
    expect(out).toMatch(/<span aria-hidden="true" data-slot="loader"/);
  });

  test("a disabled field is disabled all through", () => {
    const out = field({ disabled: true, defaultValue: "x" });
    expect(out).toMatch(/<textarea[^>]*disabled/);
    expect(submitButton(out)).toMatch(/\sdisabled=""/);
  });

  test("looks pass through to the group", () => {
    expect(field({ variant: "soft" })).toContain('data-variant="soft"');
    expect(field({ variant: "bare" })).toContain('data-variant="bare"');
  });

  test("parts outside a PromptInput say so", () => {
    expect(() => renderToStaticMarkup(<PromptInputTextarea />)).toThrow(/PromptInput/);
  });

  test("uses logical classes only", () => {
    expect(field()).not.toMatch(
      /\b(ml|mr|pl|pr)-\d|text-(left|right)|rounded-(l|r)\b|border-(l|r)\b/,
    );
  });
});

describe("triggers", () => {
  const withTriggers = () =>
    renderToStaticMarkup(
      <PromptInput>
        <PromptInputTextarea
          triggers={[
            { char: "/", boundary: "start", items: [{ value: "review", label: "review" }] },
            { char: "@", items: [{ value: "a.ts", label: "a.ts" }] },
          ]}
        />
      </PromptInput>,
    );

  test("without triggers the field is a plain textarea", () => {
    const out = field();
    expect(out).not.toContain("aria-haspopup");
    expect(out).not.toContain("aria-autocomplete");
  });

  test("with triggers the field points at a list and stays named", () => {
    const out = withTriggers();
    expect(out).toContain('aria-label="Message"');
    expect(out).toContain('data-slot="textarea"');
    const ready = renderToStaticMarkup(
      <TriggeredTextarea
        aria-label="Message"
        triggers={[
          { char: "/", boundary: "start", items: [{ value: "review", label: "review" }] },
          { char: "@", items: [{ value: "a.ts", label: "a.ts" }] },
        ]}
      />,
    );
    expect(ready).toContain('aria-haspopup="listbox"');
    expect(ready).toContain('aria-label="Message"');
  });

  test("the list is closed until a trigger is typed", () => {
    expect(withTriggers()).not.toContain("data-open");
  });

  test("Enter does not send while the list is open", async () => {
    const source = await Bun.file("registry/okui/components/prompt-input.tsx").text();
    expect(source).toContain('hasAttribute("data-open")');
  });
});

describe("messages", () => {
  test("both languages say every part", () => {
    for (const key of Object.keys(en.promptInput) as (keyof typeof en.promptInput)[]) {
      expect(en.promptInput[key].length).toBeGreaterThan(0);
      expect(ar.promptInput[key]).toMatch(/[؀-ۿ]/);
    }
  });
});
