import { Field, FieldContent, FieldDescription, FieldLabel } from "@/components/okui/field";
import { Switch } from "@/components/okui/switch";
import { useOutcome } from "@/docs/outcome"; // @outcome

// Say why in a FieldDescription: the field links it to the switch, so it is read with it.
export default function SwitchDisabledReasonExample() {
  const outcome = useOutcome(); // @outcome
  return (
    <Field orientation="horizontal" disabled className="max-w-sm">
      <Switch
        onCheckedChange={outcome} // @outcome
        defaultChecked
      />
      <FieldContent>
        <FieldLabel>Encrypt backups</FieldLabel>
        <FieldDescription>Your organization manages this setting.</FieldDescription>
      </FieldContent>
    </Field>
  );
}
