// SPDX-License-Identifier: Apache-2.0
import { describe, expect, test } from "bun:test";

import {
  DEFAULT_SANKEY_MARGIN,
  focusAnchor,
  isNodeConnected,
  layoutSankey,
  linkDelay,
  linkEnds,
  linkPathOf,
  nodeDelays,
  nodeDisplayValue,
  nodeOrder,
  physicalAnchor,
  physicalMargin,
  stepFocus,
  type SankeyData,
} from "../../registry/okui/lib/sankey-core";

const data: SankeyData = {
  nodes: [
    { name: "Ads", category: "source" },
    { name: "Organic", category: "source" },
    { name: "Home", category: "landing" },
    { name: "Pricing", category: "landing" },
    { name: "Signed up", category: "outcome" },
  ],
  links: [
    { source: 0, target: 2, value: 10 },
    { source: 0, target: 3, value: 4 },
    { source: 1, target: 2, value: 6 },
    { source: 2, target: 4, value: 9 },
    { source: 3, target: 4, value: 3 },
  ],
};

const lay = (dir: "ltr" | "rtl") =>
  layoutSankey({ data, innerWidth: 400, innerHeight: 200, nodeWidth: 16, nodePadding: 24, dir })!;

describe("margins", () => {
  test("the start margin is the left one in LTR and the right one in RTL", () => {
    const margin = { top: 1, end: 20, bottom: 2, start: 50 };
    expect(physicalMargin(margin, 1000, "ltr")).toEqual({ top: 1, bottom: 2, left: 50, right: 20 });
    expect(physicalMargin(margin, 1000, "rtl")).toEqual({ top: 1, bottom: 2, left: 20, right: 50 });
  });

  test("the default margins are untouched from 600 pixels and capped to 30% below", () => {
    expect(physicalMargin(DEFAULT_SANKEY_MARGIN, 600, "ltr").left).toBe(180);
    expect(physicalMargin(DEFAULT_SANKEY_MARGIN, 300, "ltr").left).toBe(90);
    expect(physicalMargin(DEFAULT_SANKEY_MARGIN, 300, "rtl").right).toBe(90);
  });
});

describe("layout", () => {
  test("the first column is at the start edge: left in LTR, right in RTL", () => {
    const ltr = lay("ltr");
    const rtl = lay("rtl");
    expect(ltr.nodes[0]!.x0).toBe(0);
    expect(ltr.nodes[4]!.x1).toBe(400);
    expect(rtl.nodes[0]!.x1).toBe(400);
    expect(rtl.nodes[4]!.x0).toBe(0);
  });

  test("RTL is the mirror of LTR: same heights, same widths, x reflected", () => {
    const ltr = lay("ltr");
    const rtl = lay("rtl");
    ltr.nodes.forEach((node, at) => {
      const other = rtl.nodes[at]!;
      expect(other.y0).toBe(node.y0!);
      expect(other.y1).toBe(node.y1!);
      expect(other.x0).toBe(400 - node.x1!);
      expect(other.x1).toBe(400 - node.x0!);
    });
  });

  test("it does not change the data it is given", () => {
    const before = JSON.stringify(data);
    lay("ltr");
    expect(JSON.stringify(data)).toBe(before);
  });

  test("a graph with a cycle has no layout, and so does an empty one", () => {
    const loop: SankeyData = {
      nodes: [{ name: "a" }, { name: "b" }],
      links: [
        { source: 0, target: 1, value: 1 },
        { source: 1, target: 0, value: 1 },
      ],
    };
    const input = {
      innerWidth: 100,
      innerHeight: 100,
      nodeWidth: 10,
      nodePadding: 5,
      dir: "ltr" as const,
    };
    expect(layoutSankey({ ...input, data: loop })).toBeNull();
    expect(layoutSankey({ ...input, data: { nodes: [], links: [] } })).toBeNull();
  });
});

describe("links", () => {
  test("a link leaves the end edge of its source and enters the start edge of its target", () => {
    const ltr = lay("ltr");
    const link = ltr.links[0]!;
    const ends = linkEnds(link, "ltr");
    expect(ends.from).toBeLessThan(ends.to);
    expect(linkPathOf(link, "ltr").startsWith(`M${ends.from},`)).toBe(true);
    const rtl = lay("rtl");
    const mirrored = linkEnds(rtl.links[0]!, "rtl");
    expect(mirrored.from).toBeGreaterThan(mirrored.to);
    expect(linkPathOf(rtl.links[0]!, "rtl").startsWith(`M${mirrored.from},`)).toBe(true);
  });

  test("the RTL path is the LTR one reflected", () => {
    const ltr = linkEnds(lay("ltr").links[0]!, "ltr");
    const rtl = linkEnds(lay("rtl").links[0]!, "rtl");
    expect(rtl.from).toBeCloseTo(400 - ltr.from, 6);
    expect(rtl.to).toBeCloseTo(400 - ltr.to, 6);
  });
});

describe("hover", () => {
  test("a hovered node keeps itself and the nodes it is joined to lit", () => {
    const graph = lay("ltr");
    const lit = graph.nodes.map((_, at) => isNodeConnected(at, 2, null, graph.links));
    expect(lit).toEqual([true, true, true, false, true]);
  });

  test("a hovered link keeps its two ends lit", () => {
    const graph = lay("ltr");
    const lit = graph.nodes.map((_, at) => isNodeConnected(at, null, 3, graph.links));
    expect(lit).toEqual([false, false, true, false, true]);
  });

  test("nothing hovered keeps nothing lit", () => {
    const graph = lay("ltr");
    expect(graph.nodes.some((_, at) => isNodeConnected(at, null, null, graph.links))).toBe(false);
  });
});

describe("node values", () => {
  test("a source shows what leaves it and any other node what arrives", () => {
    const graph = lay("ltr");
    expect(nodeDisplayValue(graph.nodes[0]!, 0, graph.links)).toBe(14);
    expect(nodeDisplayValue(graph.nodes[2]!, 2, graph.links)).toBe(16);
    expect(nodeDisplayValue(graph.nodes[4]!, 4, graph.links)).toBe(12);
  });
});

describe("text anchors and the reveal", () => {
  test("start and end swap in RTL, middle stays", () => {
    expect(physicalAnchor("start", "ltr")).toBe("start");
    expect(physicalAnchor("start", "rtl")).toBe("end");
    expect(physicalAnchor("end", "rtl")).toBe("start");
    expect(physicalAnchor("middle", "rtl")).toBe("middle");
  });

  test("the stagger follows the timeline of the 1.5 second default", () => {
    const first = nodeDelays(0, 10, 1500);
    expect(first.node).toBe(0);
    expect(first.name).toBeCloseTo(0.162, 6);
    expect(first.value).toBeCloseTo(0.222, 6);
    expect(nodeDelays(5, 10, 1500).node).toBeCloseTo(0.18, 6);
    expect(linkDelay(0, 10, 1500)).toBeCloseTo(0.3, 6);
    expect(linkDelay(5, 10, 1500)).toBeCloseTo(0.3 + 0.24, 6);
  });
});

describe("keyboard", () => {
  const graph = lay("ltr");
  const order = nodeOrder(graph.nodes);

  test("reading order is column by column, top to bottom", () => {
    const depths = order.map((at) => graph.nodes[at]!.depth);
    expect(depths).toEqual([...depths].sort((a, b) => a! - b!));
    expect(order).toHaveLength(5);
  });

  test("Home and End go to the first and last node", () => {
    expect(stepFocus("Home", null, graph, "ltr")).toEqual({ type: "node", index: order[0]! });
    expect(stepFocus("End", null, graph, "ltr")).toEqual({ type: "node", index: order.at(-1)! });
  });

  test("the first arrow lands on the first node, other keys do nothing", () => {
    expect(stepFocus("ArrowDown", null, graph, "ltr")).toEqual({ type: "node", index: order[0]! });
    expect(stepFocus("a", null, graph, "ltr")).toBeNull();
  });

  test("along the flow a node goes to its biggest outgoing flow, then to its target and back along its biggest incoming one", () => {
    const toLink = stepFocus("ArrowRight", { type: "node", index: 0 }, graph, "ltr");
    expect(toLink).toEqual({ type: "link", index: 0 });
    const toNode = stepFocus("ArrowRight", toLink!, graph, "ltr");
    expect(toNode).toEqual({ type: "node", index: 2 });
    expect(stepFocus("ArrowLeft", toNode!, graph, "ltr")).toEqual({ type: "link", index: 0 });
  });

  test("in RTL the arrow along the flow is the left one", () => {
    const rtl = lay("rtl");
    expect(stepFocus("ArrowLeft", { type: "node", index: 0 }, rtl, "rtl")).toEqual({
      type: "link",
      index: 0,
    });
    expect(stepFocus("ArrowRight", { type: "node", index: 0 }, rtl, "rtl")).toBeNull();
  });

  test("Up and Down move inside a column and stop at its ends", () => {
    const column = order.filter((at) => graph.nodes[at]!.depth === 0);
    expect(stepFocus("ArrowDown", { type: "node", index: column[0]! }, graph, "ltr")).toEqual({
      type: "node",
      index: column[1]!,
    });
    expect(stepFocus("ArrowUp", { type: "node", index: column[0]! }, graph, "ltr")).toBeNull();
  });

  test("Up and Down on a flow move between the flows that leave the same node", () => {
    const next = stepFocus("ArrowDown", { type: "link", index: 0 }, graph, "ltr");
    expect(next?.type).toBe("link");
    expect(next?.index).not.toBe(0);
  });

  test("the tooltip of a focus is anchored on the node edge or the middle of the flow", () => {
    const node = graph.nodes[0]!;
    expect(focusAnchor({ type: "node", index: 0 }, graph, "ltr")!.x).toBe(node.x1!);
    expect(focusAnchor({ type: "node", index: 0 }, lay("rtl"), "rtl")!.x).toBe(
      lay("rtl").nodes[0]!.x0!,
    );
    const ends = linkEnds(graph.links[0]!, "ltr");
    expect(focusAnchor({ type: "link", index: 0 }, graph, "ltr")!.x).toBeCloseTo(
      (ends.from + ends.to) / 2,
      6,
    );
  });
});
