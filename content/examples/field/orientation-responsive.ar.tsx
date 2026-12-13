import {
  Field,
  FieldContent,
  FieldDescription,
  FieldGroup,
  FieldLabel,
} from "@/components/okui/field";
import { Input } from "@/components/okui/input";
import { useOutcome } from "@/docs/outcome"; // @outcome

// Drag the corner of the frame: the fields follow the width of the group, not of the window.
export default function FieldOrientationResponsiveExample() {
  const outcome = useOutcome(); // @outcome
  return (
    <div className="w-full max-w-lg min-w-56 resize-x overflow-auto rounded-lg border border-border p-4">
      <FieldGroup>
        <Field name="first" orientation="responsive">
          <FieldContent>
            <FieldLabel>الاسم الأول</FieldLabel>
            <FieldDescription>صف حين تتسع المجموعة بما يكفي.</FieldDescription>
          </FieldContent>
          <Input
            onValueChange={(value) => outcome(value, "input")} // @outcome
            fullWidth
            className="@md/field-group:w-40 @md/field-group:shrink-0"
          />
        </Field>
        <Field name="last" orientation="responsive">
          <FieldContent>
            <FieldLabel>اسم العائلة</FieldLabel>
            <FieldDescription>وعمود حين تضيق.</FieldDescription>
          </FieldContent>
          <Input
            onValueChange={(value) => outcome(value, "input 2")} // @outcome
            fullWidth
            className="@md/field-group:w-40 @md/field-group:shrink-0"
          />
        </Field>
      </FieldGroup>
    </div>
  );
}
