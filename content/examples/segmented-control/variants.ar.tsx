import { SegmentedControl } from "@/components/okui/segmented-control";

// `soft` is a tinted track with a raised surface, `outline` an edge with the accent, and `solid`
// the primary color under the choice.
export default function SegmentedControlVariantsExample() {
  const items = [
    { value: "list", label: "قائمة" },
    { value: "grid", label: "شبكة" },
    { value: "board", label: "لوحة" },
  ];
  return (
    <div className="flex flex-col items-start gap-4">
      <SegmentedControl aria-label="ناعم" variant="soft" defaultValue="grid" options={items} />
      <SegmentedControl aria-label="بحدود" variant="outline" defaultValue="grid" options={items} />
      <SegmentedControl aria-label="ممتلئ" variant="solid" defaultValue="grid" options={items} />
    </div>
  );
}
