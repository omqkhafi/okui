import { Field, FieldContent, FieldDescription, FieldLabel } from "@/components/okui/field";
import { Input } from "@/components/okui/input";

export default function FieldOrientationHorizontalExample() {
  return (
    <div className="w-full max-w-sm">
      <Field name="quantity" orientation="horizontal">
        <Input
          fullWidth
          type="number"
          min={1}
          max={99}
          defaultValue="1"
          className="w-20 shrink-0"
        />
        <FieldContent>
          <FieldLabel>Quantity</FieldLabel>
          <FieldDescription>The control comes first, so it sits at the start.</FieldDescription>
        </FieldContent>
      </Field>
    </div>
  );
}
