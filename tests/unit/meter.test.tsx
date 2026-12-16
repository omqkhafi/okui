// SPDX-License-Identifier: Apache-2.0
import { describe, expect, test } from "bun:test";
import { readFileSync } from "node:fs";
import { renderToStaticMarkup } from "react-dom/server";

import {
  Meter,
  MeterIndicator,
  MeterLabel,
  MeterTrack,
  MeterValue,
} from "../../registry/okui/components/meter";
import { MessagesProvider } from "../../registry/okui/hooks/use-messages";
import { ar, en } from "../../registry/okui/lib/messages";

const source = readFileSync("registry/okui/components/meter.tsx", "utf8");
const html = (props: Partial<React.ComponentProps<typeof Meter>> = {}) =>
  renderToStaticMarkup(<Meter aria-label="Storage" value={68} {...props} />);

describe("Meter", () => {
  test("is a meter with its range and value, and the indicator is as wide as the value", () => {
    const out = html();
    expect(out).toContain('role="meter"');
    expect(out).toContain('aria-valuemin="0"');
    expect(out).toContain('aria-valuemax="100"');
    expect(out).toContain('aria-valuenow="68"');
    expect(out).toContain('aria-valuetext="68%"');
    expect(out).toContain("width:68%");
  });

  test("min and max set where the value sits", () => {
    const out = html({ value: 720, min: 300, max: 850, format: { style: "decimal" } });
    expect(out).toContain('aria-valuemin="300"');
    expect(out).toContain('aria-valuemax="850"');
    expect(out).toContain('aria-valuetext="720"');
    expect(out).toContain("width:76.3");
  });

  test("a value above the maximum fills the track and reads as the maximum", () => {
    const out = html({ value: 140, format: { style: "decimal" } });
    expect(out).toContain('aria-valuenow="100"');
    expect(out).toContain("width:100%");
    expect(out).toContain('aria-valuetext="140"');
  });

  test("a value below the minimum reads as the minimum", () => {
    const out = html({ value: -20 });
    expect(out).toContain('aria-valuenow="0"');
    expect(out).toContain("width:0%");
  });

  test("label and showValue write the name and the formatted value, hidden from a screen reader", () => {
    const out = renderToStaticMarkup(<Meter value={68} label="Storage used" showValue />);
    expect(out).toContain('data-slot="meter-label"');
    expect(out).toContain("Storage used");
    expect(out).toMatch(/data-slot="meter-value" aria-hidden="true">68%</);
    expect(out).toContain("aria-labelledby=");
  });

  test("a unit format reads the value itself", () => {
    const out = html({ value: 120, max: 250, format: { style: "unit", unit: "gigabyte" } });
    expect(out).toContain('aria-valuetext="120 GB"');
  });

  test("a format function writes its own text", () => {
    const out = html({ value: 18, max: 25, format: (seats) => `${seats} of 25 seats` });
    expect(out).toContain('aria-valuetext="18 of 25 seats"');
  });

  test("getValueLabel replaces the formatted value for a screen reader", () => {
    const out = html({
      value: 750,
      max: 1000,
      getValueLabel: (value, details) =>
        `${value} of ${details.max} requests, ${details.formatted}`,
    });
    expect(out).toContain('aria-valuetext="750 of 1000 requests, 75%"');
  });

  test("locale sets the digits, and a page's language keeps Western digits", () => {
    const own = html({ value: 0.4, max: 1, format: { style: "percent" }, locale: "ar-EG" });
    expect(own).toContain("٤٠");
    const page = renderToStaticMarkup(
      <MessagesProvider lang="ar">
        <Meter aria-label="x" value={40} />
      </MessagesProvider>,
    );
    expect(page).toMatch(/aria-valuetext="40/);
    expect(page).not.toContain("٤٠");
  });

  test("the size sets the thickness of the track", () => {
    expect(html({ size: "sm" })).toContain("[--ok-meter-track:var(--ok-space-stack-xs)]");
    expect(html()).toContain("[--ok-meter-track:var(--ok-space-stack-sm)]");
    expect(html({ size: "lg" })).toContain("[--ok-meter-track:var(--ok-space-stack-md)]");
  });

  test("the tone sets the color of the fill, or a function of the reading picks it", () => {
    // The indicator carries the fill, from the status recipe; the root carries nothing of it.
    const fill = (options?: Parameters<typeof html>[0]) =>
      /data-slot="meter-indicator"[^>]*class="([^"]*)"|class="([^"]*)"[^>]*data-slot="meter-indicator"/
        .exec(html(options))
        ?.slice(1)
        .find(Boolean)
        ?.split(" ") ?? [];
    expect(fill()).toContain("bg-primary");
    expect(fill({ tone: "success" })).toContain("bg-success");
    expect(fill({ tone: "warning" })).toContain("bg-warning");
    expect(fill({ tone: "destructive" })).toContain("bg-danger");
    expect(html()).not.toContain("--ok-meter-fill");
    const byLevel = ({ percent }: { percent: number }) =>
      percent >= 90 ? "destructive" : percent >= 70 ? "warning" : "success";
    expect(fill({ tone: byLevel, value: 30 })).toContain("bg-success");
    expect(fill({ tone: byLevel, value: 75 })).toContain("bg-warning");
    expect(fill({ tone: byLevel, value: 95 })).toContain("bg-danger");
  });

  test("segments cut the track with a mask", () => {
    expect(html()).not.toContain("mask-image");
    expect(html({ segments: 10 })).toContain("mask-image:repeating-linear-gradient");
    expect(html({ segments: 1 })).not.toContain("mask-image");
  });

  test("the parts compose a layout of your own", () => {
    const out = renderToStaticMarkup(
      <Meter value={40} aria-label="Quota">
        <MeterLabel>Quota</MeterLabel>
        <MeterValue />
        <MeterTrack className="h-3">
          <MeterIndicator />
        </MeterTrack>
      </Meter>,
    );
    expect(out).toContain('data-slot="meter-track"');
    expect(out).toContain('data-slot="meter-indicator"');
    expect(out).toContain("h-3");
    expect(out).toContain("width:40%");
  });

  test("the fill and the track follow the radius of a control, and the fill moves on a transition", () => {
    const out = html();
    expect(out).toContain("rounded-(--ok-radius-control)");
    expect(out).toContain("transition-[width,background-color]");
    expect(out).toContain("motion-reduce:transition-none");
  });

  test("uses logical sides only", () => {
    expect(source).not.toMatch(/\b(ml|mr|pl|pr)-|text-(left|right)|rounded-[lr]\b|border-[lr]\b/);
    expect(source).toContain("ms-auto");
  });

  test("the warning for a meter with no name exists in both languages", () => {
    expect(en.meterNeedsName.length).toBeGreaterThan(10);
    expect(ar.meterNeedsName.length).toBeGreaterThan(10);
  });
});
