import { ChartTooltip, Grid, XAxis, YAxis } from "@/components/okui/chart";
import { Line, LineChart } from "@/components/okui/line-chart";

const days = Array.from({ length: 20 }, (_, index) => ({
  date: new Date(Date.UTC(2026, 0, 1 + index)),
  s1: Math.round(1000 + 200 * Math.sin(index / 3)),
  s2: Math.round(820 + 160 * Math.sin(index / 3 + 1)),
  s3: Math.round(660 + 140 * Math.sin(index / 3 + 2)),
  s4: Math.round(520 + 120 * Math.sin(index / 3 + 3)),
  s5: Math.round(380 + 100 * Math.sin(index / 3 + 4)),
}));

const palettes = ["theme", "default", "ocean", "sunset", "grove", "monochrome"] as const;

const names = {
  theme: "السمة",
  default: "الافتراضي",
  ocean: "المحيط",
  sunset: "الغروب",
  grove: "البستان",
  monochrome: "أحادي اللون",
};

// Each preset on the same data. Set `--ok-series-1` to `--ok-series-5` in CSS to change one color.
export default function LineChartPaletteExample() {
  return (
    <div className="grid gap-6 sm:grid-cols-2">
      {palettes.map((palette) => (
        <LineChart
          key={palette}
          data={days}
          palette={palette}
          aspectRatio={2}
          aria-label={`الألوان: ${names[palette]}`}
        >
          <Grid />
          <Line dataKey="s1" label="الشمال" />
          <Line dataKey="s2" label="الجنوب" />
          <Line dataKey="s3" label="الشرق" />
          <Line dataKey="s4" label="الغرب" />
          <Line dataKey="s5" label="الوسط" />
          <XAxis numTicks={4} />
          <YAxis numTicks={3} />
          <ChartTooltip />
        </LineChart>
      ))}
    </div>
  );
}
