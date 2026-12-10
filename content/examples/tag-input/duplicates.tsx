import { Field, FieldLabel } from "@/components/okui/field";
import { TagInput } from "@/components/okui/tag-input";

export default function TagInputDuplicatesExample() {
  return (
    <div className="flex w-80 max-w-full flex-col gap-4">
      <Field>
        <FieldLabel>Refused (default)</FieldLabel>
        <TagInput defaultValue={["red", "green"]} placeholder="Try “Red”" fullWidth />
      </Field>
      <Field>
        <FieldLabel>Allowed</FieldLabel>
        <TagInput
          allowDuplicates
          defaultValue={["red", "green"]}
          placeholder="Try “red”"
          fullWidth
        />
      </Field>
    </div>
  );
}
