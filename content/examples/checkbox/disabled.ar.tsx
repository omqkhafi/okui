import { Checkbox } from "@/components/okui/checkbox";
import { Field, FieldContent, FieldDescription, FieldLabel } from "@/components/okui/field";

export default function CheckboxDisabledExample() {
  return (
    <Field name="export" orientation="horizontal" disabled className="max-w-sm">
      <Checkbox />
      <FieldContent>
        <FieldLabel>تصدير بياناتي</FieldLabel>
        <FieldDescription>معطّل إلى أن تؤكد بريدك الإلكتروني.</FieldDescription>
      </FieldContent>
    </Field>
  );
}
