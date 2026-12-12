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

const rate = (128 / (128 + 112)) * 100;

// A fine-notched dial with a scale inside it and a line needle. The ticks light up behind the fill.
export default function GaugeChartDashboardDialExample() {
  return (
    <GaugeCard
      title="معدل الفوز"
      meta="الربع الثالث · 240 مغلقة"
      stats={[
        { label: "رابحة", value: "128" },
        { label: "خاسرة", value: "112" },
        { label: "مفتوحة", value: "46" },
      ]}
    >
      <Gauge
        value={rate}
        centerValue={rate}
        defaultLabel="الرابحة مقابل الخاسرة"
        suffix="%"
        formatOptions={{ minimumFractionDigits: 1, maximumFractionDigits: 1 }}
        totalNotches={72}
        spacing={40}
        notchLengthPercent={34}
        notchCornerRadius={2}
        startAngle={148}
        endAngle={392}
        inactiveFillOpacity={0.7}
        ruler
        needle="line"
        minWidth={0}
      />
    </GaugeCard>
  );
}
