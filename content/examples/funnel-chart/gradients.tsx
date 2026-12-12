import { FunnelChart } from "@/components/okui/funnel-chart";

const data = [
  {
    label: "Awareness",
    value: 4100,
    gradient: [
      { offset: "0%", color: "var(--chart-1)" },
      { offset: "100%", color: "var(--chart-2)" },
    ],
  },
  {
    label: "Interest",
    value: 2957,
    gradient: [
      { offset: "0%", color: "var(--chart-2)" },
      { offset: "100%", color: "var(--chart-3)" },
    ],
  },
  {
    label: "Consideration",
    value: 1084,
    gradient: [
      { offset: "0%", color: "var(--chart-3)" },
      { offset: "100%", color: "var(--chart-4)" },
    ],
  },
  {
    label: "Intent",
    value: 1038,
    gradient: [
      { offset: "0%", color: "var(--chart-4)" },
      { offset: "100%", color: "var(--chart-5)" },
    ],
  },
  {
    label: "Purchase",
    value: 320,
    gradient: [
      { offset: "0%", color: "var(--chart-5)" },
      { offset: "100%", color: "var(--chart-5)" },
    ],
  },
];

// Linear gradients from one chart color to the next, along the funnel.
export default function FunnelChartGradientsExample() {
  return (
    <FunnelChart data={data} layers={3} aria-label="Marketing funnel from awareness to purchase" />
  );
}
