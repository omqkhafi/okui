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
          <FieldLabel>Name</FieldLabel>
          <Input
            onValueChange={(value) => outcome(value, "input")} // @outcome
            fullWidth
            defaultValue="Ada Lovelace"
          />
          <FieldDescription>
            Type Arabic letters: the text starts at the other edge.
          </FieldDescription>
        </Field>
        <Field>
          <FieldLabel>Email</FieldLabel>
          <EmailInput
            onValueChange={(value) => outcome(value, "input 2")} // @outcome
            fullWidth
            defaultValue="ada@example.com"
          />
          <FieldDescription>An address always reads in one direction.</FieldDescription>
        </Field>
      </FieldGroup>
    </div>
  );
}
