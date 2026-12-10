import { RadioGroup, RadioGroupItem } from "@/components/okui/radio-group";
import { Label } from "@/components/okui/label";
import { useOutcome } from "@/docs/outcome"; // @outcome

export default function RadioGroupStatesExample() {
  const outcome = useOutcome(); // @outcome
  return (
    <div className="flex flex-col gap-4">
      <RadioGroup
        onValueChange={(value) => outcome(value, "افتراضي")} // @outcome
        aria-label="افتراضي"
        defaultValue="a"
        className="flex gap-6"
      >
        <Label>
          <RadioGroupItem value="a" />
          مختار
        </Label>
        <Label>
          <RadioGroupItem value="b" />
          آخر
        </Label>
      </RadioGroup>
      <RadioGroup
        onValueChange={(value) => outcome(value, "معطّل")} // @outcome
        aria-label="معطّل"
        defaultValue="a"
        disabled
        className="flex gap-6"
      >
        <Label>
          <RadioGroupItem value="a" />
          معطّل
        </Label>
        <Label>
          <RadioGroupItem value="b" />
          آخر
        </Label>
      </RadioGroup>
      <RadioGroup
        onValueChange={(value) => outcome(value, "للقراءة فقط")} // @outcome
        aria-label="للقراءة فقط"
        defaultValue="a"
        readOnly
        className="flex gap-6"
      >
        <Label>
          <RadioGroupItem value="a" />
          للقراءة فقط
        </Label>
        <Label>
          <RadioGroupItem value="b" />
          آخر
        </Label>
      </RadioGroup>
      <RadioGroup
        onValueChange={(value) => outcome(value, "غير صالح")} // @outcome
        aria-label="غير صالح"
        aria-invalid
        className="flex gap-6"
      >
        <Label>
          <RadioGroupItem value="a" />
          غير صالح
        </Label>
        <Label>
          <RadioGroupItem value="b" />
          آخر
        </Label>
      </RadioGroup>
    </div>
  );
}
