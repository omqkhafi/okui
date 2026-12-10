import { Field, FieldLabel } from "@/components/okui/field";
import { TagInput } from "@/components/okui/tag-input";

const TAGS = ["alpha", "beta"];

export default function TagInputStatesExample() {
  return (
    <div className="flex w-80 max-w-full flex-col gap-4">
      <Field>
        <FieldLabel>Read-only</FieldLabel>
        <TagInput readOnly defaultValue={TAGS} fullWidth />
      </Field>
      <Field>
        <FieldLabel>Disabled</FieldLabel>
        <TagInput disabled defaultValue={TAGS} fullWidth />
      </Field>
      <Field>
        <FieldLabel>Invalid</FieldLabel>
        <TagInput invalid defaultValue={TAGS} fullWidth />
      </Field>
      <Field>
        <FieldLabel>Loading</FieldLabel>
        <TagInput loading defaultValue={TAGS} fullWidth />
      </Field>
    </div>
  );
}
