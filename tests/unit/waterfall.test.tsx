// SPDX-License-Identifier: Apache-2.0
import { describe, expect, test } from "bun:test";
import { readFileSync } from "node:fs";
import { renderToStaticMarkup } from "react-dom/server";

import {
  createWaterfallController,
  panWaterfallRange,
  visibleWaterfallRows,
  Waterfall,
  WaterfallAxis,
  WaterfallBar,
  WaterfallColumnHeader,
  WaterfallHeaderRow,
  WaterfallLabel,
  WaterfallRow,
  WaterfallRowHeader,
  waterfallExtent,
  zoomWaterfallRange,
  type WaterfallNode,
} from "../../registry/okui/components/waterfall";
import { ar, en } from "../../registry/okui/lib/messages";
import { findPhysical } from "./helpers/physical";

const source = readFileSync("registry/okui/components/waterfall.tsx", "utf8");

const trace: WaterfallNode[] = [
  {
    value: "checkout",
    label: "POST /checkout",
    start: 0,
    duration: 920,
    children: [
      { value: "auth", label: "auth.verify", start: 12, duration: 64, tone: "success" },
      {
        value: "cart",
        label: "cart.load",
        start: 80,
        duration: 310,
        children: [{ value: "cart-db", label: "db.query", start: 96, duration: 140 }],
      },
      { value: "email", label: "email.enqueue", start: 880, duration: 30, tone: "danger" },
    ],
  },
];

const html = (props: Partial<React.ComponentProps<typeof Waterfall>> = {}) =>
  renderToStaticMarkup(<Waterfall aria-label="Checkout" items={trace} {...props} />);

describe("Waterfall on the server (the real UI SDK)", () => {
  test("is a treegrid with a header, one row per span and a bar in each", () => {
    const out = html();
    expect(out).toContain('role="treegrid"');
    expect(out).toContain('aria-label="Checkout"');
    expect(out.match(/role="row"/g)).toHaveLength(6);
    expect(out.match(/data-slot="waterfall-row"/g)).toHaveLength(5);
    expect(out.match(/data-slot="waterfall-bar"/g)).toHaveLength(5);
    expect(out).toContain('role="columnheader"');
    expect(out).toContain('role="rowheader"');
  });

  test("each row says its level, its place among its siblings and whether it is open", () => {
    const out = html({ defaultExpanded: ["checkout"] });
    expect(out).toContain('aria-level="1"');
    expect(out).toContain('aria-level="2"');
    expect(out).toContain('aria-setsize="3"');
    expect(out).toContain('aria-posinset="2"');
    expect(out).toMatch(/data-slot="waterfall-row"[^>]*aria-expanded="true"/);
    expect(out).toMatch(/data-slot="waterfall-row"[^>]*aria-expanded="false"/);
  });

  test("a span inside a closed span is hidden, and open ones show", () => {
    const closed = html();
    expect(closed.match(/ hidden=""/g)?.length).toBeGreaterThanOrEqual(3);
    const open = html({ defaultExpanded: ["checkout", "cart"] });
    expect(open.match(/data-slot="waterfall-row"[^>]*hidden=""/g) ?? []).toHaveLength(0);
  });

  test("a row places its bar as a share of the axis", () => {
    const out = html();
    expect(out).toContain("--waterfall-start:0%");
    expect(out).toContain("--waterfall-size:100%");
    expect(out).toMatch(/--waterfall-start:1\.3043%/);
  });

  test("a zoomed range moves the bars and a bar outside it shrinks to nothing", () => {
    const out = html({ range: [100, 500], defaultExpanded: ["checkout"] });
    expect(out).toContain("--waterfall-size:0%");
  });

  test("every bar tells a screen reader its start and duration, in the words of the language", () => {
    const out = html();
    expect(out).toMatch(/data-slot="waterfall-bar"[^>]*aria-label="Starts at 0 ms, lasts 920 ms"/);
    expect(html({ getBarLabel: (item, { duration }) => `${item.label}: ${duration}` })).toContain(
      'aria-label="POST /checkout: 920 ms"',
    );
  });

  test("the grid is one tab stop: the first row has it, the selected row takes it", () => {
    const first = html();
    expect(first.match(/tabindex="0"/g)).toHaveLength(1);
    const selected = html({ defaultValue: "checkout" });
    expect(selected.match(/aria-selected="true"/g)).toHaveLength(1);
    expect(selected.match(/data-selected/g)?.length).toBeGreaterThan(1);
  });

  test("the axis is hidden from screen readers and draws round times", () => {
    const out = html({ marks: [{ time: 500, label: "Loaded" }] });
    expect(out).toMatch(/data-slot="waterfall-axis"[^>]*aria-hidden="true"/);
    expect(out).toContain('data-slot="waterfall-tick"');
    expect(out).toContain("--waterfall-tick:");
    expect(out).toContain('data-slot="waterfall-mark"');
    expect(out).toContain("--waterfall-mark:");
    expect(out).toContain("Loaded");
    expect(html({ header: false })).not.toContain('data-slot="waterfall-axis"');
  });

  test("the name and timeline headers come from the messages", () => {
    const out = html();
    expect(out).toContain(`>${en.waterfallName}<`);
    expect(out).toContain(`aria-label="${en.waterfallTimeline}"`);
    expect(html({ nameHeader: "Span", timelineLabel: "Time" })).toContain('aria-label="Time"');
  });

  test("extra columns add a header and a cell to every row, and set the grid tracks", () => {
    const out = html({
      columns: [
        {
          id: "size",
          header: "Size",
          cell: (span) => `${span.duration} ms`,
          width: "5rem",
          align: "end",
        },
      ],
      nameWidth: "10rem",
    });
    expect(out).toContain(">Size<");
    expect(out.match(/data-slot="waterfall-cell"/g)).toHaveLength(5);
    expect(out).toContain("--ok-waterfall-cols:10rem 5rem minmax(14rem,1fr)");
    expect(out).toContain("justify-end");
  });

  test("a tone colors the bar from the theme, and the default is the primary color", () => {
    const out = html({ defaultExpanded: ["checkout"] });
    expect(out).toContain('data-tone="success"');
    expect(out).toContain('data-tone="danger"');
    expect(out).toContain('data-tone="default"');
    expect(out).toContain("bg-destructive");
    expect(out).toContain("bg-primary");
  });

  test("an icon is decoration before the label", () => {
    const out = html({
      items: [{ value: "a", label: "A", start: 0, duration: 1, icon: <svg data-mine="" /> }],
    });
    expect(out).toContain("data-mine");
    expect(out).toMatch(/data-slot="waterfall-icon"[^>]*aria-hidden="true"/);
  });

  test("the size sets the row and the text", () => {
    expect(html()).toContain("[--ok-waterfall-row:var(--ok-control-lg)]");
    expect(html({ size: "sm" })).toContain("[--ok-waterfall-row:var(--ok-control-sm)]");
    expect(html({ size: "lg" })).toContain("[--ok-waterfall-row:var(--ok-control-2xl)]");
    expect(html({ size: "lg" })).toContain('data-size="lg"');
  });

  test("loading draws placeholders and says so once, with no grid", () => {
    const out = html({ loading: true, loadingRows: 3 });
    expect(out).toContain('role="status"');
    expect(out).toContain('aria-busy="true"');
    expect(out).toContain(`>${en.loading}<`);
    expect(out.match(/data-slot="skeleton"/g)?.length).toBeGreaterThanOrEqual(6);
    expect(out).not.toContain('role="treegrid"');
  });

  test("a waterfall with no spans shows the empty message, or yours", () => {
    const out = html({ items: [] });
    expect(out).toContain('data-slot="waterfall-empty"');
    expect(out).toContain(en.waterfallEmpty);
    expect(out).not.toContain('role="treegrid"');
    expect(html({ items: [], empty: "Nothing yet" })).toContain("Nothing yet");
  });

  test("the frame carries the border and the scroll, and can be turned off", () => {
    expect(html()).toContain('data-slot="waterfall-frame"');
    expect(html({ frame: false })).not.toContain('data-slot="waterfall-frame"');
    expect(html({ frameClassName: "mine" })).toContain("mine");
  });

  test("virtualized renders only the rows near the scroller and reports the rest", () => {
    const many: WaterfallNode[] = Array.from({ length: 500 }, (_, index) => ({
      value: `job-${index}`,
      label: `job ${index}`,
      start: index,
      duration: 10,
    }));
    const out = html({ items: many, virtualized: true, height: 144, overscan: 2, size: "sm" });
    // 144 px of 28 px rows is six rows in view, plus two beyond them.
    expect(out.match(/data-slot="waterfall-row"/g)).toHaveLength(8);
    expect(out).toContain('aria-rowcount="501"');
    expect(out).toContain('aria-rowindex="1"');
    expect(out).toContain('aria-rowindex="9"');
    expect(out).toContain("height:14040px");
    expect(out).toContain("top:40px");
    expect(out).toContain("max-height:144px");
  });

  test("virtualized keeps the open spans for you and flattens them in order", () => {
    const out = html({ virtualized: true, defaultExpanded: ["checkout"] });
    expect(out.match(/data-slot="waterfall-row"/g)).toHaveLength(4);
    const closed = html({ virtualized: true });
    expect(closed.match(/data-slot="waterfall-row"/g)).toHaveLength(1);
    expect(closed).toContain('aria-rowcount="2"');
  });

  test("the parts compose a layout of your own", () => {
    const out = renderToStaticMarkup(
      <Waterfall
        aria-label="Mine"
        items={trace}
        className="[--ok-waterfall-cols:8rem_1fr]"
        style={{ minWidth: 0 }}
      >
        <WaterfallHeaderRow>
          <WaterfallColumnHeader>Name</WaterfallColumnHeader>
          <WaterfallColumnHeader aria-label="Timeline">
            <WaterfallAxis maxTicks={3} />
          </WaterfallColumnHeader>
        </WaterfallHeaderRow>
        <WaterfallRow value="checkout">
          <WaterfallRowHeader>
            <WaterfallLabel>Checkout</WaterfallLabel>
          </WaterfallRowHeader>
          <WaterfallBar tone="info">over</WaterfallBar>
        </WaterfallRow>
      </Waterfall>,
    );
    expect(out).toContain("Checkout");
    expect(out).toContain('data-tone="info"');
    expect(out).toContain("over");
    expect(out).toContain("[--ok-waterfall-cols:8rem_1fr]");
    // A layout of your own sets its columns in a class, so nothing in the style overrides them.
    expect(out).not.toContain("--ok-waterfall-cols:minmax");
  });
});

describe("Waterfall controller and helpers", () => {
  test("a controller exposes the span actions", () => {
    const controller = createWaterfallController();
    for (const name of ["expandAll", "collapseAll", "setValue", "reveal", "focus", "toggle"]) {
      expect(typeof (controller as unknown as Record<string, unknown>)[name]).toBe("function");
    }
  });

  test("visibleWaterfallRows flattens the open spans in order with their level and index", () => {
    const rows = visibleWaterfallRows(trace, ["checkout"]);
    expect(rows.map((row) => row.item.value)).toEqual(["checkout", "auth", "cart", "email"]);
    expect(rows.map((row) => row.level)).toEqual([1, 2, 2, 2]);
    expect(rows.map((row) => row.index)).toEqual([0, 1, 2, 3]);
    expect(visibleWaterfallRows(trace, [])).toHaveLength(1);
  });

  test("waterfallExtent is the first start and the last end", () => {
    expect(waterfallExtent(trace)).toEqual([0, 920]);
    expect(waterfallExtent([])).toEqual([0, 0]);
    expect(
      waterfallExtent([
        { value: "a", label: "a", start: 50, duration: 10 },
        { value: "b", label: "b", start: 20, duration: 5, children: [] },
      ]),
    ).toEqual([20, 60]);
  });

  test("zooming about the middle halves the span and keeps the middle", () => {
    expect(zoomWaterfallRange([0, 1000], [0, 1000], 0.5)).toEqual([250, 750]);
    expect(zoomWaterfallRange([250, 750], [0, 1000], 2)).toEqual([0, 1000]);
  });

  test("zooming never leaves the bounds and never grows past them", () => {
    expect(zoomWaterfallRange([0, 1000], [0, 1000], 4)).toEqual([0, 1000]);
    const [start, end] = zoomWaterfallRange([0, 100], [0, 1000], 3);
    expect(start).toBeGreaterThanOrEqual(0);
    expect(end).toBeLessThanOrEqual(1000);
    expect(end - start).toBeCloseTo(300);
    const tiny = zoomWaterfallRange([0, 1000], [0, 1000], 0);
    expect(tiny[1] - tiny[0]).toBeGreaterThan(0);
  });

  test("zooming about an anchor keeps that time where it is on the axis", () => {
    const [start, end] = zoomWaterfallRange([0, 1000], [0, 1000], 0.5, 200);
    expect(start).toBeCloseTo(100);
    expect(end).toBeCloseTo(600);
    expect((200 - start) / (end - start)).toBeCloseTo(0.2);
  });

  test("zooming in a trace with no length returns it unchanged", () => {
    expect(zoomWaterfallRange([0, 0], [0, 0], 0.5)).toEqual([0, 0]);
  });

  test("panning moves the range, keeps its length and stops at the bounds", () => {
    expect(panWaterfallRange([100, 300], [0, 1000], 50)).toEqual([150, 350]);
    expect(panWaterfallRange([100, 300], [0, 1000], -500)).toEqual([0, 200]);
    expect(panWaterfallRange([100, 300], [0, 1000], 5000)).toEqual([800, 1000]);
  });
});

describe("Waterfall source", () => {
  test("starts with the SPDX line and uses logical sides only", () => {
    expect(source.startsWith("// SPDX-License-Identifier: Apache-2.0")).toBe(true);
    expect(findPhysical(source, "waterfall.tsx")).toEqual([]);
    expect(source).toContain("start-(--waterfall-start)");
    expect(source).toContain("ps-[calc(");
    expect(source).toContain("border-s");
    expect(source).toContain("inset-inline-start");
  });

  test("every corner comes from a radius token of the theme", () => {
    for (const match of source.matchAll(/\brounded(?:-[a-z]+)?-?([^\s"'`]*)/g)) {
      expect(`rounded${match[0].slice(7)}`).toMatch(/^rounded-\(--ok-radius-[a-z0-9-]+\)$/);
    }
    expect(source).not.toMatch(
      /\[\s*border-radius|rounded-\[|rounded-(sm|md|lg|xl|2xl|full|none)\b/,
    );
  });

  test("colors come from the theme, never a literal", () => {
    expect(source).not.toMatch(/#[0-9a-fA-F]{3,8}\b|\brgb\(|\bhsl\(|\boklch\(/);
    for (const token of ["bg-primary", "bg-success", "bg-warning", "bg-destructive", "bg-info"]) {
      expect(source).toContain(token);
    }
  });

  test("it does not force a direction on the grid", () => {
    expect(source).not.toMatch(/dir=["'{]|direction:\s*(ltr|rtl)/);
  });

  test("the bars, the arrow and the range stand still under reduced motion", () => {
    expect(source).toContain("motion-reduce:transition-none");
    expect(source).toContain("useReducedMotion");
    expect(source).toContain('reducedMotion="user"');
    expect(source).toContain("animate: animate && !reduced && !virtualized");
    expect(source).toContain("rtl:rotate-90");
    expect(source).toContain("rtl:origin-right");
  });

  test("icons are OKUI icons, through Icon", () => {
    expect(source).toContain('from "@/lib/okui/icons/');
    expect(source).not.toMatch(/lucide|@hugeicons/);
    expect(source).toContain('from "@/components/okui/icon"');
  });

  test("words come from the messages, never from the source", () => {
    expect(source).toContain("text.waterfallBarLabel(");
    expect(source).toContain("text.waterfallName");
    expect(source).toContain("text.waterfallTimeline");
    expect(source).toContain("text.waterfallEmpty");
    expect(source).toContain('warnOnce("waterfallNeedsName")');
    const code = source
      .split("\n")
      .filter((line) => !/^\s*(\/\/|\*|\/\*)/.test(line))
      .join("\n");
    expect(code).not.toMatch(/"(Name|Timeline|Loading|Starts at)"/);
  });
});

describe("Waterfall messages", () => {
  test("have words in both languages, and the Arabic is Arabic", () => {
    for (const messages of [en, ar]) {
      expect(messages.waterfallNeedsName.length).toBeGreaterThan(10);
      expect(messages.waterfallName).not.toBe("");
      expect(messages.waterfallTimeline).not.toBe("");
      expect(messages.waterfallEmpty).not.toBe("");
      expect(messages.waterfallBarLabel("a", "b")).toContain("a");
      expect(messages.waterfallBarLabel("a", "b")).toContain("b");
    }
    expect(ar.waterfallName).toMatch(/[؀-ۿ]/);
    expect(ar.waterfallTimeline).toMatch(/[؀-ۿ]/);
    expect(ar.waterfallEmpty).toMatch(/[؀-ۿ]/);
    expect(ar.waterfallBarLabel("1", "2")).toMatch(/[؀-ۿ]/);
  });
});
