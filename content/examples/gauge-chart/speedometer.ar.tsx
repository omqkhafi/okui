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

// Glowing notches that turn red past the red line, an outside scale and rings of dots behind the fill.
// 228 of 260 km/h is mapped onto 0 to 100.
export default function GaugeChartSpeedometerExample() {
  return (
    <GaugeCard
      title="السرعة"
      meta="اللفة 14"
      stats={[
        { label: "المتوسط", value: "184 كم/س" },
        { label: "الأقصى", value: "241 كم/س" },
        { label: "الغيار", value: "6" },
      ]}
    >
      <Gauge
        value={(228 / 260) * 100}
        centerValue={228}
        defaultLabel="كم/س"
        formatOptions={{ maximumFractionDigits: 0 }}
        totalNotches={90}
        spacing={35}
        notchLengthPercent={55}
        notchCornerRadius={1}
        activeFill="var(--ok-series-1, var(--chart-1))"
        inactiveFillOpacity={0.25}
        glow
        zones={[{ from: 78, to: 100, color: "var(--destructive)" }]}
        zoneDisplay="fill"
        ruler={{ position: "outside", ticks: 26, majorEvery: 2, highlightActive: false }}
        dots={{ color: "var(--destructive)", rings: 6 }}
        minWidth={0}
      />
    </GaugeCard>
  );
}
