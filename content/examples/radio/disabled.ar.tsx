import { Field, FieldDescription, FieldLabel } from "@/components/okui/field";
import { Label } from "@/components/okui/label";
import { Radio, RadioItem } from "@/components/okui/radio";
import { useOutcome } from "@/docs/outcome"; // @outcome

export default function RadioDisabledExample() {
  const outcome = useOutcome(); // @outcome
  return (
    <Field name="region" disabled className="max-w-sm">
      <FieldLabel>منطقة البيانات</FieldLabel>
      <Radio
        onValueChange={outcome} // @outcome
        defaultValue="eu"
      >
        <Label>
          <RadioItem value="eu" />
          أوروبا
        </Label>
        <Label>
          <RadioItem value="us" />
          الولايات المتحدة
        </Label>
      </Radio>
      <FieldDescription>لا تتغير بعد إنشاء مساحة العمل.</FieldDescription>
    </Field>
  );
}
