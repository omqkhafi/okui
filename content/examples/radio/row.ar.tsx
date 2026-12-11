import { Radio, RadioItem } from "@/components/okui/radio";
import { Label } from "@/components/okui/label";
import { useOutcome } from "@/docs/outcome"; // @outcome

// A grid by default. A class makes it a row: there is no `orientation` prop.
export default function RadioRowExample() {
  const outcome = useOutcome(); // @outcome
  return (
    <Radio
      onValueChange={outcome} // @outcome
      aria-label="النطاق"
      defaultValue="week"
      className="flex gap-6"
    >
      <Label>
        <RadioItem value="day" />
        يوم
      </Label>
      <Label>
        <RadioItem value="week" />
        أسبوع
      </Label>
      <Label>
        <RadioItem value="month" />
        شهر
      </Label>
    </Radio>
  );
}
