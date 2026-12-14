import { Field, FieldContent, FieldDescription, FieldTitle } from "@/components/okui/field";
import { Button } from "@/components/okui/button";

// A title is a line of text beside a control. It is not the control's label.
export default function FieldTitleExample() {
  return (
    <div className="w-full max-w-md">
      <Field orientation="horizontal">
        <FieldContent>
          <FieldTitle>تسجيل الدخول بخطوتين</FieldTitle>
          <FieldDescription>اطلب رمزًا من هاتفك بعد كلمة المرور.</FieldDescription>
        </FieldContent>
        <Button variant="secondary" size="sm">
          إعداد
        </Button>
      </Field>
    </div>
  );
}
