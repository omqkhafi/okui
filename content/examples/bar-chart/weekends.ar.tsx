import { BarChart } from "@/components/okui/bar-chart";

// Twenty-one days from Thursday the 1st of October 2026.
const data = Array.from({ length: 21 }, (_, index) => ({
  day: new Date(2026, 9, 1 + index),
  issues: [8, 14, 11, 6, 7, 9, 14, 10, 13, 13, 5, 8, 9, 14, 12, 12, 14, 3, 8, 11, 13][index]!,
}));

// With dates as the categories, `weekends` stripes the days that are not working days and `deadline` marks a
// day at the start edge of its bar. `key` names the field of the date when it is not the category.
export default function BarChartWeekendsExample() {
  return (
    <BarChart
      data={data}
      x="day"
      series={[{ key: "issues", label: "المشكلات" }]}
      weekends
      deadline={{ date: new Date(2026, 9, 15), label: "الموعد" }}
      categoryFormat={(value) =>
        (value as Date).toLocaleDateString("ar", { month: "short", day: "numeric" })
      }
      axes={{ value: false, maxLabels: 7 }}
      cap={2}
      aria-label="المشكلات المفتوحة كل يوم"
    />
  );
}
