import { Waterfall, type WaterfallNode } from "@/components/okui/waterfall";

const trace: WaterfallNode[] = Array.from({ length: 2000 }, (_, job) => ({
  value: `job-${job + 1}`,
  label: `مهمة ${job + 1}`,
  start: job * 4,
  duration: 60,
  children: Array.from({ length: 4 }, (_, step) => ({
    value: `job-${job + 1}/step-${step + 1}`,
    label: `خطوة ${step + 1}`,
    start: job * 4 + step * 15,
    duration: 15,
  })),
}));

// Ten thousand spans, a few dozen rows in the page. `virtualized` renders only the rows near the
// scroller and places each one by offset, keeps the open spans for you, and still tells a screen
// reader every row's level, place and count. The keyboard moves to rows that are not rendered yet:
// press End to reach the last job. A fixed `range` keeps the axis from re-fitting as spans open.
export default function WaterfallVirtualizedExample() {
  return (
    <Waterfall
      aria-label="تتبّع البناء"
      items={trace}
      range={[0, 400]}
      virtualized
      height={288}
      defaultExpanded={["job-1"]}
    />
  );
}
