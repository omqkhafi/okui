import { Field, FieldDescription, FieldLabel } from "@/components/okui/field";
import { Input } from "@/components/okui/input";
import { useOutcome } from "@/docs/outcome"; // @outcome

export default function FieldOrientationVerticalExample() {
  const outcome = useOutcome(); // @outcome
  return (
    <div className="w-full max-w-sm">
      <Field name="city" orientation="vertical">
        <FieldLabel>City</FieldLabel>
        <Input
          onValueChange={outcome} // @outcome
          fullWidth
          autoComplete="address-level2"
        />
        <FieldDescription>The label sits above the control.</FieldDescription>
      </Field>
    </div>
  );
}
