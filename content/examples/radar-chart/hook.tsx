"use client";

import * as React from "react";

import {
  RadarArea,
  RadarAxis,
  RadarChart,
  RadarGrid,
  RadarLabels,
  useRadar,
} from "@/components/okui/radar-chart";

const metrics = [
  { key: "speed", label: "Speed" },
  { key: "reliability", label: "Reliability" },
  { key: "comfort", label: "Comfort" },
  { key: "safety", label: "Safety" },
  { key: "efficiency", label: "Efficiency" },
];
const data = [
  {
    label: "Sedan",
    color: "#3b82f6",
    values: { speed: 80, reliability: 70, comfort: 60, safety: 90, efficiency: 75 },
  },
  {
    label: "Hatchback",
    color: "#f59e0b",
    values: { speed: 70, reliability: 55, comfort: 75, safety: 65, efficiency: 85 },
  },
  {
    label: "Truck",
    color: "#10b981",
    values: { speed: 50, reliability: 85, comfort: 70, safety: 80, efficiency: 45 },
  },
];

// `useRadar` gives a child of the chart its data, its metrics, its size and the hovered series. This one writes the
// average of the series under the pointer or the focus in the middle of the chart.
function Readout() {
  const { data, metrics, hoveredIndex } = useRadar();
  const row = hoveredIndex === null ? null : data[hoveredIndex];
  const average = row
    ? Math.round(
        metrics.reduce((sum, metric) => sum + (row.values[metric.key] ?? 0), 0) / metrics.length,
      )
    : null;
  return (
    <text
      textAnchor="middle"
      dominantBaseline="middle"
      className="fill-foreground text-xl font-semibold tabular-nums"
    >
      {average === null ? "" : `${average}`}
    </text>
  );
}

export default function RadarChartHookExample() {
  return (
    <RadarChart data={data} metrics={metrics} size={400} aria-label="Cars compared, with a readout">
      <RadarGrid showLabels={false} />
      <RadarAxis />
      <RadarLabels />
      {data.map((item, index) => (
        <RadarArea key={item.label} index={index} />
      ))}
      <Readout />
    </RadarChart>
  );
}
