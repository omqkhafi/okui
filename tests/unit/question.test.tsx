// SPDX-License-Identifier: Apache-2.0
import { describe, expect, test } from "bun:test";
import { renderToStaticMarkup } from "react-dom/server";

import { Question, type QuestionOption } from "../../registry/okui/components/question";
import { ar, en } from "../../registry/okui/lib/messages";

const html = (node: React.ReactElement) => renderToStaticMarkup(node);

const OPTIONS: QuestionOption[] = [
  { value: "next", label: "Next.js", description: "Server rendering" },
  { value: "vite", label: "Vite" },
];

describe("Question", () => {
  test("asks with its title, the choices and a send button that waits for an answer", () => {
    const out = html(<Question title="Which framework?" options={OPTIONS} />);
    expect(out).toContain('data-slot="question"');
    expect(out).toContain('data-state="asking"');
    expect(out).toContain('role="group"');
    expect(out).toContain("Which framework?");
    expect(out).toContain("Next.js");
    expect(out).toContain("Server rendering");
    expect(out).toContain(en.question.submit);
    expect(out).toMatch(/<button[^>]* disabled=""[^>]*>[^]*?Send answer/);
  });

  test("the group is named by the question, which is announced", () => {
    const out = html(
      <Question title="Which framework?" options={OPTIONS} description="For the docs." />,
    );
    const labelled = out.match(/aria-labelledby="([^"]+)"/)?.[1];
    expect(labelled).toBeTruthy();
    expect(out).toContain(`id="${labelled}" role="alert"`);
    expect(out).toContain("aria-describedby=");
  });

  test("one choice is a radio group and several are checkboxes", () => {
    const one = html(<Question title="Q" options={OPTIONS} />);
    expect(one).toContain('role="radiogroup"');
    expect(one).not.toContain('role="checkbox"');
    const many = html(<Question title="Q" options={OPTIONS} multiple />);
    expect(many).toContain('role="checkbox"');
    expect(many).not.toContain('role="radiogroup"');
  });

  test("other adds a last choice, and its field is closed until it is picked", () => {
    const out = html(<Question title="Q" options={OPTIONS} other />);
    expect(out).toContain(en.question.other);
    expect(out.indexOf("Vite")).toBeLessThan(out.indexOf(en.question.other));
    expect(out).not.toContain("<textarea");
    expect(html(<Question title="Q" options={OPTIONS} />)).not.toContain(en.question.other);
  });

  test("with no choices the person writes, in a field named by the question", () => {
    const out = html(<Question title="What should the file be called?" />);
    expect(out).toContain("<textarea");
    expect(out).toContain(`placeholder="${en.question.otherPlaceholder}"`);
    expect(out).toMatch(/<textarea[^>]*aria-labelledby=/);
    expect(out).not.toContain('role="radiogroup"');
    expect(out).toMatch(/<button[^>]* disabled=""[^>]*>[^]*?Send answer/);
  });

  test("skip is drawn only when you can hear it", () => {
    expect(html(<Question title="Q" options={OPTIONS} />)).not.toContain(en.question.skip);
    expect(html(<Question title="Q" options={OPTIONS} onSkip={() => {}} />)).toContain(
      en.question.skip,
    );
  });

  test("disabled turns every control off", () => {
    const out = html(<Question title="Q" options={OPTIONS} onSkip={() => {}} disabled />);
    expect(out.match(/<button[^>]* disabled=""/g)?.length).toBeGreaterThanOrEqual(2);
  });

  test("the buttons are not marked for a person to confirm", () => {
    expect(html(<Question title="Q" options={OPTIONS} onSkip={() => {}} />)).not.toContain(
      "data-agent-confirm",
    );
  });

  test("answered folds into a line that keeps the labels, in order, and the words", () => {
    const out = html(
      <Question
        title="Which framework?"
        options={OPTIONS}
        state="answered"
        answer={{ values: ["vite", "next"], text: "and Astro" }}
      />,
    );
    expect(out).toContain('data-state="answered"');
    expect(out).not.toContain('role="group"');
    expect(out).not.toContain("<button");
    expect(out).toContain(en.question.answered);
    expect(out.indexOf("Vite")).toBeLessThan(out.indexOf("Next.js"));
    expect(out).toContain("and Astro");
  });

  test("an answer to a value that is not an option shows the value, and skipped says so", () => {
    expect(html(<Question title="Q" state="answered" answer={{ values: ["gone"] }} />)).toContain(
      "gone",
    );
    const skipped = html(<Question title="Q" state="skipped" />);
    expect(skipped).toContain(en.question.skipped);
    expect(skipped).not.toContain("<button");
  });

  test("uses logical classes only", () => {
    const out = html(<Question title="Q" options={OPTIONS} multiple other onSkip={() => {}} />);
    expect(out).not.toMatch(/\b(ml|mr|pl|pr)-\d|text-(left|right)|rounded-(l|r)\b|border-(l|r)\b/);
  });
});

describe("messages", () => {
  test("both languages say every part", () => {
    for (const key of Object.keys(en.question) as (keyof typeof en.question)[]) {
      expect(typeof en.question[key]).toBe("string");
      expect(ar.question[key]).toMatch(/[؀-ۿ]|^$/);
    }
  });
});
