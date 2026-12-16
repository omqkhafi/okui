import { Button } from "@/components/okui/button";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/okui/card";
import { Checkbox } from "@/components/okui/checkbox";
import {
  Field,
  FieldContent,
  FieldDescription,
  FieldError,
  FieldGroup,
  FieldLabel,
} from "@/components/okui/field";
import { Input } from "@/components/okui/input";
import { useOutcome } from "@/docs/outcome"; // @outcome

// Press Create account with the terms unchecked: the error appears and focus moves to the box.
export default function CheckboxContextSignupExample() {
  const outcome = useOutcome(); // @outcome
  return (
    <Card className="w-full max-w-sm">
      <form>
        <CardHeader>
          <CardTitle as="h3">Create your account</CardTitle>
          <CardDescription>Free for the first 30 days.</CardDescription>
        </CardHeader>
        <CardContent className="py-(--ok-card-spacing)">
          <FieldGroup>
            <Field name="email">
              <FieldLabel>Email</FieldLabel>
              <Input
                onValueChange={(value) => outcome(value, "input")} // @outcome
                fullWidth
                type="email"
                required
                autoComplete="email"
              />
            </Field>
            <Field name="password">
              <FieldLabel>Password</FieldLabel>
              <Input
                onValueChange={(value) => outcome(value, "input 2")} // @outcome
                fullWidth
                type="password"
                required
                autoComplete="new-password"
              />
              <FieldDescription>At least 8 characters.</FieldDescription>
            </Field>
            <Field name="terms" orientation="horizontal">
              <Checkbox
                onCheckedChange={(value) => outcome(value, "checkbox")} // @outcome
                required
              />
              <FieldContent>
                <FieldLabel>I accept the terms of service and the privacy policy</FieldLabel>
                <FieldError match="valueMissing" />
              </FieldContent>
            </Field>
            <Field name="news" orientation="horizontal">
              <Checkbox
                onCheckedChange={(value) => outcome(value, "checkbox 2")} // @outcome
              />
              <FieldContent>
                <FieldLabel>Send me product news</FieldLabel>
                <FieldDescription>One email a month. Unsubscribe at any time.</FieldDescription>
              </FieldContent>
            </Field>
            <Button type="submit" fullWidth>
              Create account
            </Button>
          </FieldGroup>
        </CardContent>
      </form>
    </Card>
  );
}
