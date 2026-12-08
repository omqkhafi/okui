import { RadioGroup, RadioGroupItem } from "@/components/okui/radio-group";
import { Label } from "@/components/okui/label";

// A grid by default. A class makes it a row: there is no `orientation` prop.
export default function RadioGroupRowExample() {
  return (
    <RadioGroup aria-label="النطاق" defaultValue="week" className="flex gap-6">
      <Label>
        <RadioGroupItem value="day" />
        يوم
      </Label>
      <Label>
        <RadioGroupItem value="week" />
        أسبوع
      </Label>
      <Label>
        <RadioGroupItem value="month" />
        شهر
      </Label>
    </RadioGroup>
  );
}
