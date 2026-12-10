import { Field, FieldDescription, FieldLabel } from "@/components/okui/field";
import { TagInput } from "@/components/okui/tag-input";
import { useOutcome } from "@/docs/outcome"; // @outcome

const ROLES = ["مدير", "محرر", "مراجع", "مشاهد", "محاسب"];

export default function TagInputListOnlyExample() {
  const outcome = useOutcome(); // @outcome
  return (
    <Field>
      <FieldLabel>الأدوار</FieldLabel>
      <TagInput
        creatable={false}
        suggestions={ROLES}
        defaultValue={["محرر"]}
        onValueChange={outcome} // @outcome
        placeholder="اختر دورًا"
      />
      <FieldDescription>مع إيقاف creatable لا يُضاف نص ليس في القائمة.</FieldDescription>
    </Field>
  );
}
