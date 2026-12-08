import { Checkbox } from "@/components/okui/checkbox";
import { Label } from "@/components/okui/label";

export default function CheckboxStatesExample() {
  return (
    <div className="flex flex-col gap-3">
      <Label>
        <Checkbox />
        Unchecked
      </Label>
      <Label>
        <Checkbox defaultChecked />
        Checked
      </Label>
      <Label>
        <Checkbox defaultChecked="indeterminate" />
        Indeterminate
      </Label>
      <Label>
        <Checkbox disabled />
        Disabled
      </Label>
      <Label>
        <Checkbox readOnly defaultChecked />
        Read only
      </Label>
      <Label>
        <Checkbox aria-invalid />
        Invalid
      </Label>
      <Label>
        <Checkbox required />
        Required
      </Label>
    </div>
  );
}
