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
        <FieldLegend>Shipping address</FieldLegend>
        <FieldDescription>The legend variant titles a whole section.</FieldDescription>
        <FieldGroup>
          <Field name="street">
            <FieldLabel>Street</FieldLabel>
            <Input
              onValueChange={(value) => outcome(value, "input")} // @outcome
              fullWidth
              autoComplete="street-address"
            />
          </Field>
        </FieldGroup>
      </FieldSet>
      <FieldSet>
        <FieldLegend variant="label">Billing address</FieldLegend>
        <FieldDescription>The label variant is the size of a field label.</FieldDescription>
        <FieldGroup>
          <Field name="billing-street">
            <FieldLabel>Street</FieldLabel>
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
