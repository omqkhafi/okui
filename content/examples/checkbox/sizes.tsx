import { Checkbox } from "@/components/okui/checkbox";
import { Label } from "@/components/okui/label";

export default function CheckboxSizesExample() {
  return (
    <div className="flex flex-wrap items-center gap-6">
      <Label>
        <Checkbox size="sm" defaultChecked />
        Small
      </Label>
      <Label>
        <Checkbox defaultChecked />
        Default
      </Label>
      <Label>
        <Checkbox size="lg" defaultChecked />
        Large
      </Label>
    </div>
  );
}
