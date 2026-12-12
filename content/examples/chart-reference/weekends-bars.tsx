// SPDX-License-Identifier: Apache-2.0
import { BarChart } from "@/components/okui/bar-chart";

// Twenty-one days from Thursday the 1st of October 2026.
const issues = [8, 14, 11, 6, 7, 9, 14, 10, 13, 13, 5, 8, 9, 14, 12, 12, 14, 3, 8, 11, 13];
const data = issues.map((count, index) => ({
  day: new Date(Date.UTC(2026, 9, 1 + index)),
  issues: count,
}));

// A bar chart takes its weekends and its due date as props. Its weekend is Saturday and Sunday unless
// `days` says otherwise, and `utc` reads the dates as UTC.
export default function WeekendsBarsExample() {
  return (
    <BarChart
      data={data}
      x="day"
      series={[{ key: "issues", label: "Issues" }]}
      weekends={{ utc: true }}
      deadline={{ date: new Date(Date.UTC(2026, 9, 15)), label: "Due", utc: true }}
      categoryFormat={(value) =>
        (value as Date).toLocaleDateString("en", {
          month: "short",
          day: "numeric",
          timeZone: "UTC",
        })
      }
      axes={{ value: false, maxLabels: 7 }}
      cap={2}
      aria-label="Issues opened each day"
    />
  );
}
