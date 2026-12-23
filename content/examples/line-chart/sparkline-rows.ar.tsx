import { Line, LineChart } from "@/components/okui/line-chart";
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from "@/components/okui/table";

const weeks = (from: number, to: number) =>
  Array.from({ length: 12 }, (_, index) => ({
    date: new Date(Date.UTC(2026, 0, 5 + index * 7)),
    orders: Math.round(from + ((to - from) * index) / 11 + 14 * Math.sin(index * 1.7)),
  }));

const branches = [
  { name: "العليا", weeks: weeks(180, 320) },
  { name: "الملقا", weeks: weeks(240, 235) },
  { name: "النسيم", weeks: weeks(310, 190) },
];

// The number is written in the row, so the chart beside it is a picture of it: `decorative` keeps it
// out of the tab order and away from a screen reader.
export default function LineChartSparklineRowsExample() {
  return (
    <Table aria-label="الطلبات حسب الفرع">
      <TableHeader>
        <TableRow>
          <TableHead>الفرع</TableHead>
          <TableHead>آخر 12 أسبوعًا</TableHead>
          <TableHead numeric>الطلبات</TableHead>
        </TableRow>
      </TableHeader>
      <TableBody>
        {branches.map((branch) => (
          <TableRow key={branch.name}>
            <TableHead scope="row">{branch.name}</TableHead>
            <TableCell>
              <LineChart
                decorative
                data={branch.weeks}
                height={28}
                margin={{ top: 3, bottom: 3, start: 0, end: 0 }}
                zeroBased={false}
                palette="monochrome"
                className="w-32"
              >
                <Line dataKey="orders" strokeWidth={1.75} />
              </LineChart>
            </TableCell>
            <TableCell numeric>{branch.weeks.at(-1)?.orders}</TableCell>
          </TableRow>
        ))}
      </TableBody>
    </Table>
  );
}
