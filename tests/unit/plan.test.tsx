// SPDX-License-Identifier: Apache-2.0
import { describe, expect, test } from "bun:test";
import { renderToStaticMarkup } from "react-dom/server";

import { Plan, type PlanStep } from "../../registry/okui/components/plan";
import { ar, en } from "../../registry/okui/lib/messages";

const html = (node: React.ReactElement) => renderToStaticMarkup(node);

const STEPS: PlanStep[] = [
  { id: "a", title: "Read the files", status: "done" },
  { id: "b", title: "Write the fix", status: "running", details: "Changing two lines" },
  { id: "c", title: "Run the tests", status: "pending" },
  { id: "d", title: "Open a pull request", status: "pending" },
];

describe("Plan", () => {
  test("says how far along it is, in the page's language numerals", () => {
    const out = html(<Plan steps={STEPS} />);
    expect(out).toContain(en.plan.title);
    expect(out).toContain("1 of 4");
    expect(en.plan.progress("2", "4")).toBe("2 of 4");
    expect(ar.plan.progress("2", "4")).toBe("2 من 4");
  });

  test("is open while work remains and every step is listed", () => {
    const out = html(<Plan steps={STEPS} />);
    expect(out).toMatch(/aria-expanded="true"/);
    for (const step of STEPS) expect(out).toContain(String(step.title));
    expect(out.match(/<li[^>]*data-slot="trace-item"[^>]*data-status/g)?.length).toBe(4);
  });

  test("folds when every step is done, and says it is complete", () => {
    const done = STEPS.map((step) => ({ ...step, status: "done" as const }));
    const out = html(<Plan steps={done} />);
    expect(out).toMatch(/aria-expanded="false"/);
    expect(out).toContain("data-complete");
    expect(out).toContain("4 of 4");
    expect(html(<Plan steps={STEPS} />)).not.toContain("data-complete");
  });

  test("each step's state is said in words for a screen reader", () => {
    const out = html(<Plan steps={STEPS} />);
    expect(out).toContain(`<span class="sr-only">${en.plan.done}: </span>`);
    expect(out).toContain(`<span class="sr-only">${en.plan.running}: </span>`);
    expect(out).toContain(`<span class="sr-only">${en.plan.pending}: </span>`);
    const failed = html(<Plan steps={[{ id: "x", title: "Deploy", status: "error" }]} />);
    expect(failed).toContain(`${en.plan.error}: `);
    expect(failed).toContain('data-status="error"');
  });

  test("a working step shimmers and so does the header; a failed plan stays open", () => {
    expect(html(<Plan steps={STEPS} />)).toContain("ok-text-shimmer");
    const failed = html(
      <Plan
        steps={[
          { id: "a", title: "One", status: "done" },
          { id: "b", title: "Two", status: "error" },
        ]}
      />,
    );
    expect(failed).toMatch(/aria-expanded="true"/);
    expect(failed).not.toContain("ok-text-shimmer");
  });

  test("a step with details is a line that opens, and one without is plain", () => {
    const out = html(<Plan steps={STEPS} />);
    // the plan itself and the step with details
    expect(out.match(/aria-expanded/g)?.length).toBe(2);
    expect(out).toContain("Changing two lines");
  });

  test("the description shows above the steps", () => {
    const out = html(<Plan steps={STEPS} description="Fix the failing login test" />);
    expect(out.indexOf("Fix the failing login test")).toBeLessThan(out.indexOf("Read the files"));
  });

  test("grouped splits To do and Completed and leaves out an empty group", () => {
    const out = html(<Plan steps={STEPS} grouped />);
    expect(out).toContain(en.plan.todo);
    expect(out).toContain(en.plan.completed);
    expect(out.indexOf(en.plan.todo)).toBeLessThan(out.indexOf(en.plan.completed));
    const none = html(
      <Plan steps={STEPS.map((s) => ({ ...s, status: "pending" as const }))} grouped />,
    );
    expect(none).not.toContain(en.plan.completed);
    expect(html(<Plan steps={STEPS} />)).not.toContain(en.plan.todo);
  });

  test("with no steps and no description it is a plain line", () => {
    const out = html(<Plan steps={[]} />);
    expect(out).toContain(en.plan.title);
    expect(out).not.toContain("aria-expanded");
    expect(out).not.toContain(" of ");
  });

  test("a title replaces the default", () => {
    expect(html(<Plan steps={STEPS} title="Release" />)).toContain("Release");
  });

  test("uses logical classes only", () => {
    const out = html(<Plan steps={STEPS} grouped description="x" />);
    expect(out).not.toMatch(/\b(ml|mr|pl|pr)-\d|text-(left|right)|rounded-(l|r)\b|border-(l|r)\b/);
  });
});

describe("messages", () => {
  test("both languages say every part", () => {
    for (const key of [
      "title",
      "todo",
      "completed",
      "pending",
      "running",
      "done",
      "error",
    ] as const) {
      expect(ar.plan[key]).toMatch(/[؀-ۿ]/);
    }
  });
});
