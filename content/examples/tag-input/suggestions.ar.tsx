import { Field, FieldLabel } from "@/components/okui/field";
import { TagInput } from "@/components/okui/tag-input";
import { useOutcome } from "@/docs/outcome"; // @outcome

const FRAMEWORKS = ["نكست", "أسترو", "ريمكس", "سفيلت كيت", "إنجولار", "سوليد ستارت", "كويك"];

export default function TagInputSuggestionsExample() {
  const outcome = useOutcome(); // @outcome
  return (
    <Field>
      <FieldLabel>الأطر</FieldLabel>
      <TagInput
        suggestions={FRAMEWORKS}
        defaultValue={["أسترو"]}
        onValueChange={outcome} // @outcome
        placeholder="اختر أو اكتب إطارًا"
      />
    </Field>
  );
}
