import { Field, FieldLabel } from "@/components/okui/field";
import { SegmentedControl, SegmentedControlItem } from "@/components/okui/segmented-control";

// Arrow keys on both axes still move between the items, and the surface slides along the column.
export default function SegmentedControlVerticalExample() {
  return (
    <Field>
      <FieldLabel>Vertical alignment</FieldLabel>
      <SegmentedControl orientation="vertical" defaultValue="middle">
        <SegmentedControlItem value="top">Top</SegmentedControlItem>
        <SegmentedControlItem value="middle">Middle</SegmentedControlItem>
        <SegmentedControlItem value="bottom">Bottom</SegmentedControlItem>
      </SegmentedControl>
    </Field>
  );
}
