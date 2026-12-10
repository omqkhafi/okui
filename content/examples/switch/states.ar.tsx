import { Field, FieldLabel } from "@/components/okui/field";
import { Label } from "@/components/okui/label";
import { Switch } from "@/components/okui/switch";
import { useOutcome } from "@/docs/outcome"; // @outcome

export default function SwitchStatesExample() {
  const outcome = useOutcome(); // @outcome
  return (
    <div className="flex flex-col gap-4">
      <Label>
        <Switch
          onCheckedChange={(value) => outcome(value, "switch")} // @outcome
        />
        متوقف
      </Label>
      <Label>
        <Switch
          onCheckedChange={(value) => outcome(value, "switch 2")} // @outcome
          defaultChecked
        />
        مفعّل
      </Label>
      <Label>
        <Switch
          onCheckedChange={(value) => outcome(value, "switch 3")} // @outcome
          disabled
          defaultChecked
        />
        معطّل
      </Label>
      <Label>
        <Switch
          onCheckedChange={(value) => outcome(value, "switch 4")} // @outcome
          readOnly
          defaultChecked
        />
        للقراءة فقط
      </Label>
      <Field orientation="horizontal" invalid>
        <Switch
          onCheckedChange={(value) => outcome(value, "switch 5")} // @outcome
        />
        <FieldLabel>غير صالح</FieldLabel>
      </Field>
    </div>
  );
}
