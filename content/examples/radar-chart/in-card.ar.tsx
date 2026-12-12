import {
  RadarArea,
  RadarAxis,
  RadarChart,
  RadarGrid,
  RadarLabels,
} from "@/components/okui/radar-chart";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/okui/card";

const metrics = [
  { key: "speed", label: "السرعة" },
  { key: "reliability", label: "الموثوقية" },
  { key: "comfort", label: "الراحة" },
  { key: "safety", label: "الأمان" },
  { key: "efficiency", label: "الكفاءة" },
];
const data = [
  {
    label: "سيدان",
    values: { speed: 80, reliability: 70, comfort: 60, safety: 90, efficiency: 75 },
  },
  {
    label: "هاتشباك",
    values: { speed: 70, reliability: 55, comfort: 75, safety: 65, efficiency: 85 },
  },
  {
    label: "شاحنة",
    values: { speed: 50, reliability: 85, comfort: 70, safety: 80, efficiency: 45 },
  },
];

// The chart has no background, border or padding of its own, so in a card it takes the card's.
export default function RadarChartInCardExample() {
  return (
    <Card className="w-full max-w-md">
      <CardHeader>
        <CardTitle>مقارنة السيارات</CardTitle>
        <CardDescription>ثلاث سيارات على خمس خصائص.</CardDescription>
      </CardHeader>
      <CardContent>
        <RadarChart data={data} metrics={metrics} aria-label="مقارنة السيارات في بطاقة">
          <RadarGrid />
          <RadarAxis />
          <RadarLabels />
          {data.map((item, index) => (
            <RadarArea key={item.label} index={index} />
          ))}
        </RadarChart>
      </CardContent>
    </Card>
  );
}
