import { Field, FieldGroup, FieldLabel } from "@/components/okui/field";
import { Input } from "@/components/okui/input";

export default function FieldOptionalMarkerExample() {
  return (
    <div className="w-full max-w-sm">
      <FieldGroup>
        <Field name="name">
          <FieldLabel>Full name</FieldLabel>
          <Input fullWidth required autoComplete="name" />
        </Field>
        <Field name="company">
          <FieldLabel optional>Company</FieldLabel>
          <Input fullWidth autoComplete="organization" />
        </Field>
      </FieldGroup>
    </div>
  );
}
