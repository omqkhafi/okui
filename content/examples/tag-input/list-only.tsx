import { Field, FieldDescription, FieldLabel } from "@/components/okui/field";
import { TagInput } from "@/components/okui/tag-input";
import { useOutcome } from "@/docs/outcome"; // @outcome

const ROLES = ["Admin", "Editor", "Reviewer", "Viewer", "Billing"];

export default function TagInputListOnlyExample() {
  const outcome = useOutcome(); // @outcome
  return (
    <Field>
      <FieldLabel>Roles</FieldLabel>
      <TagInput
        creatable={false}
        suggestions={ROLES}
        defaultValue={["Editor"]}
        onValueChange={outcome} // @outcome
        placeholder="Choose a role"
      />
      <FieldDescription>
        With creatable off, text that is not in the list is not added.
      </FieldDescription>
    </Field>
  );
}
