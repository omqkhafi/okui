import { Radio, RadioItem } from "@/components/okui/radio";
import { Label } from "@/components/okui/label";
import { useOutcome } from "@/docs/outcome"; // @outcome

export default function RadioStatesExample() {
  const outcome = useOutcome(); // @outcome
  return (
    <div className="flex flex-col gap-4">
      <Radio
        onValueChange={(value) => outcome(value, "افتراضي")} // @outcome
        aria-label="افتراضي"
        defaultValue="a"
        className="flex gap-6"
      >
        <Label>
          <RadioItem value="a" />
          مختار
        </Label>
        <Label>
          <RadioItem value="b" />
          آخر
        </Label>
      </Radio>
      <Radio
        onValueChange={(value) => outcome(value, "معطّل")} // @outcome
        aria-label="معطّل"
        defaultValue="a"
        disabled
        className="flex gap-6"
      >
        <Label>
          <RadioItem value="a" />
          معطّل
        </Label>
        <Label>
          <RadioItem value="b" />
          آخر
        </Label>
      </Radio>
      <Radio
        onValueChange={(value) => outcome(value, "للقراءة فقط")} // @outcome
        aria-label="للقراءة فقط"
        defaultValue="a"
        readOnly
        className="flex gap-6"
      >
        <Label>
          <RadioItem value="a" />
          للقراءة فقط
        </Label>
        <Label>
          <RadioItem value="b" />
          آخر
        </Label>
      </Radio>
      <Radio
        onValueChange={(value) => outcome(value, "غير صالح")} // @outcome
        aria-label="غير صالح"
        aria-invalid
        className="flex gap-6"
      >
        <Label>
          <RadioItem value="a" />
          غير صالح
        </Label>
        <Label>
          <RadioItem value="b" />
          آخر
        </Label>
      </Radio>
    </div>
  );
}
