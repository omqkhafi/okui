// SPDX-License-Identifier: Apache-2.0
import { afterAll, beforeAll, describe, expect, test } from "bun:test";
import { availableParallelism } from "node:os";
import { mkdir } from "node:fs/promises";
import { join } from "node:path";

import { iconFile, iconOfItem } from "../../app/_lib/icon-items";
import { accentTokens } from "../../app/_lib/theme-gen";
import { HOSTS, INITS, ITEMS, PROBES, type HostDef } from "./lib/hosts";
import {
  describeEntry,
  diffCss,
  diffSnapshots,
  diffSource,
  isShadowScale,
  unexpectedAdditions,
} from "./lib/inspect";
import {
  runHost,
  runInit,
  runProbe,
  type InitReport,
  type ProbeReport,
  type Report,
} from "./lib/pipeline";
import { serveRegistry, repoRoot, type ServedRegistry } from "./lib/registry";

const work = process.env.OKUI_HOSTS_WORK ?? join(import.meta.dir, ".work");
const only = process.env.OKUI_HOSTS_ONLY?.split(",");
const selected = (defs: HostDef[]) => defs.filter((def) => !only || only.includes(def.name));

const SHAPES: string[] = (
  await Bun.file(join(repoRoot, "icons/source/categories.json")).json()
).categories
  .flatMap(
    (category: { subcategories: { id: string; icons: string[] }[] }) => category.subcategories,
  )
  .find((sub: { id: string }) => sub.id === "shapes").icons;

const registryJson = await Bun.file(join(repoRoot, "registry.json")).json();
// The files an item's own entry names, and the icon modules of the icon items it depends on.
const targets = (name: string): string[] => {
  const item = registryJson.items.find((entry: { name: string }) => entry.name === name);
  const icons = ((item.registryDependencies ?? []) as string[]).flatMap((dependency) => {
    const icon = iconOfItem(dependency.replace("@okui/", ""));
    return icon ? [iconFile(icon).target] : [];
  });
  return [...(item.files?.map((f: { target: string }) => f.target) ?? []), ...icons];
};
// Items share a few lib files, so the same target is listed by more than one of them.
const INSTALLED = [...new Set(ITEMS.flatMap(targets))];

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
const initRuns = new Map<string, Promise<InitReport>>();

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
  for (const def of selected(INITS)) start(initRuns, def, () => runInit(def, work, registry));
});

afterAll(() => registry?.stop());

const report = (name: string) => hostRuns.get(name)!;
const probe = (name: string) => probeRuns.get(name)!;
const initReport = (name: string) => initRuns.get(name)!;

for (const def of selected(HOSTS)) {
  describe(`host ${def.name}`, () => {
    test("installs the items and builds", async () => {
      expect((await report(def.name)).items.typecheck.code).toBe(0);
    });

    test("a single icon and a subcategory install beside the components' icons", async () => {
      const r = await report(def.name);
      const { added, changed, removed } = diffSnapshots(r.theme.files, r.icons.files);
      const wanted = ["anchor", ...SHAPES].map((icon) => `${r.host.src}${iconFile(icon).target}`);
      const before = Object.keys(r.theme.files);
      expect(added.filter((path) => path !== r.icons.probe).sort()).toEqual(
        wanted.filter((path) => !before.includes(path)).sort(),
      );
      // An icon that was installed already is left as it is.
      expect(before).toContain(`${r.host.src}${iconFile("chevron-left").target}`);
      expect(changed).toEqual([]);
      expect(removed).toEqual([]);
      for (const path of wanted) expect(Object.keys(r.icons.files)).toContain(path);
      expect(r.icons.typecheck.output).toBe("");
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

    test("no icon library is added: the icons are files of the registry", async () => {
      const r = await report(def.name);
      // The stock project may bring a library of its own; the items add none.
      expect(
        r.items.dependencies.filter(
          (name) =>
            !r.baseline.dependencies.includes(name) &&
            /hugeicons|lucide|remixicon|react-icons/.test(name),
        ),
      ).toEqual([]);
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

    test("no pixel change: foundation, icon, feedback, button, label, field, input, textarea, checkbox, radio group, switch, toggle, separator, badge, avatar, card, skeleton, loader and tooltip only add --ok-* and ok-* CSS, chart tokens and the shadow scale", async () => {
      const r = await report(def.name);
      const { added, removed } = diffCss(r.baseline.css, r.items.css);
      const kept = (entries: typeof added) => entries.filter((entry) => !isShadowScale(entry));
      expect(kept(removed).map(describeEntry)).toEqual([]);
      expect(kept(unexpectedAdditions(added)).map(describeEntry)).toEqual([]);
      // The probe page uses the utilities, so they must have compiled.
      const compiled = added.map((entry) => entry.path + entry.prop).join("\n");
      expect(compiled).toContain("--ok-ease-out");
      expect(compiled).toMatch(/\.ok-press/);
      expect(compiled).toMatch(/\.ok-focus-ring/);
      expect(compiled).toMatch(/\.ok-spinner/);
      expect(compiled).toMatch(/\.ok-shake/);
      expect(compiled).toMatch(/@keyframes ok-shake/);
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
      for (const file of ["components/okui/checkbox.tsx", "components/okui/radio.tsx"]) {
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
        join(r.host.dir, `${r.host.src}components/okui/radio.tsx`),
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
      for (const name of ["checkbox", "radio"]) {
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
      for (const file of ["components/okui/checkbox.tsx", "components/okui/radio.tsx"]) {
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
      // Loader reads its label from the messages the foundation installed; Skeleton takes the control
      // ladder from lib/okui/control and nothing else of OKUI.
      expect(loader).toContain(`from "${r.host.alias}hooks/okui/use-messages"`);
      expect(skeleton).toContain(`from "${r.host.alias}lib/okui/control"`);
      expect(skeleton).not.toMatch(/@\/(hooks|components)\/okui/);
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
        "@ui-sdk/react@0.1.0-beta.26",
        "@ui-sdk/core@0.1.0-beta.26",
      ]);
      expect(r.items.typecheck.output).toBe("");
    });

    test("label, input and textarea install next to the host's own cn, with their helpers", async () => {
      const r = await report(def.name);
      for (const file of [
        "components/okui/label.tsx",
        "components/okui/input.tsx",
        "components/okui/input-control.tsx",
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
      expect(input).toContain(`from "${r.host.alias}components/okui/input-control"`);
      expect(input).not.toContain("components/okui/button");
      expect(input).not.toContain("components/okui/textarea");
      const control = await Bun.file(
        join(r.host.dir, `${r.host.src}components/okui/input-control.tsx`),
      ).text();
      expect(control).toContain(`from "${r.host.alias}lib/okui/control"`);
      expect(Object.keys(r.items.files).some((path) => path.includes("components/ui/okui"))).toBe(
        false,
      );
    });

    test("no host color token or stock rule in the source CSS changed before the theme", async () => {
      const r = await report(def.name);
      const { removed } = diffSource(r.baseline.globals, r.items.globals);
      // The shadow scale, the lit edges and the 2xs text step are the only things added to the host's
      // @theme inline: without them, the block is as it was.
      const rest = (css: string) =>
        css.replace(/^\s*--((inset-)?shadow-[\w-]+|text-2xs(--line-height)?):[^;]*;\n/gm, "");
      const other = diffSource(rest(r.baseline.globals), rest(r.items.globals));
      expect(other.removed.map((node) => node.id)).toEqual([]);
      expect(removed.map((node) => node.id).filter((id) => id !== "@theme inline")).toEqual([]);
      // The press wash of ok-hover is a plain rule after the hover query, so that a finger gets it.
      for (const node of other.added) {
        expect(node.id).toMatch(
          /^(@layer (ui-sdk, ok|ok)|@utility (ok-.*|rounded-inner)|@keyframes ok-.*|@media \((hover: hover|prefers-reduced-motion: no-preference)\)|\.ok-hover:active:not\(:disabled, \[aria-disabled="true"\]\))$/,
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
      // The chart tokens may refer to it, with a fallback, but no item defines it.
      expect(r.items.globals).not.toContain("--border-strong:");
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
        // Every file that imports through the alias fails to resolve it. The other errors in those files
        // follow from that: what an unresolved import gives has no type.
        const errors = r.typecheck?.output.trim().split("\n") ?? [];
        for (const error of errors) {
          if (/^\s/.test(error)) continue;
          expect(error).toMatch(/^(hooks|components|lib)\/okui\//);
        }
        const unresolved = errors.filter((error) => error.includes("TS2307"));
        expect(unresolved.length).toBeGreaterThan(0);
        for (const error of unresolved) expect(error).toContain("'@/");
        expect(unresolved.some((error) => error.includes("hooks/okui/use-messages.tsx"))).toBe(
          true,
        );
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

// `shadcn init --preset <OKUI item>` on a Next app that never ran `shadcn init`: the one command the docs
// give a new project, then two items, a build, and a second init with a preset of its own.
for (const def of selected(INITS)) {
  describe(`init ${def.name}`, () => {
    test("writes components.json with the @okui registry and the project's own aliases", async () => {
      const r = await initReport(def.name);
      // The host with a base has run `shadcn init` already; the others have no components.json yet.
      expect(r.baseline["components.json"] === undefined).toBe(!def.base);
      expect(r.plain.init.code).toBe(0);
      const { config } = r.plain;
      expect(config.registries?.["@okui"]).toBe(registry.template);
      expect(config.tailwind.baseColor).toBe("neutral");
      // The aliases are the CLI's own, read from tsconfig; the item sets none, because it cannot know
      // the prefix (`@/` or `~/`). Where files land is fixed by their targets, below.
      expect(config.aliases["components"]).toBe("@/components");
    });

    test("installs Foundation, the theme and the helper into okui folders, src-aware, and nothing in components/ui", async () => {
      const r = await initReport(def.name);
      const { added, changed } = diffSnapshots(r.baseline, r.plain.files);
      // A project that ran `shadcn init` has lib/utils.ts already: init replaces it, so it is not added.
      // The font item's files: the CSS goes where the alias points (under src/), the license at the
      // project root, where `public/` is (`~/` in its target).
      const font = targets("font-estedad").map((target) =>
        target.startsWith("~/") ? target.slice(2) : `${r.host.src}${target}`,
      );
      const expected = [
        ...[...targets("foundation"), ...(def.base ? [] : targets("utils"))].map(
          (target) => `${r.host.src}${target}`,
        ),
        ...font,
      ];
      expect(
        added.filter((path) => !["components.json", "bun.lock"].includes(path)).sort(),
      ).toEqual([...expected].sort());
      expect(added.some((path) => /components\/ui\//.test(path))).toBe(false);
      // Only the CSS entry and package.json change among the files the app came with.
      const allowed = ["package.json", "bun.lock", r.plain.config.tailwind.css];
      if (def.base) allowed.push("components.json", `${r.host.src}lib/utils.ts`);
      expect(changed.filter((path) => !allowed.includes(path))).toEqual([]);
      for (const target of targets("foundation")) expect(target).toMatch(/^(lib|hooks)\/okui\//);
    });

    test("the font item writes the faces, the license and the font family, and the woff2 files are left to the user", async () => {
      const r = await initReport(def.name);
      const css = await Bun.file(
        join(r.host.dir, `${r.host.src}styles/okui/font-estedad.css`),
      ).text();
      // One declaration per face: three of "Estedad" (Latin band) and three of "Estedad AR" (Arabic
      // band). The comment that explains the overrides names the property too, so it is not counted.
      expect(css.match(/^\s*ascent-override:/gm)?.length).toBe(6);
      expect(await Bun.file(join(r.host.dir, "public/fonts/OFL.txt")).exists()).toBe(true);
      expect(await Bun.file(join(r.host.dir, "public/fonts/estedad-latin.woff2")).exists()).toBe(
        false,
      );
      expect(r.plain.globals).toContain("--font-sans: var(--ok-font-sans)");
      // Where a project ran `shadcn init`, the rule is its own `html { @apply font-sans }`, which gains the family.
      expect(r.plain.globals).toMatch(/html\s*{[^}]*font-family:\s*var\(--ok-font-sans\)/);
    });

    test("adds the packages cn needs, pinned", async () => {
      const r = await initReport(def.name);
      const pkg = JSON.parse(await Bun.file(join(r.host.dir, "package.json")).text());
      expect(pkg.dependencies["clsx"]).toBe("2.1.1");
      expect(pkg.dependencies["tailwind-merge"]).toBe("3.7.3");
      const utils = await Bun.file(join(r.host.dir, `${r.host.src}lib/utils.ts`)).text();
      expect(utils).toContain("export function cn(");
    });

    test("the layer line is once, before Tailwind's import, and the theme and tokens are in :root", async () => {
      const r = await initReport(def.name);
      const { globals } = r.plain;
      expect(globals.indexOf("@layer ui-sdk, ok;")).toBeGreaterThanOrEqual(0);
      expect(globals.indexOf('@import "tailwindcss"')).toBeGreaterThan(
        globals.indexOf("@layer ui-sdk, ok;"),
      );
      expect(globals.match(/@layer ui-sdk, ok;/g)).toHaveLength(1);
      // The neutral theme, and the default radius and shape written as plain declarations.
      expect(globals).toContain("--border-strong");
      expect(globals).toContain("--ok-radius: var(--radius-lg, 0.5rem);");
      // Nothing refers to itself: the CLI copies cssVars names into @theme, so the radius is not one.
      expect(globals).not.toMatch(/--ok-radius(-[\w-]+)?: var\(--ok-radius\1\);/);
    });

    test("running it again changes nothing: the CSS, the config and the files are the same", async () => {
      const r = await initReport(def.name);
      expect(r.rerun.init.code).toBe(0);
      // The same declarations, once each. The CLI may move one inside its rule, so compare the lines.
      const lines = (css: string) =>
        css
          .split("\n")
          .map((line) => line.trim())
          .sort();
      expect(lines(r.rerun.globals)).toEqual(lines(r.plain.globals));
      expect(r.rerun.config).toEqual(r.plain.config);
      expect(r.rerun.look).toBe(r.plain.look);
      const { added, removed, changed } = diffSnapshots(r.plain.files, r.rerun.files);
      expect(added).toEqual([]);
      expect(removed).toEqual([]);
      // The CSS entry may differ only in the order of the lines, which is checked above.
      const same = ["package.json", "bun.lock", r.plain.config.tailwind.css];
      expect(changed.filter((path) => !same.includes(path))).toEqual([]);
      expect(r.rerun.globals.match(/@layer ui-sdk, ok;/g)).toHaveLength(1);
    });

    test("a project that ran shadcn init adds the registry with one command, and nothing else changes", async () => {
      const r = await initReport(def.name);
      if (!def.base) return expect(r.registryAdd).toBeUndefined();
      const before = r.baselineConfig as Record<string, unknown> & { registries?: object };
      expect(r.registryAdd!.run.code).toBe(0);
      expect(r.registryAdd!.config).toEqual({
        ...before,
        registries: { ...before.registries, "@okui": registry.template },
      });
      const { added, removed, changed } = diffSnapshots(r.baseline, r.registryAdd!.files);
      expect([...added, ...removed]).toEqual([]);
      expect(changed).toEqual(["components.json"]);
    });

    test("prints the two edits it cannot make", async () => {
      const r = await initReport(def.name);
      expect(r.plain.init.output).toContain("MessagesProvider");
      expect(r.plain.init.output).toContain("<html>");
      expect(r.plain.init.output).toContain("Project initialization completed");
    });

    test("the default look is the one Foundation ships", async () => {
      const r = await initReport(def.name);
      expect(r.plain.look).toMatch(/variant: "soft",\s*focusRing: false/);
    });

    test("items install from the registry init wrote, and the host typechecks and builds", async () => {
      const r = await initReport(def.name);
      expect(Object.keys(r.items.files)).toContain(`${r.host.src}components/okui/button.tsx`);
      expect(Object.keys(r.items.files)).toContain(`${r.host.src}components/okui/input.tsx`);
      expect(r.items.typecheck.output).toBe("");
      expect(r.items.build.code).toBe(0);
    });

    test("a second init with a preset code rewrites the tokens, theme, look and config, and keeps building", async () => {
      const r = await initReport(def.name);
      const { custom } = r;
      expect(custom.init.code).toBe(0);
      // Direction is not part of a preset: init writes no rtl of its own.
      expect(custom.config.rtl).not.toBe(true);
      expect(custom.config.tailwind.baseColor).toBe("taupe");
      expect(custom.config.registries?.["@okui"]).toBe(registry.template);
      // Radius and shape replace the first run's values in place: one declaration each, not two.
      expect(custom.globals.match(/--ok-radius: /g)?.length).toBe(
        r.plain.globals.match(/--ok-radius: /g)?.length,
      );
      expect(custom.globals).toContain("--ok-radius: 1.5rem;");
      expect(custom.globals).not.toContain(
        "--ok-radius: var(--radius-lg, 0.5rem);\n    --ok-radius-control: var(--ok-radius);",
      );
      expect(custom.globals).toContain("--ok-radius-surface: min(var(--ok-radius), 1rem);");
      // The accent replaced the primary of the first run's theme.
      expect(custom.globals).toContain(
        `--primary: ${accentTokens({ kind: "palette", name: "blue" }).light.primary};`,
      );
      expect(custom.look).toMatch(/variant: "soft",\s+focusRing: true/);
      // The next steps are the same for every preset.
      expect(custom.init.output).toContain('<html lang="en" dir="ltr">');
      // The same files as before, with look.ts and the CSS entry changed.
      const { added, removed, changed } = diffSnapshots(r.items.files, custom.files);
      expect(added).toEqual([]);
      expect(removed).toEqual([]);
      expect(changed).toContain(`${r.host.src}lib/okui/look.ts`);
      expect(changed).toContain(custom.config.tailwind.css);
      expect(custom.typecheck.output).toBe("");
      expect(custom.build.code).toBe(0);
    });
  });
}
