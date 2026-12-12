import { ChartTooltip } from "@/components/okui/chart";
import { Line, LineBackdrop, LineChart } from "@/components/okui/line-chart";

const days = Array.from({ length: 40 }, (_, index) => ({
  date: new Date(Date.UTC(2026, 0, 1 + index)),
  sessions: Math.round(520 + 190 * Math.sin(index / 5) + 70 * Math.sin(index / 1.7) + index * 6),
}));

// A sky behind a glowing line: a radial backdrop clipped between the line and the top of the plot, stars
// that fade in with it, a color ramp along the line, a soft bloom on the stretch at the pointer, and a
// crosshair that stops at the point. The colors here are a sunset; leave them out to follow the series color.
export default function LineChartSkyExample() {
  return (
    <LineChart
      data={days}
      aria-label="Sessions"
      palette="default"
      yDomain={[0, 1100]}
      margin={{ top: 8, bottom: 8, start: 0, end: 0 }}
    >
      <LineBackdrop
        dataKey="sessions"
        center={{ x: 0.45, y: 0.82 }}
        radius={{ x: 0.95, y: 0.6 }}
        stops={[
          { offset: 0, color: "oklch(0.62 0.12 55)" },
          { offset: 0.22, color: "oklch(0.62 0.12 55)", opacity: 0.85 },
          { offset: 0.45, color: "oklch(0.45 0.09 15)", opacity: 0.7 },
          { offset: 0.7, color: "oklch(0.3 0.07 320)", opacity: 0.45 },
          { offset: 1, color: "oklch(0.3 0.07 320)", opacity: 0 },
        ]}
      />
      <LineBackdrop dataKey="sessions">
        <rect
          x="38%"
          y="13%"
          width={3}
          height={3}
          style={{ fill: "var(--foreground)" }}
          fillOpacity={0.4}
        />
        <rect
          x="77%"
          y="4%"
          width={3}
          height={3}
          style={{ fill: "var(--foreground)" }}
          fillOpacity={0.4}
        />
        <rect
          x="14%"
          y="9%"
          width={2}
          height={2}
          style={{ fill: "var(--foreground)" }}
          fillOpacity={0.3}
        />
      </LineBackdrop>
      <Line
        dataKey="sessions"
        label="Sessions"
        strokeWidth={2}
        strokeGradient={["oklch(0.65 0.19 40)", "oklch(0.78 0.14 75)", "oklch(0.88 0.1 95)"]}
        glow={{ blur: 5, opacity: 0.85 }}
        highlight={{
          span: 3,
          dimOpacity: 0.25,
          fadeLength: 40,
          strokeWidth: 2.5,
          glow: { blur: 6, opacity: 1 },
        }}
      />
      <ChartTooltip
        indicatorEnd="point"
        indicatorEndColor="oklch(0.88 0.1 95)"
        indicatorFadeEdges="top"
        indicatorFadeLength={35}
        dotColor="oklch(0.95 0.06 90)"
        dotHaloBlur={4}
        dotHaloOpacity={0.7}
        topOffset={16}
      />
    </LineChart>
  );
}
