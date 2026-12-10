import { Label } from "@/components/okui/label";
import { RadioGroup, RadioGroupItem } from "@/components/okui/radio-group";
import { useOutcome } from "@/docs/outcome"; // @outcome

// A label around each radio makes the whole line a target. The question is named by the group.
export default function LabelRadioExample() {
  const outcome = useOutcome(); // @outcome
  return (
    <RadioGroup
      onValueChange={outcome} // @outcome
      aria-label="Delivery"
      defaultValue="standard"
      className="w-full max-w-xs"
    >
      <Label>
        <RadioGroupItem value="standard" />
        Standard, 3 to 5 days
      </Label>
      <Label>
        <RadioGroupItem value="express" />
        Express, next day
      </Label>
      <Label>
        <RadioGroupItem value="pickup" />
        Pick up in store
      </Label>
    </RadioGroup>
  );
}
