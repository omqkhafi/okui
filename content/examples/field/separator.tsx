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
          Continue with a passkey
        </Button>
        <FieldSeparator>or</FieldSeparator>
        <Field name="email">
          <FieldLabel>Email</FieldLabel>
          <Input
            onValueChange={outcome} // @outcome
            fullWidth
            type="email"
            autoComplete="email"
          />
        </Field>
        <FieldSeparator />
        <Button type="submit">Continue</Button>
      </FieldGroup>
    </form>
  );
}
