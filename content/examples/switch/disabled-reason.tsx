import { Field, FieldContent, FieldDescription, FieldLabel } from "@/components/okui/field";
import { Switch } from "@/components/okui/switch";

// Say why in a FieldDescription: the field links it to the switch, so it is read with it.
export default function SwitchDisabledReasonExample() {
  return (
    <Field orientation="horizontal" disabled className="max-w-sm">
      <Switch defaultChecked />
      <FieldContent>
        <FieldLabel>Encrypt backups</FieldLabel>
        <FieldDescription>Your organization manages this setting.</FieldDescription>
      </FieldContent>
    </Field>
  );
}
