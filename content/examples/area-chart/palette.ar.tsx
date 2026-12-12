import { Area, AreaChart } from "@/components/okui/area-chart";
import { ChartTooltip, Grid, XAxis } from "@/components/okui/chart";

const days = Array.from({ length: 20 }, (_, index) => ({
  date: new Date(Date.UTC(2026, 0, 1 + index)),
  s1: Math.round(1000 + 200 * Math.sin(index / 3)),
  s2: Math.round(700 + 160 * Math.sin(index / 3 + 1)),
  s3: Math.round(420 + 120 * Math.sin(index / 3 + 2)),
}));

const palettes = ["theme", "default", "ocean", "sunset", "grove", "monochrome"] as const;

const names = {
  theme: "السمة",
  default: "الافتراضية",
  ocean: "المحيط",
  sunset: "الغروب",
  grove: "البستان",
  monochrome: "أحادية اللون",
};

// Each palette on the same data. Set `--ok-series-1` to `--ok-series-5` in CSS to change one color.
export default function AreaChartPaletteExample() {
  return (
    <div className="grid gap-6 sm:grid-cols-2">
      {palettes.map((palette) => (
        <AreaChart
          key={palette}
          data={days}
          palette={palette}
          aspectRatio={2}
          aria-label={`اللوحة: ${names[palette]}`}
        >
          <Grid />
          <Area dataKey="s1" label="الشمال" fadeBottom={90} />
          <Area dataKey="s2" label="الجنوب" fadeBottom={90} />
          <Area dataKey="s3" label="الشرق" fadeBottom={90} />
          <XAxis numTicks={4} />
          <ChartTooltip />
        </AreaChart>
      ))}
    </div>
  );
}
