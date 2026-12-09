import { Field, FieldDescription, FieldLabel } from "@/components/okui/field";
import { Input } from "@/components/okui/input";

export default function FieldBasicExample() {
  return (
    <div className="w-full max-w-sm">
      <Field name="username">
        <FieldLabel>اسم المستخدم</FieldLabel>
        <Input fullWidth autoComplete="username" />
        <FieldDescription>اختر اسمًا يعرفك به الآخرون.</FieldDescription>
      </Field>
    </div>
  );
}
