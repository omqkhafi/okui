import { Field, FieldLabel } from "@/components/okui/field";
import { TagInput, type TagItem } from "@/components/okui/tag-input";
import { useOutcome } from "@/docs/outcome"; // @outcome

const PEOPLE: TagItem[] = [
  { value: "u-101", label: "Hollis Grant" },
  { value: "u-102", label: "Inès Moreau" },
  { value: "u-103", label: "Kofi Mensah" },
  { value: "u-104", label: "Wren Takahashi" },
];

export default function TagInputObjectsExample() {
  const outcome = useOutcome(); // @outcome
  return (
    <Field>
      <FieldLabel>Assignees</FieldLabel>
      <TagInput
        suggestions={PEOPLE}
        creatable={false}
        defaultValue={[PEOPLE[0]!]}
        onValueChange={outcome} // @outcome
        placeholder="Add a person"
      />
    </Field>
  );
}
