import { Checkbox } from "@/components/okui/checkbox";
import { Field, FieldContent, FieldError, FieldLabel } from "@/components/okui/field";

// `invalid` on the Field marks the box and its label, and the error is linked to the box.
export default function CheckboxInvalidExample() {
  return (
    <Field name="terms" orientation="horizontal" invalid className="max-w-sm">
      <Checkbox />
      <FieldContent>
        <FieldLabel>أوافق على شروط الخدمة</FieldLabel>
        <FieldError>يجب أن توافق على الشروط للمتابعة.</FieldError>
      </FieldContent>
    </Field>
  );
}
