import { MatrixChart, type MatrixChartRow } from "@/components/okui/matrix-chart";

const rows: MatrixChartRow[] = [
  {
    id: "2024",
    label: "2024",
    values: [null, null, null, null, 2.1, -1.3, 3.4, 1.2, -0.7, 2.8, 4.1, -2.2],
  },
  {
    id: "2025",
    label: "2025",
    values: [1.9, -3.1, 0.6, 2.4, -1.8, 3.3, null, null, 1.1, -0.4, 2.7, 1.5],
  },
];

// A missing value is an empty cell, and a screen reader says there is no data.
export default function MatrixEmptyExample() {
  return <MatrixChart rows={rows} aria-label="Monthly change" />;
}
