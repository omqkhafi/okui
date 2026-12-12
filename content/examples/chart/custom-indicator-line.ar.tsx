// SPDX-License-Identifier: Apache-2.0
import * as React from "react";

import {
  ChartPortal,
  ChartTooltip,
  Grid,
  XAxis,
  useActivePoint,
  useChart,
} from "@/components/okui/chart";
import { Line, LineChart } from "@/components/okui/line-chart";

const days = Array.from({ length: 30 }, (_, index) => ({
  date: new Date(Date.UTC(2026, 0, 1 + index)),
  users: Math.round(1400 + 300 * Math.sin(index / 4) + index * 22),
  pageviews: Math.round(3100 + 520 * Math.sin(index / 5 + 1) + index * 40),
}));

// A short line for each series rises from the baseline to the active point.
function RisingMarks() {
  const { series, innerHeight } = useChart();
  const point = useActivePoint();
  // The marks fall back where they were when the pointer leaves.
  const [last, setLast] = React.useState(0);
  if (point && point.x !== last) setLast(point.x);
  const x = point?.x ?? last;
  return (
    <ChartPortal slot="overlay">
      <g aria-hidden="true">
        {series.map((entry) => {
          const y = point?.rows.find((row) => row.key === entry.dataKey)?.y;
          return (
            <rect
              key={entry.dataKey}
              x={-12}
              y={-2}
              width={24}
              height={4}
              rx={2}
              fill={entry.color}
              className="transition-[transform,opacity] duration-300 ease-out motion-reduce:transition-none"
              style={{
                transform: `translate(${x}px, ${y ?? innerHeight}px)`,
                opacity: point ? 1 : 0,
              }}
            />
          );
        })}
      </g>
    </ChartPortal>
  );
}

export default function CustomIndicatorLineExample() {
  return (
    <LineChart data={days} aria-label="المستخدمون ومشاهدات الصفحات">
      <Grid />
      <Line dataKey="users" label="المستخدمون" />
      <Line dataKey="pageviews" label="مشاهدات الصفحات" />
      <RisingMarks />
      <XAxis />
      <ChartTooltip showCrosshair={false} showDots={false} />
    </LineChart>
  );
}
