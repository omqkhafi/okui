import { Button } from "@/components/okui/button";
import { Checkbox, CheckboxGroup } from "@/components/okui/checkbox";
import { Field, FieldDescription, FieldError, FieldLabel } from "@/components/okui/field";
import { Label } from "@/components/okui/label";
import { useOutcome } from "@/docs/outcome"; // @outcome

// Press Send with nothing checked: the error appears and focus moves to the group.
export default function CheckboxRequiredGroupExample() {
  const outcome = useOutcome(); // @outcome
  return (
    <form className="flex w-full max-w-sm flex-col gap-4">
      <Field name="channels">
        <FieldLabel>Notify me by</FieldLabel>
        <CheckboxGroup
          onValueChange={outcome} // @outcome
          required
        >
          <Label>
            <Checkbox value="email" />
            Email
          </Label>
          <Label>
            <Checkbox value="sms" />
            Text message
          </Label>
        </CheckboxGroup>
        <FieldDescription>Choose at least one.</FieldDescription>
        <FieldError match="valueMissing" />
      </Field>
      <Button type="submit">Send</Button>
    </form>
  );
}
