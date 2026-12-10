import { Field, FieldLabel } from "@/components/okui/field";
import { Segmented, SegmentedItem } from "@/components/okui/segmented";

// The value stays and still submits with a form. The items can be focused, the arrow keys move
// focus without checking anything, and a press plays a small nudge to say nothing will change.
export default function SegmentedReadOnlyExample() {
  return (
    <Field>
      <FieldLabel>الدور</FieldLabel>
      <Segmented readOnly defaultValue="admin">
        <SegmentedItem value="viewer">مشاهد</SegmentedItem>
        <SegmentedItem value="editor">محرّر</SegmentedItem>
        <SegmentedItem value="admin">مدير</SegmentedItem>
      </Segmented>
    </Field>
  );
}
