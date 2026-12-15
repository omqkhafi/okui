// SPDX-License-Identifier: Apache-2.0
import { describe, expect, test } from "bun:test";
import { renderToStaticMarkup } from "react-dom/server";

import { Context } from "../../registry/okui/components/context";
import { ar, en } from "../../registry/okui/lib/messages";

const html = (node: React.ReactElement) => renderToStaticMarkup(node);

describe("Context", () => {
  test("is a button named for a screen reader with the share used", () => {
    const out = html(<Context used={84_000} limit={200_000} />);
    expect(out).toContain(`aria-label="${en.context.label("42%")}"`);
    expect(out).toContain("42%");
    expect(out).toMatch(/<button/);
    expect(out).toContain('data-slot="context"');
  });

  test("the ring is a decoration and the percentage is always written", () => {
    const ring = html(<Context used={50} limit={100} />);
    expect(ring).toMatch(/<svg[^>]*aria-hidden="true"/);
    expect(ring).toContain("50%");
    expect(ring).toContain('stroke-dasharray="50 100"');
    const bar = html(<Context used={50} limit={100} variant="bar" />);
    expect(bar).not.toContain("<svg");
    expect(bar).toContain("width:50%");
    expect(bar).toContain("50%");
  });

  test("turns to a warning at 70% and an error at 90%", () => {
    const level = (used: number) =>
      /data-level="(\w+)"/.exec(html(<Context used={used} limit={100} />))?.[1];
    expect(level(10)).toBe("default");
    expect(level(69)).toBe("default");
    expect(level(70)).toBe("warning");
    expect(level(89)).toBe("warning");
    expect(level(90)).toBe("destructive");
    expect(level(250)).toBe("destructive");
  });

  test("past the window the ring is full and the number is honest", () => {
    const out = html(<Context used={250} limit={200} />);
    expect(out).toContain("125%");
    expect(out).toContain('stroke-dasharray="100 100"');
  });

  test("a limit of zero or a negative use is zero, not NaN", () => {
    expect(html(<Context used={5} limit={0} />)).toContain("0%");
    expect(html(<Context used={-5} limit={100} />)).toContain("0%");
    expect(html(<Context used={Number.NaN} limit={100} />)).not.toContain("NaN");
  });

  test("writes the percentage with Western digits and uses logical classes only", () => {
    const out = html(<Context used={84_000} limit={200_000} />);
    expect(out).not.toMatch(/[٠-٩]/);
    expect(out).not.toMatch(/\b(ml|mr|pl|pr)-\d|text-(left|right)|rounded-(l|r)\b|border-(l|r)\b/);
  });
});

describe("messages", () => {
  test("say the numbers in both languages", () => {
    expect(en.context.of("84K", "200K")).toBe("84K of 200K tokens");
    expect(en.context.left("116K")).toBe("116K left");
    expect(ar.context.of("84", "200")).toContain("84");
    expect(ar.context.label("42%")).toContain("42%");
    for (const key of [
      "title",
      "full",
      "input",
      "output",
      "reasoning",
      "cachedInput",
      "cacheWrite",
      "cost",
    ] as const) {
      expect(ar.context[key]).toMatch(/[؀-ۿ]/);
    }
  });
});
