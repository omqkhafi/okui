import { FunnelChart } from "@/components/okui/funnel-chart";

const data = [
  { label: "Visitors", value: 12400, displayValue: "12.4k" },
  { label: "Leads", value: 6800, displayValue: "6.8k" },
  { label: "Qualified", value: 3200, displayValue: "3.2k" },
  { label: "Proposals", value: 1500, displayValue: "1.5k" },
  { label: "Closed", value: 620, displayValue: "620" },
];

// Vertical orientation: the flow runs from top to bottom.
export default function FunnelChartVerticalExample() {
  return (
    <FunnelChart
      data={data}
      className="max-h-[400px]"
      color="var(--chart-1)"
      layers={3}
      orientation="vertical"
      aria-label="Sales pipeline from visitors to closed deals"
    />
  );
}
