import { Segmented } from "@/components/okui/segmented";

// One flat style, two variants: a fill under the checked item, and the primary color for a state
// that must not be missed.
export default function SegmentedVariantsExample() {
  const items = [
    { value: "list", label: "قائمة" },
    { value: "grid", label: "شبكة" },
    { value: "board", label: "لوحة" },
  ];
  return (
    <div className="flex flex-col items-start gap-4">
      <Segmented aria-label="افتراضي" defaultValue="grid" options={items} />
      <Segmented aria-label="ممتلئ" variant="solid" defaultValue="grid" options={items} />
    </div>
  );
}
