import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/okui/card";
import { FunnelChart } from "@/components/okui/funnel-chart";

const data = [
  { label: "الزوار", value: 12400, displayValue: "12.4 ألف" },
  { label: "المهتمون", value: 6800, displayValue: "6.8 ألف" },
  { label: "المؤهلون", value: 3200, displayValue: "3.2 ألف" },
  { label: "العروض", value: 1500, displayValue: "1.5 ألف" },
  { label: "المغلقة", value: 620, displayValue: "620" },
];

// لا خلفية للقمع ولا حد ولا حشو خاص به، فيأخذ ما في البطاقة.
export default function FunnelChartInCardExample() {
  return (
    <Card className="w-full max-w-3xl">
      <CardHeader>
        <CardTitle>مسار المبيعات</CardTitle>
        <CardDescription>من أول زيارة إلى إغلاق الصفقة.</CardDescription>
      </CardHeader>
      <CardContent>
        <FunnelChart data={data} aria-label="مسار المبيعات من الزوار إلى الصفقات المغلقة" />
      </CardContent>
    </Card>
  );
}
