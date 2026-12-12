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

// Seven rings of dots light up to the score, fading toward the center, inside a thin progress ring.
export default function GaugeChartUptimeExample() {
  return (
    <GaugeCard
      title="مؤشر التوافر"
      meta="آخر 30 يومًا"
      stats={[
        { label: "الحوادث", value: "3" },
        { label: "زمن الإصلاح", value: "18 دقيقة" },
        { label: "اتفاقية الخدمة", value: "99.9%" },
      ]}
    >
      <Gauge
        value={83}
        centerValue={83}
        defaultLabel="مؤشر السلامة"
        formatOptions={{ maximumFractionDigits: 0 }}
        arcStyle="none"
        dots={{ rings: 7, spacing: 0.032, radius: 2.2 }}
        progressRing
        minWidth={0}
      />
    </GaugeCard>
  );
}
