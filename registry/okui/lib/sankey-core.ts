// SPDX-License-Identifier: Apache-2.0

import {
  sankey,
  sankeyCenter,
  type SankeyGraph,
  type SankeyLink as D3SankeyLink,
  type SankeyNode as D3SankeyNode,
} from "d3-sankey";
import { linkHorizontal } from "d3-shape";

import type { Direction, Margin } from "@/lib/okui/chart-core";

// The maths of a Sankey chart with no DOM: the layout (d3-sankey, mirrored for an RTL page so
// the flow runs from the start edge to the end edge), the path of a link, which nodes a hover keeps
// lit, where the labels of a node sit, how the reveal is staggered, and how the keyboard moves between
// nodes and flows.

// --- Data ------------------------------------------------------------------------------------------

type SankeyNodeDatum = {
  name: string;
  /** What the node is: a `source` counts what leaves it, any other node what arrives at it. */
  category?: "source" | "landing" | "outcome" | (string & {});
  /** The color of the node: any CSS color or `chart-1` to `chart-5`. It wins over `colors` and `palette`. */
  color?: string;
  [key: string]: unknown;
};

type SankeyLinkDatum = {
  /** The index of the node the flow leaves. */
  source: number;
  /** The index of the node the flow enters. */
  target: number;
  value: number;
  [key: string]: unknown;
};

type SankeyData = {
  nodes: SankeyNodeDatum[];
  links: SankeyLinkDatum[];
};

type LaidNode = D3SankeyNode<SankeyNodeDatum, SankeyLinkDatum>;
type LaidLink = D3SankeyLink<SankeyNodeDatum, SankeyLinkDatum>;
type LaidGraph = SankeyGraph<SankeyNodeDatum, SankeyLinkDatum>;

// A link's `source` and `target` are indexes until the layout swaps them for the nodes.
type NodeOrIndex = LaidNode | number;

function nodeIndexOf(nodeOrIndex: NodeOrIndex): number | undefined {
  if (typeof nodeOrIndex === "number") return nodeOrIndex;
  return nodeOrIndex.index;
}

function nodeObjectOf(nodeOrIndex: NodeOrIndex): LaidNode | null {
  if (typeof nodeOrIndex === "number") return null;
  return nodeOrIndex;
}

// --- Margins ---------------------------------------------------------------------------------------

const DEFAULT_SANKEY_MARGIN: Margin = { top: 40, end: 180, bottom: 40, start: 180 };

/** The most of the width one side margin may take, so a narrow chart keeps room to draw in. */
const MAX_SIDE_SHARE = 0.3;

type PhysicalMargin = { top: number; right: number; bottom: number; left: number };

/**
 * The margins from the physical left and right. The start margin is the right one in an RTL chart. Each
 * side is held to 30% of the width, which a chart wider than 600 pixels with the default margins never
 * reaches.
 */
function physicalMargin(margin: Margin, width: number, dir: Direction): PhysicalMargin {
  const cap = Math.max(0, width * MAX_SIDE_SHARE);
  const start = Math.min(margin.start, cap);
  const end = Math.min(margin.end, cap);
  return {
    top: margin.top,
    bottom: margin.bottom,
    left: dir === "rtl" ? end : start,
    right: dir === "rtl" ? start : end,
  };
}

// --- Layout ----------------------------------------------------------------------------------------

type LayoutInput = {
  data: SankeyData;
  innerWidth: number;
  innerHeight: number;
  nodeWidth: number;
  nodePadding: number;
  dir: Direction;
};

/**
 * The layout of the graph in a box `innerWidth` by `innerHeight`: d3-sankey with its center alignment.
 * It lays columns out from the left, so in an RTL chart every node is mirrored after, and the first
 * column sits at the right. A graph d3-sankey refuses (a link that goes round in a circle) gives `null`.
 */
function layoutSankey({
  data,
  innerWidth,
  innerHeight,
  nodeWidth,
  nodePadding,
  dir,
}: LayoutInput): LaidGraph | null {
  if (data.nodes.length === 0) return null;
  const generator = sankey<SankeyNodeDatum, SankeyLinkDatum>()
    .nodeWidth(nodeWidth)
    .nodePadding(nodePadding)
    .nodeAlign(sankeyCenter)
    .extent([
      [0, 0],
      [Math.max(1, innerWidth), Math.max(1, innerHeight)],
    ]);
  const cloned = {
    nodes: data.nodes.map((node) => ({ ...node })),
    links: data.links.map((link) => ({ ...link })),
  };
  let graph: LaidGraph;
  try {
    graph = generator(cloned);
  } catch {
    return null;
  }
  if (dir === "rtl") {
    const mirror = Math.max(1, innerWidth);
    for (const node of graph.nodes) {
      const left = node.x0 ?? 0;
      const right = node.x1 ?? 0;
      node.x0 = mirror - right;
      node.x1 = mirror - left;
    }
  }
  return graph;
}

const linkCurve = linkHorizontal<LaidLink, [number, number]>()
  .source((link) => {
    const node = link.source as LaidNode;
    return [node.x1 ?? 0, link.y0 ?? 0] as [number, number];
  })
  .target((link) => {
    const node = link.target as LaidNode;
    return [node.x0 ?? 0, link.y1 ?? 0] as [number, number];
  });

// The same curve for a mirrored layout: it leaves the source on its left edge and enters the target on
// its right one.
const linkCurveMirrored = linkHorizontal<LaidLink, [number, number]>()
  .source((link) => {
    const node = link.source as LaidNode;
    return [node.x0 ?? 0, link.y0 ?? 0] as [number, number];
  })
  .target((link) => {
    const node = link.target as LaidNode;
    return [node.x1 ?? 0, link.y1 ?? 0] as [number, number];
  });

/** The path of a link, from the edge of its source to the edge of its target, in the direction of the page. */
function linkPathOf(link: LaidLink, dir: Direction): string {
  try {
    return (dir === "rtl" ? linkCurveMirrored : linkCurve)(link) ?? "";
  } catch {
    return "";
  }
}

/** Where a link leaves its source and where it enters its target, along the physical x axis. */
function linkEnds(link: LaidLink, dir: Direction): { from: number; to: number } {
  const source = link.source as LaidNode;
  const target = link.target as LaidNode;
  return dir === "rtl"
    ? { from: source.x0 ?? 0, to: target.x1 ?? 0 }
    : { from: source.x1 ?? 0, to: target.x0 ?? 0 };
}

// --- Hover -----------------------------------------------------------------------------------------

/** Whether a node stays lit while a node or a link is hovered: the node itself, or one a link joins it to. */
function isNodeConnected(
  nodeIndex: number,
  hoveredNode: number | null,
  hoveredLink: number | null,
  links: readonly LaidLink[],
): boolean {
  if (hoveredNode !== null) {
    if (hoveredNode === nodeIndex) return true;
    return links.some((link) => {
      const sourceIndex = nodeIndexOf(link.source as NodeOrIndex);
      const targetIndex = nodeIndexOf(link.target as NodeOrIndex);
      return (
        (sourceIndex === hoveredNode && targetIndex === nodeIndex) ||
        (targetIndex === hoveredNode && sourceIndex === nodeIndex)
      );
    });
  }
  if (hoveredLink !== null) {
    const link = links[hoveredLink];
    if (!link) return false;
    return (
      nodeIndexOf(link.source as NodeOrIndex) === nodeIndex ||
      nodeIndexOf(link.target as NodeOrIndex) === nodeIndex
    );
  }
  return false;
}

/** The figure written under a node's name: what leaves a source, and what arrives at any other node. */
function nodeDisplayValue(node: LaidNode, index: number, links: readonly LaidLink[]): number {
  let total = 0;
  for (const link of links) {
    const sourceIndex = nodeIndexOf(link.source as NodeOrIndex);
    const targetIndex = nodeIndexOf(link.target as NodeOrIndex);
    if (node.category === "source" && sourceIndex === index) total += link.value;
    else if (node.category !== "source" && targetIndex === index) total += link.value;
  }
  return total;
}

// --- Labels ----------------------------------------------------------------------------------------

type SankeyLabelOrientation = "horizontal" | "vertical";

type TextAnchor = "start" | "middle" | "end";

type NodeLabelLayout = {
  x: number;
  y: number;
  /** Which way the text runs from its point, along the physical x axis. */
  textAnchor: TextAnchor;
  dy: string;
  textLocalX: number;
  rotate: number;
  initialX: number;
  initialY: number;
};

const LABEL_OFFSET = 12;
const VALUE_LABEL_GAP = 16;

/**
 * Where the name and the figure of a node are written. A label sits outside its node, on the side of
 * the middle the node is on: left of the nodes in the left half and right of those in the right half.
 * A vertical label is turned a quarter round, to read along the edge of the node.
 */
function nodeLabelLayouts({
  labelOrientation,
  isLeftSide,
  x,
  y,
  width,
  height,
  showValueLabels,
}: {
  labelOrientation: SankeyLabelOrientation;
  isLeftSide: boolean;
  x: number;
  y: number;
  width: number;
  height: number;
  showValueLabels: boolean;
}): { name: NodeLabelLayout; value: NodeLabelLayout | null } {
  const centerY = y + height / 2;
  const initialX = isLeftSide ? x + 8 : x + width - 8;

  if (labelOrientation === "horizontal") {
    const labelX = isLeftSide ? x - LABEL_OFFSET : x + width + LABEL_OFFSET;
    const textAnchor: TextAnchor = isLeftSide ? "end" : "start";

    return {
      name: {
        x: labelX,
        y: centerY,
        textAnchor,
        dy: "0.35em",
        textLocalX: 0,
        rotate: 0,
        initialX,
        initialY: centerY,
      },
      value: showValueLabels
        ? {
            x: labelX,
            y: centerY + VALUE_LABEL_GAP,
            textAnchor,
            dy: "0.35em",
            textLocalX: 0,
            rotate: 0,
            initialX,
            initialY: centerY + VALUE_LABEL_GAP,
          }
        : null,
    };
  }

  const labelX = isLeftSide ? x - LABEL_OFFSET : x + width + LABEL_OFFSET;
  const rotate = isLeftSide ? -90 : 90;
  const halfGap = VALUE_LABEL_GAP / 2;
  let nameLocalX = 0;
  if (showValueLabels) {
    nameLocalX = isLeftSide ? halfGap : -halfGap;
  }
  const valueLocalX = isLeftSide ? -halfGap : halfGap;

  return {
    name: {
      x: labelX,
      y: centerY,
      textAnchor: "middle",
      dy: "0.35em",
      textLocalX: nameLocalX,
      rotate,
      initialX,
      initialY: centerY,
    },
    value: showValueLabels
      ? {
          x: labelX,
          y: centerY,
          textAnchor: "middle",
          dy: "0.35em",
          textLocalX: valueLocalX,
          rotate,
          initialX,
          initialY: centerY,
        }
      : null,
  };
}

/**
 * The `text-anchor` that puts a text on the physical side of its point that `textAnchor` names. An SVG
 * anchor is relative to the direction of its text, so an RTL text turns `start` and `end` round.
 */
function physicalAnchor(textAnchor: TextAnchor, dir: Direction): TextAnchor {
  if (dir !== "rtl" || textAnchor === "middle") return textAnchor;
  return textAnchor === "start" ? "end" : "start";
}

// --- Reveal ----------------------------------------------------------------------------------------

/** The delays, in seconds, of the reveal of one node: the bar, its name and its figure. */
function nodeDelays(index: number, total: number, animationDuration: number) {
  const nodeAnimDuration = animationDuration * 0.6;
  const stagger = ((index / total) * nodeAnimDuration * 0.4) / 1000;
  const name = stagger + (nodeAnimDuration * 0.6 * 0.3) / 1000;
  return { node: stagger, name, value: name + 0.06 };
}

/** The delay, in seconds, before a link starts to grow: they run in the last 80% of the duration, from 20%. */
function linkDelay(index: number, total: number, animationDuration: number): number {
  const start = animationDuration * 0.2;
  const run = animationDuration * 0.8;
  return (start + (index / total) * run * 0.4) / 1000;
}

// --- Keyboard --------------------------------------------------------------------------------------

type SankeyFocus = { type: "node"; index: number } | { type: "link"; index: number };

/** The indexes of the nodes in reading order: column by column from the start edge, top to bottom. */
function nodeOrder(nodes: readonly LaidNode[]): number[] {
  return nodes
    .map((node, index) => ({ node, index }))
    .sort(
      (a, b) => (a.node.depth ?? 0) - (b.node.depth ?? 0) || (a.node.y0 ?? 0) - (b.node.y0 ?? 0),
    )
    .map((entry) => entry.index);
}

function biggest(links: readonly LaidLink[], graphLinks: readonly LaidLink[]): number | null {
  let best: LaidLink | null = null;
  for (const link of links) {
    if (!best || link.value > best.value) best = link;
  }
  return best ? graphLinks.indexOf(best) : null;
}

/**
 * Where a key moves the focus, or `null` when it moves nowhere. On a node: Up and Down go to the
 * node above and below in its column, the arrow along the flow goes to its biggest outgoing flow, the
 * arrow against it to its biggest incoming one. On a flow: Up and Down go to the flows beside it that
 * leave the same node, and the arrows go to the node it enters or leaves. Home and End go to the
 * first and last node. The arrow along the flow is the right one in an LTR page and the left one in an RTL page.
 */
function stepFocus(
  key: string,
  focus: SankeyFocus | null,
  graph: LaidGraph,
  dir: Direction,
): SankeyFocus | null {
  const order = nodeOrder(graph.nodes);
  if (order.length === 0) return null;
  if (key === "Home") return { type: "node", index: order[0]! };
  if (key === "End") return { type: "node", index: order[order.length - 1]! };
  const forward = dir === "rtl" ? "ArrowLeft" : "ArrowRight";
  const backward = dir === "rtl" ? "ArrowRight" : "ArrowLeft";
  if (key !== "ArrowUp" && key !== "ArrowDown" && key !== forward && key !== backward) return null;
  if (!focus) return { type: "node", index: order[0]! };

  if (focus.type === "node") {
    const node = graph.nodes[focus.index];
    if (!node) return { type: "node", index: order[0]! };
    if (key === "ArrowUp" || key === "ArrowDown") {
      const column = order.filter((at) => graph.nodes[at]!.depth === node.depth);
      const at = column.indexOf(focus.index);
      const next = column[at + (key === "ArrowDown" ? 1 : -1)];
      return next === undefined ? null : { type: "node", index: next };
    }
    const links = key === forward ? (node.sourceLinks ?? []) : (node.targetLinks ?? []);
    const link = biggest(links, graph.links);
    return link === null ? null : { type: "link", index: link };
  }

  const link = graph.links[focus.index];
  if (!link) return { type: "node", index: order[0]! };
  if (key === "ArrowUp" || key === "ArrowDown") {
    const siblings = [...((link.source as LaidNode).sourceLinks ?? [])].sort(
      (a, b) => (a.y0 ?? 0) - (b.y0 ?? 0),
    );
    const at = siblings.indexOf(link);
    const next = siblings[at + (key === "ArrowDown" ? 1 : -1)];
    return next ? { type: "link", index: graph.links.indexOf(next) } : null;
  }
  const node = nodeObjectOf((key === forward ? link.target : link.source) as NodeOrIndex);
  return node?.index === undefined ? null : { type: "node", index: node.index };
}

/** Where a tooltip for the focused node or flow is anchored, in the box of the chart. */
function focusAnchor(
  focus: SankeyFocus,
  graph: LaidGraph,
  dir: Direction,
): { x: number; y: number } | null {
  if (focus.type === "node") {
    const node = graph.nodes[focus.index];
    if (!node) return null;
    return {
      x: dir === "rtl" ? (node.x0 ?? 0) : (node.x1 ?? 0),
      y: ((node.y0 ?? 0) + (node.y1 ?? 0)) / 2,
    };
  }
  const link = graph.links[focus.index];
  if (!link) return null;
  const { from, to } = linkEnds(link, dir);
  return { x: (from + to) / 2, y: ((link.y0 ?? 0) + (link.y1 ?? 0)) / 2 };
}

export {
  DEFAULT_SANKEY_MARGIN,
  focusAnchor,
  isNodeConnected,
  layoutSankey,
  linkDelay,
  linkEnds,
  linkPathOf,
  nodeDelays,
  nodeDisplayValue,
  nodeIndexOf,
  nodeLabelLayouts,
  nodeObjectOf,
  nodeOrder,
  physicalAnchor,
  physicalMargin,
  stepFocus,
};
export type {
  LaidGraph,
  LaidLink,
  LaidNode,
  NodeLabelLayout,
  NodeOrIndex,
  PhysicalMargin,
  SankeyData,
  SankeyFocus,
  SankeyLabelOrientation,
  SankeyLinkDatum,
  SankeyNodeDatum,
  TextAnchor,
};
