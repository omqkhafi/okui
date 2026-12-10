import { Field, FieldLabel } from "@/components/okui/field";
import { TagInput } from "@/components/okui/tag-input";
import { useOutcome } from "@/docs/outcome"; // @outcome

export default function TagInputUncontrolledExample() {
  const outcome = useOutcome(); // @outcome
  return (
    <Field>
      <FieldLabel>الكلمات المفتاحية</FieldLabel>
      <TagInput
        defaultValue={["واجهات", "عربي"]}
        onValueChange={outcome} // @outcome
        placeholder="أضف كلمة مفتاحية"
      />
    </Field>
  );
}
