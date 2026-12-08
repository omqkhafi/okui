import { Label } from "@/components/okui/label";
import { Switch } from "@/components/okui/switch";

export default function SwitchSizesExample() {
  return (
    <div className="flex flex-wrap items-center gap-6">
      <Label>
        <Switch size="sm" defaultChecked />
        Small
      </Label>
      <Label>
        <Switch defaultChecked />
        Default
      </Label>
      <Label>
        <Switch size="lg" defaultChecked />
        Large
      </Label>
    </div>
  );
}
