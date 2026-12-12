import { Field, FieldLabel } from "@/components/okui/field";
import { Segmented, SegmentedItem } from "@/components/okui/segmented";

// The value stays and still submits with a form. The items can be focused, the arrow keys move
// focus without checking anything, and a press plays a small nudge to say nothing will change.
export default function SegmentedReadOnlyExample() {
  return (
    <Field>
      <FieldLabel>Role</FieldLabel>
      <Segmented readOnly defaultValue="admin">
        <SegmentedItem value="viewer">Viewer</SegmentedItem>
        <SegmentedItem value="editor">Editor</SegmentedItem>
        <SegmentedItem value="admin">Admin</SegmentedItem>
      </Segmented>
    </Field>
  );
}
