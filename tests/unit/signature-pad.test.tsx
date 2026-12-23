// SPDX-License-Identifier: Apache-2.0
import { describe, expect, test } from "bun:test";
import { readFileSync } from "node:fs";
import { join } from "node:path";
import { renderToString } from "react-dom/server";

import { SignaturePad } from "../../registry/okui/components/signature-pad";
import { MessagesProvider } from "../../registry/okui/hooks/use-messages";
import { ar, en } from "../../registry/okui/lib/messages";
import {
  EMPTY_SIGNATURE,
  SIGNATURE_BASELINE,
  SIGNATURE_PRINT_COLORS,
  SIGNATURE_WIDTH,
  historyCommit,
  historyOf,
  historyRedo,
  historyUndo,
  isSignatureEmpty,
  normalizePressure,
  parseSignature,
  shouldAddPoint,
  signatureBounds,
  signatureHeight,
  signatureToJSON,
  signatureToSvg,
  smoothPoints,
  strokeOutline,
  strokePath,
  strokeWidths,
  type SignaturePoint,
  type SignatureStroke,
  type SignatureValue,
} from "../../registry/okui/lib/signature";
import { luminance, type Oklch } from "./helpers/color";
import { root } from "./helpers/files";
import { findPhysical } from "./helpers/physical";

const source = readFileSync(join(root, "registry/okui/components/signature-pad.tsx"), "utf8");
const lib = readFileSync(join(root, "registry/okui/lib/signature.ts"), "utf8");
const server = (element: React.ReactElement) => renderToString(element).replace(/<!-- -->/g, "");

// A line across the pad, drawn at a steady speed: `dt` ms between samples `step` units apart.
function line(step: number, dt: number, count = 20, pressure = 0.5): SignaturePoint[] {
  return Array.from(
    { length: count },
    (_, i) => [20 + i * step, 100 + Math.sin(i / 3) * 6, i * dt, pressure] as const,
  );
}
const stroke = (
  points: SignaturePoint[],
  extra: Partial<SignatureStroke> = {},
): SignatureStroke => ({
  color: "ink",
  min: 1,
  max: 4,
  points,
  ...extra,
});
const value = (...strokes: SignatureStroke[]): SignatureValue => ({ strokes, height: 250 });

describe("the pad's space", () => {
  test("is 600 wide and takes its height from the ratio", () => {
    expect(SIGNATURE_WIDTH).toBe(600);
    expect(signatureHeight(2.4)).toBe(250);
    expect(signatureHeight(3)).toBe(200);
    expect(signatureHeight(1)).toBe(600);
  });
});

describe("points", () => {
  test("a sample closer than the minimum is the same point", () => {
    expect(shouldAddPoint(undefined, 5, 5)).toBe(true);
    expect(shouldAddPoint([5, 5, 0, 0.5], 5.2, 5.1)).toBe(false);
    expect(shouldAddPoint([5, 5, 0, 0.5], 6, 5)).toBe(true);
  });

  test("only a pen reports pressure; a mouse and a finger are 0.5", () => {
    expect(normalizePressure("mouse", 0.9)).toBe(0.5);
    expect(normalizePressure("touch", 0.9)).toBe(0.5);
    expect(normalizePressure("pen", 0.8)).toBe(0.8);
    expect(normalizePressure("pen", 0)).toBe(0.5);
  });

  test("smoothing 0 keeps the path and more smoothing pulls the corners in", () => {
    const corner: SignaturePoint[] = [
      [0, 0, 0, 0.5],
      [50, 0, 10, 0.5],
      [50, 50, 20, 0.5],
      [100, 50, 30, 0.5],
    ];
    expect(smoothPoints(corner, 0)).toEqual([
      [0, 0],
      [50, 0],
      [50, 50],
      [100, 50],
    ]);
    const smooth = smoothPoints(corner, 1);
    expect(smooth[2]![1]).toBeLessThan(50);
    // The pen lifts where it was.
    expect(smooth[3]).toEqual([100, 50]);
  });
});

describe("width", () => {
  test("a slow hand is thicker than a fast one, and both stay inside the nib", () => {
    const slow = strokeWidths(stroke(line(1, 40)));
    const fast = strokeWidths(stroke(line(30, 4)));
    expect(slow[slow.length - 1]!).toBeGreaterThan(fast[fast.length - 1]!);
    for (const w of [...slow, ...fast]) {
      expect(w).toBeGreaterThanOrEqual(1);
      expect(w).toBeLessThanOrEqual(4);
    }
  });

  test("a pen's pressure sets the width", () => {
    const light = strokeWidths(stroke(line(5, 10, 30, 0.1)));
    const hard = strokeWidths(stroke(line(5, 10, 30, 0.95)));
    expect(hard[29]!).toBeGreaterThan(light[29]!);
    expect(light[29]!).toBeLessThan(2);
    expect(hard[29]!).toBeGreaterThan(3.4);
  });

  test("a fixed stroke has one width", () => {
    const widths = strokeWidths(stroke(line(30, 4), { fixed: true }));
    expect(new Set(widths)).toEqual(new Set([4]));
  });

  test("the width never jumps between neighbors", () => {
    const points: SignaturePoint[] = [
      ...line(1, 40, 10),
      ...line(40, 2, 10).map((p, i) => [p[0] + 30, p[1], 400 + i * 2, 0.5] as const),
    ];
    const widths = strokeWidths(stroke(points));
    for (let i = 1; i < widths.length; i++)
      expect(Math.abs(widths[i]! - widths[i - 1]!)).toBeLessThan(1.2);
  });
});

describe("outline", () => {
  test("a tap is a dot as wide as the nib", () => {
    const outline = strokeOutline(stroke([[100, 100, 0, 0.5]]));
    const xs = outline.map((p) => p[0]);
    expect(Math.max(...xs) - Math.min(...xs)).toBeGreaterThan(3.8);
    expect(Math.max(...xs) - Math.min(...xs)).toBeLessThan(4.2);
  });

  test("a line is a closed shape that stays around its path", () => {
    const points = line(10, 10);
    const outline = strokeOutline(stroke(points));
    expect(outline.length).toBeGreaterThan(points.length * 2);
    const ys = outline.map((p) => p[1]);
    expect(Math.min(...ys)).toBeGreaterThan(90);
    expect(Math.max(...ys)).toBeLessThan(115);
    const path = strokePath(stroke(points));
    expect(path.startsWith("M")).toBe(true);
    expect(path.endsWith("Z")).toBe(true);
    expect(path).not.toContain("NaN");
  });

  test("a stroke with no points has no outline", () => {
    expect(strokeOutline(stroke([]))).toEqual([]);
    expect(strokePath(stroke([]))).toBe("");
  });

  test("the same strokes always give the same shape", () => {
    const s = stroke(line(8, 12));
    expect(strokePath(s)).toBe(strokePath(s));
  });
});

describe("bounds and export", () => {
  const signed = value(stroke(line(10, 10)));

  test("trimmed bounds hug the ink with the padding", () => {
    const box = signatureBounds(signed, 250, 8);
    expect(box.x).toBeGreaterThan(5);
    expect(box.x).toBeLessThan(20);
    expect(box.width).toBeLessThan(260);
    expect(box.y).toBeGreaterThan(70);
    expect(box.height).toBeLessThan(50);
  });

  test("a saved picture takes the whole pad", () => {
    expect(signatureBounds({ strokes: [], image: "data:image/png;base64,AA==" }, 250)).toEqual({
      x: 0,
      y: 0,
      width: 600,
      height: 250,
    });
  });

  test("SVG is trimmed, standalone and in print inks, whatever the theme", () => {
    const svg = signatureToSvg(value(stroke(line(10, 10), { color: "blue" })));
    expect(svg).toStartWith("<svg xmlns=");
    expect(svg).toContain(`fill="${SIGNATURE_PRINT_COLORS.blue}"`);
    expect(svg).not.toContain("var(");
    const viewBox = /viewBox="([^"]+)"/.exec(svg)![1]!.split(" ").map(Number);
    expect(viewBox[2]!).toBeLessThan(600);
  });

  test("a color override replaces every ink, and a CSS color passes through", () => {
    const svg = signatureToSvg(
      value(stroke(line(10, 10), { color: "#336699" }), stroke(line(10, 10), { color: "red" })),
    );
    expect(svg).toContain('fill="#336699"');
    expect(svg).toContain(`fill="${SIGNATURE_PRINT_COLORS.red}"`);
    const forced = signatureToSvg(value(stroke(line(10, 10))), { color: "#ff0000" });
    expect(forced).toContain('fill="#ff0000"');
  });

  test("trim off keeps the whole pad, a background is a rect, scale sizes the file", () => {
    const svg = signatureToSvg(value(stroke(line(10, 10))), {
      trim: false,
      background: "#ffffff",
      scale: 2,
    });
    expect(svg).toContain('viewBox="0 0 600 250"');
    expect(svg).toContain('width="1200" height="500"');
    expect(svg).toContain('<rect x="0" y="0" width="600" height="250" fill="#ffffff"/>');
  });

  test("a typed name is text, escaped, and counts as a signature", () => {
    const typed: SignatureValue = { strokes: [], typed: "Ada <&> Lovelace", height: 250 };
    expect(isSignatureEmpty(typed)).toBe(false);
    const svg = signatureToSvg(typed);
    expect(svg).toContain("Ada &lt;&amp;&gt; Lovelace");
    expect(svg).not.toContain("<&>");
  });

  test("nothing drawn is empty text", () => {
    expect(signatureToSvg(EMPTY_SIGNATURE)).toBe("");
    expect(isSignatureEmpty(EMPTY_SIGNATURE)).toBe(true);
    expect(isSignatureEmpty({ strokes: [], typed: "   " })).toBe(true);
    expect(isSignatureEmpty(null)).toBe(true);
  });
});

describe("JSON", () => {
  test("round trips", () => {
    const original = value(stroke(line(10, 10), { color: "violet" }));
    expect(parseSignature(signatureToJSON(original))).toEqual(original);
  });

  test("rejects what is not a signature", () => {
    for (const bad of [
      "",
      "{",
      "null",
      "[]",
      '{"strokes":3}',
      '{"strokes":[{"color":"ink","min":1,"max":2,"points":[[1,"a",0,0.5]]}]}',
      '{"strokes":[{"color":5,"min":1,"max":2,"points":[]}]}',
    ])
      expect(parseSignature(bad)).toBeNull();
  });

  test("clamps coordinates to the pad", () => {
    const parsed = parseSignature({
      strokes: [{ color: "ink", min: 1, max: 2, points: [[-50, 99999, 0, 4]] }],
    })!;
    const [x, y, , p] = parsed.strokes[0]!.points[0]!;
    expect(x).toBe(0);
    expect(y).toBe(2400);
    expect(p).toBe(1);
  });
});

describe("history", () => {
  const a = value(stroke(line(10, 10)));
  const b = value(stroke(line(10, 10)), stroke(line(12, 10)));

  test("undo and redo walk the states", () => {
    let h = historyCommit(historyOf(EMPTY_SIGNATURE), a);
    h = historyCommit(h, b);
    expect(h.present).toBe(b);
    h = historyUndo(h);
    expect(h.present).toBe(a);
    h = historyUndo(h);
    expect(h.present).toBe(EMPTY_SIGNATURE);
    expect(historyUndo(h)).toBe(h);
    h = historyRedo(h);
    expect(h.present).toBe(a);
    h = historyRedo(historyRedo(h));
    expect(h.present).toBe(b);
  });

  test("a new change drops the redo", () => {
    let h = historyCommit(historyOf(EMPTY_SIGNATURE), a);
    h = historyUndo(h);
    h = historyCommit(h, b);
    expect(h.future).toEqual([]);
  });

  test("keeps only the last states", () => {
    let h = historyOf(EMPTY_SIGNATURE);
    for (let i = 0; i < 80; i++) h = historyCommit(h, value(stroke(line(10 + i, 10))), 60);
    expect(h.past).toHaveLength(60);
  });
});

describe("SignaturePad on the server", () => {
  test("is a focusable image named by its state, with the baseline and the hint", () => {
    const html = server(<SignaturePad />);
    expect(html).toContain('data-slot="signature-pad"');
    expect(html).toContain('role="img"');
    expect(html).toContain('tabindex="0"');
    expect(html).toContain(`aria-label="${en.signatureLabel}: ${en.signatureNone}"`);
    expect(html).toContain(en.signatureHint);
    expect(html).toContain('data-slot="signature-baseline"');
    expect(html).toContain("touch-none");
    expect(html).toContain("data-empty");
  });

  test("a signed pad says so and loses its hint", () => {
    const html = server(<SignaturePad defaultValue={value(stroke(line(10, 10)))} />);
    expect(html).toContain(`aria-label="${en.signatureLabel}: ${en.signatureSigned}"`);
    expect(html).not.toContain('data-slot="signature-pad" data-empty');
    expect(html).toContain("<path");
    expect(html).toMatch(/data-slot="signature-hint"[^>]*data-hidden=""/);
  });

  test("is in Arabic with the page's language", () => {
    const html = server(
      <MessagesProvider lang="ar">
        <SignaturePad signer="علي" />
      </MessagesProvider>,
    );
    expect(html).toContain(ar.signatureHint);
    expect(html).toContain(`${ar.signatureLabel}: ${ar.signatureNone}`);
    expect(html).toContain("علي");
    expect(html).toContain(ar.signatureKeys);
  });

  test("the hint can be replaced, and the label takes the app's own", () => {
    const html = server(<SignaturePad placeholder="Sign in the box" aria-label="Tenant" />);
    expect(html).toContain("Sign in the box");
    expect(html).toContain('aria-label="Tenant: No signature"');
  });

  test("a labelledby name keeps the state in the description", () => {
    const html = server(<SignaturePad aria-labelledby="who" />);
    expect(html).toContain('aria-labelledby="who"');
    expect(html).not.toMatch(/data-slot="signature-surface"[^>]*aria-label=/);
    expect(html).toMatch(/aria-describedby="[^"]*-state[^"]*"/);
  });

  test("the toolbar has Undo, Redo and Clear named and disabled with nothing to do", () => {
    const html = server(<SignaturePad />);
    for (const text of [en.signatureUndo, en.signatureRedo, en.signatureClear])
      expect(html).toContain(text);
    expect(html.match(/<button[^>]*disabled/g)?.length).toBe(3);
  });

  test("controls can be hidden, and the pen choices and downloads shown", () => {
    expect(server(<SignaturePad controls={false} />)).not.toContain("<button");
    const html = server(
      <SignaturePad
        penControls
        downloadFormats={["png", "svg"]}
        defaultValue={value(stroke(line(10, 10)))}
      />,
    );
    expect(html).toContain(en.signatureInkGroup);
    expect(html).toContain(en.signatureWidthGroup);
    expect(html).toContain(en.signatureSavePng);
    expect(html).toContain(en.signatureSaveSvg);
    for (const ink of [
      en.signatureInkInk,
      en.signatureInkBlue,
      en.signatureInkViolet,
      en.signatureInkRed,
    ])
      expect(html).toContain(ink);
  });

  test("a name submits a text field the pad owns, and required validates it", () => {
    const html = server(<SignaturePad name="signature" required />);
    const input = /<input[^>]*>/.exec(html)![0];
    expect(input).toContain('name="signature"');
    expect(input).toContain("required");
    expect(input).toContain('aria-hidden="true"');
  });

  test("disabled and read-only pads say so and do not take the pen", () => {
    const disabled = server(<SignaturePad disabled />);
    expect(disabled).toContain('tabindex="-1"');
    expect(disabled).toContain('aria-disabled="true"');
    const readOnly = server(<SignaturePad readOnly />);
    // The pad is an image to assistive technology, a role that takes no aria-readonly.
    expect(readOnly).not.toContain("aria-readonly");
    expect(readOnly).toContain("data-readonly");
  });

  test("invalid sets aria-invalid on the pad", () => {
    expect(server(<SignaturePad invalid />)).toContain('aria-invalid="true"');
  });

  test("the typed fallback is offered when asked", () => {
    expect(server(<SignaturePad />)).not.toContain(en.signatureTypeInstead);
    expect(server(<SignaturePad typedFallback />)).toContain("Type your name instead");
    const typed = server(
      <SignaturePad typedFallback defaultValue={{ strokes: [], typed: "Ada" }} />,
    );
    expect(typed).toContain("Ada");
    expect(typed).toContain(en.signatureDrawInstead);
  });

  test("the aspect ratio and the size are set on the pad", () => {
    const html = server(<SignaturePad aspectRatio={3} size="sm" />);
    expect(html).toContain("aspect-ratio:3");
    expect(html).toContain("--ok-signature-pad-width:calc(var(--spacing)*80)");
    expect(html).toContain('viewBox="0 0 600 200"');
  });

  test("the keys are described to a screen reader and the status region is polite", () => {
    const html = server(<SignaturePad />);
    expect(html).toContain(en.signatureKeys);
    expect(html).toMatch(/role="status"[^>]*aria-live="polite"/);
  });
});

describe("messages", () => {
  test("every signature string exists in both languages", () => {
    const keys = Object.keys(en).filter((key) => key.startsWith("signature"));
    expect(keys.length).toBeGreaterThan(25);
    for (const key of keys) {
      expect((ar as Record<string, unknown>)[key]).toBeTruthy();
    }
  });

  test("Arabic text contains Arabic letters", () => {
    for (const key of [
      "signatureLabel",
      "signatureNone",
      "signatureSigned",
      "signatureHint",
      "signatureUndo",
      "signatureClear",
      "signatureKeys",
    ] as const)
      expect(ar[key]).toMatch(/[؀-ۿ]/);
  });
});

describe("source", () => {
  test("starts with the license, takes text from the messages and has no physical side words", () => {
    expect(source.startsWith("// SPDX-License-Identifier: Apache-2.0")).toBe(true);
    expect(lib.startsWith("// SPDX-License-Identifier: Apache-2.0")).toBe(true);
    expect(findPhysical(source, "signature-pad.tsx")).toEqual([]);
    expect(findPhysical(lib, "signature.ts")).toEqual([]);
    expect(source).not.toMatch(/\b(left|right)\b/i);
    expect(lib).not.toMatch(/\b(left|right)\b/i);
  });

  test("draws with pointer events, captures the pointer and reads coalesced events", () => {
    expect(source).toContain("setPointerCapture");
    expect(source).toContain("getCoalescedEvents");
    expect(source).toContain("onPointerDown");
    expect(source).toContain("touch-none");
    expect(source).toContain("useShortcut");
    expect(source).toContain("@ui-sdk/react/shortcuts");
  });

  test("every corner is a radius token", () => {
    expect(source).not.toMatch(/rounded-(sm|md|lg|xl|2xl|3xl|full|none)\b/);
    expect(source).not.toMatch(/border-radius/);
  });

  test("the pad is drawn in SVG, so the theme reaches it without a canvas", () => {
    expect(source).not.toContain("getContext");
    expect(lib).toContain('createElement("canvas")');
  });

  test("the lib has no React, no DOM at import time and no random", () => {
    expect(lib).not.toMatch(/from\s+["']react/);
    expect(lib).not.toMatch(/Math\.random|Date\.now/);
  });
});

describe("ink contrast", () => {
  const theme = readFileSync(join(root, "registry/okui/styles/theme-neutral.css"), "utf8");
  const token = (scope: ":root" | ".dark", name: string) => {
    const block = new RegExp(`${scope === ":root" ? ":root" : "\\.dark"}\\s*\\{([^}]*)\\}`).exec(
      theme,
    )![1]!;
    const match = new RegExp(`--${name}:\\s*oklch\\(([^)]+)\\)`).exec(block);
    if (!match) throw new Error(`${name} not found`);
    const [l, c, h] = match[1]!.split(/[\s/]+/).map(Number);
    return { l: l!, c: c!, h: h ?? 0 } as Oklch;
  };
  const ratio = (a: number, b: number) => (Math.max(a, b) + 0.05) / (Math.min(a, b) + 0.05);

  for (const scope of [":root", ".dark"] as const) {
    test(`the line colors read against the pad in ${scope === ":root" ? "light" : "dark"}`, () => {
      const card = luminance(token(scope, "card"));
      for (const name of ["foreground", "info", "destructive"])
        expect(ratio(luminance(token(scope, name)), card)).toBeGreaterThanOrEqual(3);
      expect(ratio(luminance(token(scope, "border-strong")), card)).toBeGreaterThanOrEqual(3);
      expect(ratio(luminance(token(scope, "muted-foreground")), card)).toBeGreaterThanOrEqual(4.5);
    });
  }
});

describe("baseline", () => {
  test("sits in the lower part of the pad", () => {
    expect(SIGNATURE_BASELINE).toBeGreaterThan(0.6);
    expect(SIGNATURE_BASELINE).toBeLessThan(0.85);
  });
});
