import { Card, CardAction, CardContent, CardHeader, CardTitle } from "@/components/okui/card";
import { Gauge } from "@/components/okui/gauge-chart";

function GaugeCard({
  title,
  meta,
  stats,
  children,
}: {
  title: string;
  meta: string;
  stats: { label: string; value: string }[];
  children: React.ReactNode;
}) {
  return (
    <Card className="w-full max-w-sm">
      <CardHeader>
        <CardTitle>{title}</CardTitle>
        <CardAction className="text-xs text-muted-foreground">{meta}</CardAction>
      </CardHeader>
      <CardContent className="flex flex-col gap-3">
        <div className="mx-auto w-full max-w-[280px]">{children}</div>
        <dl className="grid grid-cols-3 gap-2 border-t border-border pt-3">
          {stats.map((stat) => (
            <div className="flex min-w-0 flex-col gap-0.5" key={stat.label}>
              <dt className="truncate text-xs text-muted-foreground">{stat.label}</dt>
              <dd className="text-sm font-medium tabular-nums">{stat.value}</dd>
            </div>
          ))}
        </dl>
      </CardContent>
    </Card>
  );
}

// No track: a sector that brightens toward the value, a thin ring, a scale in tonnes, a needle and a disc
// round the figure.
export default function GaugeChartThroughputExample() {
  return (
    <GaugeCard
      title="Throughput"
      meta="Plant 2 · today"
      stats={[
        { label: "Target", value: "600 t" },
        { label: "Yesterday", value: "487 t" },
        { label: "Change", value: "+6.4%" },
      ]}
    >
      <Gauge
        value={(518 / 800) * 100}
        centerValue={518}
        defaultLabel="t / day"
        formatOptions={{ maximumFractionDigits: 0 }}
        arcStyle="none"
        sector={{ color: "var(--ok-series-1, var(--chart-1))" }}
        progressRing={{ color: "var(--ok-series-1, var(--chart-1))" }}
        ruler={{ ticks: 16, majorEvery: 2, labels: { min: 0, max: 800 } }}
        needle={{ variant: "triangle", tip: "outer", length: 0.62, width: 8 }}
        centerDisc
        minWidth={0}
      />
    </GaugeCard>
  );
}
