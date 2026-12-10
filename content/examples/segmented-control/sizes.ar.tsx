import { SegmentedControl } from "@/components/okui/segmented-control";

// The size is the height of the control, one of the control sizes, with the radius that goes with it.
export default function SegmentedControlSizesExample() {
  const items = [
    { value: "daily", label: "يومي" },
    { value: "weekly", label: "أسبوعي" },
    { value: "monthly", label: "شهري" },
  ];
  return (
    <div className="flex flex-col items-start gap-4">
      <SegmentedControl aria-label="صغير" size="sm" defaultValue="weekly" options={items} />
      <SegmentedControl aria-label="متوسط" defaultValue="weekly" options={items} />
      <SegmentedControl aria-label="كبير" size="lg" defaultValue="weekly" options={items} />
    </div>
  );
}
