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

type Bin = { forecast: number };

const series: RadialSeries[] = [
  { dataKey: "solar", label: "الشمسية" },
  { dataKey: "grid", label: "الشبكة" },
];

const bin = (i: number) =>
  `${String(Math.floor(i / 4)).padStart(2, "0")}:${String((i % 4) * 15).padStart(2, "0")}`;

// A repeatable stand-in for real counts: a swell through the day with some noise on top.
const noise = (i: number, seed: number) =>
  0.5 + 0.28 * Math.sin(i * 0.83 + seed * 5.1) + 0.22 * Math.sin(i * 0.21 + seed * 2.3);

// 96 bins of 15 minutes, clockwise from 00:00. Bins after "now" have no counts for today.
const LAST = 41;

// kWh in each 15-minute bin. Solar follows the sun, the grid fills in the rest, and `forecast` covers the whole day.
const chartData = Array.from({ length: 96 }, (_, i) => {
  const sun = Math.max(0, Math.sin(Math.PI * Math.min(Math.max((i - 24) / 48, 0), 1))) ** 1.4;
  const solar = Math.round(2.1 * sun * (0.85 + 0.3 * noise(i, 8)) * 10) / 10;
  const grid = Math.round((0.35 + 0.5 * (1 - sun) * (0.6 + 0.8 * noise(i, 9))) * 10) / 10;
  return {
    time: bin(i),
    solar: i <= LAST ? solar : null,
    grid: i <= LAST ? grid : null,
    forecast: Math.round((2.2 * sun + 0.5 * (1 - sun) + 0.1) * 10) / 10,
  };
});

// `patterns` fills the dots of a series with a pattern preset, keyed by `dataKey`. `"ghost"` is the layer for
// the forecast. Large dots in `layout="columns"` read best.
export default function RadialChartPatternedDotsExample() {
  return (
    <RadialChart
      data={chartData}
      xDataKey="time"
      series={series}
      aria-label="استهلاك الطاقة حسب وقت اليوم، الشمسية والشبكة"
    >
      <RadialAxis />
      <RadialDotBar
        layout="columns"
        rows={5}
        dotSize={0.9}
        maxValue={3.2}
        ghostDataKey="forecast"
        ghostColor="var(--muted-foreground)"
        ghostDotSize={0.9}
        ghostOpacity={0.6}
        patterns={{
          grid: { preset: "diagonal-up", strokeWidth: 1.5 },
          ghost: { preset: "diagonal-up", stroke: "none" },
        }}
      />
      <RadialScrubber variant="dashed" />
      <RadialCenter>
        {({ datum, isFuture, totals, values, label }) => {
          const day = datum as Bin | null;
          const counts = day ? values : totals;
          let caption = "ك.و.س حتى الآن";
          if (day) {
            caption = isFuture ? `التوقع عند ${label}` : `ك.و.س عند ${label}`;
          }
          return (
            <ChartStatFlow
              value={day && isFuture ? day.forecast : (counts.solar ?? 0) + (counts.grid ?? 0)}
              formatOptions={{ minimumFractionDigits: 1, maximumFractionDigits: 1 }}
              label={caption}
            />
          );
        }}
      </RadialCenter>
      <RadialLegend formatValue={(v) => `${v.toFixed(1)} ك.و.س`} />
    </RadialChart>
  );
}
