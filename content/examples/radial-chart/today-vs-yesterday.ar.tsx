import {
  ChartStatFlow,
  RadialAxis,
  RadialCenter,
  RadialChart,
  RadialLegend,
  RadialLine,
  RadialScrubber,
  type RadialSeries,
} from "@/components/okui/radial-chart";

type Bin = { merged: number | null; yesterday: number };

const series: RadialSeries[] = [{ dataKey: "merged", label: "المدموجة اليوم" }];

const bin = (i: number) =>
  `${String(Math.floor(i / 4)).padStart(2, "0")}:${String((i % 4) * 15).padStart(2, "0")}`;

// A repeatable stand-in for real counts: a swell through the day with some noise on top.
const noise = (i: number, seed: number) =>
  0.5 + 0.28 * Math.sin(i * 0.83 + seed * 5.1) + 0.22 * Math.sin(i * 0.21 + seed * 2.3);
const swell = (i: number) =>
  0.08 + 0.92 * Math.sin(Math.PI * Math.min(Math.max((i - 24) / 60, 0), 1)) ** 2;

// 96 bins of 15 minutes, clockwise from 00:00. Bins after "now" have no counts for today.
const LAST = 57;

const chartData = Array.from({ length: 96 }, (_, i) => ({
  time: bin(i),
  merged: i <= LAST ? Math.round(45 + 520 * swell(i) * (0.75 + 0.5 * noise(i, 1))) : null,
  yesterday: Math.round(40 + 560 * swell(i) * (0.75 + 0.5 * noise(i, 5))),
}));

const nowLabel = bin(LAST);
const maxValue = Math.max(...chartData.map((d) => Math.max(d.merged ?? 0, d.yesterday)));

// `RadialLine` draws a smooth line around the clock. A key that is not a series (yesterday) is drawn as a dashed
// line for the whole day, and both lines get one `maxValue` so they share a scale. Today's line ends at "now".
export default function RadialChartTodayVsYesterdayExample() {
  return (
    <RadialChart
      data={chartData}
      xDataKey="time"
      series={series}
      aria-label="طلبات الدمج المدموجة، اليوم مقابل الأمس"
    >
      <RadialAxis />
      <RadialLine
        dataKey="yesterday"
        dash
        stroke="var(--muted-foreground)"
        strokeOpacity={0.7}
        strokeWidth={1.5}
        maxValue={maxValue}
      />
      <RadialLine dataKey="merged" strokeWidth={2.25} maxValue={maxValue} />
      <RadialScrubber variant="gradient" />
      <RadialCenter>
        {({ datum, totals, label }) => {
          const day = datum as Bin | null;
          return (
            <ChartStatFlow
              value={day ? (day.merged ?? day.yesterday) : (totals.merged ?? 0)}
              label={day ? `تم دمجها عند ${label}` : `تم دمجها حتى ${nowLabel}`}
            />
          );
        }}
      </RadialCenter>
      <RadialLegend />
    </RadialChart>
  );
}
