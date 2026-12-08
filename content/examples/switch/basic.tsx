import { Label } from "@/components/okui/label";
import { Switch } from "@/components/okui/switch";

// A Switch alone needs its text inside a label: the whole label is the target.
export default function SwitchBasicExample() {
  return (
    <Label>
      <Switch />
      Airplane mode
    </Label>
  );
}
