import { Field, FieldDescription, FieldLabel } from "@/components/okui/field";
import { Input } from "@/components/okui/input";
import { useOutcome } from "@/docs/outcome"; // @outcome

export default function FieldBasicExample() {
  const outcome = useOutcome(); // @outcome
  return (
    <div className="w-full max-w-sm">
      <Field name="username">
        <FieldLabel>اسم المستخدم</FieldLabel>
        <Input
          onValueChange={outcome} // @outcome
          fullWidth
          autoComplete="username"
        />
        <FieldDescription>اختر اسمًا يعرفك به الآخرون.</FieldDescription>
      </Field>
    </div>
  );
}
