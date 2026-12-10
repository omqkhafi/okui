import { Button } from "@/components/okui/button";
import {
  Field,
  FieldContent,
  FieldDescription,
  FieldGroup,
  FieldLabel,
  FieldLegend,
  FieldSet,
} from "@/components/okui/field";
import { Switch } from "@/components/okui/switch";
import { useOutcome } from "@/docs/outcome"; // @outcome

// The control comes first in each Field, so it sits at the inline-start in either direction.
export default function SwitchSettingsExample() {
  const outcome = useOutcome(); // @outcome
  return (
    <form className="flex w-full max-w-md flex-col gap-6">
      <FieldSet>
        <FieldLegend>Notifications</FieldLegend>
        <FieldGroup>
          <Field orientation="horizontal">
            <Switch
              onCheckedChange={(value) => outcome(value, "mentions")} // @outcome
              name="mentions"
              defaultChecked
            />
            <FieldContent>
              <FieldLabel>Mentions</FieldLabel>
              <FieldDescription>Tell me when someone mentions me.</FieldDescription>
            </FieldContent>
          </Field>
          <Field orientation="horizontal">
            <Switch
              onCheckedChange={(value) => outcome(value, "digest")} // @outcome
              name="digest"
            />
            <FieldContent>
              <FieldLabel>Weekly digest</FieldLabel>
              <FieldDescription>A summary of your week, every Monday.</FieldDescription>
            </FieldContent>
          </Field>
          <Field orientation="horizontal">
            <Switch
              onCheckedChange={(value) => outcome(value, "security")} // @outcome
              name="security"
              defaultChecked
            />
            <FieldContent>
              <FieldLabel>Security alerts</FieldLabel>
              <FieldDescription>New sign-ins and changes to your account.</FieldDescription>
            </FieldContent>
          </Field>
        </FieldGroup>
      </FieldSet>
      <Button type="submit" className="w-fit">
        Save
      </Button>
    </form>
  );
}
