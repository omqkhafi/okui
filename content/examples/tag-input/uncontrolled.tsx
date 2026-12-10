import { Field, FieldLabel } from "@/components/okui/field";
import { TagInput } from "@/components/okui/tag-input";
import { useOutcome } from "@/docs/outcome"; // @outcome

export default function TagInputUncontrolledExample() {
  const outcome = useOutcome(); // @outcome
  return (
    <Field>
      <FieldLabel>Keywords</FieldLabel>
      <TagInput
        defaultValue={["ui", "arabic"]}
        onValueChange={outcome} // @outcome
        placeholder="Add a keyword"
      />
    </Field>
  );
}
