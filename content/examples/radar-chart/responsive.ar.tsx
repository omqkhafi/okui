import {
  RadarArea,
  RadarAxis,
  RadarChart,
  RadarGrid,
  RadarLabels,
} from "@/components/okui/radar-chart";

const metrics = [
  { key: "reach", label: "الوصول" },
  { key: "clicks", label: "النقرات" },
  { key: "signups", label: "التسجيلات" },
  { key: "sales", label: "المبيعات" },
  { key: "upsell", label: "البيع الإضافي" },
  { key: "referrals", label: "الإحالات" },
];

const data = [
  {
    label: "هذا الشهر",
    values: { reach: 88, clicks: 72, signups: 64, sales: 48, upsell: 36, referrals: 52 },
  },
  {
    label: "الشهر الماضي",
    values: { reach: 74, clicks: 66, signups: 58, sales: 52, upsell: 44, referrals: 40 },
  },
];

// With no `size` the chart fills the box it is in and keeps it square, so it follows a column, a card or a resize.
export default function RadarChartResponsiveExample() {
  return (
    <div className="mx-auto w-full max-w-md">
      <RadarChart data={data} metrics={metrics} aria-label="مراحل القمع ويملأ صندوقه">
        <RadarGrid />
        <RadarAxis />
        <RadarLabels />
        {data.map((item, index) => (
          <RadarArea key={item.label} index={index} />
        ))}
      </RadarChart>
    </div>
  );
}
