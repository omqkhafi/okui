import { RadioGroup, RadioGroupItem } from "@/components/okui/radio-group";
import { Label } from "@/components/okui/label";

// A grid by default. A class makes it a row: there is no `orientation` prop.
export default function RadioGroupRowExample() {
  return (
    <RadioGroup aria-label="Range" defaultValue="week" className="flex gap-6">
      <Label>
        <RadioGroupItem value="day" />
        Day
      </Label>
      <Label>
        <RadioGroupItem value="week" />
        Week
      </Label>
      <Label>
        <RadioGroupItem value="month" />
        Month
      </Label>
    </RadioGroup>
  );
}
