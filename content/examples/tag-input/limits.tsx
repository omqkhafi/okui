import { Field, FieldDescription, FieldLabel } from "@/components/okui/field";
import { TagInput } from "@/components/okui/tag-input";
import { useOutcome } from "@/docs/outcome"; // @outcome

export default function TagInputLimitsExample() {
  const outcome = useOutcome(); // @outcome
  return (
    <Field>
      <FieldLabel>Hashtags</FieldLabel>
      <TagInput
        max={5}
        maxLength={16}
        showCount
        defaultValue={["launch", "update", "release"]}
        onValueChange={outcome} // @outcome
        placeholder="Up to five"
      />
      <FieldDescription>
        Five tags of 16 characters at most. A sixth is refused and announced.
      </FieldDescription>
    </Field>
  );
}
