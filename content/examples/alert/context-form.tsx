import { Alert, AlertDescription, AlertTitle } from "@/components/okui/alert";
import { Field, FieldLabel } from "@/components/okui/field";
import { Input } from "@/components/okui/input";

// A summary at the top of a form says what to fix, and each item moves to the field it names.
function focusField(name: string) {
  return (event: React.MouseEvent) => {
    event.preventDefault();
    document.querySelector<HTMLElement>(`[name="${name}"]`)?.focus();
  };
}

export default function AlertContextFormExample() {
  return (
    <form className="flex w-sm max-w-full flex-col gap-4" noValidate>
      <Alert tone="destructive" variant="outline">
        <AlertTitle>2 fields need your attention</AlertTitle>
        <AlertDescription>
          <ul>
            <li>
              <a href="#name" onClick={focusField("name")}>
                Enter your full name.
              </a>
            </li>
            <li>
              <a href="#email" onClick={focusField("email")}>
                Enter a valid email address.
              </a>
            </li>
          </ul>
        </AlertDescription>
      </Alert>
      <Field name="name">
        <FieldLabel>Full name</FieldLabel>
        <Input fullWidth />
      </Field>
      <Field name="email">
        <FieldLabel>Email</FieldLabel>
        <Input fullWidth type="email" />
      </Field>
    </form>
  );
}
