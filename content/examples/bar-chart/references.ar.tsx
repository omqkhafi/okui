import { BarChart } from "@/components/okui/bar-chart";

const data = [
  { browser: "كروم", users: 275 },
  { browser: "سفاري", users: 200 },
  { browser: "فايرفوكس", users: 187 },
  { browser: "إيدج", users: 173 },
  { browser: "أخرى", users: 90 },
];

// A line across the plot at 200 (`grid.emphasis`) and a dashed band from 150 to 190 (`areas`). On horizontal
// bars they are vertical, and the value figures stay at the foot.
export default function BarChartReferencesExample() {
  return (
    <BarChart
      data={data}
      x="browser"
      series={[{ key: "users", label: "المستخدمون" }]}
      orientation="horizontal"
      grid={{ emphasis: [200] }}
      areas={[{ values: [150, 190], label: "النطاق المستهدف", dashed: true }]}
      cap={4}
      aria-label="المستخدمون حسب المتصفح"
    />
  );
}
