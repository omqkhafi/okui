import { BarChart } from "@/components/okui/bar-chart";

// Eight days from the 2nd of March 2026.
const data = Array.from({ length: 8 }, (_, index) => ({
  day: new Date(2026, 2, 2 + index),
  signups: [42, 48, 51, 86, 94, 71, 66, 102][index]!,
}));

// With dates as the categories, an area takes a date for each end and covers whole bars.
export default function BarChartReferencesDatesExample() {
  return (
    <BarChart
      data={data}
      x="day"
      series={[{ key: "signups", label: "Signups" }]}
      areas={[
        {
          categories: [new Date(2026, 2, 5), new Date(2026, 2, 7)],
          label: "Campaign",
          dashed: true,
        },
      ]}
      categoryFormat={(value) =>
        (value as Date).toLocaleDateString("en", { month: "short", day: "numeric" })
      }
      axes={{ value: false, maxLabels: 4 }}
      cap={4}
      aria-label="Signups each day"
    />
  );
}
