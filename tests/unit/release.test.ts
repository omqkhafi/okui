// SPDX-License-Identifier: Apache-2.0
import { describe, expect, test } from "bun:test";
import { readFileSync } from "node:fs";
import { join } from "node:path";

import { version } from "../../package.json";
import {
  CONFIRM_BUDGET_MS,
  confirmDeployed,
  deployProblem,
  pageShowsVersion,
} from "../../scripts/deploy-ref";
import {
  changelogEntry,
  provenByFullRun,
  releaseNotes,
  versionProblem,
} from "../../scripts/release";

const root = join(import.meta.dir, "../..");
const read = (path: string) => readFileSync(join(root, path), "utf8");

describe("versionProblem", () => {
  test("takes the package version only, and no prerelease", () => {
    expect(versionProblem("0.2.0", "0.2.0")).toBeNull();
    expect(versionProblem("0.2.0", "0.1.0")).toContain("0.1.0");
    for (const bad of ["v0.2.0", "0.2", "0.2.0-next.1", "0.2.0+build", "01.2.0"])
      expect(versionProblem(bad, bad)).toContain("not a release version");
  });
});

describe("changelogEntry", () => {
  const mdx = [
    "---",
    "title: Changelog",
    "---",
    "",
    "## 0.10.0 {/* #0.10.0 */}",
    "",
    "Ten.",
    "",
    "### Icons {/* #0.10.0-icons */}",
    "",
    "```md",
    "## not a heading",
    "```",
    "",
    "## 0.1.0",
    "",
    "One.",
  ].join("\n");

  test("takes one version's section, with its subsections and fences", () => {
    const entry = changelogEntry(mdx, "0.10.0")!;
    expect(entry.startsWith("Ten.")).toBe(true);
    expect(entry).toContain("### Icons");
    expect(entry).toContain("## not a heading");
    expect(entry).not.toContain("One.");
    expect(changelogEntry(mdx, "0.1.0")).toBe("One.");
  });

  test("is null for a missing or empty entry", () => {
    expect(changelogEntry(mdx, "0.2.0")).toBeNull();
    expect(changelogEntry("## 0.2.0\n\n## 0.1.0\nx", "0.2.0")).toBeNull();
  });

  test("the current version has an entry in both changelogs", () => {
    for (const locale of ["en", "ar"])
      expect(changelogEntry(read(`content/${locale}/docs/changelog.mdx`), version)).not.toBeNull();
  });
});

describe("releaseNotes", () => {
  test("drops MDX comments and makes links absolute", () => {
    expect(
      releaseNotes(
        "### A {/* #a */}\n[b](/docs/b#c) [d](#e) [f](/llms.txt) [g](https://x.dev) [h](/create)",
      ),
    ).toBe(
      "### A\n[b](https://ui.omqkhafi.dev/en/docs/b#c) [d](https://ui.omqkhafi.dev/en/docs/changelog#e) [f](https://ui.omqkhafi.dev/llms.txt) [g](https://x.dev) [h](https://ui.omqkhafi.dev/en/create)",
    );
  });
});

describe("provenByFullRun", () => {
  const run = (run_number: number, conclusion: string | null, event = "schedule") => ({
    run_number,
    conclusion,
    event,
    status: conclusion === null ? "in_progress" : "completed",
  });

  test("a passed nightly or manual run proves the commit", () => {
    expect(provenByFullRun([run(1, "success")])).toBe(true);
    expect(provenByFullRun([run(1, "success", "workflow_dispatch")])).toBe(true);
    // A run still going does not take the proof away.
    expect(provenByFullRun([run(1, "success"), run(2, null)])).toBe(true);
  });

  test("a push or pull request run proves nothing: it does not run everything", () => {
    expect(provenByFullRun([run(1, "success", "push")])).toBe(false);
    expect(provenByFullRun([run(1, "success", "pull_request")])).toBe(false);
  });

  test("the newest finished full run decides", () => {
    expect(provenByFullRun([run(1, "failure"), run(2, "success")])).toBe(true);
    expect(provenByFullRun([run(1, "success"), run(2, "failure")])).toBe(false);
    expect(provenByFullRun([run(1, "cancelled")])).toBe(false);
    expect(provenByFullRun([])).toBe(false);
  });
});

describe("the release workflow", () => {
  type Job = { uses?: string; if?: string; needs?: string | string[] };
  const { jobs } = Bun.YAML.parse(read(".github/workflows/release.yml")) as {
    jobs: Record<string, Job>;
  };
  const ci = Bun.YAML.parse(read(".github/workflows/ci.yml")) as { on: Record<string, unknown> };

  test("reuses ci.yml for the full run, only when no run has proven the commit", () => {
    expect(Object.keys(ci.on)).toContain("workflow_call");
    expect(jobs.full?.uses).toBe("./.github/workflows/ci.yml");
    expect(jobs.full?.if).toBe("needs.check.outputs.proven == 'false'");
  });

  test("tags only after the full run passed, or was proven before", () => {
    expect(jobs.release?.needs).toEqual(["check", "full"]);
    expect(jobs.release?.if?.replace(/\s+/g, " ")).toBe(
      "!cancelled() && needs.check.result == 'success' && (needs.full.result == 'success' || (needs.full.result == 'skipped' && needs.check.outputs.proven == 'true'))",
    );
  });
});

describe("deploy", () => {
  test("the tag is v plus a release version", () => {
    expect(deployProblem("v0.1.0", "0.1.0")).toBeNull();
    expect(deployProblem("v0.2.0", "0.1.0")).not.toBeNull();
    expect(deployProblem("v0.1.0-rc.1", "0.1.0-rc.1")).toContain("release version");
  });

  test("the home page writes the marker the confirm step reads", () => {
    expect(read("app/_components/home/home-hero.tsx")).toContain("data-okui-version={version}");
    expect(pageShowsVersion('<p data-okui-version="0.1.0">', "0.1.0")).toBe(true);
    expect(pageShowsVersion('<p data-okui-version="0.1.01">v0.1.0</p>', "0.1.0")).toBe(false);
  });

  const clock = (pages: (string | Error)[]) => {
    let now = 0;
    let at = 0;
    return {
      fetchPage: async () => {
        const page = pages[Math.min(at++, pages.length - 1)]!;
        if (page instanceof Error) throw page;
        return page;
      },
      sleep: async (ms: number) => void (now += ms),
      now: () => now,
    };
  };

  test("waits through errors and the old page", async () => {
    const io = clock([new Error("down"), "old", '<p data-okui-version="0.2.0">']);
    await confirmDeployed("0.2.0", io);
    expect(io.now()).toBeLessThan(CONFIRM_BUDGET_MS);
  });

  test("gives up after the budget", async () => {
    const io = clock(["old"]);
    await expect(confirmDeployed("0.2.0", io)).rejects.toThrow("within 12 minutes");
    expect(io.now()).toBe(CONFIRM_BUDGET_MS);
  });
});
