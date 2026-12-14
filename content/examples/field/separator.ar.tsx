import { Button } from "@/components/okui/button";
import { Field, FieldGroup, FieldLabel, FieldSeparator } from "@/components/okui/field";
import { Input } from "@/components/okui/input";
import { useOutcome } from "@/docs/outcome"; // @outcome

export default function FieldSeparatorExample() {
  const outcome = useOutcome(); // @outcome
  return (
    <form className="w-full max-w-sm" onSubmit={(event) => event.preventDefault()}>
      <FieldGroup>
        <Button type="button" variant="secondary">
          المتابعة بمفتاح المرور
        </Button>
        <FieldSeparator>أو</FieldSeparator>
        <Field name="email">
          <FieldLabel>البريد الإلكتروني</FieldLabel>
          <Input
            onValueChange={outcome} // @outcome
            fullWidth
            type="email"
            autoComplete="email"
          />
        </Field>
        <FieldSeparator />
        <Button type="submit">متابعة</Button>
      </FieldGroup>
    </form>
  );
}
