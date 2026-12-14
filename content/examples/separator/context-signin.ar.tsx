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
        <CardTitle as="h3">أهلًا بعودتك</CardTitle>
        <CardDescription>سجّل الدخول لترى مشاريعك.</CardDescription>
      </CardHeader>
      <CardContent className="flex flex-col gap-5">
        <Button variant="secondary" fullWidth>
          المتابعة بمفتاح المرور
        </Button>
        <Separator label="أو سجّل الدخول بالبريد" />
        <form className="flex flex-col gap-4" onSubmit={(event) => event.preventDefault()}>
          <FieldGroup>
            <Field name="email">
              <FieldLabel>البريد الإلكتروني</FieldLabel>
              <Input
                onValueChange={(value) => outcome(value, "input")} // @outcome
                fullWidth
                type="email"
                autoComplete="email"
                placeholder="name@example.com"
              />
            </Field>
            <Field name="password">
              <FieldLabel>كلمة المرور</FieldLabel>
              <Input
                onValueChange={(value) => outcome(value, "input 2")} // @outcome
                fullWidth
                type="password"
                autoComplete="current-password"
              />
            </Field>
          </FieldGroup>
          <Button type="submit" fullWidth>
            تسجيل الدخول
          </Button>
        </form>
        <Separator />
        <p className="text-center text-sm text-muted-foreground">
          جديد هنا؟ <span className="font-medium text-foreground">أنشئ حسابًا</span>
        </p>
      </CardContent>
    </Card>
  );
}
