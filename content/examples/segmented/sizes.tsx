import { Segmented } from "@/components/okui/segmented";

// The size is the height of the control, one of the six control sizes, with the radius that goes
// with it. The padding, gap, icon and text of the items are the control bundle of the same size.
export default function SegmentedSizesExample() {
  const items = [
    { value: "daily", label: "Daily" },
    { value: "weekly", label: "Weekly" },
    { value: "monthly", label: "Monthly" },
  ];
  return (
    <div className="flex flex-col items-start gap-4">
      <Segmented aria-label="Extra small" size="xs" defaultValue="weekly" options={items} />
      <Segmented aria-label="Small" size="sm" defaultValue="weekly" options={items} />
      <Segmented aria-label="Medium" defaultValue="weekly" options={items} />
      <Segmented aria-label="Large" size="lg" defaultValue="weekly" options={items} />
      <Segmented aria-label="Extra large" size="xl" defaultValue="weekly" options={items} />
      <Segmented aria-label="2x large" size="2xl" defaultValue="weekly" options={items} />
    </div>
  );
}
