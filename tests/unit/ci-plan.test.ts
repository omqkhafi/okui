// SPDX-License-Identifier: Apache-2.0
import { describe, expect, test } from "bun:test";
import { mkdtempSync, readdirSync, readFileSync, rmSync, writeFileSync } from "node:fs";
import { tmpdir } from "node:os";
import { join } from "node:path";

import { getPages } from "../../app/_lib/content";
import {
  COMPONENT_SPECS,
  E2E_GROUPS,
  HOSTS_GROUPS,
  JOB_SECONDS,
  LAB_SPECS,
  SMOKE,
  SPEC_SECONDS,
  specFile,
} from "../../scripts/ci/groups";
import {
  changedFilesOfMerge,
  diffFiles,
  e2eJobs,
  outputs,
  pack,
  planEvent,
  planEverything,
  planFiles,
  sharesBuild,
  ruleOf,
  summary,
} from "../../scripts/ci/plan";
import { componentUsers, diskTree, docPages, git, type Tree } from "../../scripts/ci/repo";
import { root, walk } from "./helpers/files";

const real = diskTree(root, null);

/** The repository with some files changed: `head` is the change, `base` what the files were before it. */
function changed(head: Record<string, string> = {}, base: Record<string, string> = {}): Tree {
  return {
    files: real.files,
    read: (path) => head[path] ?? real.read(path),
    readBase: (path) => base[path] ?? real.read(path),
  };
}
const plan = (files: string[], tree: Tree = changed()) => planFiles(files, tree);
const specs = (files: string[], tree?: Tree) => plan(files, tree).specs;
const pages = (files: string[], tree?: Tree) => plan(files, tree).pages;
const hosts = (files: string[], tree?: Tree) => plan(files, tree).hosts.length;
const sorted = (list: readonly string[]) => list.toSorted();

/** A JSON file of the repository with a change applied to it. */
const edited = <T>(path: string, edit: (data: T) => void) => {
  const data = JSON.parse(real.read(path)!) as T;
  edit(data);
  return JSON.stringify(data, null, 2);
};

const BADGE = "/docs/components/badge";

describe("a one-component pull request", () => {
  const files = [
    "registry/okui/components/badge.tsx",
    "content/en/docs/components/badge.mdx",
    "content/ar/docs/components/badge.mdx",
    "content/examples/badge/variants.tsx",
    "content/examples/badge/variants.ar.tsx",
    "content/examples/badge/index.ts",
    "content/en/docs/changelog.mdx",
    "content/ar/docs/changelog.mdx",
    "registry.json",
  ];
  const registry = edited<{ items: { name: string; description?: string }[] }>(
    "registry.json",
    (data) => {
      data.items.find((item) => item.name === "badge")!.description = "Edited.";
    },
  );

  test("runs that component's own spec and axe on that component's page, and nothing else", () => {
    const tree = changed({ "registry.json": registry });
    expect(specs(files, tree)).toEqual(["badge"]);
    expect(pages(files, tree)).toEqual([BADGE]);
    expect(hosts(files, tree)).toBe(0);
    const jobs = e2eJobs(plan(files, tree), tree);
    expect(jobs).toHaveLength(1);
    expect(jobs[0]).toMatchObject({
      files: "tests/e2e/badge.e2e.ts tests/e2e/a11y.e2e.ts",
      pages: BADGE,
      shard: "",
    });
  });

  test("a component with no spec of its own gets axe on its pages, not the whole a11y spec", () => {
    const files = ["registry/okui/components/accordion.tsx"];
    expect(specs(files)).toEqual([]);
    expect(pages(files)).toEqual(["/docs/components/accordion"]);
    const jobs = e2eJobs(plan(files), changed());
    expect(jobs.map((job) => [job.files, job.pages])).toEqual([
      ["tests/e2e/a11y.e2e.ts", "/docs/components/accordion"],
    ]);
  });

  test("components that use the changed one are not planned", () => {
    expect(specs(["registry/okui/components/button.tsx"])).toEqual(["button"]);
    for (const page of pages(["registry/okui/components/button.tsx"]))
      expect(page).toStartWith("/docs/components/button");
  });

  test("a component with no page of its own checks the pages of the item that installs it", () => {
    expect(specs(["registry/okui/components/email-input.tsx"])).toEqual(["input"]);
    expect(pages(["registry/okui/components/email-input.tsx"])).toContain(
      "/docs/components/input/email",
    );
  });

  test("an example runs the specs and axe of the page that shows it, in both languages", () => {
    for (const file of ["badge/variants.tsx", "badge/variants.ar.tsx"]) {
      expect(specs([`content/examples/${file}`])).toEqual(["badge"]);
      expect(pages([`content/examples/${file}`])).toEqual([BADGE]);
    }
    expect(specs(["content/examples/button/group-text.tsx"])).toEqual(["button"]);
    expect(pages(["content/examples/button/group-text.tsx"])).toEqual([
      "/docs/components/button/group",
    ]);
    expect(specs(["content/examples/accordion/overview.tsx"])).toEqual([]);
  });

  test("an example of a foundation page runs site and axe on it", () => {
    expect(specs(["content/en/docs/foundation/shape.mdx"])).toEqual(["site"]);
    expect(pages(["content/en/docs/foundation/shape.mdx"])).toEqual(["/docs/foundation/shape"]);
  });

  test("a new example of an existing page does not plan the folder's other pages", () => {
    expect(pages(["content/examples/button/index.ts"])).toEqual([]);
  });
});

describe("the site's own pages", () => {
  test("home, changelog alone and foundation pages: site and axe on the changed pages", () => {
    for (const [file, page] of [
      ["content/en/index.mdx", "/"],
      ["content/ar/docs/changelog.mdx", "/docs/changelog"],
      ["content/en/docs/foundation.mdx", "/docs/foundation"],
    ] as const) {
      expect(specs([file]), file).toEqual(["site"]);
      expect(pages([file]), file).toEqual([page]);
      expect(hosts([file]), file).toBe(0);
    }
  });

  test("layout and search code: site and axe on a few pages", () => {
    for (const file of [
      "app/_components/layout/search.tsx",
      "app/_components/home/home-page.tsx",
    ]) {
      expect(specs([file])).toEqual(["site"]);
      expect(pages([file])).toContain("/");
    }
  });

  test.each([
    ["app/_components/create/create-app.tsx", ["create"]],
    ["content/en/colors.mdx", ["colors"]],
    ["app/_components/icons/icons-grid.tsx", ["icons", "icons-page"]],
    ["app/_lib/markdown.ts", ["aeo"]],
    ["app/lab/avatar-image/route.ts", ["avatar"]],
    ["tests/e2e/button.e2e.ts", ["button"]],
  ])("%s", (file, expected) => {
    expect(specs([file])).toEqual(expected);
    expect(hosts([file])).toBe(0);
  });
});

describe("lib, hooks and styles, by the import graph", () => {
  test("a file a few components import runs their specs and axe on their pages", () => {
    expect(specs(["registry/okui/lib/bar-chart-core.ts"])).toEqual(["bar-chart"]);
    expect(pages(["registry/okui/lib/bar-chart-core.ts"])).toEqual(["/docs/components/bar-chart"]);
    expect(specs(["registry/okui/hooks/use-table.tsx"])).toEqual(["table"]);
    expect(specs(["registry/okui/lib/choice.ts"])).toEqual(["choice", "switch-toggle"]);
  });

  test.each([
    "registry/okui/lib/utils.ts",
    "registry/okui/hooks/use-messages.tsx",
    "registry/okui/lib/control.ts",
    "registry/okui/lib/sound.tsx",
    "registry/okui/styles/foundation.css",
    "app/_lib/utils.ts",
    "playwright.config.ts",
    ".github/workflows/ci.yml",
    "scripts/ci/plan.ts",
  ])("the smoke set, and no hosts: %s", (file) => {
    expect(specs([file])).toEqual(sorted(SMOKE.specs));
    expect(pages([file])).toEqual(sorted(SMOKE.pages));
    expect(hosts([file])).toBe(0);
  });

  test("the smoke set names real specs and pages", () => {
    const known = docPages(real).map((page) => page.path);
    expect(SMOKE.specs.filter((spec) => real.read(specFile(spec)) === null)).toEqual([]);
    expect(SMOKE.pages.filter((page) => !known.includes(page))).toEqual([]);
  });

  test("a use through another component is not followed", () => {
    // dialog imports button; a change to a button-only helper must not reach dialog.
    expect(componentUsers(real)("registry/okui/lib/choice.ts")).toEqual([
      "checkbox",
      "radio",
      "switch",
    ]);
  });
});

describe("registry.json, by item", () => {
  type Registry = { items: Record<string, unknown>[] };
  const withItem = (name: string, edit: (item: Record<string, unknown>) => void) =>
    changed({
      "registry.json": edited<Registry>("registry.json", (data) => {
        edit(data.items.find((item) => item.name === name)!);
      }),
    });

  test("a changed dependency of an item runs its specs and every host", () => {
    const tree = withItem("badge", (item) => {
      item.dependencies = ["motion@0.0.1"];
    });
    expect(specs(["registry.json"], tree)).toEqual(["badge"]);
    expect(pages(["registry.json"], tree)).toEqual([BADGE]);
    expect(hosts(["registry.json"], tree)).toBe(HOSTS_GROUPS.length);
  });

  test("a change to words only installs the same thing: no hosts", () => {
    const tree = withItem("badge", (item) => {
      item.description = "Edited.";
    });
    expect(hosts(["registry.json"], tree)).toBe(0);
  });

  test("init runs the hosts alone, and a theme the Create and Colors specs", () => {
    const init = withItem("init", (item) => {
      item.docs = "x";
      item.config = {};
    });
    expect(specs(["registry.json"], init)).toEqual([]);
    expect(hosts(["registry.json"], init)).toBe(HOSTS_GROUPS.length);
    const theme = withItem("theme-zinc", (item) => {
      item.cssVars = {};
    });
    expect(specs(["registry.json"], theme)).toEqual(["colors", "create"]);
  });

  test("a new item is installed: hosts", () => {
    const tree = changed({
      "registry.json": edited<Registry>("registry.json", (data) => {
        data.items.push({ name: "brand-new", type: "registry:lib", files: [] });
      }),
    });
    expect(hosts(["registry.json"], tree)).toBe(HOSTS_GROUPS.length);
  });
});

describe("package.json and bun.lock, by content", () => {
  type Package = {
    version: string;
    scripts: Record<string, string>;
    dependencies: Record<string, string>;
    devDependencies: Record<string, string>;
  };
  const withPackage = (edit: (data: Package) => void) =>
    changed({ "package.json": edited("package.json", edit) });
  const files = ["package.json", "bun.lock"];

  test("version, scripts and metadata run verify alone", () => {
    const tree = withPackage((data) => {
      data.version = "9.9.9";
      data.scripts.dev = "other";
    });
    const result = plan(["package.json"], tree);
    expect([result.specs, result.pages, result.hosts]).toEqual([[], [], []]);
    expect(e2eJobs(result, tree)).toEqual([]);
  });

  test("a changed registry build changes what gets installed", () => {
    const tree = withPackage((data) => {
      data.scripts["registry:build"] = "other";
    });
    expect(hosts(["package.json"], tree)).toBe(HOSTS_GROUPS.length);
    expect(specs(["package.json"], tree)).toEqual([]);
  });

  test("a dependency runs the specs of what imports it", () => {
    const tree = withPackage((data) => {
      data.dependencies["d3-sankey"] = "0.0.1";
    });
    expect(specs(files, tree)).toEqual(["sankey-chart"]);
    expect(pages(files, tree)).toEqual(["/docs/components/sankey-chart"]);
  });

  test("a dependency nothing imports runs verify alone", () => {
    const tree = withPackage((data) => {
      data.devDependencies.oxlint = "0.0.1";
    });
    expect(specs(files, tree)).toEqual([]);
    expect(hosts(files, tree)).toBe(0);
  });

  test.each(["next", "react", "motion", "tailwindcss", "@playwright/test", "@ui-sdk/react"])(
    "a framework dependency runs everything: %s",
    (name) => {
      const tree = withPackage((data) => {
        (name in data.dependencies ? data.dependencies : data.devDependencies)[name] = "0.0.1";
      });
      const result = plan(files, tree);
      expect(result.mode).toBe("full");
      expect(result.hosts).toEqual([...HOSTS_GROUPS]);
      expect(e2eJobs(result, tree)).toEqual(e2eJobs(planEverything("test"), tree));
    },
  );

  test("a lock refresh of packages no direct dependency moved runs the smoke set", () => {
    const lock = real
      .read("bun.lock")!
      .replace('["yaml@', '["yaml-extra@1.0.0", "", {}, ""],\n    "x": ["yaml@');
    const tree = changed({
      "bun.lock": real
        .read("bun.lock")!
        .replace(/\["@babel\/parser@[^"]+"/, '["@babel/parser@0.0.1"'),
    });
    expect(lock).not.toBe(real.read("bun.lock"));
    expect(specs(["bun.lock"], tree)).toEqual(sorted(SMOKE.specs));
  });

  test("an unreadable base runs everything", () => {
    const tree = { ...changed(), readBase: () => null };
    expect(plan(["package.json"], tree).mode).toBe("full");
  });
});

describe("hosts", () => {
  test.each(["tests/hosts/lib/hosts.ts", "scripts/icons-registry.ts", "app/_lib/preset-item.ts"])(
    "run for what changes what gets installed: %s",
    (file) => {
      expect(hosts([file])).toBe(HOSTS_GROUPS.length);
    },
  );

  test("do not run for a component source edit", () => {
    for (const name of Object.keys(COMPONENT_SPECS)) {
      expect(hosts([`registry/okui/components/${name}.tsx`]), name).toBe(0);
    }
  });
});

describe("verify only", () => {
  test.each([
    "docs/a.md",
    "README.md",
    "LICENSE",
    "NOTICE",
    "skills/README.md",
    ".agents/skills/shadcn/SKILL.md",
    "skills-lock.json",
    ".github/PULL_REQUEST_TEMPLATE.md",
    "tests/unit/button.test.tsx",
    "scripts/release.ts",
    "scripts/registry-sync.ts",
    "vercel.json",
  ])("%s", (file) => {
    const result = plan([file]);
    expect([result.specs, result.pages, result.hosts]).toEqual([[], [], []]);
  });
});

describe("every tracked file matches a rule", () => {
  // A path no rule matches would be planned by guess. The PR that adds such a path adds its rule.
  test("git ls-files", () => {
    const files = git(root, "ls-files", "-z")!.split("\0").filter(Boolean);
    expect(files.length).toBeGreaterThan(1000);
    expect(files.filter((file) => ruleOf(file, real) === null)).toEqual([]);
  });

  test("an unknown path has no rule, and runs the smoke set with a note", () => {
    for (const file of ["something-new.txt", "scripts/new-tool.ts", "registry/okui/other/x.ts"]) {
      expect(ruleOf(file, real), file).toBeNull();
      expect(plan([file]).rows[0]?.rule).toContain("no rule matches");
      expect(specs([file])).toEqual(sorted(SMOKE.specs));
    }
  });
});

describe("events", () => {
  test("a push to main runs verify alone", () => {
    const { plan: result, tree } = planEvent("push", root);
    expect(result.mode).toBe("verify");
    expect(outputs(result, tree)).toMatchObject({ "e2e-run": "false", "hosts-run": "false" });
  });

  test.each(["schedule", "workflow_dispatch"])("%s runs everything", (event) => {
    const { plan: result, tree } = planEvent(event, root);
    expect(result.mode).toBe("full");
    const jobs = e2eJobs(result, tree);
    expect(jobs).toHaveLength(E2E_GROUPS.reduce((sum, group) => sum + (group.shards ?? 1), 0));
    expect(jobs.every((job) => job.pages === "")).toBe(true);
    expect(result.hosts).toEqual([...HOSTS_GROUPS]);
  });
});

describe("packing", () => {
  const off = () => false;

  test("small specs and pages share a job, and no job holds more than the limit", () => {
    const jobs = pack(Object.keys(SPEC_SECONDS), ["/docs/components/badge"], off);
    const files = jobs.flatMap((job) => job.files.split(" "));
    for (const spec of Object.keys(SPEC_SECONDS)) expect(files).toContain(specFile(spec));
    for (const job of jobs.filter((job) => !job.shard)) {
      const seconds = job.files
        .split(" ")
        .map((file) => file.slice("tests/e2e/".length, -".e2e.ts".length))
        .reduce((sum, spec) => sum + (SPEC_SECONDS[spec] ?? 0), 0);
      expect(seconds, job.label).toBeLessThanOrEqual(JOB_SECONDS);
    }
    expect(jobs.length).toBeLessThan(E2E_GROUPS.length);
  });

  test("geometry keeps two shards, and the whole a11y spec keeps its own", () => {
    expect(pack(["geometry"], [], off).map((job) => job.shard)).toEqual([
      "--shard=1/2",
      "--shard=2/2",
    ]);
    const jobs = pack(["a11y"], [BADGE], off);
    expect(jobs).toHaveLength(8);
    expect(jobs.every((job) => job.pages === "")).toBe(true);
  });

  test("a job starts the dev server when one of its specs uses it", () => {
    expect(pack(["badge"], [], (spec) => spec === "badge")[0]!.dev).toBe("on");
    expect(pack(["table"], [], off)[0]!.dev).toBe("off");
  });

  test("job ids and labels are unique", () => {
    const jobs = pack(Object.keys(SPEC_SECONDS), SMOKE.pages, off);
    expect(new Set(jobs.map((job) => job.id)).size).toBe(jobs.length);
    expect(new Set(jobs.map((job) => job.label)).size).toBe(jobs.length);
  });
});

describe("the summary and outputs", () => {
  test("name each file, its rule and what it runs", () => {
    const tree = changed();
    const text = summary(plan(["registry/okui/components/tooltip.tsx", "AGENTS.md"], tree), tree);
    expect(text).toContain(
      "| `registry/okui/components/tooltip.tsx` | registry component | tooltip; ",
    );
    expect(text).toContain("| `AGENTS.md` | root markdown | none | none |");
    expect(summary(planEverything("the event is schedule"), tree)).toContain(
      "Everything runs: the event is schedule.",
    );
  });

  test("the flags are true only when something is planned", () => {
    const tree = changed();
    const none = outputs(plan(["AGENTS.md"], tree), tree);
    expect([none["e2e-run"], none["hosts-run"]]).toEqual(["false", "false"]);
    expect(JSON.parse(none.e2e!)).toEqual({ include: [] });
  });

  test.each([
    ["no e2e job", ["AGENTS.md"], 0, "false", "none"],
    ["one e2e job", ["registry/okui/components/badge.tsx"], 1, "false", "in the e2e job"],
    ["several", ["scripts/ci/plan.ts"], null, "true", "one, shared by the e2e jobs"],
  ])("the site build with %s", (_, files, count, run, words) => {
    const tree = changed();
    const result = plan(files, tree);
    const jobs = e2eJobs(result, tree);
    if (count === null) expect(jobs.length).toBeGreaterThan(1);
    else expect(jobs).toHaveLength(count);
    expect(outputs(result, tree)["site-build-run"]).toBe(run);
    expect(summary(result, tree)).toContain(`- site build for e2e: ${words}\n`);
  });

  test("two jobs are enough to share a build, and a full run shares one", () => {
    const [first, second] = pack(["geometry"], [], () => false);
    expect([[], [first!], [first!, second!]].map(sharesBuild)).toEqual([false, false, true]);
    expect(outputs(planEverything("test"), changed())["site-build-run"]).toBe("true");
  });
});

describe("the data matches the repository", () => {
  const specNames = readdirSync(join(root, "tests/e2e"))
    .filter((name) => name.endsWith(".e2e.ts"))
    .map((name) => name.replace(/\.e2e\.ts$/, ""));
  const components = readdirSync(join(root, "registry/okui/components")).map((name) =>
    name.replace(/\.tsx$/, ""),
  );
  const labPages = readdirSync(join(root, "app/lab"), { withFileTypes: true })
    .filter((entry) => entry.isDirectory())
    .map((entry) => entry.name);

  test("the planner reads the docs pages as the site does", () => {
    const mine = docPages(real).map((page) => [page.path, page.kind, page.item]);
    const theirs = getPages("en").map((page) => [page.path, page.kind, page.item ?? null]);
    expect(mine.toSorted()).toEqual(theirs.toSorted());
  });

  test("every spec a map names exists, and a map names no component or page that is gone", () => {
    const named = [...Object.values(COMPONENT_SPECS).flat(), ...Object.values(LAB_SPECS).flat()];
    expect(named.filter((spec) => !specNames.includes(spec))).toEqual([]);
    expect(Object.keys(COMPONENT_SPECS).filter((name) => !components.includes(name))).toEqual([]);
    expect(Object.keys(LAB_SPECS).filter((name) => !labPages.includes(name))).toEqual([]);
  });

  test("every component is mapped, and has a spec or a docs page", () => {
    expect(components.filter((name) => COMPONENT_SPECS[name] === undefined)).toEqual([]);
    expect(
      components.filter((name) => {
        const file = `registry/okui/components/${name}.tsx`;
        return plan([file]).rows[0]!.effect.smoke;
      }),
    ).toEqual([]);
  });

  test("a component with a spec of its own name is mapped to that spec only", () => {
    for (const name of components.filter((component) => specNames.includes(component))) {
      expect(COMPONENT_SPECS[name], name).toEqual([name]);
    }
  });

  test("every lab page is mapped to specs", () => {
    expect(labPages.filter((name) => (LAB_SPECS[name]?.length ?? 0) === 0)).toEqual([]);
  });

  // The lab page map is written by hand from what a spec opens, so this derives it from the sources: a spec
  // opens a lab page by URL, and a page may fetch from another.
  const read = (file: string) => readFileSync(file, "utf8");
  const source = (path: string) => walk(join(root, path)).filter((file) => /\.tsx?$/.test(file));
  const specSources = Object.fromEntries(
    specNames.map((spec) => [spec, read(join(root, specFile(spec)))]),
  );
  const opens = (spec: string, route: string) =>
    new RegExp(`${route.replace(/[.*+?^${}()|[\]\\]/g, "\\$&")}(?![a-z0-9-])`).test(
      specSources[spec]!,
    );
  const fetched = (page: string) =>
    new Set(
      source(`app/lab/${page}`).flatMap((file) =>
        [...read(file).matchAll(/\/lab\/([a-z][a-z0-9-]*)/g)].map((m) => m[1]!),
      ),
    );

  test("LAB_SPECS holds every spec that opens a page, or a page that fetches from it", () => {
    const opening = (page: string) => specNames.filter((spec) => opens(spec, `/lab/${page}`));
    const problems: string[] = [];
    for (const page of labPages) {
      const expected = new Set(opening(page));
      for (const other of labPages) {
        if (fetched(other).has(page)) for (const spec of opening(other)) expected.add(spec);
      }
      for (const spec of expected) {
        if (!LAB_SPECS[page]?.includes(spec)) problems.push(`${page} is opened by ${spec}`);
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
    const run = (...args: string[]) => {
      const result = Bun.spawnSync(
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
      if (result.exitCode !== 0)
        throw new Error(`git ${args.join(" ")}: ${result.stderr.toString()}`);
      return result.stdout.toString();
    };
    const write = (path: string, text = path) => {
      Bun.spawnSync(["mkdir", "-p", join(dir, path, "..")]);
      writeFileSync(join(dir, path), text);
    };
    run("init", "-q", "-b", "main");
    try {
      setup(run, write);
    } catch (error) {
      rmSync(dir, { recursive: true, force: true });
      throw error;
    }
    return { dir, done: () => rmSync(dir, { recursive: true, force: true }) };
  }

  test("is the PR's own files, even when the base moved on, and a rename shows both paths", () => {
    const { dir, done } = repo((run, write) => {
      write("a.txt");
      write("old.txt");
      run("add", "-A");
      run("commit", "-qm", "base");
      run("checkout", "-qb", "pr");
      write("app/new.tsx");
      run("mv", "old.txt", "new.txt");
      run("rm", "-q", "a.txt");
      run("add", "-A");
      run("commit", "-qm", "pr");
      run("checkout", "-q", "main");
      write("on-main-only.txt");
      run("add", "-A");
      run("commit", "-qm", "main moved");
      run("merge", "--no-ff", "-qm", "merge", "pr");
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
    const { dir, done } = repo((run, write) => {
      write("a.txt");
      run("add", "-A");
      run("commit", "-qm", "only");
    });
    try {
      expect(changedFilesOfMerge(dir)).toBeNull();
      expect(diffFiles(dir, "no-such-ref", "HEAD")).toBeNull();
      expect(changedFilesOfMerge(join(dir, "missing"))).toBeNull();
      expect(planEvent("pull_request", dir).plan.mode).toBe("full");
    } finally {
      done();
    }
  });
});
