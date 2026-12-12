import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/okui/card";
import { MatrixChart, type MatrixChartRow } from "@/components/okui/matrix-chart";

const returns: MatrixChartRow[] = [
  {
    id: "2021",
    label: "2021",
    values: [1.1, 4, -4, 6, 7, 5, 5, -2.1, -2.4, -1.6, -3.2, 0.8],
    total: 14,
  },
  {
    id: "2022",
    label: "2022",
    values: [1.4, -2.2, -4, -0.9, -2.6, -2.1, -1.4, -0.3, -7, 1.7, 0.6, 1.2],
    total: -14,
  },
  {
    id: "2023",
    label: "2023",
    values: [5, 0.9, 0.5, -1.8, 0.4, 5, 6, 4, 5, 5, -2.2, -0.9],
    total: 32,
  },
  {
    id: "2024",
    label: "2024",
    values: [-2.5, -2.3, -2.1, -2.4, 4, -2.2, 1.4, -2.6, -2.8, 4, -1, 1.5],
    total: -6,
  },
  {
    id: "2025",
    label: "2025",
    values: [4, -1.2, 2, -2, -2.4, -2.2, -2.5, 5, -2, -0.8, -5, -2.1],
    total: -8,
  },
];
const percent = (value: number) => `${value > 0 ? "+" : ""}${value}%`;

// In a card: a title that says what the colors mean, and the grid under it.
export default function MatrixFundExample() {
  return (
    <Card className="w-full max-w-xl">
      <CardHeader>
        <CardTitle as="h3">Fund returns</CardTitle>
        <CardDescription>Monthly change, with the year in the last column.</CardDescription>
      </CardHeader>
      <CardContent>
        <MatrixChart
          rows={returns}
          totalLabel="Year"
          format={percent}
          formatCell={(value) => String(Math.round(value))}
          showValues={4}
          aria-label="Fund returns"
        />
      </CardContent>
    </Card>
  );
}
