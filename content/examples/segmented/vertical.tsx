import { Field, FieldLabel } from "@/components/okui/field";
import { Segmented, SegmentedItem } from "@/components/okui/segmented";

// Arrow keys on both axes still move between the items, and the surface slides along the column.
export default function SegmentedVerticalExample() {
  return (
    <Field>
      <FieldLabel>Vertical alignment</FieldLabel>
      <Segmented orientation="vertical" defaultValue="middle">
        <SegmentedItem value="top">Top</SegmentedItem>
        <SegmentedItem value="middle">Middle</SegmentedItem>
        <SegmentedItem value="bottom">Bottom</SegmentedItem>
      </Segmented>
    </Field>
  );
}
