import { Label } from "@/components/okui/label";
import { Switch } from "@/components/okui/switch";
import { useOutcome } from "@/docs/outcome"; // @outcome

export default function SwitchSizesExample() {
  const outcome = useOutcome(); // @outcome
  return (
    <div className="flex flex-wrap items-center gap-6">
      <Label>
        <Switch
          onCheckedChange={(value) => outcome(value, "switch")} // @outcome
          size="sm"
          defaultChecked
        />
        Small
      </Label>
      <Label>
        <Switch
          onCheckedChange={(value) => outcome(value, "switch 2")} // @outcome
          defaultChecked
        />
        Default
      </Label>
      <Label>
        <Switch
          onCheckedChange={(value) => outcome(value, "switch 3")} // @outcome
          size="lg"
          defaultChecked
        />
        Large
      </Label>
    </div>
  );
}
