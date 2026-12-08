import { Field, FieldLabel } from "@/components/okui/field";
import { Label } from "@/components/okui/label";
import { Switch } from "@/components/okui/switch";

export default function SwitchStatesExample() {
  return (
    <div className="flex flex-col gap-4">
      <Label>
        <Switch />
        متوقف
      </Label>
      <Label>
        <Switch defaultChecked />
        مفعّل
      </Label>
      <Label>
        <Switch disabled defaultChecked />
        معطّل
      </Label>
      <Label>
        <Switch readOnly defaultChecked />
        للقراءة فقط
      </Label>
      <Field orientation="horizontal" invalid>
        <Switch />
        <FieldLabel>غير صالح</FieldLabel>
      </Field>
    </div>
  );
}
