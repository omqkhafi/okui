import { Segmented } from "@/components/okui/segmented";

// The size is the height of the control, one of the control sizes, with the radius that goes with it.
export default function SegmentedSizesExample() {
  const items = [
    { value: "daily", label: "Daily" },
    { value: "weekly", label: "Weekly" },
    { value: "monthly", label: "Monthly" },
  ];
  return (
    <div className="flex flex-col items-start gap-4">
      <Segmented aria-label="Small" size="sm" defaultValue="weekly" options={items} />
      <Segmented aria-label="Medium" defaultValue="weekly" options={items} />
      <Segmented aria-label="Large" size="lg" defaultValue="weekly" options={items} />
    </div>
  );
}
