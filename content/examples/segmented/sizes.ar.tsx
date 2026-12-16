import { Segmented } from "@/components/okui/segmented";

// The size is the height of the control, one of the six control sizes, with the radius that goes
// with it. The padding, gap, icon and text of the items are the control bundle of the same size.
export default function SegmentedSizesExample() {
  const items = [
    { value: "daily", label: "يومي" },
    { value: "weekly", label: "أسبوعي" },
    { value: "monthly", label: "شهري" },
  ];
  return (
    <div className="flex flex-col items-start gap-4">
      <Segmented aria-label="صغير جدًا" size="xs" defaultValue="weekly" options={items} />
      <Segmented aria-label="صغير" size="sm" defaultValue="weekly" options={items} />
      <Segmented aria-label="متوسط" defaultValue="weekly" options={items} />
      <Segmented aria-label="كبير" size="lg" defaultValue="weekly" options={items} />
      <Segmented aria-label="كبير جدًا" size="xl" defaultValue="weekly" options={items} />
      <Segmented aria-label="ضخم" size="2xl" defaultValue="weekly" options={items} />
    </div>
  );
}
