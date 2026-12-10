import { Field, FieldDescription, FieldGroup, FieldLabel } from "@/components/okui/field";
import { Input } from "@/components/okui/input";

// Free text follows the first strong letter typed. An email address stays in its own order.
export default function InputDirectionExample() {
  return (
    <div className="w-full max-w-xs">
      <FieldGroup>
        <Field>
          <FieldLabel>Name</FieldLabel>
          <Input fullWidth defaultValue="Ada Lovelace" />
          <FieldDescription>
            Type Arabic letters: the text starts at the other edge.
          </FieldDescription>
        </Field>
        <Field>
          <FieldLabel>Email</FieldLabel>
          <Input fullWidth type="email" defaultValue="ada@example.com" />
          <FieldDescription>An address always reads in one direction.</FieldDescription>
        </Field>
      </FieldGroup>
    </div>
  );
}
