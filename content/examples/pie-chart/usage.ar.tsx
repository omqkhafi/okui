import { PieChart, PieSlice } from "@/components/okui/pie-chart";

const data = [
  { label: "الإلكترونيات", value: 4250, color: "#0ea5e9" },
  { label: "الملابس", value: 3120, color: "#a855f7" },
  { label: "الأغذية", value: 2100, color: "#f59e0b" },
];

// The smallest pie: the chart, and a slice for each row of the data.
export default function PieChartUsageExample() {
  return (
    <PieChart data={data} size={280} aria-label="المبيعات حسب الفئة">
      {data.map((_, index) => (
        <PieSlice key={index} index={index} />
      ))}
    </PieChart>
  );
}
