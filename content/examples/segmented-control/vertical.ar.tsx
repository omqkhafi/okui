import { Field, FieldLabel } from "@/components/okui/field";
import { SegmentedControl, SegmentedControlItem } from "@/components/okui/segmented-control";

// Arrow keys on both axes still move between the items, and the surface slides along the column.
export default function SegmentedControlVerticalExample() {
  return (
    <Field>
      <FieldLabel>المحاذاة العمودية</FieldLabel>
      <SegmentedControl orientation="vertical" defaultValue="middle">
        <SegmentedControlItem value="top">أعلى</SegmentedControlItem>
        <SegmentedControlItem value="middle">وسط</SegmentedControlItem>
        <SegmentedControlItem value="bottom">أسفل</SegmentedControlItem>
      </SegmentedControl>
    </Field>
  );
}
