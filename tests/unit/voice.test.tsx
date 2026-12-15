// SPDX-License-Identifier: Apache-2.0
import { describe, expect, test } from "bun:test";
import { renderToStaticMarkup } from "react-dom/server";

import { Voice } from "../../registry/okui/components/voice";
import {
  clamp01,
  clampSigned,
  ease,
  emotionValue,
  parseColor,
  rmsLevel,
  stateGoal,
  tint,
} from "../../registry/okui/lib/voice";

const html = (node: React.ReactElement) => renderToStaticMarkup(node);

describe("Voice markup", () => {
  test("it is an image named after its state", () => {
    const out = html(<Voice />);
    expect(out).toContain('data-slot="voice"');
    expect(out).toContain('role="img"');
    expect(out).toContain('aria-label="Listening"');
    expect(html(<Voice state="processing" />)).toContain('aria-label="Thinking"');
    expect(html(<Voice state="idle" />)).toContain('aria-label="Idle"');
  });

  test("a name of yours wins, then your labels, and decorative hides it", () => {
    expect(html(<Voice aria-label="Mic" />)).toContain('aria-label="Mic"');
    expect(html(<Voice state="speaking" labels={{ speaking: "Reading out" }} />)).toContain(
      'aria-label="Reading out"',
    );
    const hidden = html(<Voice decorative />);
    expect(hidden).toContain('aria-hidden="true"');
    expect(hidden).not.toContain('role="img"');
    expect(hidden).not.toContain("aria-label");
  });

  test("it says its type, state and whether it is active", () => {
    const out = html(<Voice type="ring" state="speaking" />);
    expect(out).toContain('data-type="ring"');
    expect(out).toContain('data-state="speaking"');
    expect(out).toContain('data-active=""');
    expect(html(<Voice active={false} />)).not.toContain("data-active");
  });

  test("the GPU version is a canvas and the flat one is made of the theme's ink", () => {
    expect(html(<Voice />)).toContain("<canvas");
    const orb = html(<Voice flat />);
    expect(orb).not.toContain("<canvas");
    expect(orb).toContain('data-render-state="flat"');
    expect(orb).toContain("bg-primary");
    const ring = html(<Voice type="ring" flat />);
    expect(ring).toContain("<svg");
    expect(ring).toContain("currentColor");
  });

  test("mono draws in the text color", () => {
    expect(html(<Voice type="mono" />)).toContain("text-foreground");
  });

  test("sizes are 64, 128 and 256 px and the class of the caller is kept", () => {
    expect(html(<Voice size="sm" />)).toContain("size-16");
    expect(html(<Voice />)).toContain("size-32");
    const large = html(<Voice size="lg" className="mx-auto" />);
    expect(large).toContain("size-64");
    expect(large).toContain("mx-auto");
  });

  test("odd input still draws", () => {
    expect(
      html(<Voice activity={Number.NaN} speed={Number.NaN} direction={Number.NaN} />),
    ).toContain("voice");
    expect(html(<Voice analyser={null} emotion="positive" />)).toContain("voice");
  });

  test("logical classes only", () => {
    const out = html(<Voice flat type="orb" />) + html(<Voice flat type="ring" />);
    expect(out).not.toMatch(/\b(ml|mr|pl|pr)-\d|text-(left|right)|rounded-(l|r)\b|border-(l|r)\b/);
  });
});

describe("voice logic", () => {
  test("levels are clamped and odd numbers read as zero", () => {
    expect(clamp01(2)).toBe(1);
    expect(clamp01(-1)).toBe(0);
    expect(clamp01(Number.NaN)).toBe(0);
    expect(clampSigned(-3)).toBe(-1);
    expect(clampSigned(Number.POSITIVE_INFINITY)).toBe(0);
  });

  test("an analyser frame of silence is zero and a loud one is high", () => {
    expect(rmsLevel(new Uint8Array(64).fill(128))).toBe(0);
    expect(rmsLevel(new Uint8Array(0))).toBe(0);
    const loud = new Uint8Array(64).map((_, index) => (index % 2 ? 255 : 0));
    expect(rmsLevel(loud)).toBe(1);
    const quiet = new Uint8Array(64).map((_, index) => (index % 2 ? 140 : 116));
    expect(rmsLevel(quiet)).toBeGreaterThan(0.2);
    expect(rmsLevel(quiet)).toBeLessThan(0.4);
  });

  test("colors parse as short or long hex and nothing else", () => {
    expect(parseColor("#fff")).toEqual([1, 1, 1]);
    expect(parseColor("#000000")).toEqual([0, 0, 0]);
    expect(parseColor("#ff0000")[0]).toBe(1);
    expect(() => parseColor("red")).toThrow();
    expect(() => parseColor("#12345")).toThrow();
  });

  test("a mood leans a color toward green or red and none leaves it alone", () => {
    const grey = [0.5, 0.5, 0.5] as const;
    expect(tint(grey, 0)).toBe(grey);
    const good = tint(grey, 1);
    expect(good[1]).toBeGreaterThan(good[0]);
    const bad = tint(grey, -1);
    expect(bad[0]).toBeGreaterThan(bad[1]);
    expect(emotionValue("positive")).toBe(1);
    expect(emotionValue("negative")).toBe(-1);
    expect(emotionValue("neutral")).toBe(0);
    expect(emotionValue(5)).toBe(1);
  });

  test("states move the picture: idle rests, thinking ignores the voice and gathers", () => {
    expect(stateGoal("idle", 0.9, 0).level).toBe(0);
    expect(stateGoal("listening", 0.4, 0).level).toBe(0.4);
    expect(stateGoal("speaking", 0.9, 0).level).toBe(1);
    const thinking = stateGoal("processing", 0.9, 0);
    expect(thinking.level).toBeCloseTo(0.3);
    expect(thinking.focus).toBe(1);
    expect(thinking.pace).toBeGreaterThan(stateGoal("listening", 0, 0).pace);
  });

  test("easing reaches the target at any frame rate and never at once", () => {
    expect(ease(0, 1, 0, 4)).toBe(0);
    expect(ease(0, 1, 10, 4)).toBeGreaterThan(0.99);
    const twoSteps = ease(ease(0, 1, 0.05, 4), 1, 0.05, 4);
    expect(twoSteps).toBeCloseTo(ease(0, 1, 0.1, 4), 6);
  });
});
