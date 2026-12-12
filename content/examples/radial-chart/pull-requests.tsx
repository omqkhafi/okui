import {
  ChartStatFlow,
  RadialAxis,
  RadialCenter,
  RadialChart,
  RadialDotBar,
  RadialLegend,
  RadialScrubber,
  type RadialSeries,
} from "@/components/okui/radial-chart";

type Bin = { time: string; merged: number | null; yesterdayMerged: number };

const series: RadialSeries[] = [
  { dataKey: "merged", label: "Merged", rampFrom: 0.4 },
  { dataKey: "ready", label: "Ready for merge" },
  { dataKey: "draft", label: "Draft", emphasize: true },
];

const bin = (i: number) =>
  `${String(Math.floor(i / 4)).padStart(2, "0")}:${String((i % 4) * 15).padStart(2, "0")}`;

// A repeatable stand-in for real counts: a swell through the day with some noise on top.
const noise = (i: number, seed: number) =>
  0.5 + 0.28 * Math.sin(i * 0.83 + seed * 5.1) + 0.22 * Math.sin(i * 0.21 + seed * 2.3);
const swell = (i: number) =>
  0.08 + 0.92 * Math.sin(Math.PI * Math.min(Math.max((i - 24) / 60, 0), 1)) ** 2;

// 96 bins of 15 minutes, clockwise from 00:00. Bins after "now" have no counts for today.
const LAST = 57;

const chartData = Array.from({ length: 96 }, (_, i) => {
  const merged = Math.round(45 + 520 * swell(i) * (0.75 + 0.5 * noise(i, 1)));
  const yesterdayMerged = Math.round(40 + 560 * swell(i) * (0.75 + 0.5 * noise(i, 5)));
  const today = i <= LAST;
  return {
    time: bin(i),
    merged: today ? merged : null,
    ready: today ? Math.round(merged * (0.02 + 0.05 * noise(i, 2))) : null,
    draft: today ? (i === 8 ? 1150 : Math.round(4 + 50 * noise(i, 3) * swell(i))) : null,
    yesterdayMerged,
    yesterday: yesterdayMerged + Math.round(yesterdayMerged * 0.1) + 8,
  };
});

const nowLabel = bin(LAST);
const yesterdayMergedSoFar = chartData
  .slice(0, LAST + 1)
  .reduce((sum, d) => sum + d.yesterdayMerged, 0);

// `RadialDotBar` stacks each series as dots in its 15-minute bin, with yesterday drawn as a ghost behind today
// and an annotation on the draft spike. `RadialCenter` takes a render function for a custom readout.
export default function RadialChartPullRequestsExample() {
  return (
    <RadialChart
      data={chartData}
      xDataKey="time"
      series={series}
      aria-label="Pull requests by time of day, today against yesterday"
    >
      <RadialAxis />
      <RadialDotBar ghostDataKey="yesterday" annotations={[{ index: 8, label: "02:14" }]} />
      <RadialScrubber />
      <RadialCenter>
        {({ datum, isFuture, totals, values, label }) => {
          const day = datum as Bin | null;
          // Today against yesterday over the same bins: a count, not a rate
          let merged = totals.merged ?? 0;
          let delta: number | null = merged - yesterdayMergedSoFar;
          let caption = `merged by ${nowLabel}`;
          if (day) {
            merged = isFuture ? day.yesterdayMerged : (values.merged ?? 0);
            delta = isFuture ? null : merged - day.yesterdayMerged;
            caption = isFuture ? `merged at ${label} yesterday` : `merged at ${label}`;
          }
          return (
            <>
              <ChartStatFlow value={merged} label={caption} />
              {delta !== null && (
                <span
                  className="mt-1 text-xs tabular-nums"
                  style={{
                    color:
                      delta < 0
                        ? "var(--chart-negative, var(--muted-foreground))"
                        : "var(--chart-positive, var(--foreground))",
                  }}
                >
                  <bdi dir="ltr">
                    {delta < 0 ? "−" : "+"}
                    {Math.abs(delta).toLocaleString("en-US")}
                  </bdi>{" "}
                  vs yesterday
                </span>
              )}
            </>
          );
        }}
      </RadialCenter>
      <RadialLegend />
    </RadialChart>
  );
}
