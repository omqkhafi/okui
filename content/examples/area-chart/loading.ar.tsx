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

// `status="loading"` shows a placeholder in place of the data, and `loadingStyle` picks how it
// moves. Going back to `ready` plays the entrance again.
export default function AreaChartLoadingExample() {
  const [status, setStatus] = React.useState<"loading" | "ready">("loading");
  const [style, setStyle] = React.useState<"pulse" | "sweep">("pulse");
  return (
    <div className="flex w-full flex-col gap-4">
      <div className="flex flex-wrap gap-2">
        <Button
          variant={status === "loading" ? "default" : "secondary"}
          size="sm"
          onClick={() => setStatus("loading")}
        >
          تحميل
        </Button>
        <Button
          variant={status === "ready" ? "default" : "secondary"}
          size="sm"
          onClick={() => setStatus("ready")}
        >
          جاهز
        </Button>
      </div>
      <div className="flex flex-wrap gap-2">
        <Button
          variant={style === "pulse" ? "default" : "secondary"}
          size="sm"
          onClick={() => setStyle("pulse")}
        >
          نبض
        </Button>
        <Button
          variant={style === "sweep" ? "default" : "secondary"}
          size="sm"
          onClick={() => setStyle("sweep")}
        >
          مسح
        </Button>
      </div>
      <AreaChart
        data={days}
        status={status}
        loadingLabel="جارٍ تحميل الإيرادات…"
        aria-label="الإيرادات"
      >
        <Grid />
        <Area
          dataKey="organic"
          label="الإيرادات"
          fadeEdges
          fillOpacity={0.35}
          loadingStyle={style}
        />
        <XAxis />
        <YAxis />
        <ChartTooltip />
      </AreaChart>
    </div>
  );
}
