import { BarChart } from "@/components/okui/bar-chart";
import { BackgroundLayer } from "@/components/okui/chart-background";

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

// A field of dots behind the bars, fading at every edge.
export default function BarChartDotGridExample() {
  return (
    <BarChart
      data={months}
      x="month"
      categoryFormat={name}
      series={[{ key: "revenue", label: "الإيرادات" }]}
      grid={false}
      underlay={({ width, height }) => (
        <BackgroundLayer
          width={width}
          height={height}
          pattern="dots"
          opacity={0.85}
          fadeInline
          fadeBlock
          fadeInlineLength={20}
          fadeBlockLength={33}
        />
      )}
      aria-label="الإيرادات الشهرية"
    />
  );
}
