import { Button } from "@/components/okui/button";
import { Field, FieldGroup, FieldLabel, FieldSeparator } from "@/components/okui/field";
import { Input } from "@/components/okui/input";

export default function FieldSeparatorExample() {
  return (
    <form className="w-full max-w-sm" onSubmit={(event) => event.preventDefault()}>
      <FieldGroup>
        <Button type="button" variant="outline">
          Continue with a passkey
        </Button>
        <FieldSeparator>or</FieldSeparator>
        <Field name="email">
          <FieldLabel>Email</FieldLabel>
          <Input fullWidth type="email" autoComplete="email" />
        </Field>
        <FieldSeparator />
        <Button type="submit">Continue</Button>
      </FieldGroup>
    </form>
  );
}
