import { Field, FieldGroup, FieldLabel } from "@/components/okui/field";
import { Input } from "@/components/okui/input";
import { useOutcome } from "@/docs/outcome"; // @outcome

export default function FieldRequiredMarkerExample() {
  const outcome = useOutcome(); // @outcome
  return (
    <div className="w-full max-w-sm">
      <FieldGroup>
        <Field name="email">
          <FieldLabel>البريد الإلكتروني</FieldLabel>
          <Input
            onValueChange={(value) => outcome(value, "input")} // @outcome
            fullWidth
            type="email"
            required
            autoComplete="email"
          />
        </Field>
        <Field name="phone">
          <FieldLabel>الهاتف</FieldLabel>
          <Input
            onValueChange={(value) => outcome(value, "input 2")} // @outcome
            fullWidth
            type="tel"
            autoComplete="tel"
          />
        </Field>
      </FieldGroup>
    </div>
  );
}
