import { Button } from "@/components/okui/button";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/okui/card";
import { Field, FieldGroup, FieldLabel } from "@/components/okui/field";
import { Input } from "@/components/okui/input";
import { Separator } from "@/components/okui/separator";
import { useOutcome } from "@/docs/outcome"; // @outcome

// The words in the line say the two ways are separate, so the lines are decorative. The line above
// the footer is a plain rule with a margin.
export default function SeparatorContextSigninExample() {
  const outcome = useOutcome(); // @outcome
  return (
    <Card className="w-full max-w-sm">
      <CardHeader>
        <CardTitle as="h3">Welcome back</CardTitle>
        <CardDescription>Sign in to see your projects.</CardDescription>
      </CardHeader>
      <CardContent className="flex flex-col gap-5">
        <Button variant="secondary" fullWidth>
          Continue with a passkey
        </Button>
        <Separator label="or sign in with email" />
        <form className="flex flex-col gap-4" onSubmit={(event) => event.preventDefault()}>
          <FieldGroup>
            <Field name="email">
              <FieldLabel>Email</FieldLabel>
              <Input
                onValueChange={(value) => outcome(value, "input")} // @outcome
                fullWidth
                type="email"
                autoComplete="email"
                placeholder="name@example.com"
              />
            </Field>
            <Field name="password">
              <FieldLabel>Password</FieldLabel>
              <Input
                onValueChange={(value) => outcome(value, "input 2")} // @outcome
                fullWidth
                type="password"
                autoComplete="current-password"
              />
            </Field>
          </FieldGroup>
          <Button type="submit" fullWidth>
            Sign in
          </Button>
        </form>
        <Separator />
        <p className="text-center text-sm text-muted-foreground">
          New here? <span className="font-medium text-foreground">Create an account</span>
        </p>
      </CardContent>
    </Card>
  );
}
