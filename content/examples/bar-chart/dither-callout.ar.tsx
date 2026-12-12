import { BarChart } from "@/components/okui/bar-chart";

const months = [4200, 5100, 4700, 3900, 4000, 5400, 6500, 6100, 5100, 5200, 6500, 7500].map(
  (revenue, index) => ({
    month: new Date(Date.UTC(2026, index, 1)),
    revenue,
    previous: [3100, 3900, 4300, 3300, 3600, 4200, 5200, 4600, 4400, 3900, 5000, 5900][index]!,
  }),
);
const monthName = new Intl.DateTimeFormat("ar", { month: "short", timeZone: "UTC" });
const name = (value: unknown) => monthName.format(value as Date);
const best = months.reduce(
  (top, row, index) => (row.revenue > months[top]!.revenue ? index : top),
  0,
);

// A dithered series with a callout over its best month.
export default function BarChartDitherCalloutExample() {
  return (
    <BarChart
      data={months}
      x="month"
      categoryFormat={name}
      series={[{ key: "revenue", label: "الإيرادات", dither: { cell: 3 } }]}
      margin={{ top: 36 }}
      overlay={({ bars, width }) => {
        const rect = bars.find((bar) => bar.index === best);
        if (!rect) return null;
        const center = rect.x + rect.width / 2;
        return (
          <g aria-hidden="true" pointerEvents="none">
            <line
              x1={width}
              x2={center}
              y1={rect.y}
              y2={rect.y}
              stroke="var(--foreground)"
              strokeOpacity={0.25}
              strokeDasharray="3 5"
            />
            <line
              x1={center}
              x2={center}
              y1={rect.y - 4}
              y2={rect.y - 14}
              stroke="var(--foreground)"
              strokeDasharray="2 2"
            />
            <text
              x={center}
              y={rect.y - 20}
              textAnchor="middle"
              direction="rtl"
              className="fill-foreground text-[11px] ltr:font-mono"
            >
              {`${name(months[best]!.month)} · ${(months[best]!.revenue / 1000).toFixed(1)} ألف`}
            </text>
          </g>
        );
      }}
      aria-label="الإيرادات الشهرية"
    />
  );
}
