// SPDX-License-Identifier: Apache-2.0
import { describe, expect, test } from "bun:test";
import { readFileSync } from "node:fs";
import { renderToStaticMarkup } from "react-dom/server";

import { Gauge, type GaugeProps } from "../../registry/okui/components/gauge-chart";
import { MessagesProvider } from "../../registry/okui/hooks/use-messages";
import { ar, en } from "../../registry/okui/lib/messages";
import { findPhysical } from "./helpers/physical";

// A fixed width and height draw the arc without measuring, so the server renders it whole.
const gauge = (props: Partial<GaugeProps> = {}, locale: "en" | "ar" = "en") =>
  renderToStaticMarkup(
    <MessagesProvider lang={locale}>
      <Gauge aria-label="Fan speed" height={300} value={66} width={400} {...props} />
    </MessagesProvider>,
  );

const count = (html: string, part: string) => html.split(part).length - 1;

describe("Gauge markup", () => {
  test("it is a named meter with its value, a hidden drawing and a live region", () => {
    const html = gauge();
    expect(html).toContain('data-slot="gauge-chart"');
    expect(html).toContain('role="meter"');
    expect(html).toContain('aria-label="Fan speed"');
    expect(html).toContain('aria-valuemin="0"');
    expect(html).toContain('aria-valuemax="100"');
    expect(html).toContain('aria-valuenow="66"');
    expect(html).toContain('aria-valuetext="66%"');
    expect(html).toContain('aria-hidden="true"');
    expect(html).toContain('aria-live="polite"');
    expect(html).not.toContain("tabindex");
  });

  test("it draws as many notches as it is asked for, and lights the share of the value", () => {
    const html = gauge({ totalNotches: 50, value: 20 });
    expect(count(html, 'data-slot="gauge-notch"')).toBe(50);
    expect(count(html, 'data-slot="gauge-notch-fill"')).toBeGreaterThan(0);
  });

  test("a value off the scale is read as the nearest end of it", () => {
    expect(gauge({ value: 140 })).toContain('aria-valuenow="100"');
    expect(gauge({ value: Number.NaN })).toContain('aria-valuenow="0"');
  });

  test("a figure and its label are what is read, with the share of the scale", () => {
    const html = gauge({
      "aria-label": undefined,
      centerValue: 1200,
      defaultLabel: "Visitors",
      value: 40,
    });
    expect(html).toContain('aria-label="Visitors"');
    expect(html).toContain(`aria-valuetext="${en.gaugeChartReading("1,200", "40%")}"`);
  });

  test("zones are written out, and the value says which one it is in", () => {
    const html = gauge({
      zones: [
        { from: 0, to: 50, color: "chart-1" },
        { from: 50, to: 100, color: "chart-2" },
      ],
    });
    expect(html).toContain("aria-describedby=");
    expect(html).toContain("Zones: 0% to 50% and 50% to 100%.");
    expect(html).toContain(en.gaugeChartInZone("66%", 2, 2));
    expect(html).toContain("var(--ok-series-1");
  });

  test("a gauge without a name says it is a gauge", () => {
    expect(gauge({ "aria-label": undefined })).toContain(`aria-label="${en.gaugeChartName}"`);
  });

  test("it is transparent unless it is given a surface", () => {
    expect(gauge()).not.toContain("bg-(--ok-surface-raised)");
    expect(gauge({ surface: true })).toContain("bg-(--ok-surface-raised)");
  });

  test("right to left mirrors the drawing and leaves to the text its own direction", () => {
    const ruler = { labels: true };
    expect(gauge({ ruler })).not.toContain("scale(-1 1)");
    const html = gauge({ dir: "rtl", ruler }, "ar");
    expect(html).toContain('dir="rtl"');
    expect(html).toContain("scale(-1 1)");
    expect(html).toContain('data-slot="gauge-ruler"');
  });

  test("an Arabic page gets an Arabic name, Arabic zones and the same figures", () => {
    const html = gauge(
      { "aria-label": undefined, zones: [{ from: 0, to: 100, color: "chart-1" }] },
      "ar",
    );
    expect(html).toContain(`aria-label="${ar.gaugeChartName}"`);
    expect(html).toContain("النطاقات:");
    // Isolates that only one ICU version adds would not match between the server and the browser.
    expect(html).not.toMatch(/[\u2066-\u2069]/);
    expect(html).toContain(`في النطاق 1 من 1`);
  });

  test("the needle, ring, dots, sector and disc are drawn when asked for", () => {
    const html = gauge({
      centerDisc: true,
      dots: true,
      needle: true,
      progressRing: true,
      sector: true,
    });
    for (const slot of ["needle", "ring", "dots", "sector", "disc"]) {
      expect(html).toContain(`data-slot="gauge-${slot}"`);
    }
  });

  test("a solid arc has no notches", () => {
    const html = gauge({ arcStyle: "solid" });
    expect(html).toContain('data-slot="gauge-arc"');
    expect(html).not.toContain('data-slot="gauge-notch"');
  });

  test("raw defs given as children are kept", () => {
    const html = gauge({
      activeFill: "url(#stripes)",
      children: <pattern height={4} id="stripes" patternUnits="userSpaceOnUse" width={4} />,
    });
    expect(html).toContain('id="stripes"');
    expect(html).toContain("url(#stripes)");
  });
});

describe("Gauge source", () => {
  const source = readFileSync("registry/okui/components/gauge-chart.tsx", "utf8");

  test("it uses logical classes only", () => {
    expect(findPhysical(source, "gauge-chart.tsx")).toEqual([]);
  });

  test("it keeps its words in the messages", () => {
    expect(source).not.toMatch(/aria-label="[A-Za-z]/);
  });
});
