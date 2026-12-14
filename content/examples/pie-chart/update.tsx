"use client";

import * as React from "react";

import { Button } from "@/components/okui/button";
import { PieCenter, PieChart, PieSlice } from "@/components/okui/pie-chart";

const quarters = {
  q1: [
    { label: "Direct", value: 320 },
    { label: "Organic", value: 280 },
    { label: "Referral", value: 190 },
    { label: "Social", value: 140 },
  ],
  q2: [
    { label: "Direct", value: 260 },
    { label: "Organic", value: 410 },
    { label: "Referral", value: 150 },
    { label: "Social", value: 220 },
  ],
} as const;

// New rows move the slices to their new angles and the figure in the centre rolls to the new total. The enter
// animation does not play again.
export default function PieChartUpdateExample() {
  const [quarter, setQuarter] = React.useState<keyof typeof quarters>("q1");
  const data = React.useMemo(() => [...quarters[quarter]], [quarter]);
  return (
    <div className="flex flex-col items-center gap-4">
      <div className="flex gap-2">
        <Button
          size="sm"
          variant={quarter === "q1" ? "default" : "secondary"}
          onClick={() => setQuarter("q1")}
        >
          Q1
        </Button>
        <Button
          size="sm"
          variant={quarter === "q2" ? "default" : "secondary"}
          onClick={() => setQuarter("q2")}
        >
          Q2
        </Button>
      </div>
      <PieChart
        data={data}
        size={260}
        innerRadius={80}
        padAngle={0.02}
        aria-label="Traffic by source"
      >
        {data.map((item, index) => (
          <PieSlice index={index} key={item.label} />
        ))}
        <PieCenter defaultLabel="Total" />
      </PieChart>
    </div>
  );
}
