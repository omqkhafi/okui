import { BarChart } from "@/components/okui/bar-chart";

const months = [
  ["2026-01", 4200, 2.1],
  ["2026-02", 5100, 2.6],
  ["2026-03", 4700, 2.4],
  ["2026-04", 6300, 3.2],
  ["2026-05", 5800, 2.9],
  ["2026-06", 7200, 3.6],
].map(([month, visitors, rate]) => ({
  month: new Date(`${month}-01T00:00:00Z`),
  visitors: visitors as number,
  rate: rate as number,
}));
const monthName = new Intl.DateTimeFormat("en-US", { month: "short", timeZone: "UTC" });
const name = (value: unknown) => monthName.format(value as Date);

// Two series on their own scales: visitors on the start axis, the conversion rate on the end one.
export default function BarChartDualAxisExample() {
  return (
    <BarChart
      data={months}
      x="month"
      categoryFormat={name}
      series={[
        { key: "visitors", label: "Visitors" },
        { key: "rate", label: "Conversion rate", yAxisId: "end" },
      ]}
      axisFormat={(value) => value.toLocaleString("en-US")}
      aria-label="Visitors and conversion rate"
    />
  );
}
