import { Checkbox } from "@/components/okui/checkbox";
import { Label } from "@/components/okui/label";

export default function CheckboxSizesExample() {
  return (
    <div className="flex flex-wrap items-center gap-6">
      <Label>
        <Checkbox size="sm" defaultChecked />
        صغير
      </Label>
      <Label>
        <Checkbox defaultChecked />
        افتراضي
      </Label>
      <Label>
        <Checkbox size="lg" defaultChecked />
        كبير
      </Label>
    </div>
  );
}
