import { Button } from "@/components/okui/button";
import {
  Field,
  FieldContent,
  FieldDescription,
  FieldError,
  FieldLabel,
} from "@/components/okui/field";
import { Switch } from "@/components/okui/switch";
import { useOutcome } from "@/docs/outcome"; // @outcome

// Press Continue with the switch off: the error appears in the page language and focus moves to it.
export default function SwitchRequiredExample() {
  const outcome = useOutcome(); // @outcome
  return (
    <form className="flex w-full max-w-sm flex-col gap-4">
      <Field name="two-factor" orientation="horizontal">
        <Switch
          onCheckedChange={outcome} // @outcome
          required
        />
        <FieldContent>
          <FieldLabel>Two-factor authentication</FieldLabel>
          <FieldDescription>Required for admins of this workspace.</FieldDescription>
          <FieldError match="valueMissing" />
        </FieldContent>
      </Field>
      <Button type="submit" className="w-fit">
        Continue
      </Button>
    </form>
  );
}
