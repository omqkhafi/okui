import { Field, FieldLabel } from "@/components/okui/field";
import { Segmented, SegmentedItem } from "@/components/okui/segmented";

// Arrow keys wrap from the last item to the first. `loop={false}` stops at the ends.
export default function SegmentedLoopExample() {
  return (
    <Field>
      <FieldLabel>Priority</FieldLabel>
      <Segmented loop={false} defaultValue="low">
        <SegmentedItem value="low">Low</SegmentedItem>
        <SegmentedItem value="medium">Medium</SegmentedItem>
        <SegmentedItem value="high">High</SegmentedItem>
      </Segmented>
    </Field>
  );
}
