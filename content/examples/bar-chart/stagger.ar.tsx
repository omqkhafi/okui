"use client";

import * as React from "react";

import { BarChart } from "@/components/okui/bar-chart";
import { Button } from "@/components/okui/button";

const data = [
  { month: "يناير", orders: 320 },
  { month: "فبراير", orders: 410 },
  { month: "مارس", orders: 285 },
  { month: "أبريل", orders: 520 },
  { month: "مايو", orders: 470 },
  { month: "يونيو", orders: 610 },
];

// `duration` is how long a bar takes to grow, and `stagger` the wait between one bar and the next, both in
// milliseconds. `stagger={0}` raises them together. The key remounts the chart, which is what Replay does.
export default function BarChartStaggerExample() {
  const [run, setRun] = React.useState(0);
  return (
    <div className="flex w-full flex-col gap-4">
      <div className="flex justify-center">
        <Button variant="secondary" size="sm" onClick={() => setRun((count) => count + 1)}>
          أعد التشغيل
        </Button>
      </div>
      <BarChart
        key={run}
        data={data}
        x="month"
        series={[{ key: "orders", label: "الطلبات" }]}
        duration={700}
        stagger={90}
        aria-label="الطلبات حسب الشهر"
      />
    </div>
  );
}
