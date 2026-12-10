import {
  Field,
  FieldDescription,
  FieldGroup,
  FieldLabel,
  FieldLegend,
  FieldSet,
} from "@/components/okui/field";
import { Input } from "@/components/okui/input";
import { useOutcome } from "@/docs/outcome"; // @outcome

export default function FieldLegendVariantsExample() {
  const outcome = useOutcome(); // @outcome
  return (
    <div className="flex w-full max-w-sm flex-col gap-8">
      <FieldSet>
        <FieldLegend>عنوان الشحن</FieldLegend>
        <FieldDescription>يعنون نمط legend قسمًا كاملًا.</FieldDescription>
        <FieldGroup>
          <Field name="street">
            <FieldLabel>الشارع</FieldLabel>
            <Input
              onValueChange={(value) => outcome(value, "input")} // @outcome
              fullWidth
              autoComplete="street-address"
            />
          </Field>
        </FieldGroup>
      </FieldSet>
      <FieldSet>
        <FieldLegend variant="label">عنوان الفوترة</FieldLegend>
        <FieldDescription>يساوي نمط label حجم تسمية الحقل.</FieldDescription>
        <FieldGroup>
          <Field name="billing-street">
            <FieldLabel>الشارع</FieldLabel>
            <Input
              onValueChange={(value) => outcome(value, "input 2")} // @outcome
              fullWidth
              autoComplete="billing street-address"
            />
          </Field>
        </FieldGroup>
      </FieldSet>
    </div>
  );
}
