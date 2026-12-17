// SPDX-License-Identifier: Apache-2.0
import { describe, expect, test } from "bun:test";
import { join } from "node:path";

import { declarations, findRule, parseCss } from "../../scripts/css";
import { DEFAULT_PRESET, V1, encodePreset, type PresetChoice } from "../../app/_lib/preset-code";
import { RADIUS_VALUE, SHAPE_TOKENS, lookSource, presetItem } from "../../app/_lib/preset-item";
import { GET, generateStaticParams } from "../../app/r/preset/[code]/route";

const root = join(import.meta.dir, "..", "..");
const registry = (await Bun.file(join(root, "registry.json")).json()) as {
  items: { name: string; [key: string]: unknown }[];
};
const names = new Set(registry.items.map((item) => item.name));
const foundation = findRule(
  parseCss(await Bun.file(join(root, "registry/okui/styles/foundation.css")).text()),
  "@layer ok",
);
const choice = (patch: Partial<PresetChoice>): PresetChoice => ({ ...DEFAULT_PRESET, ...patch });
const get = (segment: string) =>
  GET(new Request(`https://ui.omqkhafi.dev/r/preset/${segment}`), {
    params: Promise.resolve({ code: segment }),
  });

describe("the tokens a preset writes", () => {
  test("a shape is what foundation.css sets on [data-ok-shape], and the default radius is its own", () => {
    for (const shape of ["rounded", "sharp"] as const) {
      const rule = declarations(findRule(foundation, `[data-ok-shape="${shape}"]`.trim()));
      expect(
        Object.fromEntries(Object.entries(SHAPE_TOKENS[shape]).map(([k, v]) => [`--${k}`, v])),
      ).toEqual(rule);
    }
    const root = declarations(findRule(foundation, ":where(:root)"));
    expect(root["--ok-radius"]).toBe(RADIUS_VALUE.medium);
  });

  test("the radius levels are the sheet's, in rem", () => {
    expect(RADIUS_VALUE.small).toBe("0.375rem");
    expect(RADIUS_VALUE.large).toBe("0.75rem");
    expect(RADIUS_VALUE.xlarge).toBe("1rem");
    expect(RADIUS_VALUE.max).toBe("1.5rem");
  });

  test("the default look file is the one Foundation ships", async () => {
    const shipped = await Bun.file(join(root, "registry/okui/lib/look.ts")).text();
    expect(lookSource("soft", false)).toBe(shipped);
  });
});

describe("presetItem", () => {
  test("is a registry:base that extends nothing and names the registry and what it needs", () => {
    const item = presetItem(DEFAULT_PRESET);
    expect(item.type).toBe("registry:base");
    expect(item.extends).toBe("none");
    expect(item.config.registries["@okui"]).toBe("https://ui.omqkhafi.dev/r/{name}.json");
    // OKUI picks no icon library for a project: its own icons are files, and others are children.
    expect(item.config).not.toHaveProperty("iconLibrary");
    expect(item.registryDependencies).toEqual([
      "@okui/utils",
      "@okui/foundation",
      "@okui/font-estedad",
      "@okui/theme-neutral",
    ]);
    expect(item.meta.preset).toBe(encodePreset(DEFAULT_PRESET));
  });

  test("the radius and shape are plain CSS, not cssVars, so the CLI adds no self-referencing @theme line", () => {
    const item = presetItem(choice({ radius: "max" }));
    expect(item.cssVars).toBeUndefined();
    expect(item.css[":root"]["--ok-radius"]).toBe("1.5rem");
    expect(item.css[":root"]["--ok-radius-control"]).toBe("var(--ok-radius)");
    // A card stops short of a control, so it never turns into a pill.
    expect(item.css[":root"]["--ok-radius-surface"]).toBe("min(var(--ok-radius), 1rem)");
    for (const name of Object.keys(item.css[":root"])) expect(name.startsWith("--ok-")).toBe(true);
  });

  test("the look file carries the variant and the ring, and the static init leaves it to Foundation", () => {
    const item = presetItem(choice({ variant: "soft", ring: true }));
    expect(item.files).toHaveLength(1);
    expect(item.files?.[0]?.target).toBe("lib/okui/look.ts");
    expect(item.files?.[0]?.path).toBe("registry/okui/lib/look.ts");
    expect(item.files?.[0]?.content).toContain('variant: "soft",\n  focusRing: true,');
    expect(presetItem(DEFAULT_PRESET, { withLook: false }).files).toBeUndefined();
  });

  test("the direction and the color mode are not part of a preset: no rtl in the config", () => {
    expect("rtl" in presetItem(DEFAULT_PRESET).config).toBe(false);
    expect("rtl" in presetItem(choice({ radius: "max", variant: "soft" })).config).toBe(false);
  });

  test("the printed steps are the same for every preset and say where to set direction and dark", () => {
    const docs = presetItem(DEFAULT_PRESET).docs;
    expect(docs).toContain("MessagesProvider");
    expect(docs).toContain('<html lang="en" dir="ltr">');
    expect(docs).toContain('lang="ar" dir="rtl" for Arabic');
    expect(docs).toContain('"dark" class');
    // The font: its import and the copy of the woff2 files, which the registry cannot carry.
    expect(docs).toContain('import "@/styles/okui/font-estedad.css";');
    expect(docs).toContain("public/fonts");
    expect(presetItem(choice({ radius: "max" })).docs).toBe(docs);
  });

  test("every base and accent depends on theme items that exist", () => {
    for (const base of V1.base)
      for (const accent of V1.accent) {
        for (const dependency of presetItem(choice({ base, accent })).registryDependencies) {
          expect(names.has(dependency.replace("@okui/", ""))).toBe(true);
        }
      }
  });

  test("a color of your own is made inline from the generator, with no theme item", () => {
    const item = presetItem(choice({ tint: { hue: 200, chroma: 0.01 }, color: "#e11d48" }));
    expect(item.registryDependencies).toEqual([
      "@okui/utils",
      "@okui/foundation",
      "@okui/font-estedad",
    ]);
    expect(item.cssVars?.light["primary"]).toBeTruthy();
    expect(item.cssVars?.dark["primary"]).toBeTruthy();
    expect(item.config.tailwind.baseColor).toBe("neutral");
  });

  test("no path or target uses components/ui/", () => {
    const text = JSON.stringify(presetItem(choice({ variant: "bare" })));
    expect(text).not.toContain("components/ui/");
  });

  test("the static init item in registry.json is the default preset, written by registry:sync", () => {
    const init = registry.items.find((item) => item.name === "init");
    expect(init).toEqual(presetItem(DEFAULT_PRESET, { withLook: false }) as never);
  });

  test("the items it depends on are in the registry", () => {
    expect(names.has("utils")).toBe(true);
    const utils = registry.items.find((item) => item.name === "utils") as unknown as {
      files: { target: string }[];
    };
    expect(utils.files[0]?.target).toBe("lib/utils.ts");
  });
});

describe("the route /r/preset/<code>", () => {
  test("serves the item of a code, with or without .json", async () => {
    const code = encodePreset(choice({ shape: "sharp", variant: "bare" }));
    for (const segment of [code, `${code}.json`]) {
      const response = await get(segment);
      expect(response.status).toBe(200);
      const body = await response.json();
      expect(body).toEqual(
        JSON.parse(JSON.stringify(presetItem(choice({ shape: "sharp", variant: "bare" })))),
      );
    }
  });

  test("builds the default code with the site, and any other on request", () => {
    expect(generateStaticParams()).toEqual([{ code: `${encodePreset(DEFAULT_PRESET)}.json` }]);
  });

  test("refuses anything that is not a code with a 400 and the reason", async () => {
    for (const segment of [
      "nope",
      "10003j",
      "x".repeat(40),
      "1zzzzz",
      "20003k.json",
      "..%2F..",
      "",
    ]) {
      const response = await get(segment);
      expect(response.status).toBe(400);
      expect(typeof (await response.json()).error).toBe("string");
    }
  });
});
