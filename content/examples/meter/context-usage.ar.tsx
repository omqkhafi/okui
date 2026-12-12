import { Card, CardContent, CardHeader, CardTitle } from "@/components/okui/card";
import { Meter } from "@/components/okui/meter";

const level = ({ percent }: { percent: number }) =>
  percent >= 90 ? "destructive" : percent >= 75 ? "warning" : "default";

// A plan's usage: several meters of one account, each with its own unit and its own limit, the tone
// turning as one nears it.
export default function MeterContextUsageExample() {
  return (
    <Card className="w-96 max-w-full">
      <CardHeader>
        <CardTitle>باقة Pro</CardTitle>
      </CardHeader>
      <CardContent className="flex flex-col gap-5">
        <Meter
          tone={level}
          value={7.2}
          max={10}
          format={{ style: "unit", unit: "gigabyte", maximumFractionDigits: 1 }}
          label="التخزين"
          showValue
        />
        <Meter
          tone={level}
          value={4200}
          max={5000}
          label="طلبات API"
          showValue
          format={{ style: "decimal" }}
        />
        <Meter
          tone={level}
          value={3}
          max={10}
          format={(seats) => `${seats} من 10 مقاعد`}
          label="الفريق"
          showValue
        />
      </CardContent>
    </Card>
  );
}
