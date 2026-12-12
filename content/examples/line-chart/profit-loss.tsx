"use client";

import * as React from "react";

import { ChartTooltip, Grid, XAxis, YAxis } from "@/components/okui/chart";
import {
  ProfitLossLegend,
  ProfitLossLine,
  profitLossColor,
  type ProfitLossSide,
} from "@/components/okui/chart-profit-loss";
import { LineChart } from "@/components/okui/line-chart";

const days = Array.from({ length: 30 }, (_, index) => ({
  date: new Date(Date.UTC(2026, 0, 1 + index)),
  pnl: Math.round(420 * Math.sin(index / 3.1) + 190 * Math.sin(index / 1.2) + index * 6),
}));

// One line colored by the sign of its values, with a dashed line at zero. The crosshair, the dot and the row
// of the tooltip take the color of the side, and pointing at the legend brings one side forward.
export default function LineChartProfitLossExample() {
  const [hovered, setHovered] = React.useState<ProfitLossSide | null>(null);
  return (
    <div className="flex w-full flex-col gap-3">
      <LineChart data={days} aria-label="Daily profit and loss">
        <Grid highlightRowValues={[0]} highlightRowStrokeDasharray="4 4" />
        <ProfitLossLine
          dataKey="pnl"
          label="Profit and loss"
          curve="monotone"
          fadeEdges
          hovered={hovered}
        />
        <XAxis />
        <YAxis />
        <ChartTooltip
          indicatorColor={(point) => profitLossColor(Number(point.datum.pnl))}
          dotColor={(point) => profitLossColor(Number(point.datum.pnl))}
          rows={(point) => [
            {
              color: profitLossColor(Number(point.datum.pnl)),
              label: "Profit and loss",
              value: point.rows[0]?.text ?? "",
            },
          ]}
        />
      </LineChart>
      <ProfitLossLegend onHoverChange={setHovered} />
    </div>
  );
}
