import { Field, FieldLabel } from "@/components/okui/field";
import { Segmented, SegmentedItem } from "@/components/okui/segmented";

// It fills its container, and the items share the width equally.
export default function SegmentedFullWidthExample() {
  return (
    <div className="w-full max-w-sm">
      <Field>
        <FieldLabel>طريقة الدفع</FieldLabel>
        <Segmented fullWidth defaultValue="card">
          <SegmentedItem value="card">بطاقة</SegmentedItem>
          <SegmentedItem value="transfer">تحويل</SegmentedItem>
          <SegmentedItem value="cash">نقدًا</SegmentedItem>
        </Segmented>
      </Field>
    </div>
  );
}
