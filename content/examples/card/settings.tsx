import { Button } from "@/components/okui/button";
import {
  Card,
  CardContent,
  CardDescription,
  CardFooter,
  CardHeader,
  CardTitle,
} from "@/components/okui/card";
import {
  Field,
  FieldContent,
  FieldDescription,
  FieldGroup,
  FieldLabel,
} from "@/components/okui/field";
import { Switch } from "@/components/okui/switch";
import { useOutcome } from "@/docs/outcome"; // @outcome

// The control comes first in each Field, so it sits at the inline-start in either direction.
export default function CardSettingsExample() {
  const outcome = useOutcome(); // @outcome
  return (
    <Card className="w-full max-w-md">
      <form>
        <CardHeader>
          <CardTitle as="h3">Project update</CardTitle>
          <CardDescription>What changed this week.</CardDescription>
        </CardHeader>
        <CardContent className="py-(--ok-card-spacing)">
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
          </FieldGroup>
        </CardContent>
        <CardFooter>
          <Button type="submit">Save</Button>
        </CardFooter>
      </form>
    </Card>
  );
}
