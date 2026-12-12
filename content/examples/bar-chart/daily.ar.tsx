import { BarChart } from "@/components/okui/bar-chart";

const days = Array.from({ length: 90 }, (_, index) => ({
  date: new Date(Date.UTC(2026, 0, 1 + index)),
  visitors: Math.round(620 + 170 * Math.sin(index / 3.2) + 80 * Math.sin(index / 1.4) + index * 4),
}));
const dayName = new Intl.DateTimeFormat("ar", {
  month: "short",
  day: "numeric",
  numberingSystem: "latn",
  timeZone: "UTC",
});
const name = (value: unknown) => dayName.format(value as Date);

// Ninety days of thin bars, with as many dates on the axis as fit.
export default function BarChartDailyExample() {
  return (
    <BarChart
      data={days}
      x="date"
      categoryFormat={name}
      series={[{ key: "visitors", label: "الزوار" }]}
      aspectRatio={4}
      gap={0.1}
      cap={0}
      axes={{ value: false, maxLabels: 8 }}
      aria-label="الزوار"
    />
  );
}
