import { Field, FieldLabel } from "@/components/okui/field";
import { Segmented, SegmentedItem } from "@/components/okui/segmented";

// Arrow keys on both axes still move between the items, and the surface slides along the column.
export default function SegmentedVerticalExample() {
  return (
    <Field>
      <FieldLabel>المحاذاة العمودية</FieldLabel>
      <Segmented orientation="vertical" defaultValue="middle">
        <SegmentedItem value="top">أعلى</SegmentedItem>
        <SegmentedItem value="middle">وسط</SegmentedItem>
        <SegmentedItem value="bottom">أسفل</SegmentedItem>
      </Segmented>
    </Field>
  );
}
