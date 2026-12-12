import { ChartTooltip } from "@/components/okui/chart";
import { Line, LineBackdrop, LineChart, type BackdropStop } from "@/components/okui/line-chart";

const days = Array.from({ length: 40 }, (_, index) => ({
  date: new Date(Date.UTC(2026, 0, 1 + index)),
  visitors: Math.round(520 + 190 * Math.sin(index / 5) + 70 * Math.sin(index / 1.7) + index * 6),
}));

const peak = Math.max(...days.map((day) => day.visitors));

// Each curtain of light is one backdrop: where it stands, how wide and tall it is, and its ramp.
const curtain = (
  color: string,
  strength: number,
  middle?: string,
  share = 0.45,
): BackdropStop[] => [
  { offset: 0, color, opacity: strength },
  ...(middle ? [{ offset: share, color: middle, opacity: strength / 2 }] : []),
  { offset: 1, color: middle ?? color, opacity: 0 },
];

const CURTAINS = [
  {
    center: { x: 0.5, y: 1 },
    radius: { x: 1, y: 0.55 },
    stops: [
      { offset: 0, color: "#0f4a48", opacity: 0.8 },
      { offset: 1, color: "#0a2a30", opacity: 0 },
    ],
  },
  {
    center: { x: 0.18, y: 0.62 },
    radius: { x: 0.14, y: 0.75 },
    stops: curtain("#38f5a6", 0.6, "#1fc8a0"),
  },
  {
    center: { x: 0.42, y: 0.55 },
    radius: { x: 0.12, y: 0.85 },
    stops: curtain("#4bf0c8", 0.55, "#2ab8c8", 0.5),
  },
  { center: { x: 0.3, y: 0.5 }, radius: { x: 0.05, y: 0.8 }, stops: curtain("#5cffc0", 0.4) },
  { center: { x: 0.75, y: 0.45 }, radius: { x: 0.05, y: 0.75 }, stops: curtain("#8f8cff", 0.4) },
  {
    center: { x: 0.64, y: 0.5 },
    radius: { x: 0.13, y: 0.8 },
    stops: curtain("#5fd9ff", 0.4, "#6b7cff", 0.5),
  },
  {
    center: { x: 0.86, y: 0.48 },
    radius: { x: 0.16, y: 0.75 },
    stops: curtain("#b07bff", 0.55, "#8a5cf0", 0.5),
  },
];

const STARS = [
  { left: "9%", top: "8%", opacity: 0.5 },
  { left: "33%", top: "14%", opacity: 0.35 },
  { left: "55%", top: "5%", opacity: 0.45 },
  { left: "74%", top: "18%", opacity: 0.3 },
  { left: "96%", top: "10%", opacity: 0.5 },
];

// The scene carries its own night sky, so it looks the same in light and in dark.
export default function LineChartAuroraExample() {
  return (
    <div
      className="relative w-full overflow-hidden"
      style={{ background: "linear-gradient(to bottom, #030812, #050d14)" }}
    >
      <LineChart
        data={days}
        aria-label="Visitors"
        yDomain={[0, peak * 2.2]}
        margin={{ top: 0, bottom: 0, start: 0, end: 0 }}
      >
        {CURTAINS.map((light) => (
          <LineBackdrop key={`${light.center.x}-${light.center.y}`} dataKey="visitors" {...light} />
        ))}
        <LineBackdrop dataKey="visitors">
          {STARS.map((star) => (
            <rect
              key={star.left}
              x={star.left}
              y={star.top}
              width={3}
              height={3}
              fill="#e8fff6"
              opacity={star.opacity}
            />
          ))}
        </LineBackdrop>
        <Line
          dataKey="visitors"
          label="Visitors"
          color="#3fd6e8"
          strokeGradient={["#3cf2a0", "#3fd6e8", "#a77bff"]}
          strokeWidth={2}
          glow={{ blur: 6, opacity: 0.9 }}
          highlight={{
            span: 4,
            dimOpacity: 0.25,
            fadeLength: 45,
            strokeWidth: 2.5,
            glow: { blur: 8 },
          }}
        />
        <ChartTooltip
          dotColor="#e8fff6"
          dotHaloBlur={4}
          dotHaloOpacity={0.7}
          dotHaloScale={2.4}
          dotSize={4.5}
          indicatorColor="#2ab8c8"
          indicatorEnd="point"
          indicatorEndColor="#e8fff6"
          indicatorFadeEdges="top"
          indicatorFadeLength={35}
          topOffset={16}
        />
      </LineChart>
    </div>
  );
}
