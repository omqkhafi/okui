import { Segmented } from "@/components/okui/segmented";

// Left out, `variant` follows the fields around it, as an Input does. Each look can be asked for:
// `outline` and `soft` are the field looks, `bare` has no box, and `solid` is the primary color
// and is never inherited.
export default function SegmentedVariantsExample() {
  const items = [
    { value: "list", label: "قائمة" },
    { value: "grid", label: "شبكة" },
    { value: "board", label: "لوحة" },
  ];
  return (
    <div className="flex flex-col items-start gap-4">
      <Segmented aria-label="بحدود" variant="outline" defaultValue="grid" options={items} />
      <Segmented aria-label="ناعم" variant="soft" defaultValue="grid" options={items} />
      <Segmented aria-label="بلا صندوق" variant="bare" defaultValue="grid" options={items} />
      <Segmented aria-label="ممتلئ" variant="solid" defaultValue="grid" options={items} />
    </div>
  );
}
