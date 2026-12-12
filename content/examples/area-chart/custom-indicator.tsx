"use client";

import { motion, useReducedMotion, useSpring, useTransform } from "motion/react";
import * as React from "react";

import {
  ChartPortal,
  ChartTooltip,
  Grid,
  XAxis,
  useActivePoint,
  useChart,
} from "@/components/okui/chart";
import { Area, AreaChart } from "@/components/okui/area-chart";

const days = Array.from({ length: 30 }, (_, index) => ({
  date: new Date(Date.UTC(2026, 0, 1 + index)),
  visitors: Math.round(620 + 170 * Math.sin(index / 3.2) + 80 * Math.sin(index / 1.4) + index * 12),
}));

// A beam of light under the active point, which rides on springs in place of the crosshair.
function Spotlight({ seriesKey, width = 28 }: { seriesKey: string; width?: number }) {
  const { innerHeight, ready } = useChart();
  const point = useActivePoint();
  const reduced = useReducedMotion();
  const id = React.useId();
  const x = useSpring(0, { stiffness: 380, damping: 36 });
  const top = useSpring(innerHeight, { stiffness: 380, damping: 36 });
  const opacity = useSpring(0, { stiffness: 300, damping: 30 });
  const height = useTransform(top, (value) => Math.max(0, innerHeight - value));
  const shown = React.useRef(false);
  const targetX = point?.x;
  const row = point?.rows.find((entry) => entry.key === seriesKey);
  const targetY = row?.y;
  const color = row?.color ?? "var(--muted-foreground)";

  React.useEffect(() => {
    if (targetX === undefined || targetY === undefined || targetY === null) {
      shown.current = false;
      opacity.set(0);
      return;
    }
    if (shown.current && !reduced) {
      x.set(targetX);
      top.set(targetY);
    } else {
      // It appears in place in place of sliding in from the edge.
      x.jump(targetX);
      top.jump(targetY);
    }
    shown.current = true;
    opacity.set(1);
  }, [targetX, targetY, reduced, x, top, opacity]);

  if (!ready) return null;
  return (
    <ChartPortal slot="grid">
      <g aria-hidden="true" pointerEvents="none">
        <linearGradient id={id} x1="0" x2="0" y1="0" y2="1">
          <stop offset={0} style={{ stopColor: color }} stopOpacity={0.32} />
          <stop offset={1} style={{ stopColor: color }} stopOpacity={0} />
        </linearGradient>
        <motion.rect
          fill={`url(#${id})`}
          height={height}
          rx={4}
          style={{ x, y: top, opacity }}
          width={width}
          x={-width / 2}
        />
      </g>
    </ChartPortal>
  );
}

export default function AreaChartCustomIndicatorExample() {
  return (
    <AreaChart data={days} palette="default" aria-label="Visitors">
      <Grid />
      <Spotlight seriesKey="visitors" />
      <Area dataKey="visitors" fadeEdges label="Visitors" fillOpacity={0.25} />
      <XAxis />
      <ChartTooltip showCrosshair={false} />
    </AreaChart>
  );
}
