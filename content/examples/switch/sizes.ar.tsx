import { Label } from "@/components/okui/label";
import { Switch } from "@/components/okui/switch";

export default function SwitchSizesExample() {
  return (
    <div className="flex flex-wrap items-center gap-6">
      <Label>
        <Switch size="sm" defaultChecked />
        صغير
      </Label>
      <Label>
        <Switch defaultChecked />
        افتراضي
      </Label>
      <Label>
        <Switch size="lg" defaultChecked />
        كبير
      </Label>
    </div>
  );
}
