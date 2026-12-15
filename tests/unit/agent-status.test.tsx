// SPDX-License-Identifier: Apache-2.0
import { describe, expect, test } from "bun:test";
import { renderToStaticMarkup } from "react-dom/server";

import { AgentStatus, formatClock, formatCost } from "../../registry/okui/components/agent-status";

const html = (node: React.ReactElement) => renderToStaticMarkup(node);

describe("AgentStatus", () => {
  test("is a status that names the phase", () => {
    const out = html(<AgentStatus phase="working" />);
    expect(out).toContain('data-slot="agent-status"');
    expect(out).toContain('role="status"');
    expect(out).toContain('data-phase="working"');
    expect(out).toContain("Working");
  });

  test("waiting is the move of the person, working is the move of the agent", () => {
    expect(html(<AgentStatus phase="waiting" />)).toContain('data-turn="you"');
    expect(html(<AgentStatus phase="waiting" />)).toContain("Your move");
    expect(html(<AgentStatus phase="paused" />)).toContain('data-turn="you"');
    expect(html(<AgentStatus phase="working" />)).toContain('data-turn="agent"');
    expect(html(<AgentStatus phase="working" turn="you" />)).toContain('data-turn="you"');
  });

  test("a finished phase has no move", () => {
    for (const phase of ["idle", "done", "error"] as const) {
      expect(html(<AgentStatus phase={phase} />)).not.toContain("data-turn");
    }
  });

  test("the clock is hidden from assistive technology and a finished run says how long it took", () => {
    const out = html(<AgentStatus phase="done" elapsed={126} />);
    expect(out).toContain("2:06");
    expect(out).toContain("Took 126 seconds");
    expect(out).toContain('aria-hidden="true"');
    expect(html(<AgentStatus phase="working" elapsed={5} />)).not.toContain("Took");
  });

  test("the clock counts from the start and stops at the end", () => {
    const out = html(<AgentStatus phase="done" startedAt={1_000} endedAt={66_000} />);
    expect(out).toContain("1:05");
  });

  test("a budget turns the cost to a warning and then an error, in words too", () => {
    const near = html(<AgentStatus phase="working" cost={0.042} budget={0.05} />);
    expect(near).toContain('data-budget="near"');
    expect(near).toContain("Close to the budget");
    expect(near).toContain("text-warning");
    const over = html(<AgentStatus phase="working" cost={0.06} budget={0.05} />);
    expect(over).toContain('data-budget="over"');
    expect(over).toContain("Over the budget");
    expect(html(<AgentStatus phase="working" cost={0.01} budget={0.05} />)).not.toContain(
      "data-budget",
    );
  });

  test("tokens are compact and the price is in the currency", () => {
    const out = html(<AgentStatus phase="working" cost={1.5} tokens={18400} />);
    expect(out).toContain("$1.50");
    expect(out).toContain("18.4K");
    expect(html(<AgentStatus phase="working" cost={2} currency="EUR" />)).toContain("€2.00");
  });

  test("stop shows while it runs, resume while it is paused, and neither asks a person", () => {
    const stop = html(<AgentStatus phase="working" onStop={() => {}} />);
    expect(stop).toContain('aria-label="Stop"');
    expect(stop).not.toContain("data-agent-confirm");
    expect(html(<AgentStatus phase="done" onStop={() => {}} />)).not.toContain('aria-label="Stop"');
    const resume = html(<AgentStatus phase="paused" onResume={() => {}} />);
    expect(resume).toContain('aria-label="Resume"');
    expect(html(<AgentStatus phase="working" onResume={() => {}} />)).not.toContain("Resume");
  });

  test("the line about the work follows its own direction", () => {
    expect(html(<AgentStatus phase="working" label="Editing a.ts" />)).toContain('dir="auto"');
  });

  test("formats", () => {
    expect(formatClock(5)).toBe("0:05");
    expect(formatClock(3725)).toBe("1:02:05");
    expect(formatClock(-3)).toBe("0:00");
    expect(formatCost(0.042, "USD", "en")).toBe("$0.042");
    expect(formatCost(3, "NOPE", "en")).toBe("3.00 NOPE");
  });
});
