// SPDX-License-Identifier: Apache-2.0
import { PatternTile } from "@/components/okui/chart-patterns";
import { PieChart, PieSlice } from "@/components/okui/pie-chart";

const data = [
  { label: "البناء", value: 48, fill: "url(#tile-plus)" },
  { label: "الاختبار", value: 32, fill: "url(#tile-chevron)" },
  { label: "النشر", value: 20, fill: "url(#tile-ring)" },
];

const tint = (color: string) => `color-mix(in oklab, ${color} 20%, transparent)`;

// Draw in a box of `size` by `size` and paint with `currentColor`, which `color` sets.
export default function PatternsCustomExample() {
  return (
    <PieChart data={data} size={260} padAngle={0.02} aria-label="زمن خط العمل">
      <PatternTile
        id="tile-plus"
        size={12}
        color="var(--chart-1)"
        background={tint("var(--chart-1)")}
      >
        <path d="M5.5 3h1v2.5H9v1H6.5V9h-1V6.5H3v-1h2.5z" fill="currentColor" />
      </PatternTile>
      <PatternTile
        id="tile-chevron"
        size={12}
        color="var(--chart-2)"
        background={tint("var(--chart-2)")}
      >
        <path d="M2 8l4-4 4 4" fill="none" stroke="currentColor" strokeWidth={1.5} />
      </PatternTile>
      <PatternTile
        id="tile-ring"
        size={12}
        color="var(--chart-3)"
        background={tint("var(--chart-3)")}
      >
        <circle cx={6} cy={6} r={3} fill="none" stroke="currentColor" strokeWidth={1.5} />
      </PatternTile>
      {data.map((item, index) => (
        <PieSlice index={index} key={item.label} />
      ))}
    </PieChart>
  );
}
