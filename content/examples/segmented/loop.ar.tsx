import { Field, FieldLabel } from "@/components/okui/field";
import { Segmented, SegmentedItem } from "@/components/okui/segmented";

// Arrow keys wrap from the last item to the first. `loop={false}` stops at the ends.
export default function SegmentedLoopExample() {
  return (
    <Field>
      <FieldLabel>الأولوية</FieldLabel>
      <Segmented loop={false} defaultValue="low">
        <SegmentedItem value="low">منخفضة</SegmentedItem>
        <SegmentedItem value="medium">متوسطة</SegmentedItem>
        <SegmentedItem value="high">عالية</SegmentedItem>
      </Segmented>
    </Field>
  );
}
