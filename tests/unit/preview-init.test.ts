// SPDX-License-Identifier: Apache-2.0
import { describe, expect, test } from "bun:test";

import {
  PREVIEW_BODY_SCRIPT,
  PREVIEW_HEAD_SCRIPT,
  servedScript,
  PREVIEW_THEME_CSS_KEY,
  PREVIEW_THEME_STYLE_ID,
} from "../../app/_lib/preview-init";
import { lookKey } from "../../app/_lib/preview-theme";
import {
  PREVIEW_KEY,
  RADIUS_REM,
  hasCustomColors,
  isDefaultSettings,
  sanitizeSettings,
  type PreviewSettings,
} from "../../app/_lib/preview-settings";

type Node = {
  attrs: Record<string, string>;
  style: Record<string, string>;
  classes: string[];
};

// Just enough of a page to run the two scripts: <html> with a dataset, a head that takes a style,
// storage, and the marked elements.
function page(
  store: Record<string, string>,
  lang = "en",
  marked: Record<string, string>[] = [],
  cookie = "",
) {
  const written: string[] = [];
  const dataset: Record<string, string> = {};
  const styles: { id: string; textContent: string }[] = [];
  const nodes = marked.map<Node & { el: unknown }>((attrs) => {
    const node: Node = { attrs: { ...attrs }, style: {}, classes: [] };
    const el = {
      getAttribute: (name: string) => node.attrs[name] ?? null,
      setAttribute: (name: string, value: string) => (node.attrs[name] = value),
      removeAttribute: (name: string) => delete node.attrs[name],
      style: { setProperty: (name: string, value: string) => (node.style[name] = value) },
      classList: { add: (name: string) => node.classes.push(name) },
    };
    return Object.assign(node, { el });
  });
  const doc = {
    documentElement: { lang, dataset },
    get cookie() {
      return cookie;
    },
    set cookie(value: string) {
      written.push(value);
    },
    head: { appendChild: (style: { id: string; textContent: string }) => styles.push(style) },
    createElement: () => ({ id: "", textContent: "" }),
    querySelectorAll: () => nodes.map((node) => node.el),
  };
  const storage = { getItem: (key: string) => store[key] ?? null };
  const run = (script: string) => new Function("document", "localStorage", script)(doc, storage);
  return { dataset, styles, nodes, run, written };
}

const stored = (value: unknown) => ({ [PREVIEW_KEY]: JSON.stringify(value) });

describe("the head script", () => {
  test("writes the stored look on <html>", () => {
    const p = page(
      stored({
        shape: "sharp",
        radius: "large",
        variant: "soft",
        ring: true,
        base: "zinc",
        accent: "teal",
      }),
    );
    p.run(PREVIEW_HEAD_SCRIPT);
    expect(p.dataset).toMatchObject({
      pvShape: "sharp",
      pvRadius: String(RADIUS_REM.large),
      pvVariant: "soft",
      pvRing: "",
      pvColors: "",
    });
    expect("pvApply" in p.dataset).toBe(true);
    expect(p.dataset.pvWant).toBe("soft.1");
    expect("pvStale" in p.dataset).toBe(true);
  });

  test("a depth against the variant's own marks the page, and the raised surfaces follow it", () => {
    const raised = page(stored({ depth: true }), "en", [{ "data-pv": "variant" }]);
    raised.run(PREVIEW_HEAD_SCRIPT);
    expect(raised.dataset.pvWant).toBe("soft.0.1");
    expect("pvStale" in raised.dataset).toBe(true);
    raised.run(PREVIEW_BODY_SCRIPT);
    expect(raised.nodes[0]!.attrs["data-look-depth"]).toBe("");

    // The style is flat: a page the server drew raised is brought down.
    const flat = page(stored({ variant: "bare", depth: false }), "en", [
      { "data-pv": "variant", "data-look-depth": "" },
    ]);
    flat.run(PREVIEW_HEAD_SCRIPT);
    expect(flat.dataset.pvWant).toBe("bare.0");
    flat.run(PREVIEW_BODY_SCRIPT);
    expect("data-look-depth" in flat.nodes[0]!.attrs).toBe(false);
  });

  test("the default look, nothing stored, or corrupt data leave the page unmarked", () => {
    for (const store of [
      {},
      stored({}),
      { [PREVIEW_KEY]: "{not json" },
      { [PREVIEW_KEY]: "42" },
      { [PREVIEW_KEY]: "null" },
      stored({
        shape: "round",
        radius: "huge",
        variant: 3,
        ring: "yes",
        base: "nope",
        accent: "x",
      }),
    ]) {
      const p = page(store);
      p.run(PREVIEW_HEAD_SCRIPT);
      expect("pvApply" in p.dataset).toBe(false);
      expect("pvStale" in p.dataset).toBe(false);
      expect(p.dataset.pvShape).toBe("rounded");
      expect(p.dataset.pvRadius).toBe("");
      expect(p.dataset.pvVariant).toBe("soft");
    }
  });

  test("reads a stored pill shape as the largest radius", () => {
    const p = page(stored({ shape: "pill" }));
    p.run(PREVIEW_HEAD_SCRIPT);
    expect(p.dataset).toMatchObject({ pvShape: "rounded", pvRadius: String(RADIUS_REM.max) });
  });

  test("agrees with sanitizeSettings on what is valid", () => {
    const samples = [
      { shape: "sharp", radius: "small", variant: "bare", base: "stone", accent: "rose" },
      { shape: "pill", variant: "nope", tint: { hue: 400, chroma: 0.5 } },
      { color: "#ABCDEF", ring: true },
      { shape: "rounded", radius: "medium", variant: "outline" },
      { base: "mauve", dir: "rtl", dirLocale: "en" },
    ];
    for (const sample of samples) {
      const clean = sanitizeSettings(sample as Partial<PreviewSettings>);
      const p = page(stored(sample));
      p.run(PREVIEW_HEAD_SCRIPT);
      expect(p.dataset.pvShape).toBe(clean.shape);
      expect(p.dataset.pvVariant).toBe(clean.variant);
      expect(p.dataset.pvRadius).toBe(
        clean.radius === "medium" ? "" : String(RADIUS_REM[clean.radius]),
      );
      expect("pvColors" in p.dataset).toBe(hasCustomColors(clean));
      expect("pvApply" in p.dataset || clean.dir !== null).toBe(
        !isDefaultSettings(clean) || clean.dir !== null,
      );
      expect(p.dataset.pvDir).toBe(clean.dir && clean.dirLocale === "en" ? clean.dir : undefined);
    }
  });

  test("puts back the theme sheet saved for the stored colors, and only for those", () => {
    const settings = { base: "zinc", accent: "teal" };
    const key = lookKey({ base: "zinc", accent: "teal" });
    const hit = page({
      ...stored(settings),
      [PREVIEW_THEME_CSS_KEY]: JSON.stringify({ key, css: ".x{}" }),
    });
    hit.run(PREVIEW_HEAD_SCRIPT);
    expect(hit.styles).toEqual([{ id: PREVIEW_THEME_STYLE_ID, textContent: ".x{}" }]);

    const miss = page({
      ...stored(settings),
      [PREVIEW_THEME_CSS_KEY]: JSON.stringify({ key: "stone:rose", css: ".y{}" }),
    });
    miss.run(PREVIEW_HEAD_SCRIPT);
    expect(miss.styles).toEqual([]);
    const broken = page({ ...stored(settings), [PREVIEW_THEME_CSS_KEY]: "{oops" });
    expect(() => broken.run(PREVIEW_HEAD_SCRIPT)).not.toThrow();
  });
});

describe("the cookie and the served look", () => {
  const soft = stored({ variant: "soft", ring: true, base: "zinc" });

  test("the head script keeps the cookie in step with the stored variant and focus ring", () => {
    const missing = page(soft);
    missing.run(PREVIEW_HEAD_SCRIPT);
    expect(missing.written).toEqual(["ok-look=soft.1; path=/; samesite=lax; max-age=31536000"]);

    const current = page(soft, "en", [], "a=1; ok-look=soft.1");
    current.run(PREVIEW_HEAD_SCRIPT);
    expect(current.written).toEqual([]);

    const old = page({}, "en", [], "ok-look=bare.0");
    old.run(PREVIEW_HEAD_SCRIPT);
    expect(old.written).toEqual(["ok-look=; path=/; samesite=lax; max-age=0"]);
    expect("pvStale" in old.dataset).toBe(false);
  });

  test("a page drawn in the stored look is not stale; any other is", () => {
    const run = (stored_: Record<string, string>, served: string) => {
      const p = page(stored_);
      p.run(PREVIEW_HEAD_SCRIPT);
      p.run(servedScript(served as never));
      return "pvStale" in p.dataset;
    };
    const plain = stored({ variant: "soft", ring: true });
    expect(run(plain, "soft.1")).toBe(false);
    expect(run(plain, "bare.0")).toBe(true);
    expect(run(stored({ variant: "soft" }), "soft.0")).toBe(false);
    // The theme sheet is not cached: the colors wait for the page's own code, so it stays stale.
    expect(run(stored({ variant: "soft", base: "zinc" }), "soft.0")).toBe(true);
    // Nothing stored, a page drawn in a look: the default look is what it has to become.
    expect(run({}, "soft.1")).toBe(true);
  });
});

describe("the body script", () => {
  test("copies the look onto the elements that wear it, by role", () => {
    const p = page(
      stored({ shape: "sharp", radius: "large", variant: "soft", base: "zinc" }),
      "en",
      [
        { "data-pv": "shape radius colors scope variant" },
        { "data-pv": "shape" },
        { "data-pv": "busy" },
        { "data-pv": "look" },
        {},
      ],
    );
    p.run(PREVIEW_HEAD_SCRIPT);
    p.run(PREVIEW_BODY_SCRIPT);
    const [first, second] = p.nodes;
    expect(first!.attrs).toMatchObject({
      "data-ok-shape": "sharp",
      "data-look-variant": "soft",
      "data-ok-colors": "",
      "data-ok-scope": "",
    });
    expect(first!.style["--ok-radius"]).toBe(`${RADIUS_REM.large}rem`);
    expect(second!.attrs["data-ok-shape"]).toBe("sharp");
    expect(second!.style["--ok-radius"]).toBeUndefined();
    // An example waiting for the stored look is marked busy for assistive technology.
    expect(p.nodes[2]!.attrs["aria-busy"]).toBe("true");
    // The line the stage shows while it waits names the look in words.
    expect(p.nodes[3]!.attrs["data-look"]).toBe("sharp, soft, large, zinc");
  });

  test("does nothing for the default look", () => {
    const p = page({}, "en", [{ "data-pv": "shape radius variant" }]);
    p.run(PREVIEW_HEAD_SCRIPT);
    p.run(PREVIEW_BODY_SCRIPT);
    expect(p.nodes[0]!.attrs["data-ok-shape"]).toBeUndefined();
    expect(p.nodes[0]!.attrs["aria-busy"]).toBeUndefined();
  });
});
