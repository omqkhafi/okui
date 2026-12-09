import { Field, FieldGroup, FieldLabel } from "@/components/okui/field";
import { Input } from "@/components/okui/input";

export default function FieldRequiredMarkerExample() {
  return (
    <div className="w-full max-w-sm">
      <FieldGroup>
        <Field name="email">
          <FieldLabel>البريد الإلكتروني</FieldLabel>
          <Input fullWidth type="email" required autoComplete="email" />
        </Field>
        <Field name="phone">
          <FieldLabel>الهاتف</FieldLabel>
          <Input fullWidth type="tel" autoComplete="tel" />
        </Field>
      </FieldGroup>
    </div>
  );
}
