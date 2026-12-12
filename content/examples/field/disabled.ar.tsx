import { Field, FieldDescription, FieldLabel } from "@/components/okui/field";
import { Input } from "@/components/okui/input";
import { useOutcome } from "@/docs/outcome"; // @outcome

export default function FieldDisabledExample() {
  const outcome = useOutcome(); // @outcome
  return (
    <div className="w-full max-w-sm">
      <Field name="plan" disabled>
        <FieldLabel>الباقة</FieldLabel>
        <Input
          onValueChange={outcome} // @outcome
          fullWidth
          defaultValue="الفريق"
        />
        <FieldDescription>وحده المالك يستطيع تغيير الباقة.</FieldDescription>
      </Field>
    </div>
  );
}
