import { Field, FieldDescription, FieldLabel } from "@/components/okui/field";
import { TagInput } from "@/components/okui/tag-input";

// A function can say why: a string it returns is the message of that tag.
const lowercase = (tag: string) => tag === tag.toLowerCase() || "استخدم أحرفًا صغيرة فقط";

export default function TagInputRejectInvalidExample() {
  return (
    <Field>
      <FieldLabel>المعرّفات</FieldLabel>
      <TagInput rejectInvalid validate={lowercase} minLength={3} placeholder="my-slug" />
      <FieldDescription>يبقى المعرّف الذي يفشل في الحقل نصًا ويهتز الحقل.</FieldDescription>
    </Field>
  );
}
