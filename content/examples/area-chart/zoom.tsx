import * as React from "react";

import { Area, AreaChart } from "@/components/okui/area-chart";
import { Button } from "@/components/okui/button";
import { ChartTooltip, Grid, XAxis, YAxis } from "@/components/okui/chart";

const days = Array.from({ length: 30 }, (_, index) => ({
  date: new Date(Date.UTC(2026, 0, 1 + index)),
  organic: Math.round(620 + 140 * Math.sin(index / 4) + index * 9),
  paid: Math.round(380 + 90 * Math.sin(index / 3 + 1) + index * 5),
  referral: Math.round(210 + 50 * Math.sin(index / 5 + 2) + index * 3),
}));

// `selectable` lets a range be dragged out, or moved with Shift and the arrow keys. The range sets
// `xDomain`, so the chart zooms into it and the value axis follows.
export default function AreaChartZoomExample() {
  const [domain, setDomain] = React.useState<[Date, Date] | undefined>();
  return (
    <div className="flex w-full flex-col gap-3">
      <AreaChart
        data={days}
        xDomain={domain}
        selectable
        onSelectionChange={(range) => {
          if (range) setDomain([days[range.from]!.date, days[range.to]!.date]);
        }}
        aria-label="Traffic by source"
      >
        <Grid />
        <Area dataKey="organic" label="Organic" />
        <XAxis />
        <YAxis />
        <ChartTooltip />
      </AreaChart>
      <div className="flex items-center gap-3">
        <Button
          variant="secondary"
          size="sm"
          disabled={!domain}
          onClick={() => setDomain(undefined)}
        >
          Show everything
        </Button>
        <p className="text-sm text-muted-foreground">Drag across the chart to zoom into a range.</p>
      </div>
    </div>
  );
}
