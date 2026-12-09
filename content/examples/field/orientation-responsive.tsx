import {
  Field,
  FieldContent,
  FieldDescription,
  FieldGroup,
  FieldLabel,
} from "@/components/okui/field";
import { Input } from "@/components/okui/input";

// Drag the corner of the frame: the fields follow the width of the group, not of the window.
export default function FieldOrientationResponsiveExample() {
  return (
    <div className="w-full max-w-lg min-w-56 resize-x overflow-auto rounded-lg border p-4">
      <FieldGroup>
        <Field name="first" orientation="responsive">
          <FieldContent>
            <FieldLabel>First name</FieldLabel>
            <FieldDescription>A row when the group is wide enough.</FieldDescription>
          </FieldContent>
          <Input fullWidth className="@md/field-group:w-40 @md/field-group:shrink-0" />
        </Field>
        <Field name="last" orientation="responsive">
          <FieldContent>
            <FieldLabel>Last name</FieldLabel>
            <FieldDescription>A column when it is narrow.</FieldDescription>
          </FieldContent>
          <Input fullWidth className="@md/field-group:w-40 @md/field-group:shrink-0" />
        </Field>
      </FieldGroup>
    </div>
  );
}
