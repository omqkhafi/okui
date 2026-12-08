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

// The control comes first in each Field, so it sits at the inline-start in either direction.
export default function CardSettingsExample() {
  return (
    <Card className="w-full max-w-md">
      <form>
        <CardHeader>
          <CardTitle as="h3">تحديث المشروع</CardTitle>
          <CardDescription>ما تغيّر هذا الأسبوع.</CardDescription>
        </CardHeader>
        <CardContent className="py-(--card-spacing)">
          <FieldGroup>
            <Field orientation="horizontal">
              <Switch name="mentions" defaultChecked />
              <FieldContent>
                <FieldLabel>الإشارات</FieldLabel>
                <FieldDescription>نبّهني عندما يشير إليّ أحد.</FieldDescription>
              </FieldContent>
            </Field>
            <Field orientation="horizontal">
              <Switch name="digest" />
              <FieldContent>
                <FieldLabel>الملخص الأسبوعي</FieldLabel>
                <FieldDescription>ملخص أسبوعك، كل يوم اثنين.</FieldDescription>
              </FieldContent>
            </Field>
          </FieldGroup>
        </CardContent>
        <CardFooter>
          <Button type="submit">حفظ</Button>
        </CardFooter>
      </form>
    </Card>
  );
}
