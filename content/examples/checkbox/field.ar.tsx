import { Checkbox } from "@/components/okui/checkbox";
import { Field, FieldContent, FieldDescription, FieldLabel } from "@/components/okui/field";

// Horizontal puts the control first, so it sits at the inline-start in either direction.
export default function CheckboxFieldExample() {
  return (
    <Field name="updates" orientation="horizontal" className="max-w-sm">
      <Checkbox defaultChecked />
      <FieldContent>
        <FieldLabel>تحديثات المنتج</FieldLabel>
        <FieldDescription>أخبار متفرقة عن الإصدارات الجديدة.</FieldDescription>
      </FieldContent>
    </Field>
  );
}
