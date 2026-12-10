import { Field, FieldDescription, FieldGroup, FieldLabel } from "@/components/okui/field";
import { Input } from "@/components/okui/input";

// Free text follows the first strong letter typed. An email address stays in its own order.
export default function InputDirectionExample() {
  return (
    <div className="w-full max-w-xs">
      <FieldGroup>
        <Field>
          <FieldLabel>الاسم</FieldLabel>
          <Input fullWidth defaultValue="نورة الحداد" />
          <FieldDescription>اكتب بحروف لاتينية: يبدأ النص من الجهة الأخرى.</FieldDescription>
        </Field>
        <Field>
          <FieldLabel>البريد الإلكتروني</FieldLabel>
          <Input fullWidth type="email" defaultValue="nora@example.com" />
          <FieldDescription>العنوان يُقرأ دائمًا في اتجاه واحد.</FieldDescription>
        </Field>
      </FieldGroup>
    </div>
  );
}
