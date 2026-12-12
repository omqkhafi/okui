import { Gauge } from "@/components/okui/gauge-chart";

// A revenue figure in the middle of the dial, filled to 66 of 100.
export default function GaugeChartOverviewExample() {
  return (
    <Gauge
      value={66}
      centerValue={428_000}
      spacing={25}
      inactiveFillOpacity={0.4}
      defaultLabel="معدل الإيراد السنوي"
      formatOptions={{
        style: "currency",
        currency: "USD",
        maximumFractionDigits: 0,
      }}
    />
  );
}
