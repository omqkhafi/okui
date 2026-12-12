// SPDX-License-Identifier: Apache-2.0
import * as React from "react";

import { ChartTooltip, Grid, XAxis } from "@/components/okui/chart";
import { Band } from "@/components/okui/chart-band";
import { Line, LineChart } from "@/components/okui/line-chart";
import { Segmented, SegmentedItem } from "@/components/okui/segmented";

type FillType = "solid" | "gradient" | "pattern";

const days = Array.from({ length: 30 }, (_, index) => ({
  date: new Date(Date.UTC(2026, 0, 1 + index)),
  projected: Math.round(900 + index * 22),
  actual: Math.round(900 + index * 22 + 150 * Math.sin(index / 3.5) - index * 2),
}));

// The two edges are two series, so the band is the gap between their lines. Where the actual value falls
// below the projected one, `negativeFill` colors it.
export default function BandGapExample() {
  const [fillType, setFillType] = React.useState<FillType>("solid");
  return (
    <div className="flex w-full flex-col items-start gap-3">
      <Segmented
        aria-label="Fill type"
        value={fillType}
        onValueChange={(next) => setFillType(next as FillType)}
      >
        <SegmentedItem value="solid">Solid</SegmentedItem>
        <SegmentedItem value="gradient">Gradient</SegmentedItem>
        <SegmentedItem value="pattern">Pattern</SegmentedItem>
      </Segmented>
      <LineChart data={days} zeroBased={false} aria-label="Actual and projected">
        <Grid />
        <Band
          upperKey="actual"
          lowerKey="projected"
          label="Gap"
          fill="var(--chart-1)"
          negativeFill="var(--chart-negative, var(--color-red-500))"
          fillType={fillType}
          fillOpacity={0.25}
          strokeWidth={0}
        />
        <Line
          dataKey="projected"
          label="Projected"
          color="var(--chart-1)"
          strokeWidth={1.5}
          strokeDasharray="4 4"
        />
        <Line dataKey="actual" label="Actual" color="var(--chart-1)" />
        <XAxis />
        <ChartTooltip />
      </LineChart>
    </div>
  );
}
