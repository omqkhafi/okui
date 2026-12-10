import { Field, FieldLabel } from "@/components/okui/field";
import { Segmented, SegmentedItem } from "@/components/okui/segmented";

// A radio group drawn as buttons: one value, one tab stop, and the arrow keys check the next item.
// The label names the control, as in any field.
export default function SegmentedOverviewExample() {
  return (
    <Field>
      <FieldLabel>View</FieldLabel>
      <Segmented defaultValue="list">
        <SegmentedItem value="list">List</SegmentedItem>
        <SegmentedItem value="grid">Grid</SegmentedItem>
        <SegmentedItem value="board">Board</SegmentedItem>
      </Segmented>
    </Field>
  );
}
