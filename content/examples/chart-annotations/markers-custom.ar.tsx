// SPDX-License-Identifier: Apache-2.0
"use client";

import * as React from "react";

import { Area, AreaChart } from "@/components/okui/area-chart";
import {
  ChartPortal,
  ChartTooltip,
  Grid,
  XAxis,
  useActivePoint,
  useChart,
} from "@/components/okui/chart";

const days = Array.from({ length: 30 }, (_, index) => ({
  date: new Date(Date.UTC(2026, 0, 1 + index)),
  visits: Math.round(1200 + 260 * Math.sin(index / 4) + index * 18),
}));

const markers = [
  { date: new Date(Date.UTC(2026, 0, 9)), title: "نشر" },
  { date: new Date(Date.UTC(2026, 0, 21)), title: "تغيير الأسعار" },
];

// A marker layer of your own: a diamond above the plot with a dashed line down to the axis.
function DiamondMarkers({ items }: { items: typeof markers }) {
  const { xValues, positions, innerHeight, ready, revealed, registerNotes } = useChart();
  const active = useActivePoint();
  const id = React.useId();
  const rows = React.useMemo(
    () =>
      items.map((item) =>
        xValues.findIndex((x) => x instanceof Date && x.getTime() === item.date.getTime()),
      ),
    [items, xValues],
  );
  // A note on a row is listed in the tooltip and read out with the point.
  React.useEffect(() => {
    registerNotes(
      id,
      items.flatMap((item, i) =>
        rows[i]! < 0 ? [] : [{ index: rows[i]!, note: { title: item.title } }],
      ),
    );
    return () => registerNotes(id, null);
  }, [registerNotes, id, items, rows]);
  if (!ready) return null;
  return (
    <ChartPortal slot="overlay">
      <g
        aria-hidden="true"
        pointerEvents="none"
        opacity={revealed ? 1 : 0}
        className="transition-opacity duration-300 motion-reduce:transition-none"
      >
        {items.map((item, i) => {
          const x = positions[rows[i]!];
          if (x === undefined) return null;
          return (
            <g key={item.title} transform={`translate(${x} 0)`}>
              <line
                y1={-4}
                y2={innerHeight}
                stroke="var(--border-strong)"
                strokeDasharray="4 4"
                strokeOpacity={active?.index === rows[i] ? 1 : 0.6}
              />
              <rect
                x={-4}
                y={-4}
                width={8}
                height={8}
                transform="translate(0 -12) rotate(45)"
                fill="var(--muted-foreground)"
              />
            </g>
          );
        })}
      </g>
    </ChartPortal>
  );
}

// The top margin makes room for the diamonds above the plot.
export default function ChartMarkersCustomExample() {
  return (
    <AreaChart data={days} margin={{ top: 24 }} aria-label="حركة الزيارات">
      <Grid />
      <Area dataKey="visits" label="الزيارات" />
      <DiamondMarkers items={markers} />
      <XAxis />
      <ChartTooltip />
    </AreaChart>
  );
}
