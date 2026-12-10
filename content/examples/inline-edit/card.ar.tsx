import { InlineEdit } from "@/components/okui/inline-edit";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/okui/card";

export default function InlineEditCardExample() {
  return (
    <Card className="w-96 max-w-full">
      <CardHeader>
        <CardTitle>
          <InlineEdit
            as="h3"
            variant="bare"
            fullWidth
            label="الاسم"
            className="font-semibold"
            defaultValue="فريق مسح أطلس"
          />
        </CardTitle>
      </CardHeader>
      <CardContent className="flex flex-col gap-2">
        <InlineEdit
          multiline
          fullWidth
          variant="soft"
          label="نبذة"
          placeholder="أضف بضع كلمات"
          defaultValue="يرسم خريطة الساحل كل ربيع."
        />
        <InlineEdit
          fullWidth
          type="email"
          variant="soft"
          label="البريد الإلكتروني"
          defaultValue="atlas@example.com"
          validate={(next) => (next.includes("@") ? null : "أدخل بريدًا إلكترونيًا صالحًا")}
        />
      </CardContent>
    </Card>
  );
}
