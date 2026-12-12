import { Gauge } from "@/components/okui/gauge-chart";

const money = {
  style: "currency",
  currency: "USD",
  maximumFractionDigits: 0,
} as const;

// A gauge with the settings it shows written under it.
function Tile({ caption, children }: { caption: string; children: React.ReactNode }) {
  return (
    <figure className="flex min-w-0 flex-col items-center gap-2">
      {children}
      <figcaption className="text-center font-mono text-xs text-muted-foreground" dir="ltr">
        {caption}
      </figcaption>
    </figure>
  );
}

// `notchCornerRadius` rounds the corners of each notch, `notchLengthPercent` sets how deep it is, and
// `spacing` the gap between notches.
export default function GaugeChartNotchCornersExample() {
  return (
    <div className="grid w-full grid-cols-1 gap-6 sm:grid-cols-2">
      <Tile caption={"radius 7, spacing 0"}>
        <Gauge
          centerValue={428_000}
          defaultLabel="معدل الإيراد السنوي"
          formatOptions={money}
          value={66}
          inactiveFillOpacity={0.4}
          notchCornerRadius={7}
          spacing={0}
          startAngle={140}
          endAngle={400}
          minWidth={0}
        />
      </Tile>
      <Tile caption={"radius 8, length 100"}>
        <Gauge
          centerValue={428_000}
          defaultLabel="معدل الإيراد السنوي"
          formatOptions={money}
          value={66}
          inactiveFillOpacity={0.4}
          notchCornerRadius={8}
          notchLengthPercent={100}
          spacing={25}
          minWidth={0}
        />
      </Tile>
      <Tile caption={"radius 12, length 38"}>
        <Gauge
          centerValue={428_000}
          defaultLabel="معدل الإيراد السنوي"
          formatOptions={money}
          value={66}
          inactiveFillOpacity={0.4}
          notchCornerRadius={12}
          notchLengthPercent={38}
          spacing={25}
          minWidth={0}
        />
      </Tile>
      <Tile caption={"radius 22, spacing 0"}>
        <Gauge
          centerValue={428_000}
          defaultLabel="معدل الإيراد السنوي"
          formatOptions={money}
          value={66}
          inactiveFillOpacity={0.4}
          notchCornerRadius={22}
          notchLengthPercent={100}
          spacing={0}
          startAngle={140}
          endAngle={400}
          minWidth={0}
        />
      </Tile>
    </div>
  );
}
