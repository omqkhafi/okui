import { Gauge } from "@/components/okui/gauge-chart";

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

// A few wide-set notches on half a circle, turned three ways with `startAngle` and `endAngle`.
export default function GaugeChartSweepsExample() {
  return (
    <div className="grid w-full grid-cols-1 gap-6 sm:grid-cols-3">
      <Tile caption={"من 90 إلى 270"}>
        <Gauge
          centerValue={12}
          defaultLabel="الفرق النشطة"
          formatOptions={{ maximumFractionDigits: 0 }}
          value={66}
          inactiveFillOpacity={0.4}
          spacing={60}
          totalNotches={33}
          startAngle={90}
          endAngle={270}
          minWidth={0}
        />
      </Tile>
      <Tile caption={"من 180 إلى 360"}>
        <Gauge
          centerValue={12}
          defaultLabel="الفرق النشطة"
          formatOptions={{ maximumFractionDigits: 0 }}
          value={66}
          inactiveFillOpacity={0.4}
          spacing={60}
          totalNotches={33}
          startAngle={180}
          endAngle={360}
          minWidth={0}
        />
      </Tile>
      <Tile caption={"من 270 إلى 450"}>
        <Gauge
          centerValue={12}
          defaultLabel="الفرق النشطة"
          formatOptions={{ maximumFractionDigits: 0 }}
          value={66}
          inactiveFillOpacity={0.4}
          spacing={60}
          totalNotches={33}
          startAngle={270}
          endAngle={450}
          minWidth={0}
        />
      </Tile>
    </div>
  );
}
