import { BarChart } from "@/components/okui/bar-chart";

const data = [
  { month: "يناير", revenue: 12000 },
  { month: "فبراير", revenue: 15500 },
  { month: "مارس", revenue: 11000 },
  { month: "أبريل", revenue: 18500 },
  { month: "مايو", revenue: 16000 },
  { month: "يونيو", revenue: 21000 },
  { month: "يوليو", revenue: 19500 },
  { month: "أغسطس", revenue: 24000 },
];

// `variant="lollipop"` is a stem with a dot at the value. The dot already marks the value, so the dots of the tooltip stay off.
export default function BarChartLollipopExample() {
  return (
    <BarChart
      data={data}
      x="month"
      series={[{ key: "revenue", label: "الإيرادات" }]}
      variant="lollipop"
      axes={{ value: false }}
      aria-label="الإيرادات حسب الشهر"
    />
  );
}
