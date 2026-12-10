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
        <FieldLegend>الإشعارات</FieldLegend>
        <FieldGroup>
          <Field orientation="horizontal">
            <Switch
              onCheckedChange={(value) => outcome(value, "mentions")} // @outcome
              name="mentions"
              defaultChecked
            />
            <FieldContent>
              <FieldLabel>الإشارات</FieldLabel>
              <FieldDescription>نبّهني عندما يشير إليّ أحد.</FieldDescription>
            </FieldContent>
          </Field>
          <Field orientation="horizontal">
            <Switch
              onCheckedChange={(value) => outcome(value, "digest")} // @outcome
              name="digest"
            />
            <FieldContent>
              <FieldLabel>الملخص الأسبوعي</FieldLabel>
              <FieldDescription>ملخص أسبوعك، كل يوم اثنين.</FieldDescription>
            </FieldContent>
          </Field>
          <Field orientation="horizontal">
            <Switch
              onCheckedChange={(value) => outcome(value, "security")} // @outcome
              name="security"
              defaultChecked
            />
            <FieldContent>
              <FieldLabel>تنبيهات الأمان</FieldLabel>
              <FieldDescription>عمليات الدخول الجديدة والتغييرات على حسابك.</FieldDescription>
            </FieldContent>
          </Field>
        </FieldGroup>
      </FieldSet>
      <Button type="submit" className="w-fit">
        حفظ
      </Button>
    </form>
  );
}
