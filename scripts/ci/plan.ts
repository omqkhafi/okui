// SPDX-License-Identifier: Apache-2.0
// Plans what CI runs for a change: e2e specs, axe on docs pages, and install hosts. A pull request runs what
// its files need. A push to main runs `verify` alone. The nightly run, a run by hand and the run before a
// release run everything, and so does a framework dependency. `verify` always runs and is not planned here.
// Every tracked file matches a rule below; `tests/unit/ci-plan.test.ts` fails on one that does not.
//
//   bun scripts/ci/plan.ts                      in Actions: plans from the event
//   bun scripts/ci/plan.ts --base origin/main   plans from the diff of HEAD against a ref
//   bun scripts/ci/plan.ts <file>...            plans from a list of files (compared with origin/main)
import { appendFileSync } from "node:fs";

import { dependencyChange, type DependencyChange } from "./deps";
import {
  COMPONENT_SPECS,
  DEFAULT_PAGE_SECONDS,
  E2E_GROUPS,
  HOSTS_GROUPS,
  JOB_SECONDS,
  LAB_SPECS,
  PAGE_SECONDS,
  SMOKE,
  SPEC_SECONDS,
  specFile,
  WIDE_USE,
  type HostsGroup,
} from "./groups";
import {
  componentUsers,
  diskTree,
  docPages,
  git,
  importsOf,
  packageOf,
  pagePath,
  parsePage,
  type DocPage,
  type Tree,
} from "./repo";

export type Effect = {
  specs: readonly string[];
  /** Docs pages axe checks, as locale-free paths. */
  pages: readonly string[];
  hosts: boolean;
  /** Every spec and every host. */
  full: boolean;
  /** The smoke set was added (its specs and pages are in the lists too). */
  smoke: boolean;
  /** The file is part of a component's change, so the changelog line beside it adds nothing. */
  component: boolean;
};

const effect = (part: Partial<Effect> = {}): Effect => ({
  specs: [],
  pages: [],
  hosts: false,
  full: false,
  smoke: false,
  component: false,
  ...part,
});

const unique = (list: readonly string[]) => [...new Set(list)];

function union(effects: readonly Effect[]): Effect {
  return {
    specs: unique(effects.flatMap((e) => e.specs)),
    pages: unique(effects.flatMap((e) => e.pages)),
    hosts: effects.some((e) => e.hosts),
    full: effects.some((e) => e.full),
    smoke: effects.some((e) => e.smoke),
    component: effects.some((e) => e.component),
  };
}

const smoke = (part: Partial<Effect> = {}) =>
  union([effect({ specs: SMOKE.specs, pages: SMOKE.pages, smoke: true }), effect(part)]);

type Item = Record<string, unknown> & { name: string; files?: { path: string }[] };

/** The fields of a registry item that decide what `shadcn add` installs. */
const INSTALLED = [
  "type",
  "files",
  "dependencies",
  "devDependencies",
  "registryDependencies",
  "css",
  "cssVars",
  "envVars",
  "tailwind",
  "config",
  "extends",
];

const COMPONENT_FILE = /^registry\/okui\/components\/([a-z0-9-]+)\.tsx$/;
const SHARED_FILE = /^registry\/okui\/(lib|hooks)\//;

/** The specs of the pages the site draws itself. */
const APP_PAGES: Record<string, readonly string[]> = {
  "/create": ["create"],
  "/colors": ["colors"],
  "/icons": ["icons-page", "icons"],
};

/** A repository being planned: the readers, computed once and only when a rule needs them. */
function context(tree: Tree) {
  const once = <T>(make: () => T) => {
    let value: T | undefined;
    return () => (value ??= make());
  };
  const pages = once(() => docPages(tree));
  const users = once(() => componentUsers(tree));
  const items = (text: string | null) =>
    new Map(
      (text === null ? [] : (JSON.parse(text) as { items: Item[] }).items).map((i) => [i.name, i]),
    );
  const headItems = once(() => items(tree.read("registry.json")));
  const dependencies = once(() => dependencyChange(tree));

  const componentsOf = (item: Item | undefined) =>
    (item?.files ?? []).flatMap((file) => file.path.match(COMPONENT_FILE)?.[1] ?? []);

  /** The specs of a registry item: its own component's, else those of the components it installs. */
  const itemSpecs = (name: string) =>
    COMPONENT_SPECS[name] ??
    unique(componentsOf(headItems().get(name)).flatMap((c) => COMPONENT_SPECS[c] ?? []));

  /** The docs pages of a component: by item, else by the examples shown, else by the item that holds it. */
  const componentPages = (name: string): readonly string[] => {
    const by = (test: (page: DocPage) => boolean) =>
      pages()
        .filter(test)
        .map((page) => page.path);
    const own = by((page) => page.item === name);
    if (own.length > 0) return own;
    const shown = by((page) => page.examples.some((example) => example.startsWith(`${name}/`)));
    if (shown.length > 0) return shown;
    const holders = [...headItems().values()].filter((item) => componentsOf(item).includes(name));
    return by((page) => holders.some((item) => item.name === page.item));
  };

  const component = (name: string): Effect => {
    const specs = COMPONENT_SPECS[name] ?? [];
    const found = componentPages(name);
    // Neither a spec nor a page: nothing to name, so the smoke set stands in.
    if (specs.length === 0 && found.length === 0) return smoke({ component: true });
    return effect({ specs, pages: found, component: true });
  };

  const shared = (file: string): Effect => {
    const names = users()(file);
    if (names.length === 0 || names.length > WIDE_USE) return smoke();
    return union(names.map(component));
  };

  const pageEffect = (page: DocPage): Effect => {
    if (page.kind === "app") {
      return effect({ specs: APP_PAGES[page.path] ?? ["site"], pages: [page.path] });
    }
    if (page.kind === "component") {
      return effect({
        specs: page.item ? itemSpecs(page.item) : [],
        pages: [page.path],
        component: true,
      });
    }
    return effect({ specs: ["site"], pages: [page.path] });
  };

  const example = (folder: string, name: string): Effect => {
    // The pages that show this example; for a helper file no page names, the pages that show its folder.
    let shown = pages().filter((page) => page.examples.includes(`${folder}/${name}`));
    if (shown.length === 0) {
      shown = pages().filter((page) => page.examples.some((e) => e.startsWith(`${folder}/`)));
    }
    const own = shown.filter((page) => page.item === folder);
    if (own.length > 0) shown = own;
    if (shown.length === 0) return COMPONENT_SPECS[folder] ? component(folder) : smoke();
    const specs = COMPONENT_SPECS[folder];
    return union([
      ...shown.map(pageEffect),
      ...(specs ? [effect({ specs, component: true })] : []),
    ]);
  };

  const registryIndex = (): Effect => {
    const baseText = tree.readBase("registry.json");
    if (baseText === null) return smoke({ hosts: true });
    const before = items(baseText);
    const after = headItems();
    const changed = unique([...before.keys(), ...after.keys()]).filter(
      (name) => JSON.stringify(before.get(name)) !== JSON.stringify(after.get(name)),
    );
    return union(
      changed.map((name) => {
        const [a, b] = [before.get(name), after.get(name)];
        const hosts =
          !a || !b || INSTALLED.some((key) => JSON.stringify(a[key]) !== JSON.stringify(b[key]));
        const item = b ?? a!;
        const components = componentsOf(item);
        const files = (item.files ?? []).map((file) => file.path);
        let e: Effect;
        if (name === "init") e = effect(); // Only the hosts install it.
        else if (name.startsWith("theme-")) e = effect({ specs: ["create", "colors"] });
        // An item named after one of its components is that component's; its other files plan themselves.
        else if (components.includes(name)) e = component(name);
        else if (components.length > 0) e = union(components.map(component));
        else if (files.some((file) => SHARED_FILE.test(file)))
          e = union(files.filter((file) => SHARED_FILE.test(file)).map(shared));
        else e = smoke();
        return union([e, effect({ hosts })]);
      }),
    );
  };

  /** What the files that import a changed package need. */
  const importers = (name: string): Effect => {
    const files = tree
      .files()
      .filter(
        (file) =>
          /^(registry|app|scripts|content\/examples|tests\/e2e)\/.*\.(tsx?|css)$/.test(file) &&
          importsOf(tree.read(file) ?? "").some((specifier) => packageOf(specifier) === name),
      );
    // The registry build runs on it, though no file imports it.
    const build = name === "shadcn" ? [effect({ hosts: true })] : [];
    return union([...build, ...files.map((file) => ruleFor(file)!.effect)]);
  };

  const packages = (): Effect => {
    const change: DependencyChange | null = dependencies();
    if (change === null) return effect({ full: true, hosts: true });
    if (change.framework.length > 0) return effect({ full: true, hosts: true });
    return union([
      ...change.direct.map(importers),
      ...(change.lockOnly || change.otherFields ? [smoke()] : []),
      effect({ hosts: change.registryBuild }),
    ]);
  };

  type Rule = readonly [name: string, test: RegExp, plan: (match: RegExpMatchArray) => Effect];
  const fixed = (part: Partial<Effect>) => () => effect(part);
  const nothing = fixed({});
  const site = (...specs: string[]) =>
    fixed({ specs: specs.length > 0 ? specs : ["site"], pages: ["/", "/docs/installation"] });

  /** First match wins, so a narrower rule goes before a wider one. */
  const RULES: readonly Rule[] = [
    ["CI workflows and planner", /^(\.github\/workflows|scripts\/ci)\//, () => smoke()],

    ["repository metadata", /^\.github\//, nothing],
    ["docs", /^docs\//, nothing],
    ["root markdown", /^[^/]+\.md$/, nothing],
    ["license and notice", /^(LICENSE|NOTICE)$/, nothing],
    ["agent skills", /^(skills|\.agents|\.claude)\/|^skills-lock\.json$/, nothing],
    ["unit tests", /^tests\/unit\//, nothing],
    [
      "lint, deploy and ignore config",
      /^(\.oxfmtrc\.json|\.oxlintrc\.json|\.gitignore|\.dockerignore|Dockerfile|vercel\.json|content\/examples\/tsconfig\.json)$/,
      nothing,
    ],

    [
      "scripts of the registry build",
      /^scripts\/(icons-registry|icons-sync)\.ts$/,
      fixed({ hosts: true }),
    ],
    [
      // Their output is committed and planned as itself, or only unit tests and workflows read them.
      "scripts only unit tests read",
      /^scripts\/(registry-sync|css|icons-list|colors-sync|examples-sync|js-weight|perf-report|release|deploy-ref)\.ts$|^scripts\/measure\//,
      nothing,
    ],

    ["registry index, by item", /^registry\.json$/, registryIndex],
    ["dependencies, by content", /^(package\.json|bun\.lock)$/, packages],

    ["registry component", COMPONENT_FILE, ([, name]) => component(name!)],
    [
      "icon modules",
      /^registry\/okui\/lib\/icons\//,
      fixed({ specs: ["icons", "icons-page"], pages: ["/icons"] }),
    ],
    [
      "registry lib or hook, by its users",
      /^registry\/okui\/(lib|hooks)\//,
      (m) => shared(m.input!),
    ],
    ["registry styles", /^registry\/okui\/styles\/font-/, () => smoke({ specs: ["estedad"] })],
    ["registry styles", /^registry\/okui\/styles\//, () => smoke()],

    ["icon guidelines", /^icons\/[^/]+\.md$/, nothing],
    ["icon set", /^icons\//, fixed({ specs: ["icons", "icons-page"], pages: ["/icons"] })],

    ["install harness", /^tests\/hosts\//, fixed({ hosts: true })],
    ["e2e spec", /^tests\/e2e\/([a-z0-9-]+)\.e2e\.ts$/, ([, name]) => effect({ specs: [name!] })],
    ["e2e helpers", /^tests\/e2e\//, () => smoke()],
    ["test support", /^tests\/support\//, fixed({ specs: ["aeo"] })],

    [
      "test and build config",
      /^(playwright\.config\.ts|tsconfig[^/]*\.json|postcss\.config\.[^/]+)$/,
      () => smoke(),
    ],
    ["routing config", /^(proxy\.ts|next\.config\.ts)$/, () => smoke({ specs: ["site", "aeo"] })],

    [
      "example",
      /^content\/examples\/([a-z0-9-]+)\/index(\.ar)?\.ts$/,
      // Generated from the files beside it, which are planned as themselves.
      nothing,
    ],
    [
      "example",
      /^content\/examples\/([a-z0-9-]+)\/(?:.*\/)?([^/.]+)(\.ar)?\.[a-z]+$/,
      ([, folder, name]) => example(folder!, name!),
    ],
    [
      "changelog",
      /^content\/[a-z]{2}\/docs\/changelog\.mdx$/,
      fixed({ specs: ["site"], pages: ["/docs/changelog"] }),
    ],
    [
      "docs page",
      /^content\/[a-z]{2}\/.+\.mdx$/,
      (m) => {
        const file = m.input!;
        const text = tree.read(file) ?? tree.readBase(file);
        return text === null ? smoke() : pageEffect(parsePage(pagePath(file)!, text));
      },
    ],

    [
      "lab page",
      /^app\/lab\/([a-z0-9-]+)\//,
      ([, page]) => (LAB_SPECS[page!] ? effect({ specs: LAB_SPECS[page!] }) : smoke()),
    ],
    ["lab layout", /^app\/lab\//, () => smoke()],
    ["shared component classes", /^app\/_lib\/utils\.ts$/, () => smoke()],
    ["global styles", /^app\/globals\.css$/, () => smoke({ specs: ["site"] })],
    [
      "Create page",
      /^app\/(_components\/create|[a-z]{2}\/create|r\/)|^app\/_lib\/create-/,
      fixed({ specs: ["create"], pages: ["/create"] }),
    ],
    [
      "init item",
      /^app\/_lib\/preset-item\.ts$/,
      fixed({ specs: ["create"], pages: ["/create"], hosts: true }),
    ],
    [
      "themes and presets",
      /^app\/_lib\/(theme|theme-gen|preset-code|preview-[a-z-]+)\.ts$/,
      fixed({ specs: ["create", "colors", "site"], pages: ["/create", "/colors"] }),
    ],
    [
      "Colors page",
      /^app\/(_components\/colors|[a-z]{2}\/colors)|^app\/_lib\/(colors-page|tailwind-colors|palettes)\.ts$/,
      fixed({ specs: ["colors"], pages: ["/colors"] }),
    ],
    [
      "Icons page",
      /^app\/(_components\/icons|[a-z]{2}\/icons|icons\.json)|^app\/_lib\/icons?-(view|set|items)\.ts$/,
      fixed({ specs: ["icons-page", "icons"], pages: ["/icons"] }),
    ],
    [
      "answer-engine files",
      /^app\/(llms|twin\/|[a-z]{2}\/llms|robots\.ts|sitemap\.ts)|^app\/_lib\/(llms|llms-messages|markdown|jsonld|faq|crawlers|negotiate)\.ts$/,
      fixed({ specs: ["aeo"] }),
    ],
    ["home page", /^app\/_components\/home\//, fixed({ specs: ["site"], pages: ["/"] })],
    ["site app", /^app\//, site()],

    ["fonts", /^public\/fonts\//, () => smoke({ specs: ["estedad"] })],
    // `public/r` is the built registry; it is git-ignored, so it never appears in a diff.
    ["public assets", /^public\/(?!r\/)/, site()],
  ];

  function ruleName(file: string): string | null {
    return RULES.find(([, test]) => test.test(file))?.[0] ?? null;
  }

  function ruleFor(file: string): { rule: string; effect: Effect } | null {
    for (const [rule, test, plan] of RULES) {
      const match = file.match(test);
      if (match) return { rule, effect: plan(match) };
    }
    return null;
  }

  const hasSpec = (spec: string) => spec === "a11y" || tree.read(specFile(spec)) !== null;
  const hasPage = (path: string) => pages().some((page) => page.path === path);

  return { ruleName, ruleFor, hasSpec, hasPage };
}

const UNMATCHED = "no rule matches (smoke set; add a rule)";

export type Row = { file: string; rule: string; effect: Effect };

export type Plan = {
  mode: "full" | "selected" | "verify";
  /** Why the plan does not come from the files, or `null` when it does. */
  reason: string | null;
  rows: readonly Row[];
  specs: readonly string[];
  pages: readonly string[];
  hosts: readonly HostsGroup[];
};

export function planEverything(reason: string): Plan {
  return {
    mode: "full",
    reason,
    rows: [],
    specs: E2E_GROUPS.flatMap((group) => group.specs),
    pages: [],
    hosts: HOSTS_GROUPS,
  };
}

export function planVerifyOnly(reason: string): Plan {
  return { mode: "verify", reason, rows: [], specs: [], pages: [], hosts: [] };
}

/** The rule a path matches, or `null`. */
export const ruleOf = (file: string, tree: Tree) => context(tree).ruleName(file);

/** The plan for a list of changed files, as paths from the repository root: the union over the files. */
export function planFiles(files: readonly string[], tree: Tree): Plan {
  const { ruleFor, hasSpec, hasPage } = context(tree);
  let rows: Row[] = files.map((file) => ({
    file,
    ...(ruleFor(file) ?? { rule: UNMATCHED, effect: smoke() }),
  }));
  // A component's changelog line is part of that change.
  if (rows.some((row) => row.effect.component)) {
    rows = rows.map((row) =>
      row.rule === "changelog"
        ? { ...row, rule: "changelog beside a component change", effect: effect() }
        : row,
    );
  }
  rows = rows.map((row) => ({
    ...row,
    effect: {
      ...row.effect,
      specs: row.effect.specs.filter(hasSpec),
      pages: row.effect.pages.filter(hasPage),
    },
  }));
  const total = union(rows.map((row) => row.effect));
  if (total.full) {
    return {
      ...planEverything("a framework dependency changed"),
      reason: null,
      rows,
    };
  }
  return {
    mode: "selected",
    reason: null,
    rows,
    specs: total.specs.toSorted(),
    pages: total.pages.toSorted(),
    hosts: total.hosts ? HOSTS_GROUPS : [],
  };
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

export type E2eJob = {
  id: string;
  label: string;
  dev: "on" | "off";
  files: string;
  shard: string;
  /** The docs pages the a11y spec checks, space-separated; empty runs the whole spec. */
  pages: string;
};

/** One job per shard. */
function sharded(job: Omit<E2eJob, "shard">, shards: number): E2eJob[] {
  return Array.from({ length: shards }, (_, index) => {
    const part = `${index + 1}/${shards}`;
    return shards === 1
      ? { ...job, shard: "" }
      : {
          ...job,
          id: `${job.id}-${index + 1}`,
          label: `${job.label} ${part}`,
          shard: `--shard=${part}`,
        };
  });
}

/** The jobs of the full run: the groups as they are. */
function groupJobs(groups = E2E_GROUPS): E2eJob[] {
  return groups.flatMap((group) =>
    sharded(
      {
        id: group.id,
        label: group.label,
        dev: group.dev,
        files: group.specs.map(specFile).join(" "),
        pages: "",
      },
      group.shards ?? 1,
    ),
  );
}

/** Specs that need their own job and shards: the ones whose group is sharded for their sake. */
const SHARDED_ALONE: Record<string, number> = { geometry: 2 };

/**
 * Packs the picked specs and axe pages into as few jobs as hold them, largest first, at most `JOB_SECONDS`
 * each. The whole a11y spec keeps its sharded group.
 */
export function pack(
  specs: readonly string[],
  pages: readonly string[],
  usesDevServer: (spec: string) => boolean,
): E2eJob[] {
  const whole = specs.includes("a11y");
  const jobs = whole ? groupJobs(E2E_GROUPS.filter((group) => group.specs.includes("a11y"))) : [];
  type Part = { spec?: string; page?: string; seconds: number };
  const parts: Part[] = [
    ...specs
      .filter((spec) => spec !== "a11y" && !(spec in SHARDED_ALONE))
      .map((spec) => ({ spec, seconds: SPEC_SECONDS[spec] ?? JOB_SECONDS })),
    ...(whole ? [] : pages).map((page) => ({
      page,
      seconds: PAGE_SECONDS[page] ?? DEFAULT_PAGE_SECONDS,
    })),
  ];
  const bins: { seconds: number; parts: Part[] }[] = [];
  for (const part of parts.toSorted((a, b) => b.seconds - a.seconds)) {
    const bin = bins.find((candidate) => candidate.seconds + part.seconds <= JOB_SECONDS);
    if (bin) {
      bin.seconds += part.seconds;
      bin.parts.push(part);
    } else {
      bins.push({ seconds: part.seconds, parts: [part] });
    }
  }
  const job = (index: number, mine: readonly string[], axe: readonly string[]) => ({
    id: `picked-${index + 1}`,
    label: [...mine, ...(axe.length === 1 ? [`axe ${axe[0]}`] : [])]
      .concat(axe.length > 1 ? [`axe on ${axe.length} pages`] : [])
      .join(", "),
    dev: mine.some(usesDevServer) ? ("on" as const) : ("off" as const),
    files: [...mine, ...(axe.length > 0 ? ["a11y"] : [])].map(specFile).join(" "),
    pages: axe.join(" "),
  });
  bins.forEach((bin, index) => {
    const mine = bin.parts.flatMap((part) => part.spec ?? []).toSorted();
    const axe = bin.parts.flatMap((part) => part.page ?? []).toSorted();
    jobs.push(...sharded(job(index, mine, axe), 1));
  });
  specs
    .filter((spec) => spec in SHARDED_ALONE)
    .forEach((spec, index) => {
      jobs.push(...sharded(job(bins.length + index, [spec], []), SHARDED_ALONE[spec]!));
    });
  return jobs;
}

export function e2eJobs(plan: Plan, tree: Tree): E2eJob[] {
  if (plan.mode === "full") return groupJobs();
  return pack(plan.specs, plan.pages, (spec) =>
    (tree.read(specFile(spec)) ?? "").includes("localhost:3100"),
  );
}

/**
 * Two or more e2e jobs share the build of the `site-build` job. A single job builds for itself: a job before it
 * would only add a wait.
 */
export const sharesBuild = (jobs: readonly E2eJob[]) => jobs.length > 1;

const list = (names: readonly string[], most: number) =>
  names.length <= most
    ? names.join(", ")
    : `${names.slice(0, most).join(", ")} +${names.length - most}`;

/** What one changed file runs, for the summary. */
function cell(e: Effect): string {
  if (e.full) return "everything";
  const specs = e.smoke ? e.specs.filter((spec) => !SMOKE.specs.includes(spec)) : e.specs;
  const pages = e.smoke ? e.pages.filter((page) => !SMOKE.pages.includes(page)) : e.pages;
  const parts = [
    ...(e.smoke ? ["smoke set"] : []),
    ...(specs.length > 0 ? [list(specs, 6)] : []),
    ...(pages.length > 0 ? [`axe: ${list(pages, 3)}`] : []),
  ];
  return parts.length === 0 ? "none" : parts.join("; ");
}

/** Markdown for the job summary: the plan, and for each changed file the rule that matched and what it runs. */
export function summary(plan: Plan, tree: Tree): string {
  const jobs = e2eJobs(plan, tree);
  const lines = ["## CI plan", ""];
  lines.push(
    plan.mode === "full"
      ? `Everything runs: ${plan.reason ?? "a framework dependency changed"}.`
      : plan.mode === "verify"
        ? `Only verify runs: ${plan.reason}.`
        : `Planned from ${plan.rows.length} changed file${plan.rows.length === 1 ? "" : "s"}.`,
    "",
    "- verify: always",
    `- e2e: ${jobs.length === 0 ? "none" : `${jobs.length} job${jobs.length === 1 ? "" : "s"}`}`,
    ...(plan.mode === "selected" ? jobs.map((job) => `  - ${job.label}`) : []),
    `- site build for e2e: ${jobs.length === 0 ? "none" : sharesBuild(jobs) ? "one, shared by the e2e jobs" : "in the e2e job"}`,
    `- hosts: ${plan.hosts.length === 0 ? "none" : "all"}`,
  );
  if (plan.rows.length > 0) {
    lines.push("", "| Changed file | Rule | e2e | hosts |", "| --- | --- | --- | --- |");
    for (const row of plan.rows) {
      lines.push(
        `| \`${row.file}\` | ${row.rule} | ${cell(row.effect)} | ${row.effect.hosts ? "all" : "none"} |`,
      );
    }
  }
  return `${lines.join("\n")}\n`;
}

/** The matrices and run flags the workflow reads, as `GITHUB_OUTPUT` lines. */
export function outputs(plan: Plan, tree: Tree): Record<string, string> {
  const jobs = e2eJobs(plan, tree);
  return {
    "e2e-run": String(jobs.length > 0),
    e2e: JSON.stringify({ include: jobs }),
    "site-build-run": String(sharesBuild(jobs)),
    "hosts-run": String(plan.hosts.length > 0),
    hosts: JSON.stringify({
      include: plan.hosts.map((group) => ({ label: group.label, only: group.hosts.join(",") })),
    }),
  };
}

/** The plan of an Actions event. Only a pull request is planned from its files. */
export function planEvent(event: string | undefined, cwd = "."): { plan: Plan; tree: Tree } {
  const tree = diskTree(cwd, event === "pull_request" ? "HEAD^1" : null);
  if (event === "push") {
    return {
      plan: planVerifyOnly("a push to main; the nightly run and Release run everything"),
      tree,
    };
  }
  if (event !== "pull_request") {
    return { plan: planEverything(`the event is ${event ?? "not known"}`), tree };
  }
  const files = changedFilesOfMerge(cwd);
  return {
    plan: files
      ? planFiles(files, tree)
      : planEverything("the pull request diff could not be computed"),
    tree,
  };
}

function planFromArguments(args: string[]): { plan: Plan; tree: Tree } {
  if (args.length === 0) return planEvent(process.env.GITHUB_EVENT_NAME);
  const baseAt = args.indexOf("--base");
  const ref = baseAt === -1 ? "origin/main" : (args[baseAt + 1] ?? "origin/main");
  const tree = diskTree(".", git(".", "merge-base", ref, "HEAD")?.trim() ?? null);
  if (baseAt === -1) return { plan: planFiles(args, tree), tree };
  const files = diffFiles(".", `${ref}...HEAD`);
  return {
    plan: files
      ? planFiles(files, tree)
      : planEverything(`the diff against ${ref} could not be computed`),
    tree,
  };
}

if (import.meta.main) {
  const { plan, tree } = planFromArguments(process.argv.slice(2));
  const text = summary(plan, tree);
  const values = outputs(plan, tree);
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
