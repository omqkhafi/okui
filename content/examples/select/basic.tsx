import { Field, FieldLabel } from "@/components/okui/field";
import { Select, SelectContent, SelectItem, SelectTrigger } from "@/components/okui/select";
import { useOutcome } from "@/docs/outcome"; // @outcome

export default function SelectBasicExample() {
  const outcome = useOutcome(); // @outcome
  return (
    <Field>
      <FieldLabel>Role</FieldLabel>
      <Select
        onValueChange={outcome} // @outcome
        placeholder="Select a role"
      >
        <SelectTrigger />
        <SelectContent>
          <SelectItem value="viewer">Viewer</SelectItem>
          <SelectItem value="editor">Editor</SelectItem>
          <SelectItem value="admin">Admin</SelectItem>
        </SelectContent>
      </Select>
    </Field>
  );
}
