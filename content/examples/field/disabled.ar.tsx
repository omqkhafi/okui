import { Field, FieldDescription, FieldLabel } from "@/components/okui/field";
import { Input } from "@/components/okui/input";

export default function FieldDisabledExample() {
  return (
    <div className="w-full max-w-sm">
      <Field name="plan" disabled>
        <FieldLabel>الباقة</FieldLabel>
        <Input fullWidth defaultValue="الفريق" />
        <FieldDescription>وحده المالك يستطيع تغيير الباقة.</FieldDescription>
      </Field>
    </div>
  );
}
