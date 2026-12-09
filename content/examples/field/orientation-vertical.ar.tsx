import { Field, FieldDescription, FieldLabel } from "@/components/okui/field";
import { Input } from "@/components/okui/input";

export default function FieldOrientationVerticalExample() {
  return (
    <div className="w-full max-w-sm">
      <Field name="city" orientation="vertical">
        <FieldLabel>المدينة</FieldLabel>
        <Input fullWidth autoComplete="address-level2" />
        <FieldDescription>تقع التسمية فوق عنصر التحكم.</FieldDescription>
      </Field>
    </div>
  );
}
