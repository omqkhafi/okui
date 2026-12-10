import { Field, FieldDescription, FieldLabel } from "@/components/okui/field";
import { TagInput } from "@/components/okui/tag-input";

// A function can say why: a string it returns is the message of that tag.
const lowercase = (tag: string) => tag === tag.toLowerCase() || "Use lowercase letters only";

export default function TagInputRejectInvalidExample() {
  return (
    <Field>
      <FieldLabel>Slugs</FieldLabel>
      <TagInput rejectInvalid validate={lowercase} minLength={3} placeholder="my-slug" />
      <FieldDescription>
        A slug that fails stays in the field as text and the field nudges.
      </FieldDescription>
    </Field>
  );
}
