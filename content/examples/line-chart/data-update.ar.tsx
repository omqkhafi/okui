import * as React from "react";

import { Button } from "@/components/okui/button";
import { ChartTooltip, Grid, XAxis, YAxis } from "@/components/okui/chart";
import { Label } from "@/components/okui/label";
import { Line, LineChart } from "@/components/okui/line-chart";
import { Segmented, SegmentedItem } from "@/components/okui/segmented";
import { Switch } from "@/components/okui/switch";

const DAYS = 90;
const SCALE = { revenue: 24000, thousand: 1000, ten: 10 } as const;
type Dataset = keyof typeof SCALE;

// One value for each day of each dataset, 90 days ending on the same date.
const full = Array.from({ length: DAYS }, (_, index) => {
  const wave = 1 + 0.28 * Math.sin(index / 6) + 0.12 * Math.sin(index / 2.1) + index / 260;
  return {
    date: new Date(Date.UTC(2026, 0, 1 + index)),
    revenue: Math.round(SCALE.revenue * wave),
    thousand: Math.round(SCALE.thousand * wave),
    ten: Math.round(SCALE.ten * wave * 10) / 10,
  };
});

// The chart is given new data; it tweens the y scale and the line to it and does not play the entrance
// again. The grid and the labels of the axis rescale first: the old labels fade out and the new ones
// come in one after the other. The key remounts the chart, which is what the replay button does.
export default function LineChartDataUpdateExample() {
  const [range, setRange] = React.useState<string | null>("30");
  const [dataset, setDataset] = React.useState<string | null>("revenue");
  const [axis, setAxis] = React.useState(true);
  const [run, setRun] = React.useState(0);
  const data = React.useMemo(() => full.slice(-Number(range ?? 30)), [range]);
  const key = (dataset ?? "revenue") as Dataset;
  return (
    <div className="flex w-full flex-col gap-4">
      <div className="flex flex-wrap items-center gap-3">
        <Segmented value={range} onValueChange={setRange} aria-label="المدة">
          <SegmentedItem value="7">آخر 7 أيام</SegmentedItem>
          <SegmentedItem value="30">آخر 30 يومًا</SegmentedItem>
          <SegmentedItem value="90">آخر 90 يومًا</SegmentedItem>
        </Segmented>
        <Segmented value={dataset} onValueChange={setDataset} aria-label="البيانات">
          <SegmentedItem value="revenue">الإيرادات</SegmentedItem>
          <SegmentedItem value="thousand">~1,000</SegmentedItem>
          <SegmentedItem value="ten">~10</SegmentedItem>
        </Segmented>
        <Label>
          <Switch checked={axis} onCheckedChange={setAxis} />
          المحور الصادي
        </Label>
        <Button variant="secondary" size="sm" onClick={() => setRun(run + 1)}>
          إعادة التشغيل
        </Button>
      </div>
      <LineChart key={run} data={data} aria-label="الإيرادات" palette="default">
        <Grid strokeDasharray="3 5" />
        <Line dataKey={key} label="الإيرادات" strokeWidth={2.5} />
        <XAxis />
        {axis ? <YAxis /> : null}
        <ChartTooltip showDatePill />
      </LineChart>
    </div>
  );
}
