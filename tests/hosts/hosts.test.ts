// SPDX-License-Identifier: Apache-2.0
import { afterAll, beforeAll, describe, expect, test } from "bun:test";
import { availableParallelism } from "node:os";
import { mkdir } from "node:fs/promises";
import { join } from "node:path";

import { HOSTS, ITEMS, PROBES, type HostDef } from "./lib/hosts";
import {
  describeEntry,
  diffCss,
  diffSnapshots,
  diffSource,
  unexpectedAdditions,
} from "./lib/inspect";
import { runHost, runProbe, type ProbeReport, type Report } from "./lib/pipeline";
import { serveRegistry, repoRoot, type ServedRegistry } from "./lib/registry";

const work = process.env.OKUI_HOSTS_WORK ?? join(import.meta.dir, ".work");
const only = process.env.OKUI_HOSTS_ONLY?.split(",");
const selected = (defs: HostDef[]) => defs.filter((def) => !only || only.includes(def.name));

const registryJson = await Bun.file(join(repoRoot, "registry.json")).json();
const targets = (name: string): string[] =>
  registryJson.items
    .find((item: { name: string }) => item.name === name)
    .files.map((f: { target: string }) => f.target);
const INSTALLED = ITEMS.flatMap(targets);

// Each host is a Next build, so run a few at once rather than all of them.
function pool(size: number) {
  let active = 0;
  const waiting: (() => void)[] = [];
  return async <T>(task: () => Promise<T>): Promise<T> => {
    if (active >= size) await new Promise<void>((resolve) => waiting.push(resolve));
    active++;
    try {
      return await task();
    } finally {
      active--;
      waiting.shift()?.();
    }
  };
}

let registry: ServedRegistry;
const hostRuns = new Map<string, Promise<Report>>();
const probeRuns = new Map<string, Promise<ProbeReport>>();

// Started once, in beforeAll; every test of a host awaits that host's single run.
beforeAll(async () => {
  await mkdir(work, { recursive: true });
  registry = await serveRegistry(join(work, "registry.log"));
  const limit = pool(
    Number(
      process.env.OKUI_HOSTS_CONCURRENCY ?? Math.max(1, Math.min(3, availableParallelism() - 1)),
    ),
  );
  const start = <T>(runs: Map<string, Promise<T>>, def: HostDef, task: () => Promise<T>) => {
    const promise = limit(task);
    promise.catch(() => {}); // surfaced by the tests that await it
    runs.set(def.name, promise);
  };
  for (const def of selected(HOSTS)) start(hostRuns, def, () => runHost(def, work, registry));
  for (const def of selected(PROBES)) start(probeRuns, def, () => runProbe(def, work, registry));
});

afterAll(() => registry?.stop());

const report = (name: string) => hostRuns.get(name)!;
const probe = (name: string) => probeRuns.get(name)!;

for (const def of selected(HOSTS)) {
  describe(`host ${def.name}`, () => {
    test("installs the items and builds", async () => {
      expect((await report(def.name)).items.typecheck.code).toBe(0);
    });

    test("explicit targets land in components/okui, lib/okui and hooks/okui, src-aware", async () => {
      const r = await report(def.name);
      const { added, removed } = diffSnapshots(r.baseline.files, r.items.files);
      const expected = INSTALLED.map((target) => `${r.host.src}${target}`).sort();
      expect(added.filter((path) => path !== r.items.probe).sort()).toEqual(expected);
      expect(removed).toEqual([]);
      for (const target of INSTALLED) expect(target).toMatch(/^(components|lib|hooks)\/okui\//);
    });

    test("writes nothing to components/ui and modifies no stock file", async () => {
      const r = await report(def.name);
      for (const [from, to] of [
        [r.baseline.files, r.items.files],
        [r.items.files, r.theme.files],
      ] as const) {
        const { added, changed, removed } = diffSnapshots(from, to);
        const touched = [...added, ...changed, ...removed];
        expect(touched.filter((path) => /components\/ui\//.test(path))).toEqual([]);
        expect(touched).not.toContain(`${r.host.src}lib/utils.ts`);
        // Only the CSS entry, package.json and the lockfile may change; nothing else existing.
        const allowed = [r.cssFile, "package.json", "bun.lock"];
        expect(changed.filter((path) => !allowed.includes(path))).toEqual([]);
      }
    });

    test("only the hugeicons dependencies are added", async () => {
      const r = await report(def.name);
      const pkg = JSON.parse(await Bun.file(join(r.host.dir, "package.json")).text());
      expect(
        Object.keys(pkg.dependencies)
          .filter((name) => name.startsWith("@hugeicons/"))
          .sort(),
      ).toEqual(["@hugeicons/core-free-icons", "@hugeicons/react"]);
    });

    test("button installs against the host's own cn, with pinned dependencies", async () => {
      const r = await report(def.name);
      const installed = await Bun.file(
        join(r.host.dir, `${r.host.src}components/okui/button.tsx`),
      ).text();
      expect(installed).toContain(`from "${r.host.alias}lib/utils"`);
      expect(installed).toContain(`from "${r.host.alias}components/okui/icon"`);
      // cn is the host's own; the item ships no copy of it.
      expect(Object.keys(r.items.files)).not.toContain(`${r.host.src}lib/okui/utils.ts`);
      const pkg = JSON.parse(await Bun.file(join(r.host.dir, "package.json")).text());
      const registryItem = registryJson.items.find(
        (item: { name: string }) => item.name === "button",
      );
      for (const dependency of registryItem.dependencies as string[]) {
        const at = dependency.lastIndexOf("@");
        expect(pkg.dependencies[dependency.slice(0, at)]).toBe(dependency.slice(at + 1));
      }
    });

    test("the layer line comes before Tailwind's import", async () => {
      const r = await report(def.name);
      const globals = r.items.globals;
      const layer = globals.indexOf("@layer ui-sdk, ok;");
      const tailwind = globals.indexOf('@import "tailwindcss"');
      expect(layer).toBeGreaterThanOrEqual(0);
      expect(tailwind).toBeGreaterThan(layer);
      expect(globals.match(/@layer ui-sdk, ok;/g)).toHaveLength(1);
      expect(globals.match(/@layer ok \{/g)).toHaveLength(1);
    });

    test("imports use the host alias and the installed code typechecks", async () => {
      const r = await report(def.name);
      const hook = await Bun.file(
        join(r.host.dir, `${r.host.src}hooks/okui/use-messages.tsx`),
      ).text();
      expect(hook).toContain(`from "${r.host.alias}lib/okui/messages"`);
      expect(r.items.typecheck.output).toBe("");
    });

    test("no pixel change: foundation, icon, feedback, button, label, field, input, textarea, checkbox, radio group, switch, toggle, separator, badge, avatar, card, skeleton, loader and tooltip only add --ok-* and ok-* CSS", async () => {
      const r = await report(def.name);
      const { added, removed } = diffCss(r.baseline.css, r.items.css);
      expect(removed.map(describeEntry)).toEqual([]);
      expect(unexpectedAdditions(added).map(describeEntry)).toEqual([]);
      // The probe page uses the utilities, so they must have compiled.
      const compiled = added.map((entry) => entry.path + entry.prop).join("\n");
      expect(compiled).toContain("--ok-ease-out");
      expect(compiled).toMatch(/\.ok-press/);
      expect(compiled).toMatch(/\.ok-focus-ring/);
      expect(compiled).toMatch(/\.ok-spinner/);
      expect(compiled).toMatch(/\.ok-shake/);
      expect(compiled).toMatch(/@keyframes ok-shake/);
      expect(compiled).toMatch(/\[data-ok-ltr\]/);
      // The valid indicator's check is drawn by a keyframe from the foundation.
      expect(compiled).toMatch(/\.ok-draw/);
      expect(compiled).toMatch(/@keyframes ok-draw/);
      // Skeleton and Loader: their utilities, keyframes and the one motion block they share.
      expect(compiled).toMatch(/\.ok-skeleton/);
      expect(compiled).toMatch(/@keyframes ok-shimmer/);
      expect(compiled).toMatch(/@keyframes ok-pulse/);
      expect(compiled).toMatch(/\.ok-loader/);
      expect(compiled).toMatch(/@keyframes ok-loader-dot/);
      // Tooltip: the shared popup utility and its tokens.
      expect(compiled).toMatch(/\.ok-popup/);
      expect(compiled).toMatch(/--ok-popup-scale/);
    });

    test("field installs without Input or Textarea, never imports Button, builds, and they install after it", async () => {
      const r = await report(def.name);
      // The stage before Input and Textarea: Field and its needs only.
      expect(r.field.typecheck.output).toBe("");
      expect(r.field.build.code).toBe(0);
      const before = Object.keys(r.field.files);
      for (const file of [
        "components/okui/field.tsx",
        "components/okui/label.tsx",
        "lib/okui/validity.ts",
        "lib/okui/messages.ts",
        "hooks/okui/use-messages.tsx",
      ]) {
        expect(before).toContain(`${r.host.src}${file}`);
      }
      // Button is in the harness before Field, so only the controls Field must not need are checked.
      for (const file of ["input", "textarea"]) {
        expect(before).not.toContain(`${r.host.src}components/okui/${file}.tsx`);
      }
      const field = await Bun.file(
        join(r.host.dir, `${r.host.src}components/okui/field.tsx`),
      ).text();
      expect(field).toContain(`from "${r.host.alias}lib/utils"`);
      expect(field).toContain(`from "${r.host.alias}components/okui/label"`);
      expect(field).not.toMatch(/components\/okui\/(input|textarea|button)/);
      expect(field).not.toContain("components/ui/");
      // Everything Field needs was in place before Input and Textarea; the later install adds them.
      const { added } = diffSnapshots(r.field.files, r.items.files);
      expect(added.filter((path) => path !== r.items.probe)).toContain(
        `${r.host.src}components/okui/input.tsx`,
      );
      // The CSS of the stage already carries the draw keyframe, from the foundation.
      const { added: css } = diffCss(r.baseline.css, r.field.css);
      expect(css.map((entry) => entry.path + entry.prop).join("\n")).toMatch(/@keyframes ok-draw/);
    });

    test("checkbox and radio group install after Field, with pinned dependencies, and compile their CSS", async () => {
      const r = await report(def.name);
      // They are in the stage after Field, not the one before it.
      for (const file of ["components/okui/checkbox.tsx", "components/okui/radio-group.tsx"]) {
        expect(Object.keys(r.field.files)).not.toContain(`${r.host.src}${file}`);
        expect(Object.keys(r.items.files)).toContain(`${r.host.src}${file}`);
      }
      // The shared blocked-press hook comes with the foundation, before either item, so Switch
      // and Toggle can reuse it without installing a checkbox.
      for (const stage of [r.field, r.items]) {
        expect(Object.keys(stage.files)).toContain(`${r.host.src}hooks/okui/use-blocked-press.ts`);
      }
      const checkbox = await Bun.file(
        join(r.host.dir, `${r.host.src}components/okui/checkbox.tsx`),
      ).text();
      const radio = await Bun.file(
        join(r.host.dir, `${r.host.src}components/okui/radio-group.tsx`),
      ).text();
      for (const source of [checkbox, radio]) {
        expect(source).toContain(`from "${r.host.alias}lib/utils"`);
        expect(source).toContain(`from "${r.host.alias}lib/okui/choice"`);
        expect(source).toContain(`from "${r.host.alias}lib/okui/feedback"`);
        expect(source).toContain(`from "${r.host.alias}hooks/okui/use-blocked-press"`);
        expect(source).not.toContain("components/ui/");
        expect(source).not.toMatch(/@radix-ui|@base-ui/);
      }
      expect(checkbox).not.toContain("motion/react");
      expect(radio).toContain("motion/react");
      const pkg = JSON.parse(await Bun.file(join(r.host.dir, "package.json")).text());
      for (const name of ["checkbox", "radio-group"]) {
        const item = registryJson.items.find((entry: { name: string }) => entry.name === name);
        for (const dependency of item.dependencies as string[]) {
          const at = dependency.lastIndexOf("@");
          expect(pkg.dependencies[dependency.slice(0, at)]).toBe(dependency.slice(at + 1));
        }
      }
      // The probe page uses both, so their utilities and the shared nudge compiled.
      const { added } = diffCss(r.baseline.css, r.items.css);
      const compiled = added.map((entry) => entry.path + entry.prop).join("\n");
      expect(compiled).toMatch(/\.ok-nudge/);
      expect(compiled).toMatch(/--ok-choice-size-md/);
      expect(compiled).toMatch(/--ok-press-scale-choice/);
    });

    test("switch and toggle install after Field and the choice items, with pinned dependencies, and compile their CSS", async () => {
      const r = await report(def.name);
      // They are in the last stage, with Field and the choice items already installed before them.
      for (const file of ["components/okui/switch.tsx", "components/okui/toggle.tsx"]) {
        expect(Object.keys(r.field.files)).not.toContain(`${r.host.src}${file}`);
        expect(Object.keys(r.items.files)).toContain(`${r.host.src}${file}`);
      }
      for (const file of ["components/okui/checkbox.tsx", "components/okui/radio-group.tsx"]) {
        expect(Object.keys(r.items.files)).toContain(`${r.host.src}${file}`);
      }
      const read = (file: string) =>
        Bun.file(join(r.host.dir, `${r.host.src}components/okui/${file}`)).text();
      const [switchSource, toggleSource] = [await read("switch.tsx"), await read("toggle.tsx")];
      for (const source of [switchSource, toggleSource]) {
        expect(source).toContain(`from "${r.host.alias}lib/utils"`);
        expect(source).toContain(`from "${r.host.alias}lib/okui/feedback"`);
        expect(source).toContain(`from "${r.host.alias}hooks/okui/use-blocked-press"`);
        expect(source).not.toContain("components/ui/");
        expect(source).not.toMatch(/@radix-ui|@base-ui/);
      }
      // The reused parts come from the foundation, and nothing of them is copied into the items.
      expect(switchSource).toContain(`from "${r.host.alias}lib/okui/choice"`);
      expect(switchSource).toContain("motion/react");
      expect(toggleSource).not.toContain("motion/react");
      const pkg = JSON.parse(await Bun.file(join(r.host.dir, "package.json")).text());
      for (const name of ["switch", "toggle"]) {
        const item = registryJson.items.find((entry: { name: string }) => entry.name === name);
        for (const dependency of item.dependencies as string[]) {
          const at = dependency.lastIndexOf("@");
          expect(pkg.dependencies[dependency.slice(0, at)]).toBe(dependency.slice(at + 1));
        }
      }
      // The probe page uses both, so their utilities and tokens compiled.
      const { added } = diffCss(r.baseline.css, r.items.css);
      const compiled = added.map((entry) => entry.path + entry.prop).join("\n");
      expect(compiled).toMatch(/--ok-switch-width-md/);
      expect(compiled).toMatch(/--ok-dur-switch/);
      expect(compiled).toMatch(/\.ok-nudge/);
    });

    test("separator and badge install after Field, badge brings its on-demand file, with pinned dependencies", async () => {
      const r = await report(def.name);
      for (const file of [
        "components/okui/separator.tsx",
        "components/okui/badge.tsx",
        "components/okui/badge-animated.tsx",
      ]) {
        expect(Object.keys(r.field.files)).not.toContain(`${r.host.src}${file}`);
        expect(Object.keys(r.items.files)).toContain(`${r.host.src}${file}`);
      }
      const read = (file: string) =>
        Bun.file(join(r.host.dir, `${r.host.src}components/okui/${file}`)).text();
      const [separator, badge, animated] = [
        await read("separator.tsx"),
        await read("badge.tsx"),
        await read("badge-animated.tsx"),
      ];
      for (const source of [separator, badge, animated]) {
        expect(source).not.toContain("components/ui/");
        expect(source).not.toMatch(/@radix-ui|@base-ui/);
        expect(source).toContain(`from "${r.host.alias}lib/utils"`);
      }
      expect(animated).toContain(`from "${r.host.alias}lib/okui/motion"`);
      // Motion is only in the on-demand file; the static files never import it.
      expect(animated).toContain("motion/react");
      expect(separator).not.toContain("motion/react");
      expect(badge).not.toMatch(/from "motion/);
      expect(badge).toContain('import("./badge-animated")');
      const pkg = JSON.parse(await Bun.file(join(r.host.dir, "package.json")).text());
      for (const name of ["separator", "badge"]) {
        const item = registryJson.items.find((entry: { name: string }) => entry.name === name);
        for (const dependency of item.dependencies as string[]) {
          const at = dependency.lastIndexOf("@");
          expect(pkg.dependencies[dependency.slice(0, at)]).toBe(dependency.slice(at + 1));
        }
      }
      expect(r.items.typecheck.output).toBe("");
    });

    test("avatar and card install after Field, with pinned dependencies and no Radix or Base UI", async () => {
      const r = await report(def.name);
      for (const file of ["components/okui/avatar.tsx", "components/okui/card.tsx"]) {
        expect(Object.keys(r.field.files)).not.toContain(`${r.host.src}${file}`);
        expect(Object.keys(r.items.files)).toContain(`${r.host.src}${file}`);
      }
      const read = (file: string) =>
        Bun.file(join(r.host.dir, `${r.host.src}components/okui/${file}`)).text();
      const [avatar, card] = [await read("avatar.tsx"), await read("card.tsx")];
      for (const source of [avatar, card]) {
        expect(source).not.toContain("components/ui/");
        expect(source).not.toMatch(/@radix-ui|@base-ui/);
        expect(source).toContain(`from "${r.host.alias}lib/utils"`);
      }
      // The avatar is on UI SDK; the card is plain elements, with no behavior library at all.
      expect(avatar).toContain('from "@ui-sdk/react/avatar"');
      expect(card).not.toMatch(/@ui-sdk|from "motion/);
      expect(avatar).toContain(`from "${r.host.alias}components/okui/icon"`);
      const pkg = JSON.parse(await Bun.file(join(r.host.dir, "package.json")).text());
      for (const name of ["avatar", "card"]) {
        const item = registryJson.items.find((entry: { name: string }) => entry.name === name);
        for (const dependency of item.dependencies as string[]) {
          const at = dependency.lastIndexOf("@");
          expect(pkg.dependencies[dependency.slice(0, at)]).toBe(dependency.slice(at + 1));
        }
      }
      expect(r.items.typecheck.output).toBe("");
    });

    test("skeleton and loader install after Card, with no package of their own and no behavior library", async () => {
      const r = await report(def.name);
      for (const file of [
        "components/okui/skeleton.tsx",
        "components/okui/skeleton-region.tsx",
        "components/okui/loader.tsx",
      ]) {
        expect(Object.keys(r.field.files)).not.toContain(`${r.host.src}${file}`);
        expect(Object.keys(r.items.files)).toContain(`${r.host.src}${file}`);
      }
      const read = (file: string) =>
        Bun.file(join(r.host.dir, `${r.host.src}components/okui/${file}`)).text();
      const [skeleton, region, loader] = [
        await read("skeleton.tsx"),
        await read("skeleton-region.tsx"),
        await read("loader.tsx"),
      ];
      for (const source of [skeleton, region, loader]) {
        expect(source).not.toContain("components/ui/");
        expect(source).not.toMatch(/@radix-ui|@base-ui|@ui-sdk|@hugeicons|from "motion/);
        expect(source).toContain(`from "${r.host.alias}lib/utils"`);
      }
      // Loader reads its label from the messages the foundation installed; Skeleton imports nothing of OKUI.
      expect(loader).toContain(`from "${r.host.alias}hooks/okui/use-messages"`);
      expect(skeleton).not.toMatch(/@\/(hooks|components|lib)\/okui/);
      // SkeletonRegion reads Loading and Done from the same messages, and builds on Skeleton.
      expect(region).toContain(`from "${r.host.alias}hooks/okui/use-messages"`);
      expect(region).toContain(`from "${r.host.alias}components/okui/skeleton"`);
      for (const item of ["skeleton", "loader"]) {
        const entry = registryJson.items.find(
          (candidate: { name: string }) => candidate.name === item,
        );
        expect(entry.dependencies ?? []).toEqual([]);
      }
      expect(r.items.typecheck.output).toBe("");
    });

    test("tooltip installs after Loader, with the two packages and its own CSS only from the foundation", async () => {
      const r = await report(def.name);
      const file = "components/okui/tooltip.tsx";
      expect(Object.keys(r.field.files)).not.toContain(`${r.host.src}${file}`);
      expect(Object.keys(r.items.files)).toContain(`${r.host.src}${file}`);
      const source = await Bun.file(join(r.host.dir, `${r.host.src}${file}`)).text();
      expect(source).not.toContain("components/ui/");
      expect(source).not.toMatch(/@radix-ui|@base-ui|@hugeicons|from "motion/);
      expect(source).toContain(`from "${r.host.alias}lib/utils"`);
      expect(source).toContain(`from "${r.host.alias}lib/okui/warn"`);
      const entry = registryJson.items.find(
        (candidate: { name: string }) => candidate.name === "tooltip",
      );
      expect(entry.dependencies).toEqual([
        "@ui-sdk/react@0.1.0-beta.24",
        "@ui-sdk/core@0.1.0-beta.24",
      ]);
      expect(r.items.typecheck.output).toBe("");
    });

    test("label, input and textarea install next to the host's own cn, with their helpers", async () => {
      const r = await report(def.name);
      for (const file of [
        "components/okui/label.tsx",
        "components/okui/input.tsx",
        "components/okui/textarea.tsx",
        "lib/okui/digits.ts",
        "lib/okui/control.ts",
        "lib/okui/warn.ts",
        "hooks/okui/use-composed-refs.ts",
      ]) {
        expect(Object.keys(r.items.files)).toContain(`${r.host.src}${file}`);
      }
      const input = await Bun.file(
        join(r.host.dir, `${r.host.src}components/okui/input.tsx`),
      ).text();
      expect(input).toContain(`from "${r.host.alias}lib/utils"`);
      expect(input).toContain(`from "${r.host.alias}lib/okui/control"`);
      expect(input).not.toContain("components/okui/button");
      expect(input).not.toContain("components/okui/textarea");
      expect(Object.keys(r.items.files).some((path) => path.includes("components/ui/okui"))).toBe(
        false,
      );
    });

    test("no host color token or stock rule in the source CSS changed before the theme", async () => {
      const r = await report(def.name);
      const { added, removed } = diffSource(r.baseline.globals, r.items.globals);
      expect(removed.map((node) => node.id)).toEqual([]);
      for (const node of added) {
        expect(node.id).toMatch(
          /^(@layer (ui-sdk, ok|ok)|@utility ok-.*|@keyframes ok-.*|@media \((hover: hover|prefers-reduced-motion: no-preference)\))$/,
        );
      }
    });

    test("a theme item is the only kind that touches color tokens, and only in the CSS entry", async () => {
      const r = await report(def.name);
      const { added, changed, removed } = diffSnapshots(r.items.files, r.theme.files);
      expect(added).toEqual([]);
      expect(removed).toEqual([]);
      expect(changed.filter((path) => path !== "bun.lock")).toEqual([r.cssFile]);
      const { added: touched } = diffSource(r.items.globals, r.theme.globals);
      expect(touched.map((node) => node.id).sort()).toEqual(
        [":root", ".dark", "@theme inline"].sort(),
      );
      expect(r.theme.globals).toContain("--border-strong");
      expect(r.items.globals).not.toContain("--border-strong");
    });

    test("without a registries entry the CLI refuses and writes nothing", async () => {
      const r = await report(def.name);
      expect(r.unconfigured.code).not.toBe(0);
      expect(r.unconfigured.output).toContain('Unknown registry "@okui"');
      expect(r.unconfigured.wroteNothing).toBe(true);
    });
  });
}

for (const def of selected(PROBES)) {
  const kind = def.alias?.kind;
  describe(`probe ${def.name}`, () => {
    if (kind === "tilde") {
      test("a ~/ alias is honored: imports are rewritten and typecheck", async () => {
        const r = await probe(def.name);
        const hook = await Bun.file(join(r.host.dir, "hooks/okui/use-messages.tsx")).text();
        expect(hook).toContain('from "~/lib/okui/messages"');
        expect(r.typecheck?.output).toBe("");
      });
    }
    if (kind === "elsewhere") {
      test("@/ pointing at ./app: targets stay at the root, so the import breaks", async () => {
        const r = await probe(def.name);
        expect(Object.keys(r.files ?? {})).toContain("lib/okui/messages.ts");
        expect(Object.keys(r.files ?? {})).not.toContain("app/lib/okui/messages.ts");
        expect(r.typecheck?.code).not.toBe(0);
        // Every file that imports through the alias fails, and each failure is an unresolved module.
        const errors = r.typecheck?.output.trim().split("\n") ?? [];
        expect(errors.length).toBeGreaterThan(0);
        for (const error of errors) {
          expect(error).toMatch(/^(hooks|components|lib)\/okui\//);
          expect(error).toContain("TS2307");
        }
        expect(errors.some((error) => error.includes("hooks/okui/use-messages.tsx"))).toBe(true);
      });
    }
    if (kind === "none") {
      test("no alias at all: shadcn init refuses before any install", async () => {
        const r = await probe(def.name);
        expect(r.init.code).not.toBe(0);
        expect(r.init.output).toContain("Could not find valid path aliases");
      });
    }
  });
}
