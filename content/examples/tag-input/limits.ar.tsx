import { Field, FieldDescription, FieldLabel } from "@/components/okui/field";
import { TagInput } from "@/components/okui/tag-input";
import { useOutcome } from "@/docs/outcome"; // @outcome

export default function TagInputLimitsExample() {
  const outcome = useOutcome(); // @outcome
  return (
    <Field>
      <FieldLabel>الوسوم</FieldLabel>
      <TagInput
        max={5}
        maxLength={16}
        showCount
        numerals="arabic"
        defaultValue={["إطلاق", "تحديث", "إصدار"]}
        onValueChange={outcome} // @outcome
        placeholder="حتى خمسة"
      />
      <FieldDescription>خمسة وسوم من ١٦ حرفًا على الأكثر. يُرفض السادس ويُعلَن ذلك.</FieldDescription>
    </Field>
  );
}
