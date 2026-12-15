import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/okui/card";
import { Markdown } from "@/components/okui/markdown";

const REPLY = `ما يكتبه النموذج غير موثوق.

- [اضغط هنا](javascript:alert(1)) نص فقط، لأن عنوانه غير آمن.
- <img src=x onerror=alert(1)> يظهر كما كُتب.
- [رابط حقيقي](https://example.com) يُفتح في تبويب جديد.`;

// لا تصير روابط إلا عناوين الويب والبريد والهاتف والنسبية، ولا يُقرأ HTML على أنه HTML أبدًا.
export default function MarkdownSafeExample() {
  return (
    <Card className="w-full max-w-lg">
      <CardHeader>
        <CardTitle>ما لا يوثق به</CardTitle>
        <CardDescription>لا شيء مما يقوله النص يمكن أن يعمل.</CardDescription>
      </CardHeader>
      <CardContent>
        <Markdown size="sm">{REPLY}</Markdown>
      </CardContent>
    </Card>
  );
}
