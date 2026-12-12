import { useState } from "react";

import {
  ChartLegend,
  ChartLegendItem,
  ChartLegendLabel,
  ChartLegendMarker,
  ChartLegendValue,
} from "@/components/okui/chart-legend";
import {
  buildArcs,
  SunburstCenter,
  SunburstChart,
  SunburstHint,
  SunburstLabels,
  SunburstSegment,
  type SunburstNode,
} from "@/components/okui/sunburst-chart";
import { resolveColor } from "@/lib/okui/chart-core";

const data: SunburstNode = {
  name: "Revenue",
  children: [
    {
      name: "Product",
      children: [
        { name: "Enterprise", value: 198 },
        { name: "Pro", value: 145 },
        { name: "Starter", value: 95 },
      ],
    },
    {
      name: "Services",
      children: [
        { name: "Consulting", value: 160 },
        { name: "Support", value: 90 },
        { name: "Training", value: 55 },
      ],
    },
    {
      name: "Partners",
      children: [
        { name: "Referrals", value: 120 },
        { name: "Affiliates", value: 75 },
      ],
    },
  ],
};

// The legend lists the parts of the focused node, and shares its hover with the chart.
export default function SunburstChartLegendExample() {
  const { arcs, focusById } = buildArcs(data);
  const [focusId, setFocusId] = useState(data.name);
  const [hovered, setHovered] = useState<number | null>(null);

  const parts = arcs.filter((arc) => arc.parentId === focusId);
  const items = parts.map((arc) => ({
    label: arc.name,
    value: arc.value,
    maxValue: parts.reduce((sum, part) => sum + part.value, 0),
    color: resolveColor(arc.color, arc.categoryIndex),
  }));
  const inLegend = parts.findIndex((arc) => arc.arcIndex === hovered);

  return (
    <div className="flex w-full min-w-0 flex-col items-center justify-center gap-8 lg:flex-row lg:gap-12">
      <SunburstChart
        data={data}
        size={340}
        focusId={focusId}
        onFocusChange={setFocusId}
        hoveredIndex={hovered}
        onHoverChange={setHovered}
      >
        {arcs.map((arc) => (
          <SunburstSegment index={arc.arcIndex} key={arc.id} />
        ))}
        <SunburstCenter />
        <SunburstLabels />
        <SunburstHint />
      </SunburstChart>
      <ChartLegend
        className="w-full max-w-60"
        items={items}
        title={focusById.get(focusId)?.name ?? "Parts"}
        hoveredIndex={inLegend < 0 ? null : inLegend}
        onHoverChange={(index) =>
          setHovered(index === null ? null : (parts[index]?.arcIndex ?? null))
        }
      >
        <ChartLegendItem className="flex items-center gap-3">
          <ChartLegendMarker />
          <ChartLegendLabel className="flex-1 text-sm" />
          <ChartLegendValue showPercentage />
        </ChartLegendItem>
      </ChartLegend>
    </div>
  );
}
