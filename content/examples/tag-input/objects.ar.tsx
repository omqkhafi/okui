import { Field, FieldLabel } from "@/components/okui/field";
import { TagInput, type TagItem } from "@/components/okui/tag-input";
import { useOutcome } from "@/docs/outcome"; // @outcome

const PEOPLE: TagItem[] = [
  { value: "u-101", label: "هلال العتيبي" },
  { value: "u-102", label: "ريم الحربي" },
  { value: "u-103", label: "كريم المنصوري" },
  { value: "u-104", label: "وفاء الشامسي" },
];

export default function TagInputObjectsExample() {
  const outcome = useOutcome(); // @outcome
  return (
    <Field>
      <FieldLabel>المكلَّفون</FieldLabel>
      <TagInput
        suggestions={PEOPLE}
        creatable={false}
        defaultValue={[PEOPLE[0]!]}
        onValueChange={outcome} // @outcome
        placeholder="أضف شخصًا"
      />
    </Field>
  );
}
