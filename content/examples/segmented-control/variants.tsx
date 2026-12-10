import { SegmentedControl } from "@/components/okui/segmented-control";

// `soft` is a tinted track with a raised surface, `outline` an edge with the accent, and `solid`
// the primary color under the choice.
export default function SegmentedControlVariantsExample() {
  const items = [
    { value: "list", label: "List" },
    { value: "grid", label: "Grid" },
    { value: "board", label: "Board" },
  ];
  return (
    <div className="flex flex-col items-start gap-4">
      <SegmentedControl aria-label="Soft" variant="soft" defaultValue="grid" options={items} />
      <SegmentedControl
        aria-label="Outline"
        variant="outline"
        defaultValue="grid"
        options={items}
      />
      <SegmentedControl aria-label="Solid" variant="solid" defaultValue="grid" options={items} />
    </div>
  );
}
