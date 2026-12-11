import { Label } from "@/components/okui/label";
import { Radio, RadioItem } from "@/components/okui/radio";
import { useOutcome } from "@/docs/outcome"; // @outcome

// A label around each radio makes the whole line a target. The question is named by the group.
export default function LabelRadioExample() {
  const outcome = useOutcome(); // @outcome
  return (
    <Radio
      onValueChange={outcome} // @outcome
      aria-label="التوصيل"
      defaultValue="standard"
      className="w-full max-w-xs"
    >
      <Label>
        <RadioItem value="standard" />
        عادي، من 3 إلى 5 أيام
      </Label>
      <Label>
        <RadioItem value="express" />
        سريع، في اليوم التالي
      </Label>
      <Label>
        <RadioItem value="pickup" />
        استلام من المتجر
      </Label>
    </Radio>
  );
}
