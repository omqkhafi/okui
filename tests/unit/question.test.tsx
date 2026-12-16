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

// The opening tag that carries `data-slot="question"` and the class of it.
const rootClass = (out: string) =>
  /<div[^>]*data-slot="question"[^>]*class="([^"]*)"/.exec(out)?.[1] ?? "";
const rows = (out: string) =>
  [...out.matchAll(/<div[^>]*>/g)]
    .map((tag) => tag[0])
    .filter((tag) => tag.includes("data-question-row"))
    .map((tag) => /class="([^"]*)"/.exec(tag)?.[1] ?? "");

describe("Question as a surface (layer rules 5 and 6)", () => {
  test("soft draws its own panel on a step of the fill, bare draws none", () => {
    const soft = html(<Question title="Q" options={OPTIONS} />);
    expect(soft).toContain('data-variant="soft"');
    expect(rootClass(soft)).toContain("bg-(--ok-fill-1)");
    expect(rootClass(soft)).toContain("p-3");
    const bare = html(<Question title="Q" options={OPTIONS} variant="bare" />);
    expect(bare).toContain('data-variant="bare"');
    expect(rootClass(bare)).not.toMatch(/(^| )(bg-|p-\d|rounded)/);
  });

  test("neither variant paints with an opaque color that matches one surface only", () => {
    for (const variant of ["soft", "bare"] as const) {
      const out = html(<Question title="Q" options={OPTIONS} variant={variant} other />);
      // Question's own classes: its root and its rows. (The radio's own mark is `bg-primary`.)
      for (const own of [rootClass(out), ...rows(out)]) {
        expect(own).not.toMatch(/(^| )bg-(muted|card|background|foreground)\b/);
        expect(own).not.toContain("--ok-surface-sunken");
      }
    }
  });

  test.each([false, true])(
    "a picked row has its mark, one fill step deeper and weight 500, and is never inverted (multiple: %s)",
    (multiple) => {
      const out = html(<Question title="Q" options={OPTIONS} multiple={multiple} other />);
      const found = rows(out);
      expect(found).toHaveLength(OPTIONS.length + 1);
      for (const row of found) {
        // Rest is one step, picked is the next.
        expect(row).toContain("bg-(--ok-fill-1)");
        expect(row).toContain("has-data-checked:bg-(--ok-fill-2)");
        // No inverted block, and nothing that turns the row white or black.
        expect(row).not.toMatch(
          /bg-(foreground|background|card|primary)\b|text-background|text-primary-foreground|border-background/,
        );
        expect(row).not.toMatch(/has-data-checked:(bg-foreground|text-background)/);
        expect(row).not.toContain("data-checked:bg-background");
      }
      // The mark is the choice control itself: a radio dot or a check, and the label says weight 500.
      expect(out.match(new RegExp(`role="${multiple ? "checkbox" : "radio"}"`, "g"))).toHaveLength(
        OPTIONS.length + 1,
      );
      expect(out).toContain("group-has-data-checked/question-row:font-medium");
      expect(out).toContain("font-normal");
    },
  );
});

describe("Question as a decision", () => {
  const WAYS: QuestionOption[] = [
    { value: "merge", label: "Merge now", description: "Runs it.", risk: "high" },
    { value: "pr", label: "Open a pull request", risk: "low", recommended: true },
    { value: "later", label: "Not yet" },
  ];

  test("with instant, each way is a button with its number and no Send button", () => {
    const out = html(<Question instant title="Merge it?" options={WAYS} />);
    expect(out).toContain('aria-keyshortcuts="1"');
    expect(out).toContain('aria-keyshortcuts="3"');
    expect(out).not.toContain('aria-keyshortcuts="4"');
    expect(out).not.toContain(en.question.submit);
    expect(out).not.toContain('role="radiogroup"');
  });

  test("every instant way is for a person, so it carries the agent mark", () => {
    const out = html(<Question instant title="x" options={WAYS} />);
    expect(out.match(/data-agent-confirm=/g)?.length).toBe(3);
  });

  test("risk is said in words, and a recommended way says so", () => {
    const out = html(<Question instant title="x" options={WAYS} />);
    expect(out).toContain("High risk");
    expect(out).toContain("Low risk");
    expect(out).toContain('data-risk="high"');
    expect(out).toContain("Recommended");
  });

  test("a plain choice also writes its risk and recommendation", () => {
    const out = html(<Question title="x" options={WAYS} />);
    expect(out).toContain("High risk");
    expect(out).toContain("Recommended");
    expect(out).toContain('role="radiogroup"');
  });

  test("the answered line keeps the answer with its highest risk", () => {
    const out = html(
      <Question
        title="x"
        options={WAYS}
        state="answered"
        answer={{ values: ["pr", "merge"] }}
        instant
      />,
    );
    expect(out).toContain('data-state="answered"');
    expect(out).toContain('data-risk="high"');
    expect(out).not.toContain('data-risk="low"');
  });

  test("Undo is offered only with onUndo, shows the seconds, and only once answered", () => {
    const answered = { state: "answered" as const, answer: { values: ["pr"] } };
    const plain = html(<Question title="x" options={WAYS} {...answered} onUndo={() => {}} />);
    expect(plain).toContain("Undo");
    expect(plain).not.toContain("tabular-nums");
    const counting = html(
      <Question title="x" options={WAYS} {...answered} onUndo={() => {}} undoSeconds={10} />,
    );
    expect(counting).toContain("10");
    expect(
      html(<Question title="x" options={WAYS} {...answered} undoSeconds={10} />),
    ).not.toContain("Undo");
    expect(html(<Question title="x" options={WAYS} onUndo={() => {}} />)).not.toContain("Undo");
  });

  test("a status region stays on the page in both states when it can speak", () => {
    expect(html(<Question instant title="x" options={WAYS} />)).toContain("question-status");
    expect(
      html(<Question title="x" options={WAYS} state="answered" onUndo={() => {}} />),
    ).toContain("question-status");
    expect(html(<Question title="x" options={WAYS} />)).not.toContain("question-status");
  });

  test("the words exist in both languages", () => {
    expect(en.question.chose("A")).toBe("You chose A");
    expect(ar.question.chose("أ")).toMatch(/[؀-ۿ]/);
    expect(ar.question.risk.high).toMatch(/[؀-ۿ]/);
    expect(ar.question.undone).toMatch(/[؀-ۿ]/);
  });
});

describe("messages", () => {
  test("both languages say every part", () => {
    for (const key of Object.keys(en.question) as (keyof typeof en.question)[]) {
      const word = ar.question[key];
      const said = typeof word === "function" ? word("x") : word;
      const words = typeof said === "object" ? Object.values(said) : [said];
      for (const one of words) expect(one).toMatch(/[؀-ۿ]|^$/);
    }
  });
});
