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

// Press Create account with the terms unchecked: the error appears and focus moves to the box.
export default function CheckboxContextSignupExample() {
  return (
    <Card className="w-full max-w-sm">
      <form>
        <CardHeader>
          <CardTitle as="h3">أنشئ حسابك</CardTitle>
          <CardDescription>مجاني لأول 30 يومًا.</CardDescription>
        </CardHeader>
        <CardContent className="py-(--card-spacing)">
          <FieldGroup>
            <Field name="email">
              <FieldLabel>البريد الإلكتروني</FieldLabel>
              <Input fullWidth type="email" required autoComplete="email" />
            </Field>
            <Field name="password">
              <FieldLabel>كلمة المرور</FieldLabel>
              <Input fullWidth type="password" required autoComplete="new-password" />
              <FieldDescription>8 أحرف على الأقل.</FieldDescription>
            </Field>
            <Field name="terms" orientation="horizontal">
              <Checkbox required />
              <FieldContent>
                <FieldLabel>أوافق على شروط الخدمة وسياسة الخصوصية</FieldLabel>
                <FieldError match="valueMissing" />
              </FieldContent>
            </Field>
            <Field name="news" orientation="horizontal">
              <Checkbox />
              <FieldContent>
                <FieldLabel>أرسل لي أخبار المنتج</FieldLabel>
                <FieldDescription>
                  رسالة واحدة في الشهر. ويمكنك إلغاء الاشتراك في أي وقت.
                </FieldDescription>
              </FieldContent>
            </Field>
            <Button type="submit" fullWidth>
              إنشاء الحساب
            </Button>
          </FieldGroup>
        </CardContent>
      </form>
    </Card>
  );
}
