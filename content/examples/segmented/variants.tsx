import { Segmented } from "@/components/okui/segmented";

// Left out, `variant` follows the fields around it, as an Input does. Each look can be asked for:
// `outline` and `soft` are the field looks, `bare` has no box, and `solid` is the primary color
// and is never inherited.
export default function SegmentedVariantsExample() {
  const items = [
    { value: "list", label: "List" },
    { value: "grid", label: "Grid" },
    { value: "board", label: "Board" },
  ];
  return (
    <div className="flex flex-col items-start gap-4">
      <Segmented aria-label="Outline" variant="outline" defaultValue="grid" options={items} />
      <Segmented aria-label="Soft" variant="soft" defaultValue="grid" options={items} />
      <Segmented aria-label="Bare" variant="bare" defaultValue="grid" options={items} />
      <Segmented aria-label="Solid" variant="solid" defaultValue="grid" options={items} />
    </div>
  );
}
