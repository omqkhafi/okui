import { Field, FieldLabel } from "@/components/okui/field";
import { Select, SelectContent, SelectItem, SelectTrigger } from "@/components/okui/select";
import { useOutcome } from "@/docs/outcome"; // @outcome

// Focus stays on the field while the list is open, as in a native select. The field points at the
// highlighted option instead of handing focus to it.
export default function SelectVirtualFocusExample() {
  const outcome = useOutcome(); // @outcome
  return (
    <Field>
      <FieldLabel>Time zone</FieldLabel>
      <Select
        onValueChange={outcome} // @outcome
        virtualFocus
        placeholder="Select a time zone"
      >
        <SelectTrigger />
        <SelectContent>
          <SelectItem value="utc">UTC</SelectItem>
          <SelectItem value="cet">Central European Time</SelectItem>
          <SelectItem value="ast">Arabia Standard Time</SelectItem>
          <SelectItem value="jst">Japan Standard Time</SelectItem>
        </SelectContent>
      </Select>
    </Field>
  );
}
