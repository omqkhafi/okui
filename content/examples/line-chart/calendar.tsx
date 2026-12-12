import { ChartTooltip, Grid, XAxis } from "@/components/okui/chart";
import { Deadline, Weekends } from "@/components/okui/chart-reference";
import { Line, LineChart } from "@/components/okui/line-chart";

// A project over three weeks: the scope, the work started and the work completed, each rising toward the scope.
const data = Array.from({ length: 22 }, (_, index) => ({
  date: new Date(Date.UTC(2026, 9, 1 + index)),
  scope: Math.round(100 * (1 - Math.exp(-(index + 1) / 5)) + 40),
  started: Math.round(100 * (1 - Math.exp(-(index + 1) / 6)) + 20),
  completed: Math.round(100 * (1 - Math.exp(-(index + 1) / 7))),
}));

// The weekends follow the language (Friday and Saturday in Arabic). The deadline is a line, a label and a striped
// stretch that fades out toward the end edge. Both are behind the series and draw only what is in view.
export default function LineChartCalendarExample() {
  return (
    <LineChart data={data} aria-label="Project progress" palette="default">
      <Grid />
      <Weekends />
      <Deadline date={new Date(Date.UTC(2026, 9, 15))} label="Due Oct 15" />
      <Line dataKey="scope" label="Scope" color="var(--chart-4)" />
      <Line dataKey="started" label="Started" color="var(--chart-2)" />
      <Line dataKey="completed" label="Completed" color="var(--chart-1)" />
      <XAxis />
      <ChartTooltip />
    </LineChart>
  );
}
