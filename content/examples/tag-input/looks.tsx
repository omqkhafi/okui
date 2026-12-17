import { Field, FieldLabel } from "@/components/okui/field";
import { TagInput } from "@/components/okui/tag-input";

const TAGS = ["one", "two", "three"];

export default function TagInputLooksExample() {
  return (
    <div className="flex w-80 max-w-full flex-col gap-4">
      <Field>
        <FieldLabel>Soft</FieldLabel>
        <TagInput variant="soft" defaultValue={TAGS} fullWidth />
      </Field>
      <Field>
        <FieldLabel>Bare</FieldLabel>
        <TagInput variant="bare" focusLine defaultValue={TAGS} fullWidth />
      </Field>
      <Field>
        <FieldLabel>Soft with the focus ring</FieldLabel>
        <TagInput focusRing defaultValue={TAGS} fullWidth />
      </Field>
    </div>
  );
}
