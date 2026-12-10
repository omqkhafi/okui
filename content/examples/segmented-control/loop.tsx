import { Field, FieldLabel } from "@/components/okui/field";
import { SegmentedControl, SegmentedControlItem } from "@/components/okui/segmented-control";

// Arrow keys wrap from the last item to the first. `loop={false}` stops at the ends.
export default function SegmentedControlLoopExample() {
  return (
    <Field>
      <FieldLabel>Priority</FieldLabel>
      <SegmentedControl loop={false} defaultValue="low">
        <SegmentedControlItem value="low">Low</SegmentedControlItem>
        <SegmentedControlItem value="medium">Medium</SegmentedControlItem>
        <SegmentedControlItem value="high">High</SegmentedControlItem>
      </SegmentedControl>
    </Field>
  );
}
