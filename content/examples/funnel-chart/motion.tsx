import { FunnelChart } from "@/components/okui/funnel-chart";

const data = [
  { label: "Visitors", value: 12400, displayValue: "12.4k" },
  { label: "Leads", value: 6800, displayValue: "6.8k" },
  { label: "Qualified", value: 3200, displayValue: "3.2k" },
  { label: "Proposals", value: 1500, displayValue: "1.5k" },
  { label: "Closed", value: 620, displayValue: "620" },
];

// A spring for the reveal and a longer pause between stages.
export default function FunnelChartMotionExample() {
  return (
    <FunnelChart
      data={data}
      enterTransition={{ type: "spring", stiffness: 140, damping: 14 }}
      staggerDelay={0.25}
      aria-label="Sales pipeline from visitors to closed deals"
    />
  );
}
