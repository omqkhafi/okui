import { Field, FieldDescription, FieldLabel } from "@/components/okui/field";
import { Input } from "@/components/okui/input";

export default function FieldBasicExample() {
  return (
    <div className="w-full max-w-sm">
      <Field name="username">
        <FieldLabel>Username</FieldLabel>
        <Input fullWidth autoComplete="username" />
        <FieldDescription>Choose a name people will know you by.</FieldDescription>
      </Field>
    </div>
  );
}
