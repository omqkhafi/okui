import { BarChart } from "@/components/okui/bar-chart";

const data = [
  { browser: "Chrome", users: 275 },
  { browser: "Safari", users: 200 },
  { browser: "Firefox", users: 187 },
  { browser: "Edge", users: 173 },
  { browser: "Other", users: 90 },
];

// A line across the plot at 200 (`grid.emphasis`) and a dashed band from 150 to 190 (`areas`). On horizontal
// bars they are vertical, and the value figures stay at the foot.
export default function BarChartReferencesExample() {
  return (
    <BarChart
      data={data}
      x="browser"
      series={[{ key: "users", label: "Users" }]}
      orientation="horizontal"
      grid={{ emphasis: [200] }}
      areas={[{ values: [150, 190], label: "Target range", dashed: true }]}
      cap={4}
      aria-label="Users by browser"
    />
  );
}
