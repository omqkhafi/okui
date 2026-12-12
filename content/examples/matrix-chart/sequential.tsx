import { MatrixChart, type MatrixChartRow } from "@/components/okui/matrix-chart";

const days = ["Mon", "Tue", "Wed", "Thu", "Fri", "Sat", "Sun"];
const weeks: MatrixChartRow[] = [
  { id: "w1", label: "Week 1", values: [3, 5, 8, 6, 2, 0, 1], total: 25 },
  { id: "w2", label: "Week 2", values: [4, 7, 9, 8, 3, 1, 0], total: 32 },
  { id: "w3", label: "Week 3", values: [2, 6, 7, 9, 5, 2, 1], total: 32 },
  { id: "w4", label: "Week 4", values: [5, 8, 10, 7, 4, 0, 2], total: 36 },
];

// Without a sign to tell apart, `sequential` shades by size alone, and `columns` names the columns.
export default function MatrixSequentialExample() {
  return (
    <MatrixChart
      rows={weeks}
      columns={days}
      totalLabel="Total"
      scale="sequential"
      showValues
      aria-label="Orders by day"
    />
  );
}
