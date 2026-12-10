// SPDX-License-Identifier: Apache-2.0
import { describe, expect, test } from "bun:test";
import { readFileSync } from "node:fs";
import { renderToStaticMarkup } from "react-dom/server";

import { Heatmap, type HeatmapProps } from "../../registry/okui/components/heatmap";
import { MessagesProvider } from "../../registry/okui/hooks/use-messages";
import { heatColor, heatLevel } from "../../registry/okui/lib/heat";
import { ar, en } from "../../registry/okui/lib/messages";

const sources = ["registry/okui/components/heatmap.tsx", "registry/okui/lib/heat.ts"].map((path) =>
  readFileSync(path, "utf8"),
);

type CalendarProps = HeatmapProps;

describe("heat ramp", () => {
  test("a bigger value is further along the ramp, and zero is nearly the background", () => {
    expect(heatLevel(0, 10)).toBeLessThan(0.1);
    expect(heatLevel(2, 10)).toBeLessThan(heatLevel(8, 10));
    expect(heatLevel(100, 10)).toBeLessThanOrEqual(1);
  });

  test("a color starts from the page's background, and neutral has no hue", () => {
    expect(heatColor(0.5, "success")).toContain("var(--background)");
    expect(heatColor(0.5, "success")).toContain("var(--success)");
    expect(heatColor(0.5, "neutral")).toContain("from var(--background)");
    expect(heatColor(0.5, "neutral")).toContain(" 0 0)");
  });
});

describe("Heatmap and the theme", () => {
  test("the accent tone mixes the ring color of the theme into the background, and stops short of it", () => {
    expect(heatColor(1, "accent")).toContain(
      "color-mix(in oklab, var(--background), var(--ring) 80.0%)",
    );
    expect(heatColor(0, "accent")).toContain("var(--ring) 0.0%");
    expect(heatColor(0.5, "accent", 1.35)).toContain("var(--foreground)");
  });

  test("with no tone a heatmap takes the accent, and a diverging scale teal", () => {
    const calendar = (props: Partial<CalendarProps> = {}) =>
      renderToStaticMarkup(
        <Heatmap
          data={{ "2026-01-02": 5 }}
          from="2026-01-01"
          to="2026-01-07"
          aria-label="x"
          {...props}
        />,
      );
    expect(calendar()).toContain("var(--ring)");
    expect(calendar({ scale: "diverging" })).toContain(" 190)");
    expect(calendar({ scale: "diverging", tone: "success" })).toContain("var(--success)");
    expect(calendar({ tone: "info" })).toContain("var(--info)");
  });

  test("the corners are the theme's, except for square and circle", () => {
    const corners = (shape: "square" | "rounded" | "circle") =>
      renderToStaticMarkup(
        <Heatmap
          data={{ "2026-01-02": 5 }}
          from="2026-01-01"
          to="2026-01-07"
          shape={shape}
          aria-label="x"
        />,
      );
    expect(corners("rounded")).toContain("--ok-radius-check");
    expect(corners("square")).toContain("rounded-none");
    expect(corners("square")).not.toContain("--ok-radius-check");
    expect(corners("circle")).toContain("rounded-full");
  });
});

describe("Heatmap as a calendar", () => {
  const data = { "2026-01-01": 2, "2026-01-02": 8, "2026-03-15": 5 };
  const html = (props: Partial<CalendarProps> = {}) =>
    renderToStaticMarkup(
      <Heatmap data={data} year={2026} weekStartsOn={0} aria-label="Activity" {...props} />,
    );

  test("draws a cell for each day of the year, named by its date and value", () => {
    const out = html();
    expect(out.match(/data-date=/g)).toHaveLength(365);
    expect(out).toContain('aria-label="January 2, 2026: 8"');
    expect(out).toContain(`aria-label="January 3, 2026: ${en.heatmapNoData}"`);
  });

  test("a range of from and to wins over the year", () => {
    expect(html({ from: "2026-02-01", to: "2026-02-10" }).match(/data-date=/g)).toHaveLength(10);
  });

  test("without a range it spans the data", () => {
    const out = renderToStaticMarkup(<Heatmap data={data} aria-label="x" />);
    expect(out.match(/data-date=/g)).toHaveLength(74);
  });

  test("shades by level: the largest value takes the darkest", () => {
    const out = html({ levels: 5 });
    expect(out).toContain('data-date="2026-01-02" data-level="4"');
    expect(out).toContain('data-date="2026-01-01" data-level="1"');
    expect(out).toContain('data-date="2026-01-04" data-level="0"');
  });

  test("Jan 1, 2026 is a Thursday, so it is the fifth day of a Sunday week and the fourth of a Monday one", () => {
    const row = (props: Partial<CalendarProps>) => {
      const match = /data-date="2026-01-01"[^>]*?grid-row:(\d+)/.exec(html(props));
      return Number(match?.[1]);
    };
    // The rows start after the month labels, which take one.
    expect(row({ weekStartsOn: 0 })).toBe(2 + 4);
    expect(row({ weekStartsOn: 1 })).toBe(2 + 3);
  });

  test("quarters get a name above their block, in the language", () => {
    const out = html({ separators: "quarter" });
    for (const n of [1, 2, 3, 4]) expect(out).toContain(en.heatmapQuarter(n));
    const arabic = renderToStaticMarkup(
      <MessagesProvider lang="ar">
        <Heatmap data={data} year={2026} separators="quarter" aria-label="x" />
      </MessagesProvider>,
    );
    expect(arabic).toContain(ar.heatmapQuarter(1));
  });

  test("a line between the blocks is drawn only for solid and dashed", () => {
    expect(html({ separators: "month", separator: "solid" })).toContain("border-s");
    expect(html({ separators: "month", separator: "dashed" })).toContain("border-dashed");
    expect(html({ separators: "month", separator: "gap" })).not.toContain("border-s");
  });

  test("the weekday names: Monday, Wednesday and Friday, all seven, or none", () => {
    const names = (weekdays: "all" | "alternate" | "none") =>
      (html({ weekdays }).match(/pe-1 text-\[/g) ?? []).length;
    expect(names("alternate")).toBe(3);
    expect(names("all")).toBe(7);
    expect(names("none")).toBe(0);
  });

  test("the legend is a row of the shades, a gradient, or off", () => {
    expect(html({ legend: "steps" })).toContain(en.heatmapLess);
    expect(html({ legend: "steps" }).match(/data-level="\d" class="block size-3/g)).toHaveLength(5);
    expect(html({ legend: "gradient" })).toContain("linear-gradient(in oklab to right");
    expect(html({ legend: false })).not.toContain(en.heatmapMore);
  });

  test("a pattern is added to the shaded cells only", () => {
    expect(html({ pattern: "dots" })).toContain("radial-gradient");
    expect(html({ pattern: "stripes" })).toContain("repeating-linear-gradient");
    expect(html()).not.toContain("repeating-linear-gradient");
  });

  test("loading shows a placeholder, marks the calendar busy and drops the key", () => {
    const out = html({ loading: true });
    expect(out).toContain('aria-busy="true"');
    expect(out).toContain("animate-pulse");
    expect(out).not.toContain("data-date=");
    expect(out).not.toContain(en.heatmapMore);
  });

  test("your own colors set the number of shades and are used as they are", () => {
    const out = html({ colors: ["#111111", "#222222", "#333333"], legend: "gradient" });
    expect(out).toContain('data-date="2026-01-02" data-level="3"');
    expect(out).toContain("#333333");
    expect(out).toContain("linear-gradient(in oklab to right, #111111, #222222, #333333)");
  });

  test("a pattern can be a dither, or a list with one for each shade", () => {
    const dither = html({ pattern: "dither" });
    expect(dither).toContain("repeating-conic-gradient");
    // A dither shade has no fill of its own: the dots are the tone, on the empty color.
    expect(dither).toContain('data-date="2026-01-02" data-level="4"');
    const listed = html({ pattern: ["none", "none", "stripes", "none"] });
    expect(listed.match(/repeating-linear-gradient/g)?.length).toBeGreaterThan(0);
    expect(listed).not.toContain("radial-gradient");
  });

  test("the key's words can be renamed", () => {
    const out = html({ legendLabels: ["Faster", "Slower"] });
    expect(out).toContain("Faster");
    expect(out).toContain("Slower");
    expect(out).not.toContain(en.heatmapMore);
  });

  test("a line at a split can fade, and a weekday can be made fainter", () => {
    expect(html({ separators: "month", separator: "solid", separatorFade: true })).toContain(
      "mask-image:linear-gradient(to_bottom",
    );
    const out = html({ rowOpacity: (day) => (day === 0 || day === 6 ? 0.35 : 1) });
    // January 3, 2026 is a Saturday, and January 5 a Monday.
    expect(out).toMatch(/data-date="2026-01-03"[^>]*--ok-row:0\.35/);
    expect(out).toMatch(/data-date="2026-01-05"[^>]*--ok-row:1/);
  });

  test("how much a cell grows and how faint the others go are variables of the calendar", () => {
    const out = html({ activeScale: 1.1, inactiveOpacity: 0.45 });
    expect(out).toContain("--ok-scale:1.1");
    expect(out).toContain("--ok-inactive:0.45");
  });

  test("the loading placeholder says what it is waiting for, or nothing", () => {
    expect(html({ loading: true })).toContain(en.heatmapLoading);
    expect(html({ loading: true, loadingLabel: "Fetching" })).toContain("Fetching");
    expect(html({ loading: true, loadingLabel: false })).not.toContain('role="status"');
  });

  test("with a fixed cell size the weekday names stand beside the grid, to stay in view", () => {
    const scrolling = html({ cellSize: 14, weekdays: "all" });
    // The names are in their own column before the grid that scrolls.
    expect(scrolling.indexOf("pe-2")).toBeLessThan(scrolling.indexOf("overflow-x-auto"));
    expect(html({ weekdays: "all" })).not.toContain("pe-2");
  });

  test("selectable makes the days buttons, with one Tab stop", () => {
    const out = html({ selectable: true });
    expect(out.match(/aria-pressed/g)).toHaveLength(365);
    expect(out.match(/tabindex="0"/g)).toHaveLength(1);
  });

  test("a fixed cell size scrolls and keeps the width of its grid", () => {
    const out = html({ cellSize: 14 });
    expect(out).toContain("overflow-x-auto");
    expect(out).toContain("w-max");
    expect(html()).not.toContain("overflow-x-auto");
  });
});

describe("Heatmap, above and below zero", () => {
  const data = { "2026-01-01": 2, "2026-01-02": -8, "2026-01-03": 5 };
  const calendar = (props: Partial<CalendarProps> = {}) =>
    renderToStaticMarkup(
      <Heatmap data={data} from="2026-01-01" to="2026-01-07" aria-label="x" {...props} />,
    );

  test("a calendar can be diverging: below zero is rose, and its size is the size from zero", () => {
    const out = calendar({ scale: "diverging" });
    // 8 is the largest size, below zero, so it takes the darkest shade of rose.
    expect(out).toMatch(/data-date="2026-01-02" data-level="4"[^>]*oklch\([^"]* 10\)/);
    expect(out).toMatch(/data-date="2026-01-03"[^>]*oklch\([^"]* 190\)/);
    // Sequential, the same value is no shade at all.
    expect(calendar()).toContain('data-date="2026-01-02" data-level="0"');
  });

  test("a diverging calendar has no key unless it is asked for", () => {
    expect(calendar({ scale: "diverging" })).not.toContain(en.heatmapMore);
    expect(calendar({ scale: "diverging", legend: "steps" })).toContain(en.heatmapMore);
  });

  test("a calendar writes the value in its days with showValues, from a size up", () => {
    expect(calendar({ showValues: true, cellSize: 24 })).toContain("<bdi");
    expect(calendar()).not.toContain("<bdi");
    const some = calendar({ showValues: 5, cellSize: 24 });
    expect(some.match(/<bdi dir="ltr" aria-hidden="true">/g)).toHaveLength(2);
    expect(calendar({ showValues: true, formatCell: (value) => `v${value}` })).toContain("v5");
  });
});

describe("source", () => {
  test("is licensed and uses logical CSS only", () => {
    for (const source of sources) {
      expect(source.startsWith("// SPDX-License-Identifier: Apache-2.0")).toBe(true);
      expect(source).not.toMatch(
        /\b(ml|mr|pl|pr)-\d|text-(left|right)|rounded-[lr]\b|border-[lr]\b/,
      );
    }
  });
});
