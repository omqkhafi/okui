import { BarChart } from "@/components/okui/bar-chart";

const days = Array.from({ length: 30 }, (_, index) => ({
  date: new Date(Date.UTC(2026, 0, 1 + index)),
  visitors: Math.round(620 + 170 * Math.sin(index / 3.2) + 80 * Math.sin(index / 1.4) + index * 12),
}));
const dayName = new Intl.DateTimeFormat("ar", {
  month: "short",
  day: "numeric",
  numberingSystem: "latn",
  timeZone: "UTC",
});
const name = (value: unknown) => dayName.format(value as Date);

// No grid: the weekends, hatched and faded at the top and the bottom, set the rhythm.
export default function BarChartWeekendStripesExample() {
  return (
    <BarChart
      data={days}
      x="date"
      categoryFormat={name}
      series={[{ key: "visitors", label: "الزوار" }]}
      weekends={{ fade: true }}
      grid={false}
      cap={2}
      aria-label="الزوار"
    />
  );
}
