// SPDX-License-Identifier: Apache-2.0
import { describe, expect, test } from "bun:test";
import { renderToStaticMarkup } from "react-dom/server";

import { Reasoning, formatReasoningDuration } from "../../registry/okui/components/reasoning";
import { ar, en } from "../../registry/okui/lib/messages";

const html = (node: React.ReactElement) => renderToStaticMarkup(node);

describe("formatReasoningDuration", () => {
  test("seconds, then minutes and seconds", () => {
    expect(formatReasoningDuration(0)).toBe("0 sec");
    expect(formatReasoningDuration(12)).toBe("12 sec");
    expect(formatReasoningDuration(12.4)).toBe("12 sec");
    expect(formatReasoningDuration(60)).toBe("1 min");
    expect(formatReasoningDuration(65)).toBe("1 min 5 sec");
    expect(formatReasoningDuration(3725)).toBe("62 min 5 sec");
  });
  test("is written with Western digits in Arabic too", () => {
    const out = formatReasoningDuration(12, "ar");
    expect(out).toContain("12");
    expect(out).not.toMatch(/[٠-٩]/);
    expect(out).toMatch(/[؀-ۿ]/);
  });
  test("a bad value is nothing", () => {
    expect(formatReasoningDuration(-1)).toBe("");
    expect(formatReasoningDuration(Number.NaN)).toBe("");
    expect(formatReasoningDuration(Number.POSITIVE_INFINITY)).toBe("");
  });
});

describe("Reasoning", () => {
  test("with no text yet it is a plain line that opens nothing", () => {
    for (const children of [undefined, null, "", "   ", false, []]) {
      const out = html(<Reasoning running>{children}</Reasoning>);
      expect(out).toContain(en.reasoning.thinking);
      expect(out).not.toContain("aria-expanded");
      expect(out).not.toContain("<button");
    }
  });

  test("while it runs the title says it, shimmers, and the row follows the work", () => {
    const out = html(<Reasoning running>Looking at the question</Reasoning>);
    expect(out).toContain('data-status="running"');
    expect(out).toContain(en.reasoning.thinking);
    expect(out).toContain("ok-text-shimmer");
    expect(out).toMatch(/aria-expanded="true"/);
    expect(out).toContain("Looking at the question");
  });

  test("when it ends it folds and names how long it took", () => {
    const out = html(<Reasoning duration={12}>Looking at the question</Reasoning>);
    expect(out).toContain('data-status="done"');
    expect(out).toContain("Thought for 12 sec");
    expect(out).toMatch(/aria-expanded="false"/);
    expect(out).not.toContain("ok-text-shimmer");
  });

  test("without a duration it says only that it thought", () => {
    const out = html(<Reasoning>Some text</Reasoning>);
    expect(out).toContain(en.reasoning.thought);
    expect(out).not.toContain("Thought for");
  });

  test("done with no text at all is a plain line too", () => {
    const out = html(<Reasoning duration={3} />);
    expect(out).toContain("Thought for 3 sec");
    expect(out).not.toContain("aria-expanded");
  });

  test("the answer-now button shows only while it runs and has a handler", () => {
    const label = en.reasoning.answerNow;
    expect(html(<Reasoning running onAnswerNow={() => {}} />)).toContain(label);
    expect(html(<Reasoning running />)).not.toContain(label);
    expect(html(<Reasoning onAnswerNow={() => {}}>text</Reasoning>)).not.toContain(label);
  });

  test("the thinking takes the direction of its own text", () => {
    expect(html(<Reasoning running>نص</Reasoning>)).toContain('dir="auto"');
  });

  test("a title can replace the written one", () => {
    expect(html(<Reasoning title="Planning">x</Reasoning>)).toContain("Planning");
  });

  test("uses logical classes only", () => {
    const out = html(
      <Reasoning running onAnswerNow={() => {}}>
        text
      </Reasoning>,
    );
    expect(out).not.toMatch(/\b(ml|mr|pl|pr)-\d|text-(left|right)|rounded-(l|r)\b|border-(l|r)\b/);
  });
});

describe("messages", () => {
  test("both languages say every part", () => {
    expect(ar.reasoning.thinking).toMatch(/[؀-ۿ]/);
    expect(ar.reasoning.thought).toMatch(/[؀-ۿ]/);
    expect(ar.reasoning.thoughtFor("12 ث")).toContain("12 ث");
    expect(ar.reasoning.answerNow).toMatch(/[؀-ۿ]/);
  });
});
