import { Label } from "@/components/okui/label";
import { Radio, RadioItem } from "@/components/okui/radio";
import { useOutcome } from "@/docs/outcome"; // @outcome

// A label around each radio makes the whole line a target. The question is named by the group.
export default function LabelRadioExample() {
  const outcome = useOutcome(); // @outcome
  return (
    <Radio
      onValueChange={outcome} // @outcome
      aria-label="Delivery"
      defaultValue="standard"
      className="w-full max-w-xs"
    >
      <Label>
        <RadioItem value="standard" />
        Standard, 3 to 5 days
      </Label>
      <Label>
        <RadioItem value="express" />
        Express, next day
      </Label>
      <Label>
        <RadioItem value="pickup" />
        Pick up in store
      </Label>
    </Radio>
  );
}
