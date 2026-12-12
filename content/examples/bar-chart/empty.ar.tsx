import { BarChart } from "@/components/okui/bar-chart";

// A chart with no rows says so.
export default function BarChartEmptyExample() {
  return (
    <BarChart data={[]} x="month" series={[{ key: "revenue" }]} aria-label="الإيرادات حسب الشهر" />
  );
}
