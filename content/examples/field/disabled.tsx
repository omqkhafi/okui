import { Field, FieldDescription, FieldLabel } from "@/components/okui/field";
import { Input } from "@/components/okui/input";

export default function FieldDisabledExample() {
  return (
    <div className="w-full max-w-sm">
      <Field name="plan" disabled>
        <FieldLabel>Plan</FieldLabel>
        <Input fullWidth defaultValue="Team" />
        <FieldDescription>Only an owner can change the plan.</FieldDescription>
      </Field>
    </div>
  );
}
