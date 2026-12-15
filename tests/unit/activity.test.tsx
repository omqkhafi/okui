// SPDX-License-Identifier: Apache-2.0
import { describe, expect, test } from "bun:test";
import { renderToStaticMarkup } from "react-dom/server";

import {
  Activity,
  formatOffset,
  type ActivityEntry,
} from "../../registry/okui/components/activity";

const html = (node: React.ReactElement) => renderToStaticMarkup(node);
const START = Date.UTC(2026, 11, 15, 9, 0, 0);

const ENTRIES: ActivityEntry[] = [
  { id: "1", kind: "read", target: "src/app.ts", at: START + 4000, duration: 0.1 },
  { id: "2", kind: "write", target: "src/app.ts", at: START + 9000, reversible: true },
  { id: "3", kind: "command", target: "bun test", status: "error", detail: <p>3 failed</p> },
  { id: "4", kind: "command", target: "rm -rf dist", status: "denied" },
  { id: "5", kind: "write", target: "a.json", status: "undone" },
];

describe("Activity", () => {
  test("is a named log with one line for each entry", () => {
    const out = html(<Activity entries={ENTRIES} />);
    expect(out).toContain('data-slot="activity"');
    expect(out).toContain('role="log"');
    expect(out).toContain('aria-label="Activity"');
    expect(out.match(/data-slot="trace-item"/g)?.length).toBe(5);
    expect(out).toContain("Read");
    expect(out).toContain("Wrote");
    expect(out).toContain("Ran");
  });

  test("a target is shown as written, left to right", () => {
    const out = html(<Activity entries={ENTRIES} />);
    expect(out).toContain('<bdi dir="ltr" class="font-mono text-[0.9em]">rm -rf dist</bdi>');
  });

  test("counts are of the whole run, with the failed and the undone", () => {
    const out = html(<Activity entries={ENTRIES} />);
    expect(out).toContain("Actions: 5");
    expect(out).toContain("Failed: 1");
    expect(out).toContain("Undone: 1");
  });

  test("a filter for each kind present, and one for problems when there are any", () => {
    const out = html(<Activity entries={ENTRIES} />);
    expect(out).toContain('data-kind="read"');
    expect(out).toContain('data-kind="write"');
    expect(out).toContain('data-kind="command"');
    expect(out).not.toContain('data-kind="network"');
    expect(out).toContain("Problems only");
    expect(html(<Activity entries={ENTRIES.slice(0, 2)} />)).not.toContain("Problems only");
  });

  test("a status that is not done is said in words", () => {
    const out = html(<Activity entries={ENTRIES} />);
    expect(out).toContain("Failed");
    expect(out).toContain("Denied");
    expect(out).toContain("Undone");
    expect(out).toContain("line-through");
  });

  test("time reads as how far into the run when it began", () => {
    expect(html(<Activity entries={ENTRIES} startedAt={START} />)).toContain("+0:04");
    expect(html(<Activity entries={ENTRIES} startedAt={START} />)).toContain("+0:09");
    expect(html(<Activity entries={ENTRIES.slice(0, 1)} />)).not.toContain("+0:");
  });

  test("a line with detail opens, and a failed one starts open", () => {
    const out = html(<Activity entries={ENTRIES} />);
    expect(out).toContain('data-slot="collapsible-panel"');
    expect(out).toContain("3 failed");
  });

  test("undo shows only on a reversible done line, and only with a handler", () => {
    expect(html(<Activity entries={ENTRIES} />)).not.toContain('Undo<span class="sr-only">');
    const out = html(<Activity entries={ENTRIES} onUndo={() => {}} />);
    expect(out.match(/Undo<span class="sr-only">/g)?.length).toBe(1);
    expect(out).toContain("src/app.ts");
  });

  test("filters can be turned off, and an empty list says so", () => {
    expect(html(<Activity entries={ENTRIES} filters={false} />)).not.toContain("Actions:");
    expect(html(<Activity entries={[]} />)).toContain("Nothing has happened yet.");
  });

  test("an own name wins", () => {
    expect(html(<Activity entries={[]} aria-label="Run 4" />)).toContain('aria-label="Run 4"');
  });

  test("formats", () => {
    expect(formatOffset(75)).toBe("1:15");
    expect(formatOffset(-4)).toBe("0:00");
  });
});
