import { Field, FieldLabel } from "@/components/okui/field";
import { SegmentedControl, SegmentedControlItem } from "@/components/okui/segmented-control";

// It fills its container, and the items share the width equally.
export default function SegmentedControlFullWidthExample() {
  return (
    <div className="w-full max-w-sm">
      <Field>
        <FieldLabel>طريقة الدفع</FieldLabel>
        <SegmentedControl fullWidth defaultValue="card">
          <SegmentedControlItem value="card">بطاقة</SegmentedControlItem>
          <SegmentedControlItem value="transfer">تحويل</SegmentedControlItem>
          <SegmentedControlItem value="cash">نقدًا</SegmentedControlItem>
        </SegmentedControl>
      </Field>
    </div>
  );
}
