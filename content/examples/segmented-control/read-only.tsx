import { Field, FieldLabel } from "@/components/okui/field";
import { SegmentedControl, SegmentedControlItem } from "@/components/okui/segmented-control";

// The value stays and still submits with a form. The items can be focused, the arrow keys move
// focus without checking anything, and a press plays a small nudge to say nothing will change.
export default function SegmentedControlReadOnlyExample() {
  return (
    <Field>
      <FieldLabel>Role</FieldLabel>
      <SegmentedControl readOnly defaultValue="admin">
        <SegmentedControlItem value="viewer">Viewer</SegmentedControlItem>
        <SegmentedControlItem value="editor">Editor</SegmentedControlItem>
        <SegmentedControlItem value="admin">Admin</SegmentedControlItem>
      </SegmentedControl>
    </Field>
  );
}
