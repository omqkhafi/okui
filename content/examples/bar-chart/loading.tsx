"use client";

import * as React from "react";

import { BarChart, BarChartLoading } from "@/components/okui/bar-chart";
import { Button } from "@/components/okui/button";

const data = [
  { month: "Jan", revenue: 12000 },
  { month: "Feb", revenue: 15500 },
  { month: "Mar", revenue: 11000 },
  { month: "Apr", revenue: 18500 },
  { month: "May", revenue: 16800 },
  { month: "Jun", revenue: 21200 },
];

// While the data is on the way, `loading` shows pulsing bars with a band of light sweeping over them, and marks
// the chart busy. When it is off the real bars take their place. `BarChartLoading` is the same with no data.
export default function BarChartLoadingExample() {
  const [loading, setLoading] = React.useState(true);
  return (
    <div className="flex w-full flex-col gap-4">
      <div className="flex justify-center">
        <Button variant="secondary" size="sm" onClick={() => setLoading((was) => !was)}>
          {loading ? "Show the data" : "Load again"}
        </Button>
      </div>
      {loading ? (
        <BarChartLoading bars={data.length} aria-label="Revenue by month" />
      ) : (
        <BarChart
          data={data}
          x="month"
          series={[{ key: "revenue", label: "Revenue" }]}
          aria-label="Revenue by month"
        />
      )}
    </div>
  );
}
