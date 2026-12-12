import { Field, FieldDescription, FieldLabel } from "@/components/okui/field";
import { Input } from "@/components/okui/input";
import { useOutcome } from "@/docs/outcome"; // @outcome

export default function FieldDisabledExample() {
  const outcome = useOutcome(); // @outcome
  return (
    <div className="w-full max-w-sm">
      <Field name="plan" disabled>
        <FieldLabel>Plan</FieldLabel>
        <Input
          onValueChange={outcome} // @outcome
          fullWidth
          defaultValue="Team"
        />
        <FieldDescription>Only an owner can change the plan.</FieldDescription>
      </Field>
    </div>
  );
}
