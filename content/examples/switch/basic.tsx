import { Label } from "@/components/okui/label";
import { Switch } from "@/components/okui/switch";
import { useOutcome } from "@/docs/outcome"; // @outcome

// A Switch alone needs its text inside a label: the whole label is the target.
export default function SwitchBasicExample() {
  const outcome = useOutcome(); // @outcome
  return (
    <Label>
      <Switch
        onCheckedChange={outcome} // @outcome
      />
      Airplane mode
    </Label>
  );
}
