import { Segmented } from "@/components/okui/segmented";

// One flat style, two variants: a fill under the checked item, and the primary color for a state
// that must not be missed.
export default function SegmentedVariantsExample() {
  const items = [
    { value: "list", label: "List" },
    { value: "grid", label: "Grid" },
    { value: "board", label: "Board" },
  ];
  return (
    <div className="flex flex-col items-start gap-4">
      <Segmented aria-label="Default" defaultValue="grid" options={items} />
      <Segmented aria-label="Solid" variant="solid" defaultValue="grid" options={items} />
    </div>
  );
}
