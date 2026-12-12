"use client";

import * as React from "react";

import { BarChart } from "@/components/okui/bar-chart";

const data = [
  { month: "Jan", revenue: 12000, profit: 4500 },
  { month: "Feb", revenue: 15500, profit: 5200 },
  { month: "Mar", revenue: 11000, profit: 3800 },
  { month: "Apr", revenue: 18500, profit: 7100 },
  { month: "May", revenue: 16800, profit: 5400 },
  { month: "Jun", revenue: 21200, profit: 8800 },
];

// `activeIndex` and `onActiveChange` let you drive the bar under the label, to link it to another part of the page.
export default function BarChartControlledExample() {
  const [active, setActive] = React.useState<number | null>(null);
  return (
    <div className="flex flex-col gap-3">
      <BarChart
        data={data}
        x="month"
        series={[{ key: "revenue", label: "Revenue" }]}
        activeIndex={active}
        onActiveChange={setActive}
        aria-label="Revenue by month"
      />
      <p className="text-center text-sm text-muted-foreground">
        {active === null ? "Point at a bar" : data[active]?.month}
      </p>
    </div>
  );
}
