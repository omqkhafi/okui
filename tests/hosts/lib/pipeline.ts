// SPDX-License-Identifier: Apache-2.0
import { mkdir, readFile, writeFile } from "node:fs/promises";
import { join } from "node:path";

import {
  addRegistry,
  build,
  createHost,
  initOkui,
  initShadcn,
  install,
  shadcn,
  AFTER_FIELD,
  ICON_ITEMS,
  ITEMS,
  WITH_FIELD,
  typecheck,
  writeIconProbe,
  writeProbePage,
  type Host,
  type HostDef,
} from "./hosts";
import { encodePreset, type PresetChoice } from "../../../app/_lib/preset-code";
import { compiledCss, diffSnapshots, snapshot, type Snapshot } from "./inspect";
import type { ServedRegistry } from "./registry";
import type { RunResult } from "./run";

export type Stage = { files: Snapshot; css: string; globals: string; dependencies: string[] };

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
  // After a single icon, a subcategory and an icon that was there already (and a page that draws them).
  icons: Stage & { typecheck: RunResult; probe: string };
};

// `cssFile` is the host's Tailwind entry from components.json, e.g. app/globals.css.
async function stage(h: Host, cssFile: string): Promise<Stage> {
  const pkg = JSON.parse(await readFile(join(h.dir, "package.json"), "utf8"));
  return {
    dependencies: Object.keys(pkg.dependencies ?? {}),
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

  for (const item of ICON_ITEMS) await install(h, registry, item);
  const iconProbe = await writeIconProbe(h);
  const iconTsc = await typecheck(h);
  const icons = { ...(await stage(h, cssFile)), typecheck: iconTsc, probe: iconProbe };

  return {
    host: h,
    cssFile,
    unconfigured: { ...unconfigured, wroteNothing },
    baseline,
    field,
    items,
    theme,
    icons,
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

// A look that moves every choice the preset carries away from its default.
export const INIT_CHOICE: PresetChoice = {
  shape: "rounded",
  radius: "max",
  variant: "soft",
  ring: true,
  depth: null,
  theme: null,
  dir: null,
  base: "taupe",
  accent: "blue",
  tint: null,
  color: null,
};

type InitStage = {
  init: RunResult;
  files: Snapshot;
  globals: string;
  config: {
    registries?: Record<string, string>;
    rtl?: boolean;
    iconLibrary?: string;
    style?: string;
  } & {
    tailwind: { css: string; baseColor: string };
    aliases: Record<string, string>;
  };
  look: string;
};

export type InitReport = {
  host: Host;
  baseline: Snapshot;
  // The components.json `shadcn init` wrote before OKUI's init, on a host that had run it.
  baselineConfig?: {
    style?: string;
    tailwind?: { baseColor?: string };
    aliases?: Record<string, string>;
  };
  // On a host that had run `shadcn init`: after `shadcn registry add @okui=<template>`, before OKUI's init.
  registryAdd?: { run: RunResult; config: Record<string, unknown>; files: Snapshot };
  // After `shadcn init --preset <the static init item>`, on an app that never ran shadcn init.
  plain: InitStage;
  // After the same command run a second time.
  rerun: InitStage;
  // After Button and Input from the registry the init wrote into components.json, and a probe page.
  items: { files: Snapshot; probe: string; typecheck: RunResult; build: RunResult };
  // After `shadcn init --preset <a preset code>` over the first run.
  custom: InitStage & { code: string; typecheck: RunResult; build: RunResult };
};

async function initStage(h: Host, init: RunResult): Promise<InitStage> {
  const config = JSON.parse(await readFile(join(h.dir, "components.json"), "utf8"));
  return {
    init,
    files: await snapshot(h.dir),
    globals: await readFile(join(h.dir, config.tailwind.css), "utf8"),
    config,
    look: await readFile(join(h.dir, `${h.src}lib/okui/look.ts`), "utf8"),
  };
}

// The first run of a user with a new project: init, add two items, build; then init again with a
// preset of their own over it.
export async function runInit(
  def: HostDef,
  root: string,
  registry: ServedRegistry,
): Promise<InitReport> {
  const h = await createHost(def, root);
  // A project that already ran `shadcn init` has a components.json, which init only replaces with `--force`.
  if (def.base) await initShadcn(h);
  const baseline = await snapshot(h.dir);
  const baselineConfig = def.base
    ? JSON.parse(await readFile(join(h.dir, "components.json"), "utf8"))
    : undefined;

  // The way for a project that already ran `shadcn init`: one command adds the registry entry.
  let registryAdd: InitReport["registryAdd"];
  if (def.base) {
    const added = await shadcn(h, ["registry", "add", `@okui=${registry.template}`]);
    const config = JSON.parse(await readFile(join(h.dir, "components.json"), "utf8"));
    registryAdd = { run: added, config, files: await snapshot(h.dir) };
  }

  const plain = await initStage(h, await initOkui(h, registry.initUrl, { force: !!def.base }));
  // Running the same command again is safe: the CSS, the config and the files come out the same.
  const rerun = await initStage(h, await initOkui(h, registry.initUrl, { force: true }));

  await shadcn(h, ["add", "@okui/button", "@okui/input", "-y"]);
  const probe = `${h.src}app/okui-probe/page.tsx`;
  await mkdir(join(h.dir, `${h.src}app/okui-probe`), { recursive: true });
  await writeFile(
    join(h.dir, probe),
    `"use client";

import { Button } from "${h.alias}components/okui/button";
import { Input } from "${h.alias}components/okui/input";

export default function Probe() {
  return (
    <div>
      <Button>Save</Button>
      <Input aria-label="Name" />
    </div>
  );
}
`,
  );
  const tsc = await typecheck(h);
  const built = await build(h);
  const items = { files: await snapshot(h.dir), probe, typecheck: tsc, build: built };

  const code = encodePreset(INIT_CHOICE);
  const second = await initStage(h, await initOkui(h, registry.presetUrl(code), { force: true }));
  const customTsc = await typecheck(h);
  const customBuild = await build(h);
  return {
    host: h,
    baseline,
    baselineConfig,
    registryAdd,
    plain,
    rerun,
    items,
    custom: { ...second, code, typecheck: customTsc, build: customBuild },
  };
}
