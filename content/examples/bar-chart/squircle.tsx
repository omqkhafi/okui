import { BarChart } from "@/components/okui/bar-chart";

const months = [4200, 5100, 4700, 3900, 4000, 5400, 6500, 6100, 5100, 5200, 6500, 7500].map(
  (revenue, index) => ({
    month: new Date(Date.UTC(2026, index, 1)),
    revenue,
    previous: [3100, 3900, 4300, 3300, 3600, 4200, 5200, 4600, 4400, 3900, 5000, 5900][index]!,
  }),
);
const monthName = new Intl.DateTimeFormat("en-US", { month: "short", timeZone: "UTC" });
const name = (value: unknown) => monthName.format(value as Date);
const GAP = 3;

// Stacks of squircles over a hatched track, with a ring around the top one of the active column.
export default function BarChartSquircleExample() {
  return (
    <BarChart
      data={months}
      x="month"
      categoryFormat={name}
      series={[
        { key: "revenue", label: "Revenue" },
        {
          key: "previous",
          label: "Previous",
          color: "var(--muted-foreground)",
          pattern: "diagonal-up",
        },
      ]}
      variant="squares"
      squareRadius={0.5}
      squareGap={GAP}
      groupGap={4}
      dots={false}
      underlay={({ bars, height }) => (
        <g aria-hidden="true">
          {bars.map((bar) => (
            <rect
              key={`${bar.index}-${bar.dataKey}`}
              x={bar.x}
              y={0}
              width={bar.width}
              height={height}
              rx={bar.width / 2}
              fill="var(--foreground)"
              opacity={0.04}
            />
          ))}
        </g>
      )}
      overlay={({ bars, activeIndex, height }) => (
        <g aria-hidden="true" pointerEvents="none">
          {bars
            .filter((bar) => bar.index === activeIndex)
            .map((bar) => {
              const count = Math.max(1, Math.round((height - bar.y) / (bar.width + GAP)));
              const top = height - (count * bar.width + (count - 1) * GAP);
              return (
                <rect
                  key={bar.dataKey}
                  x={bar.x - 2}
                  y={top - 2}
                  width={bar.width + 4}
                  height={bar.width + 4}
                  rx={(bar.width + 4) / 2}
                  fill="none"
                  stroke="var(--foreground)"
                  strokeWidth={1.5}
                />
              );
            })}
        </g>
      )}
      aria-label="Monthly revenue"
    />
  );
}
