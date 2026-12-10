import { Field, FieldLabel } from "@/components/okui/field";
import { SegmentedControl, SegmentedControlItem } from "@/components/okui/segmented-control";

// Arrow keys wrap from the last item to the first. `loop={false}` stops at the ends.
export default function SegmentedControlLoopExample() {
  return (
    <Field>
      <FieldLabel>الأولوية</FieldLabel>
      <SegmentedControl loop={false} defaultValue="low">
        <SegmentedControlItem value="low">منخفضة</SegmentedControlItem>
        <SegmentedControlItem value="medium">متوسطة</SegmentedControlItem>
        <SegmentedControlItem value="high">عالية</SegmentedControlItem>
      </SegmentedControl>
    </Field>
  );
}
