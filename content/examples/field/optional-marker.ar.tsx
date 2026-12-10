import { Field, FieldGroup, FieldLabel } from "@/components/okui/field";
import { Input } from "@/components/okui/input";
import { useOutcome } from "@/docs/outcome"; // @outcome

export default function FieldOptionalMarkerExample() {
  const outcome = useOutcome(); // @outcome
  return (
    <div className="w-full max-w-sm">
      <FieldGroup>
        <Field name="name">
          <FieldLabel>الاسم الكامل</FieldLabel>
          <Input
            onValueChange={(value) => outcome(value, "input")} // @outcome
            fullWidth
            required
            autoComplete="name"
          />
        </Field>
        <Field name="company">
          <FieldLabel optional>الشركة</FieldLabel>
          <Input
            onValueChange={(value) => outcome(value, "input 2")} // @outcome
            fullWidth
            autoComplete="organization"
          />
        </Field>
      </FieldGroup>
    </div>
  );
}
