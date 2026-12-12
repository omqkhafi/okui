// SPDX-License-Identifier: Apache-2.0
import {
  ChartAnchor,
  ChartPortal,
  Grid,
  XAxis,
  useActivePoint,
  useChart,
} from "@/components/okui/chart";
import { Line, LineChart } from "@/components/okui/line-chart";

const days = Array.from({ length: 30 }, (_, index) => ({
  date: new Date(Date.UTC(2026, 0, 1 + index)),
  visits: Math.round(1200 + 260 * Math.sin(index / 4) + index * 18),
}));

// The active point changes with the pointer and the keyboard, so it has a hook of its own.
function HoverIndicator() {
  const { innerHeight, box, inline } = useChart();
  const point = useActivePoint();
  if (!point) return null;
  return (
    <ChartPortal slot="html">
      <span
        aria-hidden="true"
        className="absolute w-px bg-foreground"
        style={{ insetInlineStart: inline(point.x), top: box.y, height: innerHeight }}
      />
      <ChartAnchor inline={inline(point.x)} top={box.y} align="center">
        <span
          aria-hidden="true"
          className="rounded-(--ok-radius-badge) bg-foreground px-2 py-1 text-xs whitespace-nowrap text-background tabular-nums"
        >
          {point.label} · {point.rows[0]?.text}
        </span>
      </ChartAnchor>
    </ChartPortal>
  );
}

export default function UseChartHoverExample() {
  return (
    <LineChart data={days} aria-label="حركة الزيارات">
      <Grid />
      <Line dataKey="visits" label="الزيارات" />
      <HoverIndicator />
      <XAxis />
    </LineChart>
  );
}
