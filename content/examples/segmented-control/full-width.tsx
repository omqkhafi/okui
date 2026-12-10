import { Field, FieldLabel } from "@/components/okui/field";
import { SegmentedControl, SegmentedControlItem } from "@/components/okui/segmented-control";

// It fills its container, and the items share the width equally.
export default function SegmentedControlFullWidthExample() {
  return (
    <div className="w-full max-w-sm">
      <Field>
        <FieldLabel>Payment method</FieldLabel>
        <SegmentedControl fullWidth defaultValue="card">
          <SegmentedControlItem value="card">Card</SegmentedControlItem>
          <SegmentedControlItem value="transfer">Transfer</SegmentedControlItem>
          <SegmentedControlItem value="cash">Cash</SegmentedControlItem>
        </SegmentedControl>
      </Field>
    </div>
  );
}
