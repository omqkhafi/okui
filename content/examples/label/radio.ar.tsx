import { Label } from "@/components/okui/label";
import { RadioGroup, RadioGroupItem } from "@/components/okui/radio-group";
import { useOutcome } from "@/docs/outcome"; // @outcome

// A label around each radio makes the whole line a target. The question is named by the group.
export default function LabelRadioExample() {
  const outcome = useOutcome(); // @outcome
  return (
    <RadioGroup
      onValueChange={outcome} // @outcome
      aria-label="التوصيل"
      defaultValue="standard"
      className="w-full max-w-xs"
    >
      <Label>
        <RadioGroupItem value="standard" />
        عادي، من 3 إلى 5 أيام
      </Label>
      <Label>
        <RadioGroupItem value="express" />
        سريع، في اليوم التالي
      </Label>
      <Label>
        <RadioGroupItem value="pickup" />
        استلام من المتجر
      </Label>
    </RadioGroup>
  );
}
