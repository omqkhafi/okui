// SPDX-License-Identifier: Apache-2.0
import { describe, expect, test } from "bun:test";
import { mkdtempSync, readdirSync, readFileSync, rmSync, writeFileSync } from "node:fs";
import { tmpdir } from "node:os";
import { join } from "node:path";

import {
  ALWAYS_SPECS,
  COMPONENT_SPECS,
  E2E_GROUPS,
  HOSTS_GROUPS,
  LAB_SPECS,
  specFile,
} from "../../scripts/ci/groups";
import {
  changedFilesOfMerge,
  diffFiles,
  outputs,
  planEverything,
  planFiles,
  summary,
} from "../../scripts/ci/plan";
import { root, walk } from "./helpers/files";

const ALL_E2E = E2E_GROUPS.map((group) => group.id);
const ALL_HOSTS = HOSTS_GROUPS.map((group) => group.label);
const idsOf = (files: string[]) => planFiles(files).e2e.map((group) => group.id);
const hostsOf = (files: string[]) => planFiles(files).hosts.map((group) => group.label);
const groupIdsOf = (...specs: string[]) =>
  E2E_GROUPS.filter((group) => group.specs.some((spec) => specs.includes(spec))).map(
    (group) => group.id,
  );

describe("the plan for changed files", () => {
  test("next.config.ts only: all e2e, no hosts", () => {
    expect(idsOf(["next.config.ts"])).toEqual(ALL_E2E);
    expect(hostsOf(["next.config.ts"])).toEqual([]);
  });

  test("AGENTS.md or docs only: nothing", () => {
    for (const files of [["AGENTS.md"], ["docs/design.md"], ["AGENTS.md", "docs/a/b.mdx"]]) {
      expect(idsOf(files)).toEqual([]);
      expect(hostsOf(files)).toEqual([]);
    }
  });

  // The specs whose pages show a tooltip: its own page, Button, Sunburst, the chart utilities, Create, Colors, Looks.
  const tooltipShownIn = [
    "tooltip",
    "button",
    "sunburst-chart",
    "chart-utilities",
    "create",
    "looks",
  ];
  const tooltipGroups = [
    "a11y-field",
    "sunburst-chart",
    "looks",
    "chart-utilities",
    "tooltip-avatar",
    "button-badge-animated",
    "switch-toggle-input",
  ];

  test("a tooltip component change: the groups of the specs that show it, all hosts", () => {
    const files = ["registry/okui/components/tooltip.tsx"];
    expect(idsOf(files).sort()).toEqual(groupIdsOf(...tooltipShownIn, ...ALWAYS_SPECS).sort());
    expect(idsOf(files)).toEqual(tooltipGroups);
    expect(hostsOf(files)).toEqual(ALL_HOSTS);
  });

  test("ci.yml, the planner and its data: everything", () => {
    for (const file of [
      ".github/workflows/ci.yml",
      ".github/workflows/pr-metadata.yml",
      "scripts/ci/plan.ts",
      "scripts/ci/groups.ts",
    ]) {
      expect(idsOf([file])).toEqual(ALL_E2E);
      expect(hostsOf([file])).toEqual(ALL_HOSTS);
    }
  });

  test("an unknown path: everything", () => {
    for (const file of [
      "something-new.txt",
      "Dockerfile",
      ".github/CODEOWNERS",
      "tests/support/aeo.ts",
      "registry/okui/other/x.ts",
      "registry/okui/components/nested/x.tsx",
      "public/r/button.json",
    ]) {
      const plan = planFiles([file]);
      expect(plan.rows[0]?.rule, file).toContain("no rule matches");
      expect(idsOf([file]), file).toEqual(ALL_E2E);
      expect(hostsOf([file]), file).toEqual(ALL_HOSTS);
    }
  });

  test("a mixed list is the union", () => {
    expect(
      idsOf(["AGENTS.md", "registry/okui/components/tooltip.tsx", "tests/e2e/avatar.e2e.ts"]),
    ).toEqual(tooltipGroups);
    expect(idsOf(["AGENTS.md", "app/page.tsx", "registry/okui/components/tooltip.tsx"])).toEqual(
      ALL_E2E,
    );
    expect(hostsOf(["next.config.ts", "registry/okui/components/tooltip.tsx"])).toEqual(ALL_HOSTS);
    expect(hostsOf(["next.config.ts", "AGENTS.md"])).toEqual([]);
  });

  test("no changed files plans nothing, and the summary says so", () => {
    const plan = planFiles([]);
    expect([plan.e2e, plan.hosts]).toEqual([[], []]);
    expect(summary(plan)).toContain("Planned from 0 changed files");
  });

  const verifyOnly = [
    "docs/a.md",
    "README.md",
    "CONTRIBUTING.md",
    "LICENSE",
    "NOTICE",
    "skills/README.md",
    ".agents/skills/shadcn/SKILL.md",
    ".claude/skills/shadcn",
    "skills-lock.json",
    ".github/PULL_REQUEST_TEMPLATE.md",
    ".github/ISSUE_TEMPLATE/bug.yml",
    "tests/unit/button.test.tsx",
    "tests/unit/helpers/files.ts",
  ];
  test.each(verifyOnly)("verify only: %s", (file) => {
    expect(idsOf([file])).toEqual([]);
    expect(hostsOf([file])).toEqual([]);
  });

  const hostsAndEverything = [
    "registry.json",
    "registry/okui/lib/messages.ts",
    "registry/okui/hooks/use-messages.tsx",
    "registry/okui/styles/foundation.css",
    "scripts/css.ts",
    "package.json",
    "bun.lock",
  ];
  test.each(hostsAndEverything)("all e2e and all hosts: %s", (file) => {
    expect(idsOf([file])).toEqual(ALL_E2E);
    expect(hostsOf([file])).toEqual(ALL_HOSTS);
  });

  const siteOnly = [
    "app/page.tsx",
    "app/_lib/site.ts",
    "app/lab/layout.tsx",
    "app/lab/lab.css",
    "app/lab/brand-new-page/page.tsx",
    "content/en/index.mdx",
    "content/examples/button/index.ts",
    "proxy.ts",
    "next.config.ts",
    "playwright.config.ts",
    "tsconfig.json",
    "postcss.config.mjs",
    "public/favicon.ico",
    "tests/e2e/helpers.ts",
  ];
  test.each(siteOnly)("all e2e, no hosts: %s", (file) => {
    expect(idsOf([file])).toEqual(ALL_E2E);
    expect(hostsOf([file])).toEqual([]);
  });

  test("hosts harness files run all hosts and no e2e", () => {
    expect(idsOf(["tests/hosts/lib/hosts.ts"])).toEqual([]);
    expect(hostsOf(["tests/hosts/hosts.test.ts"])).toEqual(ALL_HOSTS);
  });

  test("a changed e2e spec runs its own group only", () => {
    expect(idsOf(["tests/e2e/button.e2e.ts"])).toEqual(["button-badge-animated"]);
    expect(idsOf(["tests/e2e/site.e2e.ts"])).toEqual(["switch-toggle-input"]);
    expect(hostsOf(["tests/e2e/button.e2e.ts"])).toEqual([]);
    // A spec that is in no group would never run: that is a plan for everything, not for nothing.
    expect(idsOf(["tests/e2e/not-in-a-group.e2e.ts"])).toEqual(ALL_E2E);
  });

  test("a lab page runs the specs that open it, plus a11y and site", () => {
    expect(idsOf(["app/lab/tooltip-warning/page.tsx"])).toEqual([
      "a11y-field",
      "tooltip-avatar",
      "switch-toggle-input",
    ]);
    expect(idsOf(["app/lab/avatar-image/route.ts"])).toEqual(idsOf(["app/lab/avatars/page.tsx"]));
    expect(hostsOf(["app/lab/tooltip/page.tsx"])).toEqual([]);
  });

  test("a component with no mapped spec, or mapped to all, runs every e2e group", () => {
    expect(idsOf(["registry/okui/components/button.tsx"])).toEqual(ALL_E2E);
    expect(idsOf(["registry/okui/components/icon.tsx"])).toEqual(ALL_E2E);
    expect(idsOf(["registry/okui/components/brand-new.tsx"])).toEqual(ALL_E2E);
    expect(hostsOf(["registry/okui/components/brand-new.tsx"])).toEqual(ALL_HOSTS);
  });

  test("the summary names each file, its rule and what it runs", () => {
    const text = summary(
      planFiles(["registry/okui/components/tooltip.tsx", "AGENTS.md", "weird.bin"]),
    );
    expect(text).toContain("| `registry/okui/components/tooltip.tsx` | registry component |");
    expect(text).toContain("| `AGENTS.md` | root markdown | none | none |");
    expect(text).toContain("| `weird.bin` | no rule matches (runs everything) | all | all |");
    expect(summary(planEverything("the event is push"))).toContain(
      "Everything runs: the event is push.",
    );
  });

  test("the outputs hold a matrix per group and a flag that is true only when something is planned", () => {
    const none = outputs(planFiles(["AGENTS.md"]));
    expect(none["e2e-run"]).toBe("false");
    expect(none["hosts-run"]).toBe("false");
    expect(JSON.parse(none.e2e!)).toEqual({ include: [] });
    const all = outputs(planEverything("test"));
    expect(all["e2e-run"]).toBe("true");
    const e2e = JSON.parse(all.e2e!).include as Record<string, string>[];
    expect(e2e.map((item) => item.label)).toEqual(E2E_GROUPS.map((group) => group.label));
    expect(e2e[0]!.files).toBe(E2E_GROUPS[0]!.specs.map(specFile).join(" "));
    const hosts = JSON.parse(all.hosts!).include as Record<string, string>[];
    expect(hosts.map((item) => item.only)).toEqual(
      HOSTS_GROUPS.map((group) => group.hosts.join(",")),
    );
  });
});

describe("the maps in scripts/ci/groups.ts match the repository", () => {
  const specs = readdirSync(join(root, "tests/e2e"))
    .filter((name) => name.endsWith(".e2e.ts"))
    .map((name) => name.replace(/\.e2e\.ts$/, ""));
  const components = readdirSync(join(root, "registry/okui/components")).map((name) =>
    name.replace(/\.tsx$/, ""),
  );
  const pages = readdirSync(join(root, "app/lab"), { withFileTypes: true })
    .filter((entry) => entry.isDirectory())
    .map((entry) => entry.name);

  test("every spec a map names exists, and a map names no component or page that is gone", () => {
    const named = [
      ...ALWAYS_SPECS,
      ...Object.values(COMPONENT_SPECS).flatMap((value) => (value === "all" ? [] : value)),
      ...Object.values(LAB_SPECS).flat(),
    ];
    expect(named.filter((spec) => !specs.includes(spec))).toEqual([]);
    expect(Object.keys(COMPONENT_SPECS).filter((name) => !components.includes(name))).toEqual([]);
    expect(Object.keys(LAB_SPECS).filter((name) => !pages.includes(name))).toEqual([]);
  });

  test("every component file is mapped to specs or explicitly to all", () => {
    expect(components.filter((name) => COMPONENT_SPECS[name] === undefined)).toEqual([]);
    for (const [name, value] of Object.entries(COMPONENT_SPECS)) {
      expect(value === "all" || value.length > 0, name).toBe(true);
    }
  });

  test("every lab page is mapped to specs", () => {
    expect(pages.filter((name) => (LAB_SPECS[name]?.length ?? 0) === 0)).toEqual([]);
  });

  test("every e2e spec is reachable: a change to it plans its own group", () => {
    for (const spec of specs) {
      const group = E2E_GROUPS.find((candidate) => candidate.specs.includes(spec));
      expect(group, spec).toBeDefined();
      expect(idsOf([specFile(spec)]), spec).toContain(group!.id);
    }
  });

  test("every group the plans can emit is a group of the data", () => {
    const files = [
      ...specs.map(specFile),
      ...components.map((name) => `registry/okui/components/${name}.tsx`),
      ...pages.map((name) => `app/lab/${name}/page.tsx`),
      "app/page.tsx",
      "unknown.file",
    ];
    for (const file of files) {
      const plan = planFiles([file]);
      for (const group of plan.e2e) expect(E2E_GROUPS).toContain(group);
      for (const group of plan.hosts) expect(HOSTS_GROUPS).toContain(group);
    }
  });

  // The maps are written by hand from what a spec opens, so this derives the same from the sources: a spec
  // opens a lab page by URL, a lab page shows the components it imports (and what they import), and a spec
  // that opens a component's docs page tests it too. A new import in a lab page that the map does not know
  // fails here, instead of a skipped group hiding a regression.
  const read = (file: string) => readFileSync(file, "utf8");
  const source = (path: string) => walk(join(root, path)).filter((file) => /\.tsx?$/.test(file));
  const specSources = Object.fromEntries(
    specs.map((spec) => [spec, read(join(root, specFile(spec)))]),
  );
  const opens = (spec: string, route: string) =>
    new RegExp(`${route.replace(/[.*+?^${}()|[\]\\]/g, "\\$&")}(?![a-z0-9-])`).test(
      specSources[spec]!,
    );

  // The components a component file shows: static and lazy imports of its siblings.
  const siblings = (name: string) =>
    [
      ...read(join(root, `registry/okui/components/${name}.tsx`)).matchAll(
        /(?:from\s+|import\()\s*["'](?:@\/components\/okui\/|\.\/)([a-z0-9-]+)["']/g,
      ),
    ].map((match) => match[1]!);
  const shown = (seed: string[]) => {
    const seen = new Set<string>();
    const queue = [...seed];
    for (let name = queue.pop(); name !== undefined; name = queue.pop()) {
      if (seen.has(name) || !components.includes(name)) continue;
      seen.add(name);
      queue.push(...siblings(name));
    }
    return seen;
  };
  const pageComponents = (page: string) =>
    shown(
      source(`app/lab/${page}`).flatMap((file) =>
        [...read(file).matchAll(/from\s+["']@\/components\/okui\/([a-z0-9-]+)["']/g)].map(
          (m) => m[1]!,
        ),
      ),
    );
  // Pages a lab page fetches from another, like the avatar picture route.
  const fetched = (page: string) =>
    new Set(
      source(`app/lab/${page}`).flatMap((file) =>
        [...read(file).matchAll(/\/lab\/([a-z][a-z0-9-]*)/g)].map((m) => m[1]!),
      ),
    );

  test("LAB_SPECS holds every spec that opens a page, or a page that fetches from it", () => {
    const opening = (page: string) => specs.filter((spec) => opens(spec, `/lab/${page}`));
    const problems: string[] = [];
    for (const page of pages) {
      const expected = new Set(opening(page));
      for (const other of pages) {
        if (fetched(other).has(page)) for (const spec of opening(other)) expected.add(spec);
      }
      // A route that is only reached through a fixture is keyed by hand; its pages' specs must be in it.
      for (const spec of expected) {
        if (!LAB_SPECS[page]?.includes(spec)) problems.push(`${page} is opened by ${spec}`);
      }
    }
    expect(problems).toEqual([]);
  });

  test("a component change plans the group of every spec that shows the component", () => {
    const problems: string[] = [];
    for (const name of components) {
      const wanted = new Set<string>();
      for (const spec of specs) {
        const pagesOpened = pages.filter((page) => opens(spec, `/lab/${page}`));
        if (pagesOpened.some((page) => pageComponents(page).has(name))) wanted.add(spec);
        if (opens(spec, `/components/${name}`)) wanted.add(spec);
      }
      // A page that fetches from another shows what the other shows.
      const planned = new Set(idsOf([`registry/okui/components/${name}.tsx`]));
      for (const id of groupIdsOf(...wanted)) {
        if (!planned.has(id))
          problems.push(`${name} shows in a spec of group ${id}, which is not planned`);
      }
    }
    expect(problems).toEqual([]);
  });
});

describe("the changed files of a pull request", () => {
  // The merge commit Actions checks out: its first parent is the base, so the diff is what the PR changes.
  function repo(
    setup: (
      git: (...args: string[]) => string,
      write: (path: string, text?: string) => void,
    ) => void,
  ) {
    const dir = mkdtempSync(join(tmpdir(), "okui-ci-plan-"));
    const git = (...args: string[]) => {
      const run = Bun.spawnSync(
        [
          "git",
          "-c",
          "user.name=t",
          "-c",
          "user.email=t@example.com",
          "-c",
          "commit.gpgsign=false",
          ...args,
        ],
        { cwd: dir, stdout: "pipe", stderr: "pipe" },
      );
      if (run.exitCode !== 0) throw new Error(`git ${args.join(" ")}: ${run.stderr.toString()}`);
      return run.stdout.toString();
    };
    const write = (path: string, text = path) => {
      Bun.spawnSync(["mkdir", "-p", join(dir, path, "..")]);
      writeFileSync(join(dir, path), text);
    };
    git("init", "-q", "-b", "main");
    try {
      setup(git, write);
    } catch (error) {
      rmSync(dir, { recursive: true, force: true });
      throw error;
    }
    return { dir, done: () => rmSync(dir, { recursive: true, force: true }) };
  }

  test("is the PR's own files, even when the base moved on, and a rename shows both paths", () => {
    const { dir, done } = repo((git, write) => {
      write("a.txt");
      write("old.txt");
      git("add", "-A");
      git("commit", "-qm", "base");
      git("checkout", "-qb", "pr");
      write("app/new.tsx");
      git("mv", "old.txt", "new.txt");
      git("rm", "-q", "a.txt");
      git("add", "-A");
      git("commit", "-qm", "pr");
      git("checkout", "-q", "main");
      write("on-main-only.txt");
      git("add", "-A");
      git("commit", "-qm", "main moved");
      git("merge", "--no-ff", "-qm", "merge", "pr");
    });
    try {
      expect(changedFilesOfMerge(dir)?.sort()).toEqual([
        "a.txt",
        "app/new.tsx",
        "new.txt",
        "old.txt",
      ]);
    } finally {
      done();
    }
  });

  test("is null when HEAD is not a merge commit, so the caller plans everything", () => {
    const { dir, done } = repo((git, write) => {
      write("a.txt");
      git("add", "-A");
      git("commit", "-qm", "only");
    });
    try {
      expect(changedFilesOfMerge(dir)).toBeNull();
      expect(diffFiles(dir, "no-such-ref", "HEAD")).toBeNull();
      expect(changedFilesOfMerge(join(dir, "missing"))).toBeNull();
    } finally {
      done();
    }
  });
});
