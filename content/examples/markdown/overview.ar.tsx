import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/okui/card";
import { Markdown } from "@/components/okui/markdown";

const REPLY = `## لماذا يفشل البناء

يأتي الخطأ من \`save.ts\`: المجموع **نص**، بينما \`items.length\` رقم. وهناك طريقتان للإصلاح:

1. حوّل القيمة مرة واحدة حيث تُقرأ.
2. عرّف الحقل رقمًا في [المخطط](https://example.com/docs/schema).

\`\`\`ts
const total = Number(form.total);
\`\`\`

> شغّل \`bun run build\` مرة أخرى بعد التعديل.`;

// ردّ كما يكتبه نموذج. تأخذ كل كتلة اتجاه حروفها، والكود دائمًا من اليسار إلى اليمين، ويُفتح الرابط إلى موقع آخر في تبويب جديد ويخبر قارئ الشاشة بذلك.
export default function MarkdownOverviewExample() {
  return (
    <Card className="w-full max-w-lg">
      <CardHeader>
        <CardTitle>ردّ</CardTitle>
        <CardDescription>عناوين وقوائم وكود واقتباسات وروابط بخط OKUI.</CardDescription>
      </CardHeader>
      <CardContent>
        <Markdown size="sm">{REPLY}</Markdown>
      </CardContent>
    </Card>
  );
}
