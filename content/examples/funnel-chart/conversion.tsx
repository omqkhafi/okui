import { FunnelChart } from "@/components/okui/funnel-chart";

const funnelData = [
  { label: "Visitors", value: 12000 },
  { label: "Signups", value: 4800 },
  { label: "Activated", value: 2100 },
  { label: "Paid", value: 840 },
];

// Only labels and values: the values are formatted and the color comes from the theme.
export default function FunnelChartConversionExample() {
  return (
    <div className="w-full max-w-3xl">
      <FunnelChart
        data={funnelData}
        style={{ aspectRatio: "2 / 1" }}
        aria-label="Conversion from visit to payment"
      />
    </div>
  );
}
