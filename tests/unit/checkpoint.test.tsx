// SPDX-License-Identifier: Apache-2.0
import { describe, expect, test } from "bun:test";
import { renderToStaticMarkup } from "react-dom/server";

import { Checkpoint } from "../../registry/okui/components/checkpoint";

const html = (node: React.ReactElement) => renderToStaticMarkup(node);

const OPTIONS = [
  { value: "merge", label: "Merge now", description: "Runs it.", risk: "high" as const },
  { value: "pr", label: "Open a pull request", risk: "low" as const, recommended: true },
  { value: "later", label: "Not yet" },
];

describe("Checkpoint", () => {
  test("is a named group of ways while it is open", () => {
    const out = html(<Checkpoint title="Merge it?" description="12 files" options={OPTIONS} />);
    expect(out).toContain('data-slot="checkpoint"');
    expect(out).toContain('data-state="open"');
    expect(out).toContain('role="group"');
    expect(out).toContain("aria-labelledby");
    expect(out).toContain("Merge it?");
    expect(out).toContain("Merge now");
    expect(out).toContain("Runs it.");
  });

  test("risk is said in words, and a recommended way says so", () => {
    const out = html(<Checkpoint title="x" options={OPTIONS} />);
    expect(out).toContain("High risk");
    expect(out).toContain("Low risk");
    expect(out).toContain('data-risk="high"');
    expect(out).toContain("Recommended");
  });

  test("the first nine ways answer to a number", () => {
    const out = html(<Checkpoint title="x" options={OPTIONS} />);
    expect(out).toContain('aria-keyshortcuts="1"');
    expect(out).toContain('aria-keyshortcuts="3"');
    expect(out).not.toContain('aria-keyshortcuts="4"');
  });

  test("every way is for a person, so it carries the agent mark", () => {
    const out = html(<Checkpoint title="x" options={OPTIONS} />);
    expect(out.match(/data-agent-confirm=/g)?.length).toBe(3);
  });

  test("a decided one is a receipt with the choice and its risk", () => {
    const out = html(<Checkpoint title="Merge it?" options={OPTIONS} defaultValue="merge" />);
    expect(out).toContain('data-state="decided"');
    expect(out).toContain('data-risk="high"');
    expect(out).toContain("Merge now");
    expect(out).toContain("High risk");
    expect(out).not.toContain('role="group"');
    expect(out).not.toContain("Undo");
  });

  test("a status region stays on the page in both states", () => {
    expect(html(<Checkpoint title="x" options={OPTIONS} />)).toContain("checkpoint-status");
    expect(html(<Checkpoint title="x" options={OPTIONS} value="pr" />)).toContain(
      "checkpoint-status",
    );
  });

  test("a way back is offered only when you give one, and shows the seconds left", () => {
    const plain = html(<Checkpoint title="x" options={OPTIONS} value="pr" onUndo={() => {}} />);
    expect(plain).toContain("Undo");
    expect(plain).not.toContain("tabular-nums");
    const window = html(
      <Checkpoint title="x" options={OPTIONS} value="pr" onUndo={() => {}} undoSeconds={10} />,
    );
    expect(window).toContain("10");
    expect(
      html(<Checkpoint title="x" options={OPTIONS} value="pr" undoSeconds={10} />),
    ).not.toContain("Undo");
  });

  test("an unknown value leaves the question open", () => {
    expect(html(<Checkpoint title="x" options={OPTIONS} value="nope" />)).toContain(
      'data-state="open"',
    );
  });

  test("disabled turns the ways off", () => {
    expect(html(<Checkpoint title="x" options={OPTIONS} disabled />)).toContain("disabled");
  });
});
