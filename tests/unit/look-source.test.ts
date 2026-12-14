// SPDX-License-Identifier: Apache-2.0
//
// The depth rule ("only `soft` has depth by default") and the default look are written once in the
// shipped source: `hasOwnDepth` in lib/okui/look-maps.ts and `DEFAULT_LOOK` in lib/okui/look.ts.
// The docs site reads them from there. Two places cannot import them and keep their own copy, and
// these tests prove each equal to the shipped one: the generated text of lib/okui/look.ts, and the
// script that applies the stored look before the first paint (it is turned into text, so it has no
// imports).
import { describe, expect, test } from "bun:test";
import { readFileSync } from "node:fs";
import { join } from "node:path";
import { createElement } from "react";
import { renderToStaticMarkup } from "react-dom/server";

import { useFieldLook, type FieldVariant } from "../../registry/okui/hooks/use-field-look";
import { DEFAULT_LOOK } from "../../registry/okui/lib/look";
import { hasOwnDepth } from "../../registry/okui/lib/look-maps";
import { DEFAULT_LOOK as CREATE_LOOK } from "../../app/_lib/create-state";
import { lookCookie, parseLookCode } from "../../app/_lib/look-cookie";
import {
  DEFAULT_PRESET,
  DEPTH_VERSION,
  encodePreset,
  PRESET_VERSION,
} from "../../app/_lib/preset-code";
import { lookSource } from "../../app/_lib/preset-item";
import { PREVIEW_HEAD_SCRIPT } from "../../app/_lib/preview-init";
import { DEFAULT_LOOK_NAMES, depthOf, FIELD_VARIANTS } from "../../app/_lib/preview-options";
import { DEFAULT_SETTINGS, PREVIEW_KEY } from "../../app/_lib/preview-settings";

const VARIANTS = ["soft", "bare"] as const satisfies readonly FieldVariant[];
const root = join(import.meta.dir, "..", "..");

describe("the depth rule", () => {
  test("the style is flat: no look has depth by default", () => {
    expect(VARIANTS.map((variant) => [variant, hasOwnDepth(variant)])).toEqual([
      ["soft", false],
      ["bare", false],
    ]);
    expect([...FIELD_VARIANTS]).toEqual([...VARIANTS]);
  });

  test("a field with nothing set takes it, and a set depth wins", () => {
    const depthOfField = (variant: FieldVariant, depth?: boolean) => {
      let seen: boolean | undefined;
      const Probe = () => {
        seen = useFieldLook({ variant, depth }).depth;
        return null;
      };
      renderToStaticMarkup(createElement(Probe));
      return seen;
    };
    for (const variant of VARIANTS) {
      expect(depthOfField(variant)).toBe(hasOwnDepth(variant));
      expect(depthOfField(variant, true)).toBe(true);
      expect(depthOfField(variant, false)).toBe(false);
    }
  });

  test("the docs site's depthOf is the same rule", () => {
    for (const variant of VARIANTS) {
      expect(depthOf(variant, null)).toBe(hasOwnDepth(variant));
      expect(depthOf(variant, true)).toBe(true);
      expect(depthOf(variant, false)).toBe(false);
    }
  });

  test("a look cookie and a preset code write a depth only against the variant's own", () => {
    for (const variant of VARIANTS) {
      const own = hasOwnDepth(variant);
      const cookie = (depth: boolean | null) => lookCookie(variant, true, depth);
      expect(cookie(null)).toBe(cookie(own));
      expect(cookie(!own)).not.toBe(cookie(own));
      expect(parseLookCode(`${variant}.0.${own ? 1 : 0}`)).toBeNull();
      expect(parseLookCode(`${variant}.0.${own ? 0 : 1}`)).toBe(`${variant}.0.${own ? 0 : 1}`);

      const preset = (depth: boolean | null) => encodePreset({ ...DEFAULT_PRESET, variant, depth });
      expect(preset(null)[0]).toBe(String(PRESET_VERSION));
      expect(preset(own)[0]).toBe(String(PRESET_VERSION));
      expect(preset(!own)[0]).toBe(String(DEPTH_VERSION));
    }
  });

  test("the generated lib/okui/look.ts names a depth only against the variant's own", () => {
    for (const variant of VARIANTS) {
      const own = hasOwnDepth(variant);
      expect(lookSource(variant, false)).not.toContain("depth:");
      expect(lookSource(variant, false, own)).not.toContain("depth:");
      expect(lookSource(variant, false, !own)).toContain(`depth: ${!own},`);
    }
  });

  test("the script that applies the stored look before the first paint has the same rule", () => {
    // It cannot import anything, so it writes the rule out. A stored depth is recorded as a third
    // part of the wanted look only when it differs from the variant's own.
    const wanted = (stored: Record<string, unknown>) => {
      const dataset: Record<string, string> = {};
      const document = {
        documentElement: { lang: "en", dataset },
        cookie: "",
        head: { appendChild() {} },
        createElement: () => ({ id: "", textContent: "" }),
        querySelectorAll: () => [],
      };
      const localStorage = { getItem: () => JSON.stringify(stored) };
      new Function("document", "localStorage", PREVIEW_HEAD_SCRIPT)(document, localStorage);
      return dataset.pvWant;
    };
    for (const variant of VARIANTS) {
      const own = hasOwnDepth(variant);
      expect(wanted({ variant, ring: true })).toBe(`${variant}.1`);
      expect(wanted({ variant, ring: true, depth: own })).toBe(`${variant}.1`);
      expect(wanted({ variant, ring: true, depth: !own })).toBe(`${variant}.1.${own ? 0 : 1}`);
    }
    // The key it reads is the one the settings are stored under.
    expect(PREVIEW_HEAD_SCRIPT).toContain(PREVIEW_KEY);
  });
});

describe("the default look", () => {
  test("the docs site's defaults are the shipped ones, not copies of them", () => {
    expect(DEFAULT_LOOK_NAMES.variant).toBe(
      DEFAULT_LOOK.variant as typeof DEFAULT_LOOK_NAMES.variant,
    );
    expect(DEFAULT_SETTINGS.variant).toBe(
      DEFAULT_LOOK.variant as typeof DEFAULT_LOOK_NAMES.variant,
    );
    expect(DEFAULT_SETTINGS.ring).toBe(DEFAULT_LOOK.focusRing);
    expect(DEFAULT_SETTINGS.depth).toBeNull();
    expect(DEFAULT_PRESET.variant).toBe(DEFAULT_LOOK.variant as typeof DEFAULT_LOOK_NAMES.variant);
    expect(DEFAULT_PRESET.ring).toBe(DEFAULT_LOOK.focusRing);
    expect(DEFAULT_PRESET.depth).toBeNull();
    expect(CREATE_LOOK.variant).toBe(DEFAULT_LOOK.variant as typeof DEFAULT_LOOK_NAMES.variant);
    expect(CREATE_LOOK.ring).toBe(DEFAULT_LOOK.focusRing);
    expect(CREATE_LOOK.depth).toBeNull();
  });

  test("the generated text of lib/okui/look.ts is the shipped file", () => {
    const shipped = readFileSync(join(root, "registry/okui/lib/look.ts"), "utf8");
    expect(lookSource(DEFAULT_LOOK.variant, DEFAULT_LOOK.focusRing)).toBe(shipped);
  });

  test("a field with nothing set takes it, with the variant's own depth", () => {
    let seen: ReturnType<typeof useFieldLook> | undefined;
    const Probe = () => {
      seen = useFieldLook({});
      return null;
    };
    renderToStaticMarkup(createElement(Probe));
    expect(seen).toEqual({
      variant: DEFAULT_LOOK.variant,
      focusRing: DEFAULT_LOOK.focusRing,
      depth: hasOwnDepth(DEFAULT_LOOK.variant),
    });
  });
});
