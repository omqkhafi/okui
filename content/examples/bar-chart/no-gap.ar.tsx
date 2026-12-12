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

// Bars that touch, fading to the base, with a line that stands on the active one.
export default function BarChartNoGapExample() {
  return (
    <BarChart
      data={months}
      x="month"
      categoryFormat={name}
      series={[
        { key: "revenue", label: "الإيرادات", gradient: ["var(--color-teal-500)", "transparent"] },
      ]}
      gap={0}
      cap={0}
      dots={false}
      overlay={({ bars, activeIndex }) => {
        const rect =
          activeIndex === null ? undefined : bars.find((bar) => bar.index === activeIndex);
        if (!rect) return null;
        return (
          <line
            x1={rect.x}
            x2={rect.x + rect.width}
            y1={rect.y}
            y2={rect.y}
            stroke="var(--foreground)"
            strokeWidth={2}
          />
        );
      }}
      aria-label="الإيرادات الشهرية"
    />
  );
}
