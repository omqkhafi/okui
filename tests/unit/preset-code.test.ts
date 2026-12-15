// SPDX-License-Identifier: Apache-2.0
import { describe, expect, test } from "bun:test";

import {
  DEFAULT_PRESET,
  INIT_URL,
  V1,
  checkChar,
  decodePreset,
  encodePreset,
  extractCode,
  presetCommand,
  presetUrl,
  samePreset,
  type PresetChoice,
} from "../../app/_lib/preset-code";
import { PREVIEW_ACCENTS, PREVIEW_BASES } from "../../app/_lib/preview-colors";
import { FIELD_VARIANTS, RADII } from "../../app/_lib/preview-settings";

const choice = (patch: Partial<PresetChoice>): PresetChoice => ({ ...DEFAULT_PRESET, ...patch });

describe("the tables of version 1", () => {
  test("hold what the settings sheet offers today, so a new option forces a new version", () => {
    // `max` has no digit of its own: it takes the one the `pill` shape left (preset-code.ts).
    expect([...V1.radius, "max"]).toEqual([...RADII]);
    // `outline` is gone and keeps its digit: it reads as `soft` (preset-code.ts).
    expect([...V1.variant].sort()).toEqual(
      ["outline", ...FIELD_VARIANTS].sort() as (typeof V1.variant)[number][],
    );
    expect([...V1.base]).toEqual([...PREVIEW_BASES]);
    expect(V1.accent.filter(Boolean)).toEqual([...PREVIEW_ACCENTS]);
    expect([...V1.shape].sort()).toEqual(["pill", "rounded", "sharp"]);
  });

  test("are frozen in order: these codes decode the same for good", () => {
    expect(encodePreset(DEFAULT_PRESET)).toBe("1000f8");
    // The default of before, `outline`, is the soft one now.
    const old = decodePreset("10003k");
    expect(old.ok && old.choice).toEqual(DEFAULT_PRESET);
    expect(decodePreset(encodePreset(choice({ radius: "max" })))).toMatchObject({
      ok: true,
      choice: { shape: "rounded", radius: "max" },
    });
    const known = decodePreset("11nhky");
    expect(known.ok && known.choice).toMatchObject({
      // An old `pill` code: the rounded shape at the largest radius now.
      shape: "rounded",
      radius: "max",
      variant: "soft",
      ring: true,
      base: "taupe",
      accent: "blue",
    });
  });

  test("a code made before the color mode and the direction left it still decodes, and they are ignored", () => {
    // `11nhky` was made as dark and right to left. Its look is the same without them.
    const known = decodePreset("11nhky");
    expect(known.ok && known.choice).toMatchObject({ theme: null, dir: null });
    const again = known.ok ? encodePreset(known.choice) : "";
    expect(again).not.toBe("11nhky");
    expect(decodePreset(again)).toEqual(known);
  });

  test("encoding ignores a color mode and a direction", () => {
    const withView = { ...DEFAULT_PRESET, theme: "dark", dir: "rtl" } as unknown as PresetChoice;
    expect(encodePreset(withView)).toBe(encodePreset(DEFAULT_PRESET));
  });
});

describe("encodePreset and decodePreset", () => {
  test("the default is six characters", () => {
    expect(encodePreset(DEFAULT_PRESET)).toHaveLength(6);
  });

  test("every combination of the lists round-trips", () => {
    let count = 0;
    for (const shape of ["rounded", "sharp"] as const)
      for (const radius of RADII)
        for (const variant of FIELD_VARIANTS)
          for (const ring of V1.ring)
            for (const base of V1.base)
              for (const accent of V1.accent) {
                const value = { shape, radius, variant, ring, base, accent };
                const code = encodePreset({ ...DEFAULT_PRESET, ...value });
                const back = decodePreset(code);
                if (!back.ok) throw new Error(`${code}: ${back.error}`);
                // Sharp draws no radius, so `max` under it is kept as `xlarge`.
                const kept = shape === "sharp" && radius === "max" ? "xlarge" : radius;
                expect(back.choice).toEqual({ ...DEFAULT_PRESET, ...value, radius: kept });
                count++;
              }
    expect(count).toBe(2 * 5 * 2 * 2 * 9 * 18);
  });

  test("a tint and a color of your own round-trip, and each adds its part", () => {
    const tint = choice({ tint: { hue: 200, chroma: 0.012 } });
    const color = choice({ color: "#e11d48" });
    const both = choice({ tint: { hue: 360, chroma: 0.04 }, color: "#000000", shape: "sharp" });
    expect(encodePreset(tint)).toHaveLength(9);
    expect(encodePreset(color)).toHaveLength(11);
    expect(encodePreset(both)).toHaveLength(14);
    for (const value of [tint, color, both]) {
      const back = decodePreset(encodePreset(value));
      expect(back.ok && back.choice).toEqual(value);
    }
  });

  test("is case-insensitive and ignores surrounding space", () => {
    const code = encodePreset(choice({ radius: "max" }));
    expect(decodePreset(`  ${code.toUpperCase()} `).ok).toBe(true);
  });

  test("two looks are the same look when their codes are", () => {
    expect(samePreset(DEFAULT_PRESET, choice({}))).toBe(true);
    expect(samePreset(DEFAULT_PRESET, choice({ ring: true }))).toBe(false);
  });

  test("refuses what is not a code, and says why", () => {
    const bad = (text: string) => {
      const result = decodePreset(text);
      expect(result.ok).toBe(false);
      return result.ok ? "" : result.error;
    };
    expect(bad("")).toContain("not an OKUI preset code");
    expect(bad("abc")).toContain("not an OKUI preset code");
    expect(bad("10003k10003k10003k")).toContain("not an OKUI preset code");
    expect(bad("1000-v")).toContain("not an OKUI preset code");
    expect(bad("40003v")).toContain("version");
    expect(bad("10003j")).toContain("check");
    // The choices past the last combination, with a check character that is right.
    const body = "1zzzz";
    expect(bad(body + checkChar(body))).toContain("out of range");
    // A custom base with its tint missing: shorter than its parts say.
    const noTint = "1" + (6 * 1 * 0 + 0).toString(36).padStart(4, "0");
    expect(decodePreset(noTint + checkChar(noTint)).ok).toBe(true);
  });

  test("refuses a tint or a color out of range", () => {
    const withTint = encodePreset(choice({ tint: { hue: 10, chroma: 0.01 } }));
    const body = withTint.slice(0, 5) + "zzz";
    const result = decodePreset(body + checkChar(body));
    expect(result.ok).toBe(false);
    const colored = encodePreset(choice({ color: "#ffffff" }));
    const bigBody = colored.slice(0, 5) + "zzzzz";
    expect(decodePreset(bigBody + checkChar(bigBody)).ok).toBe(false);
  });

  test("a code with one character changed is not another look", () => {
    const code = encodePreset(choice({ radius: "max", variant: "soft" }));
    for (let i = 0; i < code.length; i++) {
      for (const char of "0123456789abcdefghijklmnopqrstuvwxyz") {
        if (char === code[i]) continue;
        const changed = code.slice(0, i) + char + code.slice(i + 1);
        const result = decodePreset(changed);
        // Either refused, or (a changed check character cannot be right) never silently a look.
        if (result.ok) throw new Error(`${changed} decoded`);
      }
    }
  });
});

describe("the command", () => {
  test("passes the item URL to init as its preset", () => {
    expect(presetUrl("10003k")).toBe("https://ui.omqkhafi.dev/r/preset/10003k.json");
    expect(presetCommand("10003k")).toBe(
      "bunx --bun shadcn@latest init --preset https://ui.omqkhafi.dev/r/preset/10003k.json",
    );
    expect(INIT_URL).toBe("https://ui.omqkhafi.dev/r/init.json");
  });

  test("extractCode finds the code in a code, a URL or the whole command", () => {
    expect(extractCode(" 10003K ")).toBe("10003k");
    expect(extractCode(presetUrl("11nhky"))).toBe("11nhky");
    expect(extractCode(presetCommand("11nhky"))).toBe("11nhky");
    expect(extractCode("https://ui.omqkhafi.dev/r/preset/11nhky.json?base=base")).toBe("11nhky");
    expect(extractCode("two words")).toBeNull();
    expect(extractCode("")).toBeNull();
  });
});

describe("depth in a preset", () => {
  test("a depth that is the variant's own is a code of version 1, the same as before", () => {
    expect(encodePreset(choice({ depth: false }))).toBe("1000f8");
    const bare = choice({ variant: "bare" });
    expect(encodePreset({ ...bare, depth: false })).toBe(encodePreset(bare));
    expect(encodePreset(bare).startsWith("1")).toBe(true);
  });

  test("depth on is version 3, and comes back", () => {
    for (const variant of FIELD_VARIANTS) {
      const flipped = choice({ variant, depth: true });
      const code = encodePreset(flipped);
      expect(code.startsWith("3")).toBe(true);
      expect(decodePreset(code)).toEqual({ ok: true, choice: flipped });
      expect(samePreset(flipped, choice({ variant }))).toBe(false);
    }
  });
});

describe("version 2 is frozen", () => {
  // Made by encodePreset at f5f3c5c, before the flat style (#40), when only soft had depth of its own.
  // Version 2 then said "the opposite of the variant's own": soft decoded to depth off, bare to on.
  const soft = {
    shape: "rounded",
    radius: "medium",
    variant: "soft",
    ring: false,
    depth: false,
    theme: null,
    dir: null,
    base: "neutral",
    accent: null,
    tint: null,
    color: null,
  } as const;

  test("a v2 soft code is depth off, as it decoded at f5f3c5c", () => {
    expect(decodePreset("2000fd")).toEqual({ ok: true, choice: soft });
    expect(decodePreset("2151jc")).toEqual({
      ok: true,
      choice: {
        ...soft,
        shape: "sharp",
        radius: "large",
        ring: true,
        base: "zinc",
        accent: "teal",
      },
    });
  });

  test("a v2 bare code is depth on, as it decoded at f5f3c5c", () => {
    expect(decodePreset("2000r1")).toEqual({
      ok: true,
      choice: { ...soft, variant: "bare", depth: true },
    });
  });
});
