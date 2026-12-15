import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/okui/card";
import { Code } from "@/components/okui/code";

const OUTPUT = `$ bun run build
▲ Next.js 16.0.0

  Creating an optimized production build ...
✓ Compiled successfully in 4.2s
⚠ Warning: 2 pages are larger than 200kb
  ./app/page.tsx  312kb
✖ Failed to compile ./lib/save.ts:12
Error: Type 'string' is not assignable to type 'number'.
info - see https://nextjs.org/docs/messages/type-error`;

export default function CodeUseTerminalExample() {
  return (
    <Card className="w-full max-w-lg">
      <CardHeader>
        <CardTitle>بناء فشل</CardTitle>
        <CardDescription>
          يُلوَّن الأمر كسطر طرفية. وفي المخرجات يأخذ النجاح والتحذير والخطأ والعناوين والمسارات
          والقياسات لونًا لكل منها.
        </CardDescription>
      </CardHeader>
      <CardContent>
        <Code code={OUTPUT} filename="build.log" language="terminal" wrap />
      </CardContent>
    </Card>
  );
}
