import { Button } from "@/components/okui/button";
import { Field, FieldError, FieldLabel } from "@/components/okui/field";
import { Label } from "@/components/okui/label";
import { RadioGroup, RadioGroupItem } from "@/components/okui/radio-group";
import { useOutcome } from "@/docs/outcome"; // @outcome

// Press Send with nothing chosen: the error appears and focus moves to the group.
export default function RadioGroupRequiredExample() {
  const outcome = useOutcome(); // @outcome
  return (
    <form className="flex w-full max-w-sm flex-col gap-4">
      <Field name="delivery">
        <FieldLabel>Delivery</FieldLabel>
        <RadioGroup
          onValueChange={outcome} // @outcome
          required
        >
          <Label>
            <RadioGroupItem value="standard" />
            Standard
          </Label>
          <Label>
            <RadioGroupItem value="express" />
            Express
          </Label>
        </RadioGroup>
        <FieldError match="valueMissing" />
      </Field>
      <Button type="submit">Send</Button>
    </form>
  );
}
