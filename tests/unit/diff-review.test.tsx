// SPDX-License-Identifier: Apache-2.0
import { describe, expect, test } from "bun:test";
import { renderToStaticMarkup } from "react-dom/server";

import {
  DiffReview,
  diffStats,
  parseDiff,
  type DiffFile,
} from "../../registry/okui/components/diff-review";

const html = (node: React.ReactElement) => renderToStaticMarkup(node);

const PATCH = [
  "diff --git a/src/a.ts b/src/a.ts",
  "index 111..222 100644",
  "--- a/src/a.ts",
  "+++ b/src/a.ts",
  "@@ -8,3 +8,4 @@ function one() {",
  " keep",
  "-old",
  "+new",
  "+more",
  "@@ -30,2 +31,2 @@",
  "-x",
  "+y",
  "\\ No newline at end of file",
  "--- a/b.json",
  "+++ b/b.json",
  "@@ -1,1 +1,2 @@",
  " {",
  '+  "a": 1',
].join("\n");

describe("parseDiff", () => {
  const files = parseDiff(PATCH);

  test("reads files, hunks and lines", () => {
    expect(files.map((file) => file.path)).toEqual(["src/a.ts", "b.json"]);
    expect(files[0]?.hunks.length).toBe(2);
    expect(files[0]?.hunks[0]?.lines).toEqual([
      { type: "context", text: "keep" },
      { type: "remove", text: "old" },
      { type: "add", text: "new" },
      { type: "add", text: "more" },
    ]);
  });

  test("keeps where a hunk starts and what it is about", () => {
    const hunk = files[0]?.hunks[0];
    expect(hunk?.oldStart).toBe(8);
    expect(hunk?.newStart).toBe(8);
    expect(hunk?.title).toBe("function one() {");
    expect(files[0]?.hunks[1]?.newStart).toBe(31);
    expect(files[0]?.hunks[1]?.title).toBeUndefined();
  });

  test("gives each hunk an id from the path and its place", () => {
    expect(files[0]?.hunks.map((hunk) => hunk.id)).toEqual(["src/a.ts#1", "src/a.ts#2"]);
  });

  test("skips lines it does not know, and files with no change", () => {
    expect(files[0]?.hunks[1]?.lines.length).toBe(2);
    expect(parseDiff("nothing here")).toEqual([]);
  });

  test("counts the lines added and removed", () => {
    expect(diffStats(files)).toEqual({ added: 4, removed: 2 });
    expect(diffStats(files[1] as DiffFile)).toEqual({ added: 1, removed: 0 });
    expect(diffStats(files[0]?.hunks[0] as never)).toEqual({ added: 2, removed: 1 });
  });
});

describe("DiffReview", () => {
  test("is a named region with one group for each change", () => {
    const out = html(<DiffReview patch={PATCH} />);
    expect(out).toContain('data-slot="diff-review"');
    expect(out).toContain('role="region"');
    expect(out).toContain('aria-label="Review changes"');
    expect(out.match(/data-slot="diff-review-hunk"/g)?.length).toBe(3);
    expect(out).toContain("Change 1 of 3 in src/a.ts");
    expect(out).toContain("Change 3 of 3 in b.json");
  });

  test("counts the changes and the lines", () => {
    const out = html(<DiffReview patch={PATCH} />);
    expect(out).toContain("Changes: 3");
    expect(out).toContain("Kept: 0");
    expect(out).toContain("+4");
    expect(out).toContain("−2");
  });

  test("lines are numbered on both sides, left to right, and read in words", () => {
    const out = html(<DiffReview patch={PATCH} />);
    expect(out).toContain('dir="ltr"');
    expect(out).toContain("Added: ");
    expect(out).toContain("Removed: ");
    expect(out).toContain(">8<");
    expect(out).toContain(">10<");
  });

  test("decisions show as words, and a rejected change is dimmed", () => {
    const out = html(
      <DiffReview patch={PATCH} decisions={{ "src/a.ts#1": "keep", "src/a.ts#2": "reject" }} />,
    );
    expect(out).toContain('data-decision="keep"');
    expect(out).toContain('data-decision="reject"');
    expect(out).toContain("Kept: 1");
    expect(out).toContain("Rejected: 1");
    expect(out).toContain("opacity-50");
    expect(out).toContain('aria-pressed="true"');
  });

  test("Apply appears with a handler, says how many were kept, and is for a person", () => {
    expect(html(<DiffReview patch={PATCH} />)).not.toContain("Apply");
    const out = html(
      <DiffReview patch={PATCH} onApply={() => {}} defaultDecisions={{ "src/a.ts#1": "keep" }} />,
    );
    expect(out).toContain("Apply 1 of 3");
    expect(out).toContain("data-agent-confirm");
    const none = html(<DiffReview patch={PATCH} onApply={() => {}} />);
    expect(none).toContain("Apply 0 of 3");
    expect(none).toContain("disabled");
  });

  test("a change takes the focus and names its keys", () => {
    const out = html(<DiffReview patch={PATCH} />);
    expect(out).toContain('tabindex="0"');
    expect(out).toContain('aria-keyshortcuts="y n j k"');
  });

  test("a file with several changes can be kept at once", () => {
    const out = html(<DiffReview patch={PATCH} />);
    expect(out.match(/Keep this file/g)?.length).toBe(1);
  });

  test("files win over a patch, and nothing says so", () => {
    expect(html(<DiffReview />)).toContain("No changes to review.");
    expect(html(<DiffReview patch="" />)).toContain("No changes to review.");
  });
});

describe("DiffReview, variant", () => {
  test("soft fills each hunk with one step and bare does not", () => {
    const soft = html(<DiffReview patch={PATCH} />);
    const bare = html(<DiffReview patch={PATCH} variant="bare" />);
    expect(soft).toContain('data-variant="soft"');
    expect(soft).toContain("bg-(--ok-fill-1)");
    expect(bare).toContain('data-variant="bare"');
    expect(bare).not.toContain("bg-(--ok-fill-1)");
  });
});
