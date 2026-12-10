import { Field, FieldLabel } from "@/components/okui/field";
import { SegmentedControl, SegmentedControlItem } from "@/components/okui/segmented-control";

// The value stays and still submits with a form. The items can be focused, the arrow keys move
// focus without checking anything, and a press plays a small nudge to say nothing will change.
export default function SegmentedControlReadOnlyExample() {
  return (
    <Field>
      <FieldLabel>الدور</FieldLabel>
      <SegmentedControl readOnly defaultValue="admin">
        <SegmentedControlItem value="viewer">مشاهد</SegmentedControlItem>
        <SegmentedControlItem value="editor">محرّر</SegmentedControlItem>
        <SegmentedControlItem value="admin">مدير</SegmentedControlItem>
      </SegmentedControl>
    </Field>
  );
}
