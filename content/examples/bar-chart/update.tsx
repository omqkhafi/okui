"use client";

import * as React from "react";

import { BarChart } from "@/components/okui/bar-chart";
import { Button } from "@/components/okui/button";

const start = [
  { month: "Jan", revenue: 12000 },
  { month: "Feb", revenue: 15500 },
  { month: "Mar", revenue: 11000 },
  { month: "Apr", revenue: 18500 },
  { month: "May", revenue: 16800 },
  { month: "Jun", revenue: 21200 },
];

// When the data changes, the bars and the axis move together from where they were to where they go, and the
// figures count. A bar is the same bar by its category, so sorting slides the bars into their new places.
export default function BarChartUpdateExample() {
  const [rows, setRows] = React.useState(start);
  return (
    <div className="flex w-full flex-col gap-4">
      <div className="flex flex-wrap items-center justify-center gap-2">
        <Button
          variant="secondary"
          size="sm"
          onClick={() =>
            setRows((was) =>
              was.map((row) => ({ ...row, revenue: Math.round(8000 + Math.random() * 20000) })),
            )
          }
        >
          Shuffle values
        </Button>
        <Button
          variant="secondary"
          size="sm"
          onClick={() => setRows((was) => [...was].sort((a, b) => b.revenue - a.revenue))}
        >
          Sort by value
        </Button>
        <Button variant="secondary" size="sm" onClick={() => setRows(start)}>
          Reset
        </Button>
      </div>
      <BarChart
        data={rows}
        x="month"
        series={[{ key: "revenue", label: "Revenue" }]}
        valueLabels={{ position: "outside" }}
        highlight
        aria-label="Revenue by month"
      />
    </div>
  );
}
