import { Field, FieldDescription, FieldLabel } from "@/components/okui/field";
import { TagInput } from "@/components/okui/tag-input";
import { useOutcome } from "@/docs/outcome"; // @outcome

export default function TagInputDelimitersExample() {
  const outcome = useOutcome(); // @outcome
  return (
    <Field>
      <FieldLabel>Skills</FieldLabel>
      <TagInput
        delimiters={[",", "،", ";", "؛", " "]}
        onValueChange={outcome} // @outcome
        placeholder="react ts css"
      />
      <FieldDescription>
        A space, a comma, an Arabic comma and both semicolons end a tag. Paste a list to add all of
        it.
      </FieldDescription>
    </Field>
  );
}
