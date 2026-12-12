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

// No grid: a saturated fill that melts into the base.
export default function BarChartGradientGlowExample() {
  return (
    <BarChart
      data={months}
      x="month"
      categoryFormat={name}
      series={[
        {
          key: "revenue",
          label: "الإيرادات",
          gradient: [
            "var(--color-indigo-500)",
            "color-mix(in oklab, var(--color-indigo-500) 12%, transparent)",
          ],
          outline: 1,
        },
      ]}
      grid={false}
      cap={6}
      aria-label="الإيرادات الشهرية"
    />
  );
}
