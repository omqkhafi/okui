// SPDX-License-Identifier: Apache-2.0
import { readFile } from "node:fs/promises";
import { join } from "node:path";

import {
  addRegistry,
  build,
  createHost,
  initShadcn,
  install,
  AFTER_FIELD,
  ITEMS,
  WITH_FIELD,
  typecheck,
  writeProbePage,
  type Host,
  type HostDef,
} from "./hosts";
import { compiledCss, diffSnapshots, snapshot, type Snapshot } from "./inspect";
import type { ServedRegistry } from "./registry";
import type { RunResult } from "./run";

export type Stage = { files: Snapshot; css: string; globals: string };

export type Report = {
  host: Host;
  cssFile: string;
  // `shadcn add <icon url>` before the host has an `@okui` registry entry.
  unconfigured: RunResult & { wroteNothing: boolean };
  baseline: Stage;
  // After Field and what it needs (and a probe page with a native control), before Input and Textarea.
  field: Stage & { typecheck: RunResult; build: RunResult };
  // After every item (and the probe page), before any theme.
  items: Stage & { typecheck: RunResult; probe: string };
  // After theme-neutral.
  theme: Stage;
};

// `cssFile` is the host's Tailwind entry from components.json, e.g. app/globals.css.
async function stage(h: Host, cssFile: string): Promise<Stage> {
  return {
    files: await snapshot(h.dir),
    css: await compiledCss(h.dir),
    globals: await readFile(join(h.dir, cssFile), "utf8"),
  };
}

// Generate, baseline, install the four items, build after each step, and keep what the asserts need.
export async function runHost(
  def: HostDef,
  root: string,
  registry: ServedRegistry,
): Promise<Report> {
  const h = await createHost(def, root);
  await initShadcn(h);
  const config = JSON.parse(await readFile(join(h.dir, "components.json"), "utf8"));
  const cssFile: string = config.tailwind.css;

  const before = await snapshot(h.dir);
  const unconfigured = await install(h, registry, "icon", { allowFail: true });
  const wroteNothing = Object.keys(diffSnapshots(before, await snapshot(h.dir)).added).length === 0;

  await addRegistry(h, registry);
  await build(h);
  const baseline = await stage(h, cssFile);

  for (const item of WITH_FIELD) await install(h, registry, item);
  await writeProbePage(h, "field");
  const fieldTsc = await typecheck(h);
  const fieldBuild = await build(h);
  const field = { ...(await stage(h, cssFile)), typecheck: fieldTsc, build: fieldBuild };

  for (const item of AFTER_FIELD) await install(h, registry, item);
  const probe = await writeProbePage(h);
  const tsc = await typecheck(h);
  await build(h);
  const items = { ...(await stage(h, cssFile)), typecheck: tsc, probe };

  await install(h, registry, "theme-neutral");
  await build(h);
  const theme = await stage(h, cssFile);

  return {
    host: h,
    cssFile,
    unconfigured: { ...unconfigured, wroteNothing },
    baseline,
    field,
    items,
    theme,
  };
}

export type ProbeReport = {
  host: Host;
  init: RunResult;
  typecheck?: RunResult;
  files?: Snapshot;
};

// Probes change where `@/` points. They only install and typecheck: the question is whether imports resolve.
export async function runProbe(
  def: HostDef,
  root: string,
  registry: ServedRegistry,
): Promise<ProbeReport> {
  const h = await createHost(def, root);
  const init = await initShadcn(h, { allowFail: def.alias?.kind === "none" });
  if (init.code !== 0) return { host: h, init };

  await addRegistry(h, registry);
  for (const item of ITEMS) await install(h, registry, item);
  if (def.alias?.kind === "tilde") await writeProbePage(h);
  return { host: h, init, typecheck: await typecheck(h), files: await snapshot(h.dir) };
}
