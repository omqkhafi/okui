import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/okui/card";
import { CodeCommand } from "@/components/okui/code-command";

export default function CodeCommandUseCommandExample() {
  return (
    <Card className="w-full max-w-lg">
      <CardHeader>
        <CardTitle>أضِف Button</CardTitle>
        <CardDescription>
          مكتوب مرة واحدة بأمر npm. اختر مدير حزمك: يُحفظ الاختيار لكل أمر في الموقع.
        </CardDescription>
      </CardHeader>
      <CardContent>
        <CodeCommand
          variant="bare"
          aria-label="تثبيت Button"
          command="npx shadcn@latest add @okui/button"
        />
      </CardContent>
    </Card>
  );
}
