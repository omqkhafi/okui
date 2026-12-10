import { Field, FieldLabel } from "@/components/okui/field";
import { SegmentedControl, SegmentedControlItem } from "@/components/okui/segmented-control";

// A radio group drawn as buttons: one value, one tab stop, and the arrow keys check the next item.
// The label names the control, as in any field.
export default function SegmentedControlOverviewExample() {
  return (
    <Field>
      <FieldLabel>العرض</FieldLabel>
      <SegmentedControl defaultValue="list">
        <SegmentedControlItem value="list">قائمة</SegmentedControlItem>
        <SegmentedControlItem value="grid">شبكة</SegmentedControlItem>
        <SegmentedControlItem value="board">لوحة</SegmentedControlItem>
      </SegmentedControl>
    </Field>
  );
}
