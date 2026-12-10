import { Waterfall, type WaterfallNode } from "@/components/okui/waterfall";

const steps: WaterfallNode[] = [
  { value: "install", label: "install", start: 0, duration: 420, tone: "muted" },
  { value: "lint", label: "lint", start: 420, duration: 260, tone: "info" },
  { value: "test", label: "test", start: 420, duration: 910, tone: "success" },
  { value: "build", label: "build", start: 1330, duration: 540 },
];

// `size` sets the height of a row, its text and its bar: `sm`, `default` or `lg`. On a touch screen
// a row is never shorter than 44 px.
export default function WaterfallSizesExample() {
  return (
    <div className="flex w-full flex-col gap-6">
      <Waterfall aria-label="خطوات البناء، صغير" size="sm" items={steps} />
      <Waterfall aria-label="خطوات البناء، افتراضي" items={steps} />
      <Waterfall aria-label="خطوات البناء، كبير" size="lg" items={steps} />
    </div>
  );
}
