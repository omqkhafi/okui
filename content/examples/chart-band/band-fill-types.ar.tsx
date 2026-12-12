// SPDX-License-Identifier: Apache-2.0
import * as React from "react";

import { ChartTooltip, Grid, XAxis } from "@/components/okui/chart";
import { Band } from "@/components/okui/chart-band";
import { Line, LineChart } from "@/components/okui/line-chart";
import { Segmented, SegmentedItem } from "@/components/okui/segmented";

type FillType = "solid" | "gradient" | "pattern";

const days = Array.from({ length: 30 }, (_, index) => {
  const value = Math.round(140 + index * 2 + 12 * Math.sin(index / 2.6));
  return {
    date: new Date(Date.UTC(2026, 0, 1 + index)),
    value,
    valueUpper: Math.round(value + 17 + 4 * Math.sin(index / 1.7)),
    valueLower: Math.round(value - 17 - 4 * Math.cos(index / 1.9)),
  };
});

// `fillType` switches between a flat fill, a gradient from the upper edge to the lower, and a pattern.
export default function BandFillTypesExample() {
  const [fillType, setFillType] = React.useState<FillType>("gradient");
  return (
    <div className="flex w-full flex-col items-start gap-3">
      <Segmented
        aria-label="نوع التعبئة"
        value={fillType}
        onValueChange={(next) => setFillType(next as FillType)}
      >
        <SegmentedItem value="solid">مصمتة</SegmentedItem>
        <SegmentedItem value="gradient">متدرجة</SegmentedItem>
        <SegmentedItem value="pattern">منقوشة</SegmentedItem>
      </Segmented>
      <LineChart data={days} aria-label="الزيارات">
        <Grid />
        <Band
          upperKey="valueUpper"
          lowerKey="valueLower"
          label="النطاق"
          fill="var(--chart-1)"
          fillType={fillType}
          fillOpacity={0.4}
          pattern="diagonal-up"
          patternOpacity={0.6}
          strokeOpacity={0.5}
        />
        <Line dataKey="value" label="الزيارات" />
        <XAxis />
        <ChartTooltip />
      </LineChart>
    </div>
  );
}
