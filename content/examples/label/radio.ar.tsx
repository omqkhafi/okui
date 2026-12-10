import { Label } from "@/components/okui/label";
import { RadioGroup, RadioGroupItem } from "@/components/okui/radio-group";

// A label around each radio makes the whole line a target. The question is named by the group.
export default function LabelRadioExample() {
  return (
    <RadioGroup aria-label="التوصيل" defaultValue="standard" className="w-full max-w-xs">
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
