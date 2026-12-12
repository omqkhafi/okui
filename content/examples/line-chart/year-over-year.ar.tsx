import { ChartTooltip, Grid, XAxis } from "@/components/okui/chart";
import { Band } from "@/components/okui/chart-band";
import { Line, LineChart } from "@/components/okui/line-chart";

const days = Array.from({ length: 24 }, (_, index) => ({
  date: new Date(Date.UTC(2026, 0, 1 + index)),
  thisYear: Math.round(520 + 130 * Math.sin(index / 1.7) + 80 * Math.sin(index / 0.9) + index * 11),
  lastYear: Math.round(470 + 90 * Math.sin(index / 3) + 30 * Math.cos(index / 1.1) + index * 6),
}));

// This year as a jagged solid line against last year as a dotted one, with a hatched gap between them.
// The tooltip lists the two lines: the band's own row would repeat them.
export default function LineChartYearOverYearExample() {
  return (
    <LineChart data={days} palette="default" aria-label="هذا العام مقابل العام الماضي">
      <Grid />
      <Band
        upperKey="thisYear"
        lowerKey="lastYear"
        curve="linear"
        fillType="pattern"
        pattern="diagonal-up"
        fillOpacity={0.5}
        strokeWidth={0}
      />
      <Line dataKey="thisYear" label="هذا العام" curve="linear" strokeWidth={1.5} />
      <Line
        dataKey="lastYear"
        label="العام الماضي"
        curve="linear"
        color="var(--muted-foreground)"
        strokeDasharray="0 5"
      />
      <XAxis />
      <ChartTooltip
        rows={(point) =>
          point.rows
            .filter((row) => row.kind === "line")
            .map((row) => ({ color: row.color, label: row.label, value: row.text }))
        }
      />
    </LineChart>
  );
}
