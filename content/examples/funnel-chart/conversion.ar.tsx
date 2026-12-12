import { FunnelChart } from "@/components/okui/funnel-chart";

const funnelData = [
  { label: "الزوار", value: 12000 },
  { label: "المسجّلون", value: 4800 },
  { label: "المفعّلون", value: 2100 },
  { label: "المشتركون", value: 840 },
];

// أسماء وقيم فقط: تُنسَّق القيم ويأتي اللون من السمة.
export default function FunnelChartConversionExample() {
  return (
    <div className="w-full max-w-3xl">
      <FunnelChart
        data={funnelData}
        style={{ aspectRatio: "2 / 1" }}
        aria-label="التحويل من الزيارة إلى الدفع"
      />
    </div>
  );
}
