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

// One rounded solid arc, an outside scale with end labels, a red band past the limit and a short needle.
export default function GaugeChartFanDutyExample() {
  return (
    <GaugeCard
      title="تشغيل المروحة"
      meta="الرف B · تلقائي"
      stats={[
        { label: "السرعة", value: "3,240 دورة/د" },
        { label: "المدخل", value: "41 °C" },
        { label: "الحد", value: "80%" },
      ]}
    >
      <Gauge
        value={72}
        centerValue={72}
        defaultLabel="نسبة التشغيل"
        formatOptions={{ maximumFractionDigits: 0 }}
        arcStyle="solid"
        activeFill="var(--foreground)"
        inactiveFillOpacity={0.6}
        ruler={{ position: "outside", ticks: 20, majorEvery: 5, labels: "ends" }}
        zones={[{ from: 80, to: 100, color: "var(--destructive)" }]}
        needle={{ variant: "line", length: 0.22, width: 5 }}
        minWidth={0}
      />
    </GaugeCard>
  );
}
