import * as React from "react";

import { ChartTooltip, Grid, XAxis, YAxis } from "@/components/okui/chart";
import { Line, LineChart } from "@/components/okui/line-chart";
import { Segmented, SegmentedItem } from "@/components/okui/segmented";

const days = Array.from({ length: 30 }, (_, index) => ({
  date: new Date(Date.UTC(2026, 0, 1 + index)),
  revenue: Math.round(21000 + 5200 * Math.sin(index / 4) + index * 360),
}));

// One chart, one `status`. While it loads it shows a wave that pulses, or a band of light that sweeps across it,
// and a label. When the data arrives the label drifts down, blurs and fades, the y scale settles, and the line
// is revealed from the start edge. The chart can be used only when it is ready.
export default function LineChartLoadingExample() {
  const [status, setStatus] = React.useState<string | null>("loading");
  const [style, setStyle] = React.useState<string | null>("pulse");
  return (
    <div className="flex w-full flex-col gap-4">
      <div className="flex flex-wrap items-center gap-3">
        <Segmented value={status} onValueChange={setStatus} aria-label="الحالة">
          <SegmentedItem value="loading">جارٍ التحميل</SegmentedItem>
          <SegmentedItem value="ready">جاهز</SegmentedItem>
        </Segmented>
        <Segmented value={style} onValueChange={setStyle} aria-label="النمط">
          <SegmentedItem value="pulse">نبض</SegmentedItem>
          <SegmentedItem value="sweep">مسح</SegmentedItem>
        </Segmented>
      </div>
      <LineChart
        data={days}
        status={status === "ready" ? "ready" : "loading"}
        loadingStyle={style === "sweep" ? "sweep" : "pulse"}
        loadingLabel="جارٍ تحميل الإيرادات…"
        aria-label="الإيرادات"
        palette="default"
      >
        <Grid strokeDasharray="3 5" />
        <Line dataKey="revenue" label="الإيرادات" fadeEdges />
        <XAxis />
        <YAxis />
        <ChartTooltip showDatePill />
      </LineChart>
    </div>
  );
}
