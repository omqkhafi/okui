import { Checkbox } from "@/components/okui/checkbox";
import { Label } from "@/components/okui/label";

export default function CheckboxStatesExample() {
  return (
    <div className="flex flex-col gap-3">
      <Label>
        <Checkbox />
        غير محددة
      </Label>
      <Label>
        <Checkbox defaultChecked />
        محددة
      </Label>
      <Label>
        <Checkbox defaultChecked="indeterminate" />
        غير محسومة
      </Label>
      <Label>
        <Checkbox disabled />
        معطّلة
      </Label>
      <Label>
        <Checkbox readOnly defaultChecked />
        للقراءة فقط
      </Label>
      <Label>
        <Checkbox aria-invalid />
        غير صالحة
      </Label>
      <Label>
        <Checkbox required />
        مطلوبة
      </Label>
    </div>
  );
}
