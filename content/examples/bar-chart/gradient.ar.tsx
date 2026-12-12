import { BarChart } from "@/components/okui/bar-chart";

const months = [
  ["2026-01", 4200, 3100],
  ["2026-02", 5100, 3900],
  ["2026-03", 4700, 4300],
  ["2026-04", 6300, 4800],
  ["2026-05", 5800, 5200],
  ["2026-06", 7200, 5600],
].map(([month, revenue, previous]) => ({
  month: new Date(`${month}-01T00:00:00Z`),
  revenue: revenue as number,
  previous: previous as number,
}));
const monthName = new Intl.DateTimeFormat("ar", { month: "short", timeZone: "UTC" });
const name = (value: unknown) => monthName.format(value as Date);

// Each bar ramps from the value end to the base, with an outline in the color of the first stop.
export default function BarChartGradientExample() {
  return (
    <BarChart
      data={months}
      x="month"
      categoryFormat={name}
      series={[
        {
          key: "revenue",
          label: "الإيرادات",
          gradient: ["hsl(217, 91%, 60%)", "hsl(280, 87%, 65%)"],
          outline: 1,
        },
      ]}
      cap={4}
      aria-label="الإيرادات الشهرية"
    />
  );
}
