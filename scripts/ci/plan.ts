// SPDX-License-Identifier: Apache-2.0
// Plans which CI groups a change needs. Skipping is allow-listed: a path that no rule below matches runs
// everything, and so does any event or failure where the changed files are not known. `verify` always runs
// and is not planned here. The groups and the component and lab-page maps are in `./groups.ts`.
//
//   bun scripts/ci/plan.ts                      in Actions: plans from the event (PR diff, or everything)
//   bun scripts/ci/plan.ts --base origin/main   plans from the diff of HEAD against a ref
//   bun scripts/ci/plan.ts <file>...            plans from a list of files
import { appendFileSync } from "node:fs";

import {
  ALWAYS_SPECS,
  COMPONENT_SPECS,
  E2E_GROUPS,
  HOSTS_GROUPS,
  LAB_SPECS,
  specFile,
  type E2eGroup,
  type HostsGroup,
} from "./groups";

type Effect = {
  /** `all`, `none`, or the names of the specs to run (their groups run). */
  e2e: "all" | "none" | readonly string[];
  /** All four hosts groups, or none. */
  hosts: boolean;
};

type Rule = {
  name: string;
  test: RegExp;
  effect: Effect | ((match: RegExpMatchArray) => Effect);
};

const EVERYTHING: Effect = { e2e: "all", hosts: true };
const VERIFY_ONLY: Effect = { e2e: "none", hosts: false };
const SITE: Effect = { e2e: "all", hosts: false };

/** `verify` is the only check that reads these paths: no e2e spec and no host reads them (see AGENTS.md). */
const verifyOnly = (name: string, test: RegExp): Rule => ({ name, test, effect: VERIFY_ONLY });

/**
 * First match wins, so a narrower rule goes before a wider one. Every rule states its whole effect.
 * The planner, the workflow and this data are one change: a path here that is wrong skips a check.
 */
export const RULES: readonly Rule[] = [
  // The CI itself: a change to how it plans or runs is proved by running all of it.
  {
    name: "CI workflow, planner and groups",
    test: /^(\.github\/workflows|scripts\/ci)\//,
    effect: EVERYTHING,
  },

  verifyOnly(
    "issue and PR templates",
    /^\.github\/(PULL_REQUEST_TEMPLATE\.md|pull_request_template\.md|ISSUE_TEMPLATE\/)/,
  ),
  verifyOnly("docs", /^docs\//),
  verifyOnly("root markdown", /^[^/]+\.md$/),
  verifyOnly("license and notice", /^(LICENSE|NOTICE)$/),
  verifyOnly("agent skills", /^(skills|\.agents|\.claude)\/|^skills-lock\.json$/),
  verifyOnly("unit tests", /^tests\/unit\//),

  // Tooling and the registry index: every host installs from them, every page is built with them.
  {
    name: "scripts and dependencies",
    test: /^(scripts\/|package\.json$|bun\.lock$|registry\.json$)/,
    effect: EVERYTHING,
  },

  // Shipped files that more than one component uses.
  {
    name: "shared registry files",
    test: /^registry\/okui\/(lib|hooks|styles)\//,
    effect: EVERYTHING,
  },
  {
    name: "registry component",
    test: /^registry\/okui\/components\/([a-z0-9-]+)\.tsx$/,
    effect: ([, name]) => {
      const specs = COMPONENT_SPECS[name!];
      // A component's own specs only; one with no mapped spec runs all e2e.
      return { e2e: specs === undefined ? "all" : specs, hosts: true };
    },
  },

  { name: "install harness", test: /^tests\/hosts\//, effect: { e2e: "none", hosts: true } },
  {
    name: "e2e spec",
    test: /^tests\/e2e\/([a-z0-9-]+)\.e2e\.ts$/,
    effect: ([, name]) => ({ e2e: [name!], hosts: false }),
  },
  { name: "e2e helper", test: /^tests\/e2e\//, effect: SITE },

  {
    name: "lab page",
    test: /^app\/lab\/([a-z0-9-]+)\//,
    effect: ([, page]) => {
      const specs = LAB_SPECS[page!];
      return { e2e: specs === undefined ? "all" : [...specs, ...ALWAYS_SPECS], hosts: false };
    },
  },
  { name: "site app and content", test: /^(app|content)\//, effect: SITE },
  {
    name: "site config",
    test: /^(proxy\.ts|next\.config\.ts|playwright\.config\.ts|tsconfig[^/]*\.json|postcss\.config\.[^/]+)$/,
    effect: SITE,
  },
  // `public/r` is the built registry; it is git-ignored, so it never appears in a diff.
  { name: "public assets", test: /^public\/(?!r\/)/, effect: SITE },
];

const UNMATCHED = "no rule matches (runs everything)";

export type Row = { file: string; rule: string; e2e: readonly E2eGroup[]; hosts: boolean };

export type Plan = {
  /** Why everything runs without looking at files, or `null` when the plan comes from the changed files. */
  reason: string | null;
  rows: readonly Row[];
  e2e: readonly E2eGroup[];
  hosts: readonly HostsGroup[];
};

/** The groups that hold these specs. A spec in no group would be dropped silently, so that runs all of them. */
function groupsOf(e2e: Effect["e2e"]): readonly E2eGroup[] {
  if (e2e === "all") return E2E_GROUPS;
  if (e2e === "none") return [];
  if (!e2e.every((spec) => E2E_GROUPS.some((group) => group.specs.includes(spec))))
    return E2E_GROUPS;
  return E2E_GROUPS.filter((group) => group.specs.some((spec) => e2e.includes(spec)));
}

export function planEverything(reason: string): Plan {
  return { reason, rows: [], e2e: E2E_GROUPS, hosts: HOSTS_GROUPS };
}

/** The plan for a list of changed files, as paths from the repository root: the union over the files. */
export function planFiles(files: readonly string[]): Plan {
  const rows: Row[] = files.map((file) => {
    for (const rule of RULES) {
      const match = file.match(rule.test);
      if (!match) continue;
      const effect = typeof rule.effect === "function" ? rule.effect(match) : rule.effect;
      return { file, rule: rule.name, e2e: groupsOf(effect.e2e), hosts: effect.hosts };
    }
    return { file, rule: UNMATCHED, e2e: E2E_GROUPS, hosts: true };
  });
  return {
    reason: null,
    rows,
    e2e: E2E_GROUPS.filter((group) => rows.some((row) => row.e2e.includes(group))),
    hosts: rows.some((row) => row.hosts) ? HOSTS_GROUPS : [],
  };
}

/** The output of a git command, or `null` when git cannot run or fails. */
function git(cwd: string, ...args: string[]): string | null {
  try {
    const run = Bun.spawnSync(["git", ...args], { cwd, stdout: "pipe", stderr: "pipe" });
    return run.exitCode === 0 ? run.stdout.toString() : null;
  } catch {
    return null;
  }
}

/**
 * The files a pull request changes, from the merge commit Actions checks out: its first parent is the base, so
 * the diff is what the PR adds to the base as it is now. Plain git, no API. `null` when HEAD is not a merge
 * commit or git fails: the caller plans everything.
 */
export function changedFilesOfMerge(cwd = "."): string[] | null {
  const parents = git(cwd, "rev-list", "--parents", "-n", "1", "HEAD");
  if (parents === null || parents.trim().split(" ").length !== 3) return null;
  return diffFiles(cwd, "HEAD^1", "HEAD");
}

/** The files `git diff <revisions>` lists, renames as a delete and an add so both paths are seen. */
export function diffFiles(cwd: string, ...revisions: string[]): string[] | null {
  const diff = git(cwd, "diff", "--name-only", "--no-renames", "-z", ...revisions);
  return diff === null ? null : diff.split("\0").filter(Boolean);
}

const names = (groups: readonly { label: string }[]) => groups.map((group) => group.label);
const cell = (groups: readonly { label: string }[], all: readonly unknown[]) =>
  groups.length === 0 ? "none" : groups.length === all.length ? "all" : names(groups).join("; ");

/** Markdown for the job summary: the plan, and for each changed file the rule that matched and what it runs. */
export function summary(plan: Plan): string {
  const lines = ["## CI plan", ""];
  lines.push(
    plan.reason
      ? `Everything runs: ${plan.reason}.`
      : `Planned from ${plan.rows.length} changed file${plan.rows.length === 1 ? "" : "s"}. A path no rule matches runs everything.`,
    "",
    `- verify: always`,
    `- e2e: ${cell(plan.e2e, E2E_GROUPS)}`,
    `- hosts: ${cell(plan.hosts, HOSTS_GROUPS)}`,
  );
  const skipped = [
    ...E2E_GROUPS.filter((group) => !plan.e2e.includes(group)).map(
      (group) => `e2e (${group.label})`,
    ),
    ...HOSTS_GROUPS.filter((group) => !plan.hosts.includes(group)).map(
      (group) => `hosts (${group.label})`,
    ),
  ];
  lines.push(`- skipped: ${skipped.length === 0 ? "nothing" : skipped.join("; ")}`);
  if (plan.rows.length > 0) {
    lines.push("", "| Changed file | Rule | e2e | hosts |", "| --- | --- | --- | --- |");
    for (const row of plan.rows) {
      lines.push(
        `| \`${row.file}\` | ${row.rule} | ${cell(row.e2e, E2E_GROUPS)} | ${row.hosts ? "all" : "none"} |`,
      );
    }
  }
  return `${lines.join("\n")}\n`;
}

/** The matrix entries of a group: one, or one per shard. `shard` is the Playwright argument, or empty. */
function e2eJobs(group: E2eGroup) {
  const shards = group.shards ?? 1;
  return Array.from({ length: shards }, (_, index) => {
    const part = `${index + 1}/${shards}`;
    return {
      id: shards === 1 ? group.id : `${group.id}-${index + 1}`,
      label: shards === 1 ? group.label : `${group.label} ${part}`,
      dev: group.dev,
      files: group.specs.map(specFile).join(" "),
      shard: shards === 1 ? "" : `--shard=${part}`,
    };
  });
}

/** The matrices and run flags the workflow reads, as `GITHUB_OUTPUT` lines. */
export function outputs(plan: Plan): Record<string, string> {
  return {
    "e2e-run": String(plan.e2e.length > 0),
    e2e: JSON.stringify({
      include: plan.e2e.flatMap(e2eJobs),
    }),
    "hosts-run": String(plan.hosts.length > 0),
    hosts: JSON.stringify({
      include: plan.hosts.map((group) => ({ label: group.label, only: group.hosts.join(",") })),
    }),
  };
}

function planFromEnvironment(args: string[]): Plan {
  const baseAt = args.indexOf("--base");
  if (baseAt !== -1) {
    const base = args[baseAt + 1] ?? "origin/main";
    const files = diffFiles(".", `${base}...HEAD`);
    return files
      ? planFiles(files)
      : planEverything(`the diff against ${base} could not be computed`);
  }
  if (args.length > 0) return planFiles(args);
  const event = process.env.GITHUB_EVENT_NAME;
  if (event !== "pull_request")
    return planEverything(`the event is ${event ?? "not a pull request"}`);
  const files = changedFilesOfMerge();
  return files ? planFiles(files) : planEverything("the pull request diff could not be computed");
}

if (import.meta.main) {
  const plan = planFromEnvironment(process.argv.slice(2));
  const text = summary(plan);
  const values = outputs(plan);
  console.log(text);
  if (process.env.GITHUB_STEP_SUMMARY) appendFileSync(process.env.GITHUB_STEP_SUMMARY, text);
  if (process.env.GITHUB_OUTPUT) {
    appendFileSync(
      process.env.GITHUB_OUTPUT,
      Object.entries(values)
        .map(([k, v]) => `${k}=${v}\n`)
        .join(""),
    );
  } else {
    console.log(values);
  }
}
