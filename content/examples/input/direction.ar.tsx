import { EmailInput } from "@/components/okui/email-input";
import { Field, FieldDescription, FieldGroup, FieldLabel } from "@/components/okui/field";
import { Input } from "@/components/okui/input";
import { useOutcome } from "@/docs/outcome"; // @outcome

// Free text follows the first strong letter typed. An email address stays in its own order.
export default function InputDirectionExample() {
  const outcome = useOutcome(); // @outcome
  return (
    <div className="w-full max-w-xs">
      <FieldGroup>
        <Field>
          <FieldLabel>الاسم</FieldLabel>
          <Input
            onValueChange={(value) => outcome(value, "input")} // @outcome
            fullWidth
            defaultValue="نورة الحداد"
          />
          <FieldDescription>اكتب بحروف لاتينية: يبدأ النص من الجهة الأخرى.</FieldDescription>
        </Field>
        <Field>
          <FieldLabel>البريد الإلكتروني</FieldLabel>
          <EmailInput
            onValueChange={(value) => outcome(value, "input 2")} // @outcome
            fullWidth
            defaultValue="nora@example.com"
          />
          <FieldDescription>العنوان يُقرأ دائمًا في اتجاه واحد.</FieldDescription>
        </Field>
      </FieldGroup>
    </div>
  );
}
