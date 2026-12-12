import { FunnelChart } from "@/components/okui/funnel-chart";

const data = [
  {
    label: "الوعي",
    value: 4100,
    gradient: [
      { offset: "0%", color: "var(--chart-1)" },
      { offset: "100%", color: "var(--chart-2)" },
    ],
  },
  {
    label: "الاهتمام",
    value: 2957,
    gradient: [
      { offset: "0%", color: "var(--chart-2)" },
      { offset: "100%", color: "var(--chart-3)" },
    ],
  },
  {
    label: "المفاضلة",
    value: 1084,
    gradient: [
      { offset: "0%", color: "var(--chart-3)" },
      { offset: "100%", color: "var(--chart-4)" },
    ],
  },
  {
    label: "النية",
    value: 1038,
    gradient: [
      { offset: "0%", color: "var(--chart-4)" },
      { offset: "100%", color: "var(--chart-5)" },
    ],
  },
  {
    label: "الشراء",
    value: 320,
    gradient: [
      { offset: "0%", color: "var(--chart-5)" },
      { offset: "100%", color: "var(--chart-5)" },
    ],
  },
];

// تدرجات خطية من لون إلى التالي على امتداد القمع.
export default function FunnelChartGradientsExample() {
  return <FunnelChart data={data} layers={3} aria-label="قمع التسويق من الوعي إلى الشراء" />;
}
