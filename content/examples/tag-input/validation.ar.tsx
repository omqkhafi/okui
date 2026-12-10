import { Field, FieldDescription, FieldLabel } from "@/components/okui/field";
import { TagInput } from "@/components/okui/tag-input";
import { useOutcome } from "@/docs/outcome"; // @outcome

const EMAIL = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;

export default function TagInputValidationExample() {
  const outcome = useOutcome(); // @outcome
  return (
    <Field>
      <FieldLabel>الدعوة بالبريد الإلكتروني</FieldLabel>
      <TagInput
        pattern={EMAIL}
        defaultValue={["sara@example.com", "omar@example"]}
        onValueChange={outcome} // @outcome
        placeholder="name@example.com"
      />
      <FieldDescription>يُضاف العنوان غير المطابق باللون الأحمر لتصلحه أو تحذفه.</FieldDescription>
    </Field>
  );
}
