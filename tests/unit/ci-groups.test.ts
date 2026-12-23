// SPDX-License-Identifier: Apache-2.0
import { describe, expect, test } from "bun:test";
import { readdirSync } from "node:fs";
import { join } from "node:path";

import { E2E_GROUPS, HOSTS_GROUPS, SPEC_SECONDS, specFile } from "../../scripts/ci/groups";
import { outputs, planEverything } from "../../scripts/ci/plan";
import { diskTree } from "../../scripts/ci/repo";
import { HOSTS, INITS, PROBES } from "../hosts/lib/hosts";

// The CI jobs `e2e` and `hosts` run groups that `scripts/ci/plan.ts` picks from `scripts/ci/groups.ts`. A spec
// or host in no group would silently never run in CI, so this test reads the data and the real workflow file
// and checks them against what is on disk.
const root = join(import.meta.dir, "..", "..");
const everything = () => outputs(planEverything("test"), diskTree(root, null));
type Job = {
  name?: string;
  if?: string;
  needs?: string | string[];
  container?: { image?: string };
  outputs?: Record<string, string>;
  strategy?: { "fail-fast"?: boolean; matrix?: string };
};
const workflow = Bun.YAML.parse(await Bun.file(join(root, ".github/workflows/ci.yml")).text()) as {
  on: Record<string, unknown>;
  concurrency: Record<string, string>;
  jobs: Record<string, Job>;
};
const workflowText = await Bun.file(join(root, ".github/workflows/ci.yml")).text();

// Every name that appears in more or fewer than one group, as `name is in n groups`.
function coverage(known: string[], groups: (readonly string[])[]): string[] {
  const problems: string[] = [];
  for (const name of known) {
    const n = groups.filter((group) => group.includes(name)).length;
    if (n !== 1) problems.push(`${name} is in ${n} groups`);
  }
  return problems;
}

describe("e2e groups in scripts/ci/groups.ts", () => {
  const specs = readdirSync(join(root, "tests/e2e"))
    .filter((name) => name.endsWith(".e2e.ts"))
    .map((name) => name.replace(/\.e2e\.ts$/, ""));
  const listed = E2E_GROUPS.map((group) => group.specs);

  test("there are groups and each has a unique label and id, a dev flag and specs", () => {
    expect(E2E_GROUPS.length).toBeGreaterThan(0);
    for (const group of E2E_GROUPS) {
      expect(group.label).toBeTruthy();
      expect(group.id).toBeTruthy();
      expect(["on", "off"]).toContain(group.dev);
      expect(group.specs.length).toBeGreaterThan(0);
    }
    expect(new Set(E2E_GROUPS.map((group) => group.id)).size).toBe(E2E_GROUPS.length);
    expect(new Set(E2E_GROUPS.map((group) => group.label)).size).toBe(E2E_GROUPS.length);
  });

  test("every tests/e2e/*.e2e.ts is in exactly one group", () => {
    expect(coverage(specs, listed)).toEqual([]);
  });

  test("every spec but a11y has a time the planner can pack by, and no time is left over", () => {
    expect(specs.filter((spec) => spec !== "a11y").toSorted()).toEqual(
      Object.keys(SPEC_SECONDS).toSorted(),
    );
  });

  test("the a11y page list reaches the spec", () => {
    expect(workflowText).toContain("OKUI_A11Y_PAGES: ${{ matrix.pages }}");
  });

  test("every spec a group lists exists", () => {
    const missing = listed.flat().filter((spec) => !specs.includes(spec));
    expect(missing.map((spec) => `${specFile(spec)} does not exist`)).toEqual([]);
  });

  test("a sharded group is one job per shard, all of them, with unique ids and labels", () => {
    type Entry = { id: string; label: string; files: string; shard: string };
    const jobs = JSON.parse(everything().e2e!).include as Entry[];
    expect(new Set(jobs.map((job) => job.id)).size).toBe(jobs.length);
    expect(new Set(jobs.map((job) => job.label)).size).toBe(jobs.length);
    for (const group of E2E_GROUPS) {
      const shards = group.shards ?? 1;
      expect(Number.isInteger(shards) && shards >= 1, group.id).toBe(true);
      const files = group.specs.map(specFile).join(" ");
      expect(jobs.filter((job) => job.files === files).map((job) => job.shard)).toEqual(
        shards === 1
          ? [""]
          : Array.from({ length: shards }, (_, i) => `--shard=${i + 1}/${shards}`),
      );
    }
    expect(workflowText).toContain("test:e2e ${{ matrix.files }} ${{ matrix.shard }} ");
  });

  test("the dev server is on exactly in the groups that hold a spec using its port", async () => {
    const problems: string[] = [];
    for (const group of E2E_GROUPS) {
      const usesDev: string[] = [];
      for (const spec of group.specs) {
        if ((await Bun.file(join(root, specFile(spec))).text()).includes("localhost:3100"))
          usesDev.push(specFile(spec));
      }
      if (group.dev === "off" && usesDev.length > 0) {
        problems.push(
          `${usesDev.join(", ")} needs the dev server but group "${group.label}" has it off`,
        );
      }
      if (group.dev === "on" && usesDev.length === 0) {
        problems.push(`group "${group.label}" starts the dev server but none of its specs uses it`);
      }
    }
    expect(problems).toEqual([]);
  });
});

describe("hosts groups in scripts/ci/groups.ts", () => {
  const listed = HOSTS_GROUPS.map((group) => group.hosts);
  // OKUI_HOSTS_ONLY filters the hosts and the alias probes by name, so both must be covered.
  const names = [...HOSTS, ...INITS, ...PROBES].map((def) => def.name);

  test("there are groups and each has a unique label and hosts", () => {
    expect(HOSTS_GROUPS.length).toBeGreaterThan(0);
    for (const group of HOSTS_GROUPS) {
      expect(group.label).toBeTruthy();
      expect(group.hosts.length).toBeGreaterThan(0);
    }
    expect(new Set(HOSTS_GROUPS.map((group) => group.label)).size).toBe(HOSTS_GROUPS.length);
  });

  test("every host and probe in tests/hosts/lib/hosts.ts is in exactly one group", () => {
    expect(coverage(names, listed)).toEqual([]);
  });

  test("every host a group lists exists", () => {
    const unknown = listed.flat().filter((name) => !names.includes(name));
    expect(unknown.map((name) => `${name} is not a host or probe`)).toEqual([]);
  });
});

describe("the workflow in .github/workflows/ci.yml", () => {
  const { jobs } = workflow;

  test("it runs on pull requests, pushes to main, by hand, nightly and for Release", () => {
    expect(Object.keys(workflow.on).sort()).toEqual([
      "pull_request",
      "push",
      "schedule",
      "workflow_call",
      "workflow_dispatch",
    ]);
  });

  test("a run is cancelled by a newer one only on a pull request, never on main", () => {
    expect(workflow.concurrency["cancel-in-progress"]).toBe(
      "${{ github.event_name == 'pull_request' }}",
    );
    // Runs that are not a PR get their own group, so none is queued behind or replaced by another.
    expect(workflow.concurrency.group).toContain("github.run_id");
  });

  test("`changes` is a job of the workflow and the group jobs run from its plan", () => {
    expect(jobs.changes?.name).toBe("changes");
    for (const [job, flag, matrix] of [
      ["e2e-group", "e2e-run", "e2e"],
      ["hosts-group", "hosts-run", "hosts"],
    ] as const) {
      expect(jobs[job]?.needs).toBe("changes");
      expect(jobs[job]?.if).toBe(`needs.changes.outputs.${flag} == 'true'`);
      expect(jobs[job]?.strategy?.matrix).toBe(`\${{ fromJSON(needs.changes.outputs.${matrix}) }}`);
      expect(jobs[job]?.strategy?.["fail-fast"]).toBe(false);
    }
  });

  test("`e2e-group` runs in the Playwright image of the locked @playwright/test version", async () => {
    const lock = await Bun.file(join(root, "bun.lock")).text();
    const version = lock.match(/"@playwright\/test@([^"]+)"/)?.[1];
    expect(version).toBeDefined();
    expect(jobs["e2e-group"]?.container?.image).toStartWith(
      `mcr.microsoft.com/playwright:v${version}-`,
    );
  });

  test("`changes` exposes exactly what the planner prints", () => {
    const printed = Object.keys(everything()).sort();
    expect(Object.keys(jobs.changes?.outputs ?? {}).sort()).toEqual(printed);
    for (const key of printed) {
      expect(jobs.changes?.outputs?.[key]).toBe(`\${{ steps.plan.outputs.${key} }}`);
    }
  });

  test("every matrix field a group job reads is in what the planner emits", () => {
    const planned = everything();
    for (const [job, matrix] of [
      ["e2e-group", "e2e"],
      ["hosts-group", "hosts"],
    ] as const) {
      // The text of the job: from its key to the next job key.
      const body = workflowText.match(
        new RegExp(`\\n  ${job}:\\n[\\s\\S]*?(?=\\n  [a-z-]+:\\n|$)`),
      )?.[0];
      expect(body, `${job} is in the workflow`).toBeDefined();
      const used = new Set([...body!.matchAll(/matrix\.(\w+)/g)].map((match) => match[1]!));
      expect(used.size).toBeGreaterThan(0);
      const emitted = Object.keys(JSON.parse(planned[matrix]!).include[0]);
      for (const field of used) expect(emitted, `${job} reads matrix.${field}`).toContain(field);
    }
  });

  test("the gate jobs keep their names, need `changes` and every group, and run always", () => {
    for (const [job, group] of [
      ["e2e", "e2e-group"],
      ["hosts", "hosts-group"],
    ] as const) {
      expect(jobs[job]?.name).toBe(job);
      expect(jobs[job]?.needs).toEqual(["changes", group]);
      expect(jobs[job]?.if).toBe("always()");
    }
    expect(jobs.verify?.name).toBe("verify");
    // `verify` is not planned: it runs on every event.
    expect(jobs.verify?.if).toBeUndefined();
    expect(jobs.verify?.needs).toBeUndefined();
  });
});
