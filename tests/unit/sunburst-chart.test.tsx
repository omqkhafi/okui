// SPDX-License-Identifier: Apache-2.0
import { describe, expect, test } from "bun:test";
import { renderToStaticMarkup } from "react-dom/server";

import {
  buildArcs,
  SunburstChart,
  SunburstHint,
  SunburstSegment,
  type SunburstNode,
} from "@/components/okui/sunburst-chart";

const data: SunburstNode = {
  name: "Revenue",
  children: [
    { name: "Product", children: [{ name: "Pro", value: 30 }] },
    { name: "Services", value: 70, color: "rebeccapurple" },
  ],
};

const render = (props: Partial<React.ComponentProps<typeof SunburstChart>> = {}) => {
  const { arcs } = buildArcs(data);
  return renderToStaticMarkup(
    <SunburstChart data={data} size={300} {...props}>
      {arcs.map((arc) => (
        <SunburstSegment index={arc.arcIndex} key={arc.id} />
      ))}
      <SunburstHint />
    </SunburstChart>,
  );
};

describe("sunburst chart", () => {
  test("it is one tab stop, named after its root, with the drawing hidden", () => {
    const html = render();
    expect(html).toContain('aria-label="Sunburst chart of Revenue"');
    expect(html.match(/tabindex="0"/g)).toHaveLength(1);
    expect(html).toContain('<svg aria-hidden="true"');
    expect(html).toContain('aria-live="polite"');
  });

  test("a name of your own wins", () => {
    expect(render({ "aria-label": "Money in" })).toContain('aria-label="Money in"');
    expect(render({ "aria-labelledby": "title" })).not.toContain("Sunburst chart of");
  });

  test("the table has every segment with its level, value and share", () => {
    const html = render();
    expect(html).toContain("Product  ›  Pro");
    expect(html).toContain("<td>70</td><td>70%</td>");
    expect(html).toContain("3 segments in 2 rings, total 100.");
  });

  test("the hint says what to do", () => {
    expect(render()).toContain("Click a segment to zoom in");
  });

  test("it is transparent unless it is given a surface", () => {
    expect(render()).not.toContain("sunburst-surface");
    expect(render({ surface: true })).toContain("sunburst-surface");
  });

  test("its size is a maximum, so a narrow parent can make it smaller", () => {
    expect(render()).toContain("max-width:300px;width:100%");
  });

  test("a segment's own color takes the same names as a node's", () => {
    const { arcs } = buildArcs(data);
    const html = renderToStaticMarkup(
      <SunburstChart data={data}>
        <SunburstSegment color="chart-2" index={arcs[0]!.arcIndex} />
      </SunburstChart>,
    );
    expect(html).toContain('fill="var(--chart-2)"');
  });

  test("a forced direction is set on the container", () => {
    expect(render({ dir: "rtl" })).toContain('dir="rtl"');
  });
});
