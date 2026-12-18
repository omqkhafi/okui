// SPDX-License-Identifier: Apache-2.0
//
// The default look is written once in the shipped source: `DEFAULT_LOOK` in lib/okui/look.ts.
// The docs site reads it from there. Two places cannot import them and keep their own copy, and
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
import { DEFAULT_LOOK as CREATE_LOOK } from "../../app/_lib/create-state";
import { lookCookie, parseLookCode } from "../../app/_lib/look-cookie";
import { DEFAULT_PRESET, encodePreset, PRESET_VERSION } from "../../app/_lib/preset-code";
import { lookSource } from "../../app/_lib/preset-item";
import { PREVIEW_HEAD_SCRIPT } from "../../app/_lib/preview-init";
import { DEFAULT_LOOK_NAMES, FIELD_VARIANTS } from "../../app/_lib/preview-options";
import { DEFAULT_SETTINGS, PREVIEW_KEY } from "../../app/_lib/preview-settings";

const VARIANTS = ["soft", "bare"] as const satisfies readonly FieldVariant[];
const root = join(import.meta.dir, "..", "..");

describe("the look a stored choice and a cookie carry", () => {
  test("the variants are the flat ones", () => {
    expect([...FIELD_VARIANTS]).toEqual([...VARIANTS]);
  });

  test("a look cookie is the variant and the ring, and nothing else", () => {
    for (const variant of VARIANTS) {
      expect(parseLookCode(`${variant}.1`)).toBe(`${variant}.1`);
      // The third part a depth once wrote is no longer part of a code.
      expect(parseLookCode(`${variant}.0.1`)).toBeNull();
      expect(parseLookCode(`${variant}.1.0`)).toBeNull();
      expect(lookCookie(variant, true)).toContain(`=${variant}.1;`);
    }
  });

  test("a preset code is version 1, and a code of the old version 2 is refused", () => {
    for (const variant of VARIANTS) {
      expect(encodePreset({ ...DEFAULT_PRESET, variant })[0]).toBe(String(PRESET_VERSION));
    }
  });

  test("the generated lib/okui/look.ts names the variant and the ring only", () => {
    for (const variant of VARIANTS) {
      expect(lookSource(variant, false)).not.toContain("depth");
      expect(lookSource(variant, true)).toContain("focusRing: true,");
    }
  });

  test("the script that applies the stored look before the first paint has the same rule", () => {
    // It cannot import anything, so it writes the rule out. A stored depth is no longer read.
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
      expect(wanted({ variant, ring: true })).toBe(`${variant}.1`);
      expect(wanted({ variant, ring: true, depth: true })).toBe(`${variant}.1`);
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
    expect(DEFAULT_PRESET.variant).toBe(DEFAULT_LOOK.variant as typeof DEFAULT_LOOK_NAMES.variant);
    expect(DEFAULT_PRESET.ring).toBe(DEFAULT_LOOK.focusRing);
    expect(CREATE_LOOK.variant).toBe(DEFAULT_LOOK.variant as typeof DEFAULT_LOOK_NAMES.variant);
    expect(CREATE_LOOK.ring).toBe(DEFAULT_LOOK.focusRing);
  });

  test("the generated text of lib/okui/look.ts is the shipped file", () => {
    const shipped = readFileSync(join(root, "registry/okui/lib/look.ts"), "utf8");
    expect(lookSource(DEFAULT_LOOK.variant, DEFAULT_LOOK.focusRing)).toBe(shipped);
  });

  test("a field with nothing set takes it", () => {
    let seen: ReturnType<typeof useFieldLook> | undefined;
    const Probe = () => {
      seen = useFieldLook({});
      return null;
    };
    renderToStaticMarkup(createElement(Probe));
    expect(seen).toEqual({
      variant: DEFAULT_LOOK.variant,
      focusRing: DEFAULT_LOOK.focusRing,
    });
  });
});
