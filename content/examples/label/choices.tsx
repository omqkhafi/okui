import { Checkbox } from "@/components/okui/checkbox";
import { Label } from "@/components/okui/label";
import { Switch } from "@/components/okui/switch";
import { useOutcome } from "@/docs/outcome"; // @outcome

// A label around a checkbox or a switch makes the whole line the target: no id and no htmlFor.
export default function LabelChoicesExample() {
  const outcome = useOutcome(); // @outcome
  return (
    <div className="flex w-full max-w-xs flex-col gap-3">
      <Label>
        <Checkbox
          onCheckedChange={(value) => outcome(value, "terms")} // @outcome
          name="terms"
        />
        I accept the terms of service
      </Label>
      <Label>
        <Switch
          onCheckedChange={(value) => outcome(value, "offline")} // @outcome
          name="offline"
          defaultChecked
        />
        Keep downloads for offline use
      </Label>
    </div>
  );
}
