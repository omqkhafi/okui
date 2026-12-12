import { Card, CardAction, CardContent, CardHeader, CardTitle } from "@/components/okui/card";
import {
  RadialCenter,
  RadialChart,
  RadialLegend,
  RadialRingBar,
  type RadialSeries,
} from "@/components/okui/radial-chart";

const series: RadialSeries[] = [
  { dataKey: "photos", label: "الصور" },
  { dataKey: "backups", label: "النسخ الاحتياطية" },
  { dataKey: "documents", label: "المستندات" },
  { dataKey: "mail", label: "البريد" },
];

const capacity = 2048; // gigabytes
const used = { photos: 846, backups: 312, documents: 188, mail: 64 };
const total = Object.values(used).reduce((sum, v) => sum + v, 0);

const count = new Intl.NumberFormat("en-US");
const storage = (gb: number) =>
  gb >= 1024 ? `${(gb / 1024).toFixed(1)} ت.ب` : `${count.format(gb)} ج.ب`;

// A half circle for a storage plan: the kinds of content stacked along the arc, the free space left as the track.
export default function RadialChartStorageCardExample() {
  return (
    <Card className="w-full max-w-sm">
      <CardHeader>
        <CardTitle>التخزين السحابي</CardTitle>
        <CardAction className="text-xs text-muted-foreground">خطة {storage(capacity)}</CardAction>
      </CardHeader>
      <CardContent>
        <RadialChart
          data={[{ plan: "السحابة", ...used }]}
          xDataKey="plan"
          series={series}
          orientation="angular"
          startAngle={-90}
          endAngle={90}
          maxValue={capacity}
          ringGap={0}
          layout={{ center: 0.62, bandInner: 0.66, bandOuter: 0.9 }}
          aria-label="المساحة المستخدمة حسب نوع المحتوى"
        >
          <RadialRingBar cornerRadius={4} segmentGap={3} />
          <RadialCenter className="-translate-y-[22%]">
            {() => (
              <>
                <span className="text-[clamp(1.25rem,15cqw,2.25rem)] leading-none font-bold tracking-tight tabular-nums">
                  {storage(total)}
                </span>
                <span className="mt-[2cqw] text-[clamp(0.625rem,6cqw,0.875rem)] text-muted-foreground">
                  مستخدم من {storage(capacity)} · المتاح {storage(capacity - total)}
                </span>
              </>
            )}
          </RadialCenter>
          <RadialLegend className="mt-4" formatValue={storage} />
        </RadialChart>
      </CardContent>
    </Card>
  );
}
