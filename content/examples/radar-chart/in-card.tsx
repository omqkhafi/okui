import {
  RadarArea,
  RadarAxis,
  RadarChart,
  RadarGrid,
  RadarLabels,
} from "@/components/okui/radar-chart";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/okui/card";

const metrics = [
  { key: "speed", label: "Speed" },
  { key: "reliability", label: "Reliability" },
  { key: "comfort", label: "Comfort" },
  { key: "safety", label: "Safety" },
  { key: "efficiency", label: "Efficiency" },
];
const data = [
  {
    label: "Sedan",
    values: { speed: 80, reliability: 70, comfort: 60, safety: 90, efficiency: 75 },
  },
  {
    label: "Hatchback",
    values: { speed: 70, reliability: 55, comfort: 75, safety: 65, efficiency: 85 },
  },
  {
    label: "Truck",
    values: { speed: 50, reliability: 85, comfort: 70, safety: 80, efficiency: 45 },
  },
];

// The chart has no background, border or padding of its own, so in a card it takes the card's.
export default function RadarChartInCardExample() {
  return (
    <Card className="w-full max-w-md">
      <CardHeader>
        <CardTitle>Car comparison</CardTitle>
        <CardDescription>Three cars across five qualities.</CardDescription>
      </CardHeader>
      <CardContent>
        <RadarChart data={data} metrics={metrics} aria-label="Cars compared in a card">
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
