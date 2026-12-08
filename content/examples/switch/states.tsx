import { Field, FieldLabel } from "@/components/okui/field";
import { Label } from "@/components/okui/label";
import { Switch } from "@/components/okui/switch";

export default function SwitchStatesExample() {
  return (
    <div className="flex flex-col gap-4">
      <Label>
        <Switch />
        Off
      </Label>
      <Label>
        <Switch defaultChecked />
        On
      </Label>
      <Label>
        <Switch disabled defaultChecked />
        Disabled
      </Label>
      <Label>
        <Switch readOnly defaultChecked />
        Read only
      </Label>
      <Field orientation="horizontal" invalid>
        <Switch />
        <FieldLabel>Invalid</FieldLabel>
      </Field>
    </div>
  );
}
