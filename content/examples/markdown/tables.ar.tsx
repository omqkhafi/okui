import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/okui/card";
import { Markdown } from "@/components/okui/markdown";

const REPLY = `| الخطوة | الزمن | الحالة |
| :--- | ---: | :---: |
| التثبيت | 1.8 ث | تم |
| البناء | 12.4 ث | جارٍ |
| الاختبار | - | ينتظر |

- [x] ثبّت الحزم
- [ ] أصلح أخطاء lint
- [ ] انشر`;

// يتمرّر الجدول أفقيًا داخل منطقته، ويمكن التركيز عليها بلوحة المفاتيح. ومحاذاة العمود تتبع اتجاه القراءة: `start` و`end` لا اليمين واليسار.
export default function MarkdownTablesExample() {
  return (
    <Card className="w-full max-w-lg">
      <CardHeader>
        <CardTitle>الجداول والمهام</CardTitle>
        <CardDescription>تبيّن المهمة هل تمت، ولا يمكن تغييرها هنا.</CardDescription>
      </CardHeader>
      <CardContent>
        <Markdown size="sm">{REPLY}</Markdown>
      </CardContent>
    </Card>
  );
}
