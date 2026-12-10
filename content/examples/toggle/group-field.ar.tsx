import { FieldDescription, FieldLegend, FieldSet } from "@/components/okui/field";
import { ToggleGroup, ToggleGroupItem } from "@/components/okui/toggle";
import { useOutcome } from "@/docs/outcome"; // @outcome

// The FieldSet is named by its legend, which also names the group inside it.
export default function ToggleGroupFieldExample() {
  const outcome = useOutcome(); // @outcome
  return (
    <FieldSet className="max-w-sm gap-3">
      <FieldLegend variant="label" className="mb-0">
        نمط النص
      </FieldLegend>
      <ToggleGroup
        onValueChange={outcome} // @outcome
        multiple
        variant="outline"
        defaultValue={["bold"]}
      >
        <ToggleGroupItem value="bold">غامق</ToggleGroupItem>
        <ToggleGroupItem value="italic">مائل</ToggleGroupItem>
      </ToggleGroup>
      <FieldDescription>يُطبَّق على النص المحدد.</FieldDescription>
    </FieldSet>
  );
}
