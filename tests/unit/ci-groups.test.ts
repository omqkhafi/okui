// SPDX-License-Identifier: Apache-2.0
import { describe, expect, test } from "bun:test";
import { readdirSync } from "node:fs";
import { join } from "node:path";

import { HOSTS, INITS, PROBES } from "../hosts/lib/hosts";

// The CI jobs `e2e` and `hosts` are matrices of groups. A spec or host in no group would silently never
// run in CI, so this test reads the real workflow file and checks the groups against what is on disk.
const root = join(import.meta.dir, "..", "..");
const workflow = Bun.YAML.parse(await Bun.file(join(root, ".github/workflows/ci.yml")).text()) as {
  jobs: Record<
    string,
    {
      name?: string;
      needs?: string | string[];
      strategy?: { "fail-fast"?: boolean; matrix?: { include?: Record<string, string>[] } };
    }
  >;
};

const groupsOf = (job: string) => workflow.jobs[job]?.strategy?.matrix?.include ?? [];
const list = (value: string | undefined, separator: RegExp) =>
  (value ?? "").split(separator).filter(Boolean);

// Every name that appears in more or fewer than one group, as `name (n groups)`.
function coverage(known: string[], groups: string[][]): string[] {
  const problems: string[] = [];
  for (const name of known) {
    const n = groups.filter((group) => group.includes(name)).length;
    if (n !== 1) problems.push(`${name} is in ${n} groups`);
  }
  return problems;
}

describe("e2e groups in .github/workflows/ci.yml", () => {
  const groups = groupsOf("e2e-group");
  const specs = readdirSync(join(root, "tests/e2e"))
    .filter((name) => name.endsWith(".e2e.ts"))
    .map((name) => `tests/e2e/${name}`);
  const listed = groups.map((group) => list(group.files, /\s+/));

  test("there are groups and each has a label, an id and a dev flag", () => {
    expect(groups.length).toBeGreaterThan(0);
    for (const group of groups) {
      expect(group.label).toBeTruthy();
      expect(group.id).toBeTruthy();
      expect(["on", "off"]).toContain(group.dev ?? "");
    }
  });

  test("every tests/e2e/*.e2e.ts is in exactly one group", () => {
    expect(coverage(specs, listed)).toEqual([]);
  });

  test("every file a group lists exists", () => {
    const missing = listed.flat().filter((file) => !specs.includes(file));
    expect(missing.map((file) => `${file} does not exist`)).toEqual([]);
  });

  test("the dev server is on exactly in the groups that hold a spec using its port", async () => {
    const problems: string[] = [];
    for (const [index, group] of groups.entries()) {
      const usesDev: string[] = [];
      for (const file of listed[index]!) {
        if ((await Bun.file(join(root, file)).text()).includes("localhost:3100"))
          usesDev.push(file);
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

  test("the gate job `e2e` needs every group and the group jobs do not fail fast", () => {
    expect(workflow.jobs.e2e?.name).toBe("e2e");
    expect(workflow.jobs.e2e?.needs).toBe("e2e-group");
    expect(workflow.jobs["e2e-group"]?.strategy?.["fail-fast"]).toBe(false);
  });
});

describe("hosts groups in .github/workflows/ci.yml", () => {
  const groups = groupsOf("hosts-group");
  const listed = groups.map((group) => list(group.only, /,/));
  // OKUI_HOSTS_ONLY filters the hosts and the alias probes by name, so both must be covered.
  const names = [...HOSTS, ...INITS, ...PROBES].map((def) => def.name);

  test("there are groups and each has a label and a host list", () => {
    expect(groups.length).toBeGreaterThan(0);
    for (const group of groups) {
      expect(group.label).toBeTruthy();
      expect(group.only).toBeTruthy();
    }
  });

  test("every host and probe in tests/hosts/lib/hosts.ts is in exactly one group", () => {
    expect(coverage(names, listed)).toEqual([]);
  });

  test("every host a group lists exists", () => {
    const unknown = listed.flat().filter((name) => !names.includes(name));
    expect(unknown.map((name) => `${name} is not a host or probe`)).toEqual([]);
  });

  test("the gate job `hosts` needs every group and the group jobs do not fail fast", () => {
    expect(workflow.jobs.hosts?.name).toBe("hosts");
    expect(workflow.jobs.hosts?.needs).toBe("hosts-group");
    expect(workflow.jobs["hosts-group"]?.strategy?.["fail-fast"]).toBe(false);
  });
});
