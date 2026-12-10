import { Checkbox } from "@/components/okui/checkbox";
import { Label } from "@/components/okui/label";
import { Switch } from "@/components/okui/switch";

// A label around a checkbox or a switch makes the whole line the target: no id and no htmlFor.
export default function LabelChoicesExample() {
  return (
    <div className="flex w-full max-w-xs flex-col gap-3">
      <Label>
        <Checkbox name="terms" />
        أوافق على شروط الخدمة
      </Label>
      <Label>
        <Switch name="offline" defaultChecked />
        احتفظ بالتنزيلات للاستخدام دون اتصال
      </Label>
    </div>
  );
}
