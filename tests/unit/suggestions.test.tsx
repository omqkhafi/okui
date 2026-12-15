// SPDX-License-Identifier: Apache-2.0
import { describe, expect, test } from "bun:test";
import { renderToStaticMarkup } from "react-dom/server";

import { Suggestion, Suggestions } from "../../registry/okui/components/suggestions";
import { ar, en } from "../../registry/okui/lib/messages";

const html = (node: React.ReactElement) => renderToStaticMarkup(node);

const row = (props: Partial<React.ComponentProps<typeof Suggestions>> = {}) => (
  <Suggestions {...props}>
    <Suggestion suggestion="Summarize this file" />
    <Suggestion suggestion="Explain the error in detail so I can fix it">
      Explain the error
    </Suggestion>
  </Suggestions>
);

describe("Suggestions", () => {
  test("is a named group of buttons", () => {
    const out = html(row());
    expect(out).toContain('role="group"');
    expect(out).toContain(`aria-label="${en.suggestions.label}"`);
    expect(out.match(/<button/g)?.length).toBe(2);
    expect(out).toContain('data-slot="suggestions"');
  });

  test("the button says the prompt, or the shorter label it is given", () => {
    const out = html(row());
    expect(out).toContain("Summarize this file");
    expect(out).toContain("Explain the error");
    expect(out).not.toContain(">Explain the error in detail so I can fix it<");
  });

  test("a short label keeps the whole prompt as the title of the button", () => {
    const out = html(row());
    expect(out).toContain('title="Explain the error in detail so I can fix it"');
    expect(out.match(/title=/g)?.length).toBe(1);
  });

  test("the default row scrolls sideways and wrap breaks onto lines", () => {
    expect(html(row())).toContain('data-slot="scroll-area');
    expect(html(row())).toContain('data-layout="scroll"');
    const wrap = html(row({ layout: "wrap" }));
    expect(wrap).toContain("flex-wrap");
    expect(wrap).not.toContain('data-slot="scroll-area');
  });

  test("a label of your own names the group", () => {
    expect(html(row({ label: "Try asking" }))).toContain('aria-label="Try asking"');
  });

  test("disabled turns every suggestion off, and one can be turned off alone", () => {
    expect(html(row({ disabled: true })).match(/ disabled=""/g)?.length).toBe(2);
    const one = html(
      <Suggestions>
        <Suggestion suggestion="a" disabled />
        <Suggestion suggestion="b" />
      </Suggestions>,
    );
    expect(one.match(/ disabled=""/g)?.length).toBe(1);
  });

  test("the buttons are not marked for a person to confirm", () => {
    expect(html(row())).not.toContain("data-agent-confirm");
  });

  test("uses logical classes only", () => {
    const out = html(row({ layout: "wrap" }));
    expect(out).not.toMatch(/\b(ml|mr|pl|pr)-\d|text-(left|right)|rounded-(l|r)\b|border-(l|r)\b/);
  });
});

describe("messages", () => {
  test("both languages name the group", () => {
    expect(ar.suggestions.label).toMatch(/[؀-ۿ]/);
  });
});
