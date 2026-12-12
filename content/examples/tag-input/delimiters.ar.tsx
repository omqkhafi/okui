import { Field, FieldDescription, FieldLabel } from "@/components/okui/field";
import { TagInput } from "@/components/okui/tag-input";
import { useOutcome } from "@/docs/outcome"; // @outcome

export default function TagInputDelimitersExample() {
  const outcome = useOutcome(); // @outcome
  return (
    <Field>
      <FieldLabel>المهارات</FieldLabel>
      <TagInput
        delimiters={[",", "،", ";", "؛", " "]}
        onValueChange={outcome} // @outcome
        placeholder="ريأكت تايب سكربت"
      />
      <FieldDescription>
        تنهي المسافة والفاصلة والفاصلة العربية وكلتا الفاصلتين المنقوطتين الوسم. والصق قائمة لإضافتها
        كلها.
      </FieldDescription>
    </Field>
  );
}
