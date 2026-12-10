import { Field, FieldLabel } from "@/components/okui/field";
import { Segmented, SegmentedItem } from "@/components/okui/segmented";

// It fills its container, and the items share the width equally.
export default function SegmentedFullWidthExample() {
  return (
    <div className="w-full max-w-sm">
      <Field>
        <FieldLabel>Payment method</FieldLabel>
        <Segmented fullWidth defaultValue="card">
          <SegmentedItem value="card">Card</SegmentedItem>
          <SegmentedItem value="transfer">Transfer</SegmentedItem>
          <SegmentedItem value="cash">Cash</SegmentedItem>
        </Segmented>
      </Field>
    </div>
  );
}
