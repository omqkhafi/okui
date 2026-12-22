// SPDX-License-Identifier: Apache-2.0
import { describe, expect, test } from "bun:test";

import config from "../../next.config";
import {
  DEFAULT_CODE,
  DEFAULT_LOOK,
  cleanLook,
  DEFAULT_SCENE,
  SCENES,
  decodeLook,
  encodeLook,
  toChoice,
  initCommand,
  lookOf,
  queryToView,
  shuffleLook,
  viewToQuery,
} from "../../app/_lib/create-state";
import { getPage, getPages } from "../../app/_lib/content";
import { llmsIndex, llmsLocale } from "../../app/_lib/llms";
import { decodePreset, encodePreset } from "../../app/_lib/preset-code";
import { PREVIEW_ACCENTS, PREVIEW_BASES } from "../../app/_lib/preview-colors";
import { DEFAULT_SETTINGS, RADII } from "../../app/_lib/preview-settings";
import { siteRoutes } from "../../app/_lib/routes";
import { buildSearchIndex } from "../../app/_lib/search-index";

describe("the preset code of the Create page", () => {
  test("the default look is the default code, and its address is clean", () => {
    expect(DEFAULT_CODE).toBe(encodeLook(DEFAULT_LOOK));
    expect(viewToQuery({ look: DEFAULT_LOOK, mode: null, dir: null, device: "desktop" })).toBe("");
  });

  test("the code is the preset module's, so `shadcn init` and this page agree", () => {
    const look = cleanLook({ ...DEFAULT_SETTINGS, shape: "sharp", base: "zinc", accent: "blue" });
    const result = decodePreset(encodeLook(look));
    expect(result.ok && result.choice).toMatchObject({
      shape: "sharp",
      base: "zinc",
      accent: "blue",
      theme: null,
      dir: null,
    });
  });

  test("the color mode and the direction are not in the code: the same look is the same code", () => {
    const look = cleanLook({ ...DEFAULT_SETTINGS, shape: "sharp", accent: "teal" });
    // The stored settings carry a mode and a direction for the docs; neither reaches the look.
    const stored = cleanLook({
      ...DEFAULT_SETTINGS,
      shape: "sharp",
      accent: "teal",
      dir: "rtl",
      theme: "dark",
    });
    expect(stored).toEqual(look);
    expect(encodeLook(stored)).toBe(encodeLook(look));
    expect(Object.keys(look)).not.toContain("theme");
    expect(Object.keys(look)).not.toContain("dir");
  });

  test("an older code that carries a mode or a direction still opens, as the look alone", () => {
    // `1` + core with theme=dark (2) and dir=rtl (2) in the frozen v1 radix, made by hand.
    const look = cleanLook({ ...DEFAULT_SETTINGS, shape: "sharp" });
    const older = encodePreset({ ...toChoice(look), theme: "dark", dir: "rtl" } as never);
    const decoded = decodeLook(older);
    expect(decoded).toEqual(look);
  });

  test("every look round-trips, with a list color, a tint of your own and a color of your own", () => {
    const looks = [
      DEFAULT_LOOK,
      cleanLook({
        ...DEFAULT_SETTINGS,
        variant: "bare",
        ring: true,
        radius: "xlarge",
      }),
      cleanLook({ ...DEFAULT_SETTINGS, tint: { hue: 250, chroma: 0.02 } }),
      cleanLook({ ...DEFAULT_SETTINGS, color: "#e11d48" }),
      cleanLook({
        ...DEFAULT_SETTINGS,
        shape: "sharp",
        tint: { hue: 360, chroma: 0.04 },
        color: "#00ff7f",
      }),
    ];
    for (const base of PREVIEW_BASES) {
      for (const accent of PREVIEW_ACCENTS)
        looks.push(cleanLook({ ...DEFAULT_SETTINGS, base, accent }));
    }
    for (const radius of RADII) looks.push(cleanLook({ ...DEFAULT_SETTINGS, radius }));
    for (const look of looks) expect(decodeLook(encodeLook(look))).toEqual(look);
  });

  test("a code that is not one is refused, and a broken address still opens the page", () => {
    expect(decodeLook("")).toBeNull();
    expect(decodeLook("zzzzzz")).toBeNull();
    expect(
      decodeLook(`${DEFAULT_CODE.slice(0, -1)}${DEFAULT_CODE.endsWith("0") ? "1" : "0"}`),
    ).toBeNull();
    expect(queryToView("?preset=nope&device=watch")).toEqual({});
  });
});

describe("the address of the page", () => {
  test("it holds the code, then the preview's mode, direction and width, and reads back the same view", () => {
    const look = cleanLook({ ...DEFAULT_SETTINGS, shape: "sharp", base: "slate", accent: "teal" });
    const query = viewToQuery({ look, mode: "dark", dir: "rtl", device: "tablet" });
    expect(query).toStartWith("?preset=");
    expect(query).toContain("mode=dark");
    expect(query).toContain("dir=rtl");
    expect(query).toContain("device=tablet");
    expect(queryToView(query)).toEqual({ look, mode: "dark", dir: "rtl", device: "tablet" });
  });

  test("the screen is in the address after the code, and a default or a wrong one adds nothing", () => {
    const look = cleanLook({ ...DEFAULT_SETTINGS, accent: "rose" });
    const query = viewToQuery({
      look,
      mode: "dark",
      dir: null,
      device: "tablet",
      scene: "finance",
    });
    expect(new URLSearchParams(query).get("scene")).toBe("finance");
    expect(queryToView(query)).toMatchObject({ scene: "finance", mode: "dark", device: "tablet" });
    for (const scene of SCENES) {
      expect(queryToView(`?scene=${scene}`).scene).toBe(scene);
    }
    expect(
      viewToQuery({
        look: DEFAULT_LOOK,
        mode: null,
        dir: null,
        device: "desktop",
        scene: DEFAULT_SCENE,
      }),
    ).toBe("");
    expect(queryToView("?scene=checkout")).toEqual({});
    // The screen never reaches the code.
    expect(new URLSearchParams(query).get("preset")).toBe(
      new URLSearchParams(viewToQuery({ look, mode: null, dir: null, device: "desktop" })).get(
        "preset",
      ),
    );
  });

  test("the preview state is apart from the preset: the code is the same whatever the view", () => {
    const look = cleanLook({ ...DEFAULT_SETTINGS, accent: "rose" });
    const code = new URLSearchParams(
      viewToQuery({ look, mode: null, dir: null, device: "desktop" }),
    ).get("preset");
    for (const mode of [null, "light", "dark"] as const) {
      for (const dir of [null, "ltr", "rtl"] as const) {
        const params = new URLSearchParams(viewToQuery({ look, mode, dir, device: "mobile" }));
        expect(params.get("preset")).toBe(code);
      }
    }
    // Only the preview's own parameters carry the view, and a default adds nothing.
    expect(viewToQuery({ look: DEFAULT_LOOK, mode: null, dir: null, device: "desktop" })).toBe("");
    expect(viewToQuery({ look: DEFAULT_LOOK, mode: "dark", dir: null, device: "desktop" })).toBe(
      "?mode=dark",
    );
    expect(queryToView("?mode=sepia&dir=up")).toEqual({});
    expect(queryToView("?dir=rtl&mode=light")).toEqual({ mode: "light", dir: "rtl" });
  });

  test("a link made by the old theme generator opens the look it was made for", () => {
    const view = queryToView("?base=zinc&accent=custom&color=e11d48");
    expect(view.look).toMatchObject({ base: "zinc", accent: null, color: "#e11d48", tint: null });
    const tint = queryToView("?base=custom&hue=250&tint=0.02&accent=blue");
    expect(tint.look).toMatchObject({
      tint: { hue: 250, chroma: 0.02 },
      accent: "blue",
      color: null,
    });
    expect(queryToView("?base=custom&hue=900&tint=2").look).toMatchObject({
      tint: { hue: 360, chroma: 0.04 },
    });
    expect(queryToView("?accent=custom&color=abc").look?.color).toBe("#aabbcc");
    expect(queryToView("?accent=custom&color=zzz").look?.color).toBeNull();
  });

  test("the command installs the code, for every package manager", () => {
    const code = DEFAULT_CODE;
    expect(initCommand(code)).toBe(
      `bunx --bun shadcn@latest init --preset https://ui.omqkhafi.dev/r/preset/${code}.json`,
    );
    expect(initCommand(code, "pnpm dlx shadcn@latest")).toStartWith(
      "pnpm dlx shadcn@latest init --preset ",
    );
  });
});

describe("shuffle", () => {
  test("a random look is a valid look, and Sharp keeps the radius the reader had", () => {
    for (let i = 0; i < 200; i++) {
      const patch = shuffleLook();
      const look = cleanLook({ ...DEFAULT_SETTINGS, ...patch });
      expect(decodeLook(encodeLook(look))).toEqual(look);
      if (patch.shape === "sharp") expect("radius" in patch).toBe(false);
    }
    expect(lookOf(DEFAULT_SETTINGS)).toEqual(DEFAULT_LOOK);
  });
});

describe("Create is a page the site lists, and the generator's addresses lead to it", () => {
  test("both languages have the page, as an app page that is not in the sidebar", () => {
    for (const locale of ["en", "ar"] as const) {
      const page = getPage(locale, ["create"])!;
      expect(page.kind).toBe("app");
      expect(page.path).toBe("/create");
      expect(siteRoutes(locale).map((route) => route.path)).toContain(`/${locale}/create`);
      expect(buildSearchIndex(locale).map((entry) => entry.url)).toContain(`/${locale}/create`);
      expect(llmsLocale(locale)).toContain(`/${locale}/create.md`);
    }
    expect(llmsIndex()).toContain("/en/create.md");
    expect(getPages("en").some((page) => page.path === "/docs/themes/generator")).toBe(false);
  });

  test("every address the theme generator had redirects, permanently, to Create", async () => {
    const rules = (await config.redirects?.()) ?? [];
    const sources = new Map(rules.map((rule) => [rule.source, rule]));
    for (const [source, destination] of [
      ["/:locale(en|ar)/docs/themes/generator", "/:locale/create"],
      ["/:locale(en|ar)/docs/themes/generator.md", "/:locale/create.md"],
      ["/:locale(en|ar)/themes/generator", "/:locale/create"],
      ["/:locale(en|ar)/themes/generator.md", "/:locale/create.md"],
    ] as const) {
      expect(sources.get(source)).toMatchObject({ destination, permanent: true });
    }
    // They come before the rule that moves old paths under /docs, which would catch them first.
    const order = rules.map((rule) => rule.source);
    expect(order.indexOf("/:locale(en|ar)/themes/generator")).toBeLessThan(
      order.findIndex((source) => source.includes(":section(")),
    );
  });
});
